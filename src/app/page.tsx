"use client"

import { usePetStore } from '../state/petStore'
import { StatBar } from '../components/StatBar'
import { ActionPad } from '../components/ActionPad'

export default function Home() {
  const { pet, reset } = usePetStore()

  return (
    <main className="flex min-h-screen flex-col items-center p-8">
      <h1 className="text-3xl font-bold mb-6">Pixel Pet</h1>
      
      <div className="mb-4">
        <p>Species: {pet.species}</p>
        <p>Stage: {pet.stage}</p>
        <p>Status: {pet.isSleeping ? 'Sleeping' : 'Awake'}</p>
      </div>

      <div className="w-full max-w-md mb-6">
        <StatBar label="Hunger" value={pet.hunger} testId="stat-hunger" />
        <StatBar label="Hygiene" value={pet.hygiene} testId="stat-hygiene" />
        <StatBar label="Fun" value={pet.fun} testId="stat-fun" />
        <StatBar label="Energy" value={pet.energy} testId="stat-energy" />
      </div>

      <ActionPad />

      <button 
        className="mt-8 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        onClick={() => reset(Date.now())}
      >
        Reset
      </button>
    </main>
  )
}
