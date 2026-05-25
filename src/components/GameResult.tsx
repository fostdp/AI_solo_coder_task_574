import { useGameStore } from '@/store/gameStore'
import { Trophy, RotateCcw, Home, Crown, Bot, User } from 'lucide-react'

export default function GameResult() {
  const {
    playerScore,
    aiScore,
    mode,
    matchedTargets,
    matchedDistractors,
    targetStrings,
    distractorStrings,
    elapsedTime,
    resetGame
  } = useGameStore()

  const isWinner = mode === 'battle' ? playerScore > aiScore : playerScore > 0

  return (
    <div className="h-full flex items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          {isWinner ? (
            <div className="relative inline-block">
              <Trophy className="w-24 h-24 text-yellow-400 mx-auto animate-bounce" />
              <Crown className="w-12 h-12 text-yellow-300 absolute -top-4 -right-4 animate-pulse" />
            </div>
          ) : (
            <Bot className="w-24 h-24 text-gray-500 mx-auto" />
          )}
          
          <h1 className={`text-4xl font-bold mt-6 ${
            isWinner 
              ? 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500'
              : 'text-gray-400'
          }`}>
            {isWinner ? '胜利！' : '再接再厉'}
          </h1>
          
          <p className="text-gray-400 mt-2">
            用时: {elapsedTime.toFixed(1)} 秒
          </p>
        </div>

        {mode === 'battle' && (
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/30 rounded-xl p-6 border border-blue-700/50">
              <div className="flex items-center gap-3 mb-4">
                <User className="w-8 h-8 text-blue-400" />
                <span className="text-xl font-bold text-blue-300">你</span>
              </div>
              <div className="text-5xl font-bold text-blue-400">{playerScore}</div>
            </div>
            <div className="bg-gradient-to-br from-red-900/30 to-red-800/30 rounded-xl p-6 border border-red-700/50">
              <div className="flex items-center gap-3 mb-4">
                <Bot className="w-8 h-8 text-red-400" />
                <span className="text-xl font-bold text-red-300">AI</span>
              </div>
              <div className="text-5xl font-bold text-red-400">{aiScore}</div>
            </div>
          </div>
        )}

        {mode !== 'battle' && (
          <div className="text-center mb-8">
            <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
              {playerScore}
            </div>
            <div className="text-gray-400 mt-2">最终得分</div>
          </div>
        )}

        <div className="bg-gray-800/50 rounded-xl p-6 mb-8 border border-gray-700">
          <h3 className="text-lg font-bold text-gray-300 mb-4">统计详情</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 bg-green-900/20 rounded-lg border border-green-700/30">
              <span className="text-green-400">正确匹配</span>
              <span className="text-green-300 font-bold">
                {matchedTargets.length} / {targetStrings.length}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-900/20 rounded-lg border border-red-700/30">
              <span className="text-red-400">错误匹配</span>
              <span className="text-red-300 font-bold">
                {matchedDistractors.length} / {distractorStrings.length}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-900/20 rounded-lg border border-green-700/30">
              <span className="text-green-400">正确得分</span>
              <span className="text-green-300 font-bold">
                +{matchedTargets.length * 100}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-900/20 rounded-lg border border-red-700/30">
              <span className="text-red-400">扣分</span>
              <span className="text-red-300 font-bold">
                -{matchedDistractors.length * 50}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={resetGame}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            再来一局
          </button>
          <button
            onClick={resetGame}
            className="flex items-center gap-2 px-6 py-3 bg-gray-700 text-gray-300 font-bold rounded-xl hover:bg-gray-600 transition-all"
          >
            <Home className="w-5 h-5" />
            返回首页
          </button>
        </div>
      </div>
    </div>
  )
}
