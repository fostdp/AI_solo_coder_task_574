import { CheckCircle, XCircle, Circle } from 'lucide-react'

interface StringListProps {
  title: string
  strings: string[]
  matched: string[]
  type: 'target' | 'distractor'
}

export default function StringList({ title, strings, matched, type }: StringListProps) {
  const getStatus = (str: string) => {
    const isMatched = matched.includes(str)
    if (type === 'target') {
      return isMatched ? 'correct' : 'pending'
    }
    return isMatched ? 'wrong' : 'pending'
  }

  const getStyles = (status: string) => {
    switch (status) {
      case 'correct':
        return 'bg-green-900/30 border-green-500 text-green-300'
      case 'wrong':
        return 'bg-red-900/30 border-red-500 text-red-300'
      default:
        return 'bg-gray-800 border-gray-600 text-gray-300'
    }
  }

  const getIcon = (status: string) => {
    switch (status) {
      case 'correct':
        return <CheckCircle className="w-4 h-4 text-green-400" />
      case 'wrong':
        return <XCircle className="w-4 h-4 text-red-400" />
      default:
        return <Circle className="w-4 h-4 text-gray-500" />
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className={`text-lg font-bold ${type === 'target' ? 'text-green-400' : 'text-red-400'}`}>
          {title}
        </h3>
        <span className="text-sm text-gray-400">
          {matched.length} / {strings.length}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {strings.map((str, index) => {
          const status = getStatus(str)
          return (
            <div
              key={index}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg border transition-all duration-200 ${getStyles(status)}`}
            >
              {getIcon(status)}
              <code className="flex-1 text-sm font-mono truncate">{str}</code>
            </div>
          )
        })}
      </div>
    </div>
  )
}
