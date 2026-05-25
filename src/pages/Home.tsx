import { useGameStore } from '@/store/gameStore'
import GameSetup from '@/components/GameSetup'
import GameBoard from '@/components/GameBoard'

export default function Home() {
  const { gameStatus } = useGameStore()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {gameStatus === 'idle' ? <GameSetup /> : <GameBoard />}
    </div>
  )
}
