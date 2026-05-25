import { VM } from 'vm2'
import safeRegex from 'safe-regex'
import { 
  getCachedAiPattern, 
  cacheAiPattern, 
  getCachedRegexValidation, 
  cacheRegexValidation 
} from './redisCache.js'

const REGEX_CONFIG = {
  MAX_LENGTH: 500,
  TIMEOUT_MS: 500,
  MAX_REPETITIONS: 100,
  MAX_GROUPS: 20,
  MAX_STAR_HEIGHT: 3,
}

let vm: VM

const createSandboxVM = (): VM => {
  return new VM({
    timeout: REGEX_CONFIG.TIMEOUT_MS,
    allowAsync: false,
    sandbox: {
      RegExp: RegExp,
      console: undefined,
      process: undefined,
      global: undefined,
      Buffer: undefined,
    },
    eval: false,
    wasm: false,
  })
}

const getVM = (): VM => {
  if (!vm) {
    vm = createSandboxVM()
  }
  return vm
}

const validateRegexSafety = (pattern: string): { safe: boolean; reason?: string } => {
  try {
    new RegExp(pattern)
  } catch (e) {
    return { safe: false, reason: '正则表达式语法错误' }
  }

  if (pattern.length > REGEX_CONFIG.MAX_LENGTH) {
    return { safe: false, reason: '正则表达式过长' }
  }

  const lookaroundCount = (pattern.match(/\(\?[=!><]/g) || []).length
  if (lookaroundCount > 5) {
    return { safe: false, reason: '零宽断言数量过多' }
  }

  const backreferenceCount = (pattern.match(/\\\d+/g) || []).length
  if (backreferenceCount > 3) {
    return { safe: false, reason: '反向引用数量过多' }
  }

  try {
    if (!safeRegex(pattern)) {
      return { safe: false, reason: '存在ReDoS风险' }
    }
  } catch (e) {
    return { safe: false, reason: '正则表达式解析失败' }
  }

  return { safe: true }
}

const safeRegexTestInVM = (pattern: string, testString: string): boolean => {
  try {
    const vmInstance = getVM()
    
    const code = `
      (function() {
        try {
          const regex = new RegExp(${JSON.stringify(pattern)});
          return regex.test(${JSON.stringify(testString)});
        } catch(e) {
          return false;
        }
      })()
    `
    
    const result = vmInstance.run(code)
    return Boolean(result)
  } catch (error) {
    return false
  }
}

const safeMatchAllInVM = async (pattern: string, strings: string[]): Promise<string[]> => {
  const matched: string[] = []
  
  for (const str of strings) {
    try {
      const matches = await Promise.race([
        new Promise<boolean>((resolve) => {
          const result = safeRegexTestInVM(pattern, str)
          resolve(result)
        }),
        new Promise<boolean>((_, reject) =>
          setTimeout(() => reject(new Error('匹配超时')), REGEX_CONFIG.TIMEOUT_MS)
      )
    ])
      
      if (matches) {
        matched.push(str)
      }
    } catch (error) {
      continue
    }
  }
  
  return matched
}

export const generateDistractors = (
  targetStrings: string[],
  difficulty: number,
  count: number = 8
): string[] => {
  const distractors: string[] = []
  const baseChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?'
  
  const generateRandomString = (length: number, includeSpecial: boolean = false): string => {
    const chars = includeSpecial ? baseChars + specialChars : baseChars
    let result = ''
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }
  
  const mutateString = (str: string, mutationRate: number): string => {
    const chars = str.split('')
    const mutations = Math.ceil(chars.length * mutationRate)
    
    for (let i = 0; i < mutations; i++) {
      const index = Math.floor(Math.random() * chars.length)
      const mutationType = Math.floor(Math.random() * 3)
      
      if (mutationType === 0) {
        chars[index] = baseChars.charAt(Math.floor(Math.random() * baseChars.length))
      } else if (mutationType === 1 && index < chars.length - 1) {
        [chars[index], chars[index + 1]] = [chars[index + 1], chars[index]]
      } else if (mutationType === 2) {
        chars.splice(index, 1)
      }
    }
    
    return chars.join('')
  }
  
  const similarityRate = Math.max(0.1, 0.8 - (difficulty * 0.06))
  const specialCharRate = Math.min(0.5, difficulty * 0.05)
  
  for (let i = 0; i < count; i++) {
    if (i < Math.floor(count * 0.5) && targetStrings.length > 0) {
      const baseString = targetStrings[Math.floor(Math.random() * targetStrings.length)]
      const distractor = mutateString(baseString, similarityRate)
      if (!targetStrings.includes(distractor) && !distractors.includes(distractor)) {
        distractors.push(distractor)
      } else {
        i--
      }
    } else {
      const length = 5 + Math.floor(Math.random() * 15)
      const includeSpecial = Math.random() < specialCharRate
      const randomStr = generateRandomString(length, includeSpecial)
      if (!targetStrings.includes(randomStr) && !distractors.includes(randomStr)) {
        distractors.push(randomStr)
      } else {
        i--
      }
    }
  }
  
  return distractors.slice(0, count)
}

export const generateTargetStrings = (category: string, difficulty: number): string[] => {
  const targets: string[] = []
  const count = 3 + Math.floor(difficulty / 3)
  
  const generators: Record<string, () => string> = {
    email: () => {
      const names = ['john', 'jane', 'alex', 'bob', 'alice', 'charlie', 'david', 'emma']
      const domains = ['gmail', 'yahoo', 'hotmail', 'outlook', 'proton', 'icloud']
      const tlds = ['com', 'net', 'org', 'io', 'cn']
      const name = names[Math.floor(Math.random() * names.length)]
      const num = Math.random() > 0.5 ? Math.floor(Math.random() * 100) : ''
      const domain = domains[Math.floor(Math.random() * domains.length)]
      const tld = tlds[Math.floor(Math.random() * tlds.length)]
      return `${name}${num}@${domain}.${tld}`
    },
    phone: () => {
      const prefixes = ['138', '139', '158', '159', '186', '187', '135', '136']
      const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
      const suffix = Math.floor(Math.random() * 100000000).toString().padStart(8, '0')
      return `${prefix}${suffix}`
    },
    url: () => {
      const protocols = ['https://', 'http://', '']
      const domains = ['google', 'baidu', 'github', 'stackoverflow', 'amazon', 'apple']
      const tlds = ['.com', '.cn', '.org', '.net', '.io']
      const paths = ['', '/home', '/blog', '/api/v1', '/user/profile']
      const protocol = protocols[Math.floor(Math.random() * protocols.length)]
      const domain = domains[Math.floor(Math.random() * domains.length)]
      const tld = tlds[Math.floor(Math.random() * tlds.length)]
      const path = paths[Math.floor(Math.random() * paths.length)]
      return `${protocol}www.${domain}${tld}${path}`
    },
    date: () => {
      const year = 2020 + Math.floor(Math.random() * 10)
      const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')
      const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')
      const formats = [`${year}-${month}-${day}`, `${month}/${day}/${year}`, `${day}-${month}-${year}`]
      return formats[Math.floor(Math.random() * formats.length)]
    },
    number: () => {
      const types = ['integer', 'decimal', 'currency', 'percentage']
      const type = types[Math.floor(Math.random() * types.length)]
      switch (type) {
        case 'integer':
          return String(Math.floor(Math.random() * 10000))
        case 'decimal':
          return (Math.random() * 1000).toFixed(2)
        case 'currency':
          return `¥${(Math.random() * 1000).toFixed(2)}`
        case 'percentage':
          return `${Math.floor(Math.random() * 100)}%`
        default:
          return String(Math.floor(Math.random() * 1000))
      }
    },
    word: () => {
      const words = ['apple', 'banana', 'cherry', 'dragon', 'elephant', 
                     'forest', 'garden', 'harbor', 'island', 'jungle',
                     'kitchen', 'library', 'mountain', 'night', 'ocean']
      return words[Math.floor(Math.random() * words.length)]
    },
    custom: () => {
      return generateTargetStrings('word', 1)[0]
    }
  }
  
  const generator = generators[category] || generators.word
  
  for (let i = 0; i < count; i++) {
    let target = generator()
    while (targets.includes(target)) {
      target = generator()
    }
    targets.push(target)
  }
  
  return targets
}

export const calculateScore = async (
  pattern: string,
  targetStrings: string[],
  distractorStrings: string[]
): Promise<{ score: number; matchedTargets: string[]; matchedDistractors: string[]; isValid: boolean; error?: string }> => {
  const safetyCheck = validateRegexSafety(pattern)
  if (!safetyCheck.safe) {
    return { 
      score: 0, 
      matchedTargets: [], 
      matchedDistractors: [], 
      isValid: false, 
      error: safetyCheck.reason 
    }
  }
  
  const cachedResult = await getCachedRegexValidation(pattern, targetStrings, distractorStrings)
  if (cachedResult) {
    return cachedResult
  }
  
  try {
    const matchedTargets = await safeMatchAllInVM(pattern, targetStrings)
    const matchedDistractors = await safeMatchAllInVM(pattern, distractorStrings)
    
    const correctMatches = matchedTargets.length
    const wrongMatches = matchedDistractors.length
    const score = Math.max(0, (correctMatches * 100) - (wrongMatches * 50))
    
    const result = { score, matchedTargets, matchedDistractors, isValid: true }
    await cacheRegexValidation(pattern, targetStrings, distractorStrings, result)
    
    return result
  } catch (error) {
    return { 
      score: 0, 
      matchedTargets: [], 
      matchedDistractors: [], 
      isValid: false, 
      error: '正则匹配执行错误' 
    }
  }
}

export const validatePattern = async (
  pattern: string
): Promise<{ isValid: boolean; error?: string }> => {
  const safetyCheck = validateRegexSafety(pattern)
  if (!safetyCheck.safe) {
    return { isValid: false, error: safetyCheck.reason }
  }
  
  return { isValid: true }
}

export const generateAiPattern = async (
  targetStrings: string[],
  difficulty: number
): Promise<string> => {
  if (targetStrings.length === 0) return ''
  
  const cachedPattern = await getCachedAiPattern(targetStrings, difficulty)
  if (cachedPattern) {
    return cachedPattern
  }
  
  const commonPrefix = findCommonPrefix(targetStrings)
  const commonSuffix = findCommonSuffix(targetStrings)
  
  const aiAccuracy = Math.min(0.95, 0.5 + (difficulty * 0.045))
  
  let pattern: string
  
  if (Math.random() > aiAccuracy) {
    const randomTarget = targetStrings[Math.floor(Math.random() * targetStrings.length)]
    pattern = `^${escapeRegExp(randomTarget)}$`
  } else if (commonPrefix.length > 2 && commonSuffix.length > 2) {
    pattern = `^${escapeRegExp(commonPrefix)}.*${escapeRegExp(commonSuffix)}$`
  } else if (commonPrefix.length > 2) {
    pattern = `^${escapeRegExp(commonPrefix)}`
  } else if (commonSuffix.length > 2) {
    pattern = `${escapeRegExp(commonSuffix)}$`
  } else {
    const randomTarget = targetStrings[Math.floor(Math.random() * targetStrings.length)]
    pattern = `^${escapeRegExp(randomTarget)}$`
  }
  
  await cacheAiPattern(targetStrings, difficulty, pattern)
  
  return pattern
}

const findCommonPrefix = (strings: string[]): string => {
  if (strings.length === 0) return ''
  let prefix = strings[0]
  for (let i = 1; i < strings.length; i++) {
    while (strings[i].indexOf(prefix) !== 0) {
      prefix = prefix.substring(0, prefix.length - 1)
      if (prefix === '') return ''
    }
  }
  return prefix
}

const findCommonSuffix = (strings: string[]): string => {
  if (strings.length === 0) return ''
  let suffix = strings[0]
  for (let i = 1; i < strings.length; i++) {
    while (!strings[i].endsWith(suffix)) {
      suffix = suffix.substring(1)
      if (suffix === '') return ''
    }
  }
  return suffix
}

const escapeRegExp = (str: string): string => {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
