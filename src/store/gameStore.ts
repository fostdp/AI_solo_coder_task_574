import { create } from 'zustand'

interface GameState {
  gameId: string | null
  playerName: string
  mode: 'practice' | 'battle' | 'learning'
  difficulty: number
  category: string
  targetStrings: string[]
  distractorStrings: string[]
  playerPattern: string
  playerScore: number
  aiScore: number
  matchedTargets: string[]
  matchedDistractors: string[]
  gameStatus: 'idle' | 'playing' | 'submitting' | 'completed'
  error: string | null
  history: any[]
  leaderboard: any[]
  startTime: number | null
  elapsedTime: number
  
  setPlayerName: (name: string) => void
  setMode: (mode: 'practice' | 'battle' | 'learning') => void
  setDifficulty: (difficulty: number) => void
  setCategory: (category: string) => void
  setPlayerPattern: (pattern: string) => void
  startGame: () => Promise<void>
  submitPattern: () => Promise<void>
  validatePattern: (pattern: string) => Promise<{
    score: number
    matchedTargets: string[]
    matchedDistractors: string[]
    isValid: boolean
  }>
  fetchHistory: () => Promise<void>
  fetchLeaderboard: () => Promise<void>
  resetGame: () => void
}

const API_BASE = '/api/game'

export const useGameStore = create<GameState>((set, get) => ({
  gameId: null,
  playerName: '',
  mode: 'practice',
  difficulty: 5,
  category: 'word',
  targetStrings: [],
  distractorStrings: [],
  playerPattern: '',
  playerScore: 0,
  aiScore: 0,
  matchedTargets: [],
  matchedDistractors: [],
  gameStatus: 'idle',
  error: null,
  history: [],
  leaderboard: [],
  startTime: null,
  elapsedTime: 0,

  setPlayerName: (name) => set({ playerName: name }),
  setMode: (mode) => set({ mode }),
  setDifficulty: (difficulty) => set({ difficulty }),
  setCategory: (category) => set({ category }),
  setPlayerPattern: (pattern) => set({ playerPattern: pattern }),

  startGame: async () => {
    const { playerName, mode, difficulty, category } = get()
    set({ gameStatus: 'playing', error: null, startTime: Date.now() })
    
    try {
      const response = await fetch(API_BASE + '/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: playerName || 'Anonymous', mode, difficulty, category })
      })
      
      const data = await response.json()
      if (data.success) {
        set({
          gameId: data.game.id,
          targetStrings: data.game.targetStrings,
          distractorStrings: data.game.distractorStrings,
          playerPattern: '',
          playerScore: 0,
          aiScore: 0,
          matchedTargets: [],
          matchedDistractors: []
        })
      } else {
        set({ error: data.error, gameStatus: 'idle' })
      }
    } catch (error) {
      set({ error: 'Failed to start game', gameStatus: 'idle' })
    }
  },

  submitPattern: async () => {
    const { gameId, playerPattern } = get()
    set({ gameStatus: 'submitting' })
    
    try {
      const response = await fetch(API_BASE + '/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId, pattern: playerPattern })
      })
      
      const data = await response.json()
      if (data.success) {
        set({
          playerScore: data.result.playerScore,
          aiScore: data.result.aiScore,
          matchedTargets: data.result.matchedTargets,
          matchedDistractors: data.result.matchedDistractors,
          gameStatus: 'completed',
          elapsedTime: (Date.now() - (get().startTime || Date.now())) / 1000
        })
      } else {
        set({ error: data.error, gameStatus: 'playing' })
      }
    } catch (error) {
      set({ error: 'Failed to submit pattern', gameStatus: 'playing' })
    }
  },

  validatePattern: async (pattern) => {
    const { targetStrings, distractorStrings } = get()
    
    try {
      const response = await fetch(API_BASE + '/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pattern, targetStrings, distractorStrings })
      })
      
      const data = await response.json()
      if (data.success) {
        return data.result
      }
      return { score: 0, matchedTargets: [], matchedDistractors: [], isValid: false }
    } catch (error) {
      return { score: 0, matchedTargets: [], matchedDistractors: [], isValid: false }
    }
  },

  fetchHistory: async () => {
    try {
      const response = await fetch(API_BASE + '/history')
      const data = await response.json()
      if (data.success) {
        set({ history: data.games })
      }
    } catch (error) {
      console.error('Failed to fetch history:', error)
    }
  },

  fetchLeaderboard: async () => {
    try {
      const response = await fetch(API_BASE + '/leaderboard')
      const data = await response.json()
      if (data.success) {
        set({ leaderboard: data.leaderboard })
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error)
    }
  },

  resetGame: () => set({
    gameId: null,
    targetStrings: [],
    distractorStrings: [],
    playerPattern: '',
    playerScore: 0,
    aiScore: 0,
    matchedTargets: [],
    matchedDistractors: [],
    gameStatus: 'idle',
    error: null,
    startTime: null,
    elapsedTime: 0
  })
}))
