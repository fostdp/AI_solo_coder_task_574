import { useGameStore } from '@/store/gameStore'
import { Play, Sword, BookOpen } from 'lucide-react'

const categories = [
  { value: 'word', label: '单词' },
  { value: 'email', label: '邮箱' },
  { value: 'phone', label: '手机号' },
  { value: 'url', label: '网址' },
  { value: 'date', label: '日期' },
  { value: 'number', label: '数字' }
]

const modes = [
  { value: 'practice', label: '练习模式', icon: BookOpen, description: '无压力练习正则表达式' },
  { value: 'battle', label: '对战模式', icon: Sword, description: '与AI对手一决高下' },
  { value: 'learning', label: '学习模式', icon: BookOpen, description: '学习正则表达式解析' }
]

export default function GameSetup() {
  const { 
    playerName, setPlayerName, 
    mode, setMode, 
    difficulty, setDifficulty,
    category, setCategory,
    startGame,
    gameStatus
  } = useGameStore()

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 mb-2">
          正则对战
        </h1>
        <p className="text-gray-400">编写正则表达式，匹配目标字符串，挑战最高分！</p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            玩家名称
          </label>
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="输入你的名字"
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">
            游戏模式
          </label>
          <div className="grid grid-cols-3 gap-3">
            {modes.map((m) => {
              const Icon = m.icon
              const isSelected = mode === m.value
              return (
                <button
                  key={m.value}
                  onClick={() => setMode(m.value as any)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    isSelected
                      ? 'border-purple-500 bg-purple-900/30 text-purple-300'
                      : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <Icon className="w-6 h-6 mx-auto mb-2" />
                  <div className="text-sm font-medium">{m.label}</div>
                  <div className="text-xs mt-1 opacity-70">{m.description}</div>
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            难度等级: <span className="text-purple-400">{difficulty}</span>
          </label>
          <input
            type="range"
            min="1"
            max="10"
            value={difficulty}
            onChange={(e) => setDifficulty(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>简单</span>
            <span>困难</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            字符串类别
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.value}
                onClick={() => setCategory(c.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  category === c.value
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={startGame}
          disabled={gameStatus !== 'idle'}
          className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-lg rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5" />
          开始游戏
        </button>
      </div>
    </div>
  )
}
