import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import { useGameStore } from '@/store/gameStore'

interface RegexEditorProps {
  onValidate?: (result: {
    score: number
    matchedTargets: string[]
    matchedDistractors: string[]
    isValid: boolean
  }) => void
}

export default function RegexEditor({ onValidate }: RegexEditorProps) {
  const { playerPattern, setPlayerPattern, validatePattern, gameStatus } = useGameStore()
  const [localPattern, setLocalPattern] = useState(playerPattern)

  useEffect(() => {
    setLocalPattern(playerPattern)
  }, [playerPattern])

  const handleChange = (value: string | undefined) => {
    const pattern = value || ''
    setLocalPattern(pattern)
    setPlayerPattern(pattern)
    
    if (pattern && gameStatus === 'playing') {
      validatePattern(pattern).then(result => {
        onValidate?.(result)
      })
    }
  }

  return (
    <div className="w-full h-64 border-2 border-gray-700 rounded-lg overflow-hidden bg-gray-900">
      <div className="bg-gray-800 px-4 py-2 flex items-center justify-between border-b border-gray-700">
        <span className="text-gray-300 text-sm font-mono">正则表达式</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">/pattern/</span>
        </div>
      </div>
      <Editor
        height="calc(100% - 42px)"
        defaultLanguage="regex"
        value={localPattern}
        onChange={handleChange}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          lineNumbers: 'off',
          folding: false,
          lineDecorationsWidth: 0,
          lineNumbersMinChars: 0,
          fontSize: 16,
          fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
          automaticLayout: true,
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          padding: { top: 8, bottom: 8 }
        }}
      />
    </div>
  )
}
