import { useState, useEffect } from 'react'
import { BookOpen, ChevronRight, Lightbulb, Info } from 'lucide-react'

const regexLessons = [
  {
    id: 1,
    title: '基础字符匹配',
    description: '学习如何匹配普通字符',
    pattern: 'hello',
    explanation: '正则表达式 "hello" 精确匹配字符串 "hello"',
    examples: [
      { text: 'hello world', matches: ['hello'] },
      { text: 'say hello', matches: ['hello'] },
      { text: 'hi there', matches: [] }
    ],
    tips: ['普通字符直接匹配', '区分大小写', '匹配所有出现位置']
  },
  {
    id: 2,
    title: '锚点 - 开头和结尾',
    description: '使用 ^ 和 $ 匹配字符串开头和结尾',
    pattern: '^start.*end$',
    explanation: '^ 匹配开头，$ 匹配结尾，.* 匹配任意字符',
    examples: [
      { text: 'start here end', matches: ['start here end'] },
      { text: 'start and end', matches: ['start and end'] },
      { text: 'not start', matches: [] }
    ],
    tips: ['^ 必须放在模式开头', '$ 必须放在模式结尾', '可以组合使用']
  },
  {
    id: 3,
    title: '字符类',
    description: '使用 [] 匹配一组字符中的任意一个',
    pattern: '[aeiou]',
    explanation: '匹配任意一个元音字母',
    examples: [
      { text: 'hello world', matches: ['e', 'o', 'o'] },
      { text: 'apple', matches: ['a', 'e'] },
      { text: 'xyz', matches: [] }
    ],
    tips: ['[abc] 匹配 a、b 或 c', '[a-z] 匹配任意小写字母', '[^abc] 匹配非 a、b、c 的字符']
  },
  {
    id: 4,
    title: '量词',
    description: '使用 +、*、? 控制匹配次数',
    pattern: 'ab*c',
    explanation: '匹配 ac、abc、abbc、abbbc 等',
    examples: [
      { text: 'ac abc abbc', matches: ['ac', 'abc', 'abbc'] },
      { text: 'axc', matches: [] },
      { text: 'abbbbbc', matches: ['abbbbbc'] }
    ],
    tips: ['* 匹配 0 次或多次', '+ 匹配 1 次或多次', '? 匹配 0 次或 1 次']
  },
  {
    id: 5,
    title: '转义字符',
    description: '使用 \\ 匹配特殊字符',
    pattern: '\\.',
    explanation: '匹配句点字符 .',
    examples: [
      { text: 'hello.world', matches: ['.'] },
      { text: 'a.b.c', matches: ['.', '.'] },
      { text: 'hello', matches: [] }
    ],
    tips: ['\\d 匹配数字', '\\w 匹配单词字符', '\\s 匹配空白字符']
  }
]

export default function LearningMode() {
  const [currentLesson, setCurrentLesson] = useState(0)
  const [testPattern, setTestPattern] = useState('')
  const [testResults, setTestResults] = useState<{ text: string; matches: string[] }[]>([])

  const lesson = regexLessons[currentLesson]

  useEffect(() => {
    if (testPattern) {
      try {
        const regex = new RegExp(testPattern, 'g')
        const results = lesson.examples.map(example => {
          const matches = example.text.match(regex) || []
          return { text: example.text, matches }
        })
        setTestResults(results)
      } catch (e) {
        setTestResults([])
      }
    } else {
      setTestResults([])
    }
  }, [testPattern, currentLesson, lesson.examples])

  const highlightMatches = (text: string, matches: string[]) => {
    if (matches.length === 0) return text
    
    let result = text
    matches.forEach(match => {
      const highlighted = `<span class="bg-yellow-500/30 text-yellow-300 px-1 rounded">${match}</span>`
      result = result.replace(new RegExp(match, 'g'), highlighted)
    })
    return result
  }

  return (
    <div className="h-full flex flex-col p-6">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="w-8 h-8 text-purple-400" />
        <h2 className="text-2xl font-bold text-white">学习模式</h2>
      </div>

      <div className="flex gap-2 mb-6">
        {regexLessons.map((l, index) => (
          <button
            key={l.id}
            onClick={() => setCurrentLesson(index)}
            className={`w-10 h-10 rounded-full font-bold transition-all ${
              index === currentLesson
                ? 'bg-purple-600 text-white'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
          >
            {index + 1}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 flex-1 min-h-0">
        <div className="space-y-6 overflow-y-auto">
          <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-2">{lesson.title}</h3>
            <p className="text-gray-400 mb-4">{lesson.description}</p>
            
            <div className="bg-gray-900 rounded-lg p-4 mb-4">
              <div className="text-sm text-gray-500 mb-1">模式</div>
              <code className="text-xl text-purple-400 font-mono">{lesson.pattern}</code>
            </div>

            <div className="bg-blue-900/20 rounded-lg p-4 border border-blue-700/30">
              <div className="flex items-start gap-2">
                <Info className="w-5 h-5 text-blue-400 mt-0.5" />
                <p className="text-blue-300">{lesson.explanation}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-400" />
              学习提示
            </h4>
            <ul className="space-y-2">
              {lesson.tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2 text-gray-300">
                  <ChevronRight className="w-4 h-4 text-green-400 mt-1 flex-shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-6 overflow-y-auto">
          <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <h4 className="font-bold text-white mb-4">示例匹配</h4>
            <div className="space-y-3">
              {lesson.examples.map((example, index) => (
                <div key={index} className="bg-gray-900 rounded-lg p-4">
                  <div 
                    className="font-mono text-gray-300"
                    dangerouslySetInnerHTML={{
                      __html: highlightMatches(example.text, example.matches)
                    }}
                  />
                  <div className="text-xs text-gray-500 mt-2">
                    匹配: {example.matches.length > 0 ? example.matches.join(', ') : '无'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <h4 className="font-bold text-white mb-4">试试看</h4>
            <input
              type="text"
              value={testPattern}
              onChange={(e) => setTestPattern(e.target.value)}
              placeholder="输入正则表达式测试..."
              className="w-full px-4 py-3 bg-gray-900 border border-gray-600 rounded-lg text-white font-mono placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 mb-4"
            />
            {testResults.length > 0 && (
              <div className="space-y-3">
                {testResults.map((result, index) => (
                  <div key={index} className="bg-gray-900 rounded-lg p-4">
                    <div 
                      className="font-mono text-gray-300"
                      dangerouslySetInnerHTML={{
                        __html: highlightMatches(result.text, result.matches)
                      }}
                    />
                    <div className="text-xs text-gray-500 mt-2">
                      匹配: {result.matches.length > 0 ? result.matches.join(', ') : '无'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
