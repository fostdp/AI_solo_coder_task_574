import mongoose from '../db/connection.js'

const gameSchema = new mongoose.Schema({
  playerName: {
    type: String,
    required: true,
    trim: true
  },
  mode: {
    type: String,
    required: true,
    enum: ['practice', 'battle', 'learning']
  },
  level: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Level'
  },
  difficulty: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  targetStrings: {
    type: [String],
    required: true
  },
  distractorStrings: {
    type: [String],
    required: true
  },
  playerPattern: String,
  playerScore: {
    type: Number,
    default: 0
  },
  aiScore: {
    type: Number,
    default: 0
  },
  matchedTargets: [String],
  matchedDistractors: [String],
  status: {
    type: String,
    enum: ['playing', 'completed', 'abandoned'],
    default: 'playing'
  },
  duration: Number,
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date
}, {
  timestamps: true
})

export default mongoose.model('Game', gameSchema)
