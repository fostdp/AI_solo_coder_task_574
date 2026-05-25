import mongoose from '../db/connection.js'

const levelSchema = new mongoose.Schema({
  difficulty: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  targetStrings: {
    type: [String],
    required: true,
    validate: [(val: string[]) => val.length >= 3, 'At least 3 target strings required']
  },
  category: {
    type: String,
    required: true,
    enum: ['email', 'phone', 'url', 'date', 'number', 'word', 'custom']
  },
  description: {
    type: String,
    required: true
  },
  hint: String,
  expectedPattern: String
}, {
  timestamps: true
})

export default mongoose.model('Level', levelSchema)
