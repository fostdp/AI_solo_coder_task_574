import express from 'express'
import Game from '../models/Game.js'
import Level from '../models/Level.js'
import { generateDistractors, generateTargetStrings, calculateScore, generateAiPattern } from '../utils/aiGenerator.js'
import { getCachedLeaderboard, cacheLeaderboard, clearPatternCache, getCacheStats } from '../utils/redisCache.js'

const router = express.Router()

router.post('/start', async (req, res) => {
  try {
    const { playerName, mode, difficulty, category } = req.body
    
    if (!playerName || !mode) {
      return res.status(400).json({ 
        success: false, 
        error: 'Player name and mode are required' 
      })
    }
    
    const actualDifficulty = difficulty || 5
    const actualCategory = category || 'word'
    
    const targetStrings = generateTargetStrings(actualCategory, actualDifficulty)
    const distractorStrings = generateDistractors(targetStrings, actualDifficulty, 8)
    
    const game = new Game({
      playerName,
      mode,
      difficulty: actualDifficulty,
      targetStrings,
      distractorStrings,
      status: 'playing',
      startTime: new Date()
    })
    
    await game.save()
    
    res.status(201).json({
      success: true,
      game: {
        id: game._id,
        playerName: game.playerName,
        mode: game.mode,
        difficulty: game.difficulty,
        targetStrings: game.targetStrings,
        distractorStrings: game.distractorStrings
      }
    })
  } catch (error) {
    console.error('Error starting game:', error)
    res.status(500).json({ success: false, error: 'Failed to start game' })
  }
})

router.post('/submit', async (req, res) => {
  try {
    const { gameId, pattern } = req.body
    
    if (!gameId || pattern === undefined) {
      return res.status(400).json({ 
        success: false, 
        error: 'Game ID and pattern are required' 
      })
    }
    
    const game = await Game.findById(gameId)
    if (!game) {
      return res.status(404).json({ success: false, error: 'Game not found' })
    }
    
    const playerResult = await calculateScore(
      pattern,
      game.targetStrings,
      game.distractorStrings
    )
    
    if (!playerResult.isValid) {
      return res.status(400).json({
        success: false,
        error: playerResult.error || '无效的正则表达式'
      })
    }
    
    let aiScore = 0
    if (game.mode === 'battle') {
      const aiPattern = await generateAiPattern(game.targetStrings, game.difficulty)
      const aiResult = await calculateScore(aiPattern, game.targetStrings, game.distractorStrings)
      aiScore = aiResult.score
    }
    
    game.playerPattern = pattern
    game.playerScore = playerResult.score
    game.aiScore = aiScore
    game.matchedTargets = playerResult.matchedTargets
    game.matchedDistractors = playerResult.matchedDistractors
    game.status = 'completed'
    game.endTime = new Date()
    game.duration = (game.endTime.getTime() - game.startTime.getTime()) / 1000
    
    await game.save()
    
    res.json({
      success: true,
      result: {
        playerScore: playerResult.score,
        aiScore,
        matchedTargets: playerResult.matchedTargets,
        matchedDistractors: playerResult.matchedDistractors,
        totalTargets: game.targetStrings.length,
        totalDistractors: game.distractorStrings.length,
        won: game.mode === 'battle' ? playerResult.score > aiScore : playerResult.score > 0
      }
    })
  } catch (error) {
    console.error('Error submitting pattern:', error)
    res.status(500).json({ success: false, error: 'Failed to submit pattern' })
  }
})

router.post('/validate', async (req, res) => {
  try {
    const { pattern, targetStrings, distractorStrings } = req.body
    
    if (pattern === undefined || !targetStrings || !distractorStrings) {
      return res.status(400).json({ 
        success: false, 
        error: 'Pattern, targetStrings, and distractorStrings are required' 
      })
    }
    
    const result = await calculateScore(
      pattern,
      targetStrings,
      distractorStrings
    )
    
    res.json({
      success: true,
      result: {
        score: result.score,
        matchedTargets: result.matchedTargets,
        matchedDistractors: result.matchedDistractors,
        isValid: result.isValid,
        error: result.error
      }
    })
  } catch (error) {
    res.json({
      success: true,
      result: {
        score: 0,
        matchedTargets: [],
        matchedDistractors: [],
        isValid: false,
        error: '验证失败'
      }
    })
  }
})

router.get('/history', async (req, res) => {
  try {
    const { playerName, limit = 20 } = req.query
    
    const query = playerName ? { playerName: String(playerName) } : {}
    const games = await Game.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
    
    res.json({
      success: true,
      games: games.map(game => ({
        id: game._id,
        playerName: game.playerName,
        mode: game.mode,
        difficulty: game.difficulty,
        playerScore: game.playerScore,
        aiScore: game.aiScore,
        duration: game.duration,
        status: game.status,
        createdAt: game.createdAt
      }))
    })
  } catch (error) {
    console.error('Error fetching history:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch history' })
  }
})

router.get('/leaderboard', async (req, res) => {
  try {
    const { mode = 'battle', limit = 10 } = req.query
    
    const cachedLeaderboard = await getCachedLeaderboard(String(mode))
    if (cachedLeaderboard) {
      return res.json({
        success: true,
        leaderboard: cachedLeaderboard.slice(0, Number(limit)),
        cached: true
      })
    }
    
    const leaderboard = await Game.aggregate([
      { $match: { mode: String(mode), status: 'completed' } },
      { $group: {
        _id: '$playerName',
        totalScore: { $sum: '$playerScore' },
        gamesPlayed: { $count: {} },
        avgScore: { $avg: '$playerScore' },
        wins: { $sum: { $cond: [{ $gt: ['$playerScore', '$aiScore'] }, 1, 0] } }
      }},
      { $sort: { totalScore: -1 } },
      { $limit: Number(limit) }
    ])
    
    const result = leaderboard.map((entry, index) => ({
      rank: index + 1,
      playerName: entry._id,
      totalScore: entry.totalScore,
      gamesPlayed: entry.gamesPlayed,
      avgScore: Math.round(entry.avgScore),
      wins: entry.wins
    }))
    
    await cacheLeaderboard(String(mode), result)
    
    res.json({
      success: true,
      leaderboard: result,
      cached: false
    })
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch leaderboard' })
  }
})

router.post('/cache/clear', async (req, res) => {
  try {
    await clearPatternCache()
    res.json({ success: true, message: 'Cache cleared successfully' })
  } catch (error) {
    console.error('Error clearing cache:', error)
    res.status(500).json({ success: false, error: 'Failed to clear cache' })
  }
})

router.get('/cache/stats', async (req, res) => {
  try {
    const stats = await getCacheStats()
    res.json({ success: true, stats })
  } catch (error) {
    console.error('Error getting cache stats:', error)
    res.status(500).json({ success: false, error: 'Failed to get cache stats' })
  }
})

router.get('/levels', async (req, res) => {
  try {
    const levels = await Level.find().sort({ difficulty: 1 })
    res.json({ success: true, levels })
  } catch (error) {
    console.error('Error fetching levels:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch levels' })
  }
})

export default router
