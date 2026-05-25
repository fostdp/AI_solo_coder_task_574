import Redis from 'ioredis'

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379'
const CACHE_TTL = 3600
const NODE_ENV = process.env.NODE_ENV || 'development'

let redis: Redis | null = null
let redisAvailable = true

const getRedisClient = (): Redis | null => {
  if (!redisAvailable) {
    return null
  }
  
  if (!redis) {
    redis = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      retryDelayOnFailover: 100,
      connectTimeout: 500,
      lazyConnect: true,
    })
    
    redis.on('error', (err) => {
      redisAvailable = false
      if (NODE_ENV !== 'test') {
        console.error('Redis connection error:', err.message)
      }
    })
    
    redis.on('connect', () => {
      redisAvailable = true
      if (NODE_ENV !== 'test') {
        console.log('Redis connected successfully')
      }
    })
  }
  return redis
}

const generateCacheKey = (prefix: string, ...args: any[]): string => {
  const argsHash = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(':')
  return `regex:${prefix}:${argsHash}`
}

export const cacheAiPattern = async (
  targetStrings: string[],
  difficulty: number,
  pattern: string
): Promise<void> => {
  try {
    const client = getRedisClient()
    if (!client) return
    const key = generateCacheKey('ai_pattern', targetStrings, difficulty)
    await client.setex(key, CACHE_TTL, pattern)
  } catch (error) {
    if (NODE_ENV !== 'test') {
      console.error('Error caching AI pattern:', error)
    }
  }
}

export const getCachedAiPattern = async (
  targetStrings: string[],
  difficulty: number
): Promise<string | null> => {
  try {
    const client = getRedisClient()
    if (!client) return null
    const key = generateCacheKey('ai_pattern', targetStrings, difficulty)
    return await client.get(key)
  } catch (error) {
    if (NODE_ENV !== 'test') {
      console.error('Error getting cached AI pattern:', error)
    }
    return null
  }
}

export const cacheRegexValidation = async (
  pattern: string,
  targetStrings: string[],
  distractorStrings: string[],
  result: any
): Promise<void> => {
  try {
    const client = getRedisClient()
    if (!client) return
    const key = generateCacheKey('validation', pattern, targetStrings, distractorStrings)
    await client.setex(key, CACHE_TTL, JSON.stringify(result))
  } catch (error) {
    if (NODE_ENV !== 'test') {
      console.error('Error caching regex validation:', error)
    }
  }
}

export const getCachedRegexValidation = async (
  pattern: string,
  targetStrings: string[],
  distractorStrings: string[]
): Promise<any | null> => {
  try {
    const client = getRedisClient()
    if (!client) return null
    const key = generateCacheKey('validation', pattern, targetStrings, distractorStrings)
    const cached = await client.get(key)
    return cached ? JSON.parse(cached) : null
  } catch (error) {
    if (NODE_ENV !== 'test') {
      console.error('Error getting cached regex validation:', error)
    }
    return null
  }
}

export const cacheLeaderboard = async (
  mode: string,
  leaderboard: any[]
): Promise<void> => {
  try {
    const client = getRedisClient()
    if (!client) return
    const key = generateCacheKey('leaderboard', mode)
    await client.setex(key, 300, JSON.stringify(leaderboard))
  } catch (error) {
    if (NODE_ENV !== 'test') {
      console.error('Error caching leaderboard:', error)
    }
  }
}

export const getCachedLeaderboard = async (mode: string): Promise<any[] | null> => {
  try {
    const client = getRedisClient()
    if (!client) return null
    const key = generateCacheKey('leaderboard', mode)
    const cached = await client.get(key)
    return cached ? JSON.parse(cached) : null
  } catch (error) {
    if (NODE_ENV !== 'test') {
      console.error('Error getting cached leaderboard:', error)
    }
    return null
  }
}

export const clearPatternCache = async (): Promise<void> => {
  try {
    const client = getRedisClient()
    if (!client) return
    const keys = await client.keys('regex:*')
    if (keys.length > 0) {
      await client.del(...keys)
    }
  } catch (error) {
    if (NODE_ENV !== 'test') {
      console.error('Error clearing pattern cache:', error)
    }
  }
}

export const getCacheStats = async (): Promise<{
  totalKeys: number
  patternKeys: number
  memoryUsage?: string
}> => {
  try {
    const client = getRedisClient()
    if (!client) return { totalKeys: 0, patternKeys: 0 }
    const allKeys = await client.keys('*')
    const patternKeys = await client.keys('regex:*')
    const info = await client.info('memory')
    const usedMemoryMatch = info.match(/used_memory_human:(.+)/)
    
    return {
      totalKeys: allKeys.length,
      patternKeys: patternKeys.length,
      memoryUsage: usedMemoryMatch ? usedMemoryMatch[1].trim() : undefined
    }
  } catch (error) {
    if (NODE_ENV !== 'test') {
      console.error('Error getting cache stats:', error)
    }
    return { totalKeys: 0, patternKeys: 0 }
  }
}

export default getRedisClient
