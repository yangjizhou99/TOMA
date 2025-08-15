"use client"

import { usePetStore } from '../state/petStore'

export function ActionPad() {
  const { feed, wash, play, toggleSleep, pet } = usePetStore()

  return (
    <div className="grid grid-cols-2 gap-2 mt-4">
      <button
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        aria-label="Feed"
        data-testid="btn-feed"
        onClick={() => feed(Date.now())}
      >
        Feed
      </button>
      <button
        className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        aria-label="Wash"
        data-testid="btn-wash"
        onClick={() => wash(Date.now())}
      >
        Wash
      </button>
      <button
        className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
        aria-label="Play"
        data-testid="btn-play"
        onClick={() => play(Date.now())}
      >
        Play
      </button>
      <button
        className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
        aria-label={pet.isSleeping ? 'Wake' : 'Sleep'}
        data-testid="btn-sleep"
        onClick={() => toggleSleep(Date.now())}
      >
        {pet.isSleeping ? 'Wake' : 'Sleep'}
      </button>
    </div>
  )
}
