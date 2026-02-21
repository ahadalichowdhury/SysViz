import React, { useState } from 'react'
import HomePage from './components/HomePage'
import Journey from './components/Journey'
import Sidebar from './components/Sidebar'

// Phase 1
import AluSim from './components/simulations/AluSim'
import CpuAnatomySim from './components/simulations/CpuAnatomySim'
import CpuCycleSim from './components/simulations/CpuCycleSim'
import MemorySystemSim from './components/simulations/MemorySystemSim'
import ProgramRunSim from './components/simulations/ProgramRunSim'
import RegistersSim from './components/simulations/RegistersSim'

// Phase 2
import HeapAllocSim from './components/simulations/HeapAllocSim'
import MemoryLayoutSim from './components/simulations/MemoryLayoutSim'
import ProcessLifecycleSim from './components/simulations/ProcessLifecycleSim'
import StackFrameSim from './components/simulations/StackFrameSim'

// Phase 3
import ContextSwitchSim from './components/simulations/ContextSwitchSim'
import DeadlockSim from './components/simulations/DeadlockSim'
import MutexSim from './components/simulations/MutexSim'
import ThreadsVsProcessSim from './components/simulations/ThreadsVsProcessSim'

// Phase 4
import CpuSchedulingSim from './components/simulations/CpuSchedulingSim'
import SystemCallsSim from './components/simulations/SystemCallsSim'
import VirtualMemorySim from './components/simulations/VirtualMemorySim'

// Phase 5
import CacheCoherenceSim from './components/simulations/CacheCoherenceSim'
import GoRuntimeSim from './components/simulations/GoRuntimeSim'
import MulticoreSim from './components/simulations/MulticoreSim'

import { useSimStore } from './store/simStore'

const SIM_MAP: Record<string, React.FC> = {
  'cpu-anatomy': CpuAnatomySim,
  'cpu-cycle': CpuCycleSim,
  'alu': AluSim,
  'registers': RegistersSim,
  'memory-system': MemorySystemSim,
  'program-run': ProgramRunSim,
  'process-lifecycle': ProcessLifecycleSim,
  'memory-layout': MemoryLayoutSim,
  'stack-frames': StackFrameSim,
  'heap-alloc': HeapAllocSim,
  'threads-vs-process': ThreadsVsProcessSim,
  'context-switch': ContextSwitchSim,
  'race-condition': MutexSim,
  'mutex-semaphore': MutexSim,
  'deadlock': DeadlockSim,
  'cpu-scheduling': CpuSchedulingSim,
  'system-calls': SystemCallsSim,
  'virtual-memory': VirtualMemorySim,
  'multicore': MulticoreSim,
  'cache-coherence': CacheCoherenceSim,
  'go-runtime': GoRuntimeSim,
}

function App() {
  const [activeTopicId, setActiveTopicId] = useState<string>('home')
  const [journeyOpen, setJourneyOpen] = useState(false)
  const { reset } = useSimStore()

  const handleTopicSelect = (id: string) => {
    reset()
    setActiveTopicId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const SimComponent = SIM_MAP[activeTopicId]

  return (
    <div className="app-layout">
      {/* Animated background orbs */}
      <div className="animated-bg">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
      </div>

      <Sidebar activeTopicId={activeTopicId} onTopicSelect={handleTopicSelect} />

      <main className="main-content" style={{ position: 'relative', zIndex: 1 }}>
        {activeTopicId === 'home' ? (
          <HomePage onTopicSelect={handleTopicSelect} onStartJourney={() => setJourneyOpen(true)} />
        ) : SimComponent ? (
          <div style={{ padding: '32px 40px', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
            <SimComponent />
          </div>
        ) : (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🚧</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Coming Soon</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 15 }}>This simulation is being built. Check back soon!</div>
            <button onClick={() => setActiveTopicId('home')} style={{ marginTop: 20, padding: '10px 24px', borderRadius: 8, background: 'var(--bg-card)', border: '1px solid var(--border-glow)', color: 'var(--accent-cyan)', cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>
              ← Back to Home
            </button>
          </div>
        )}
      </main>

      {/* Journey full-screen overlay */}
      {journeyOpen && (
        <Journey
          onOpenSim={(id) => { handleTopicSelect(id) }}
          onClose={() => setJourneyOpen(false)}
        />
      )}
    </div>
  )
}

export default App
