import { useState } from 'react'
import { useGameStore } from '@/store/gameStore'
import RegexEditor from './RegexEditor'
import StringList from './StringList'
import GameResult from './GameResult'
import LearningMode from './LearningMode'
import { Send, ArrowLeft, Trophy, Target, X } from 'lucide-react'

export default function GameBoard() {
  const {
    targetStrings,
    distractorStrings,
    submitPattern,
    gameStatus,
    resetGame,
    mode,
    playerPattern
  } = useGameStore()

  const [liveMatchedTargets, setLiveMatchedTargets] = useState<string[]>([])
  const [liveMatchedDistractors, setLiveMatchedDistractors] = useState<string[]>([])
  const [currentScore, setCurrentScore] = useState(0)

  const handleValidate = (result: any) => {
    setLiveMatchedTargets(result.matchedTargets || [])
    setLiveMatchedDistractors(result.matchedDistractors || [])
    setCurrentScore(result.score || 0)
  }

  if (mode === 'learning') {
    return (
      <div className="h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <LearningMode />
      </div>
    )
  }

  if (gameStatus === 'completed') {
    return <GameResult />
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-800/50">
        <button
          onClick={resetGame}
          className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </button>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-green-400" />
            <span className="text-green-400 font-bold">
              {liveMatchedTargets.length} / {targetStrings.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <X className="w-5 h-5 text-red-400" />
            <span className="text-red-400 font-bold">
              {liveMatchedDistractors.length} / {distractorStrings.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <span className="text-yellow-400 font-bold text-xl">{currentScore}</span>
          </div>
        </div>

        <button
          onClick={submitPattern}
          disabled={!playerPattern || gameStatus === 'submitting'}
          className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          {gameStatus === 'submitting' ? '提交中...' : '提交答案'}
        </button>
      </div>

      <div className="flex-1 p-6 overflow-hidden">
        <div className="h-full flex flex-col gap-6">
          <RegexEditor onValidate={handleValidate} />

          <div className="flex-1 grid grid-cols-2 gap-6 min-h-0">
            <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
              <StringList
                title="目标字符串 ✓"
                strings={targetStrings}
                matched={liveMatchedTargets}
                type="target"
              />
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
              <StringList
                title="干扰字符串 ✗"
                strings={distractorStrings}
                matched={liveMatchedDistractors}
                type="distractor"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-gray-700 bg-gray-800/30">
        <div className="flex items-center justify-center gap-8 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
            <span>匹配目标 +100分</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-red-500 rounded-full"></span>
            <span>匹配干扰 -50分</span>
          </div>
          {mode === 'battle' && (
            <div className="flex items-center gap-2">
              <span className="text-purple-400">⚔️ 对战模式: 与AI比拼得分</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
