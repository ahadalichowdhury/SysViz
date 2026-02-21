import { create } from 'zustand'

export type SimulationSpeed = 0.5 | 1 | 2 | 4

interface SimStore {
  isPlaying: boolean
  speed: SimulationSpeed
  step: number
  play: () => void
  pause: () => void
  togglePlay: () => void
  nextStep: () => void
  reset: () => void
  setSpeed: (s: SimulationSpeed) => void
}

export const useSimStore = create<SimStore>((set) => ({
  isPlaying: false,
  speed: 1,
  step: 0,
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  nextStep: () => set((s) => ({ step: s.step + 1, isPlaying: false })),
  reset: () => set({ isPlaying: false, step: 0 }),
  setSpeed: (speed) => set({ speed }),
}))
