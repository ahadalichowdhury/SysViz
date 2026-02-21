import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

interface Process {
  id: number
  name: string
  color: string
  holds: string | null    // resource currently held
  wants: string | null    // resource being requested
  state: 'running' | 'waiting' | 'deadlocked'
}

const DeadlockSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [processes, setProcesses] = useState<Process[]>([
    { id: 1, name: 'Process A', color: '#00d4ff', holds: 'R1', wants: null, state: 'running' },
    { id: 2, name: 'Process B', color: '#8b5cf6', holds: 'R2', wants: null, state: 'running' },
  ])
  const [deadlocked, setDeadlocked] = useState(false)
  const [step, setStep] = useState(0)
  const [log, setLog] = useState<string[]>(['Simulation started. Each process holds one resource.'])
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const addLog = (msg: string) => setLog((prev) => [...prev.slice(-7), msg])

  const STEPS = [
    () => {
      addLog('🔵 Process A holds R1, wants R2...')
      addLog('🟣 Process B holds R2, wants R1...')
      setProcesses((prev) => prev.map((p) => ({ ...p, wants: p.id === 1 ? 'R2' : 'R1', state: 'waiting' as const })))
    },
    () => {
      addLog('⚠️ Circular wait detected!')
      addLog('A→R2 (held by B) | B→R1 (held by A)')
      setProcesses((prev) => prev.map((p) => ({ ...p, state: 'deadlocked' as const })))
      setDeadlocked(true)
    },
  ]

  useEffect(() => {
    if (isPlaying && step < STEPS.length) {
      timerRef.current = setInterval(() => {
        if (step < STEPS.length) {
          STEPS[step]()
          setStep((s) => s + 1)
        } else {
          clearInterval(timerRef.current)
        }
      }, 2000 / speed)
    }
    return () => clearInterval(timerRef.current)
  }, [isPlaying, step, speed])

  const resolve = () => {
    addLog('🔧 OS detects deadlock via resource allocation graph')
    addLog('💀 Terminating Process B (victim selection)')
    setProcesses((prev) => prev.map((p) =>
      p.id === 2 ? { ...p, holds: null, wants: null, state: 'running' as const, name: 'Process B (terminated)' }
        : { ...p, holds: 'R1', wants: null, state: 'running' as const }
    ))
    setDeadlocked(false)
    addLog('✅ Process A can now proceed with R1 + R2')
  }

  const getResourceColor = (r: string) => r === 'R1' ? '#00d4ff' : '#8b5cf6'

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 3 · Threads & Concurrency</div>
        <h1 className="section-title">Deadlock Simulation</h1>
        <p className="section-subtitle">Watch processes deadlock when they form a circular wait. Then see how the OS detects and resolves it.</p>
      </div>

      <SimControls onReset={() => {
        setProcesses([
          { id: 1, name: 'Process A', color: '#00d4ff', holds: 'R1', wants: null, state: 'running' },
          { id: 2, name: 'Process B', color: '#8b5cf6', holds: 'R2', wants: null, state: 'running' },
        ])
        setDeadlocked(false)
        setStep(0)
        setLog(['Simulation reset.'])
      }} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        {deadlocked && (
          <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '2px solid rgba(239,68,68,0.5)', borderRadius: 10, marginBottom: 16, textAlign: 'center', animation: 'pulse-glow 1s infinite' }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent-red)' }}>🔴 DEADLOCK DETECTED</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Circular wait: A→R2→B→R1→A</div>
          </div>
        )}

        {/* Visual resource allocation graph */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 60, alignItems: 'center', marginBottom: 32, padding: '24px', background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border-subtle)' }}>
          {/* Process A */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: `${processes[0].color}20`, border: `3px solid ${processes[0].state === 'deadlocked' ? '#ef4444' : processes[0].color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', boxShadow: processes[0].state === 'deadlocked' ? '0 0 20px rgba(239,68,68,0.4)' : `0 0 16px ${processes[0].color}40`, margin: '0 auto 8px' }}>
              <span style={{ fontSize: 20 }}>🔵</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: 13, color: processes[0].color }}>{processes[0].name}</div>
            <span className={`badge ${processes[0].state === 'deadlocked' ? 'badge-red' : processes[0].state === 'waiting' ? 'badge-yellow' : 'badge-green'}`} style={{ marginTop: 4 }}>
              {processes[0].state.toUpperCase()}
            </span>
          </div>

          {/* Resources in the middle with arrows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
            {['R1', 'R2'].map((r) => {
              const holder = processes.find((p) => p.holds === r)
              const waiter = processes.find((p) => p.wants === r)
              return (
                <div key={r} style={{ textAlign: 'center' }}>
                  <div style={{ width: 60, height: 40, borderRadius: 6, background: `${getResourceColor(r)}20`, border: `2px solid ${deadlocked ? '#ef4444' : getResourceColor(r)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', boxShadow: `0 0 12px ${getResourceColor(r)}40` }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: deadlocked ? '#ef4444' : getResourceColor(r) }}>{r}</span>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                    held by {holder?.name?.split(' ')[1] || '—'}
                  </div>
                  {waiter && (
                    <div style={{ fontSize: 10, color: 'var(--accent-yellow)', animation: 'blink 0.8s infinite' }}>
                      ← {waiter.name?.split(' ')[1]} wants
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Process B */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: `${processes[1].color}20`, border: `3px solid ${processes[1].state === 'deadlocked' ? '#ef4444' : processes[1].color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', boxShadow: processes[1].state === 'deadlocked' ? '0 0 20px rgba(239,68,68,0.4)' : `0 0 16px ${processes[1].color}40`, margin: '0 auto 8px' }}>
              <span style={{ fontSize: 20 }}>🟣</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: 13, color: processes[1].color }}>{processes[1].name}</div>
            <span className={`badge ${processes[1].state === 'deadlocked' ? 'badge-red' : processes[1].state === 'waiting' ? 'badge-yellow' : 'badge-green'}`} style={{ marginTop: 4 }}>
              {processes[1].state.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Coffman Conditions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
          {[
            { name: 'Mutual Exclusion', met: true, icon: '🔒' },
            { name: 'Hold and Wait', met: step >= 1, icon: '🤲' },
            { name: 'No Preemption', met: true, icon: '🚫' },
            { name: 'Circular Wait', met: step >= 2, icon: '🔄' },
          ].map((c) => (
            <div key={c.name} style={{ padding: '10px 12px', background: c.met ? 'rgba(239,68,68,0.08)' : 'var(--bg-card)', border: `1px solid ${c.met ? 'rgba(239,68,68,0.4)' : 'var(--border-subtle)'}`, borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{c.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: c.met ? 'var(--accent-red)' : 'var(--text-muted)' }}>{c.name}</div>
              <div style={{ fontSize: 10, color: c.met ? 'var(--accent-red)' : 'var(--border-subtle)' }}>{c.met ? '✓ MET' : 'not met'}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'start' }}>
          <div style={{ background: '#050810', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 12, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
            {log.map((l, i) => (
              <div key={i} style={{ color: l.includes('🔧') || l.includes('✅') ? 'var(--accent-green)' : l.includes('⚠️') || l.includes('🔴') ? 'var(--accent-red)' : l.includes('💀') ? 'var(--accent-orange)' : 'var(--text-secondary)', marginBottom: 3 }}>
                {l}
              </div>
            ))}
          </div>

          {deadlocked && (
            <button
              id="deadlock-resolve-btn"
              onClick={resolve}
              style={{ padding: '12px 16px', borderRadius: 8, border: '2px solid var(--accent-green)', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-green)', cursor: 'pointer', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}
            >
              🔧 Resolve Deadlock
            </button>
          )}
        </div>

        <ExplanationPanel
          title="4 Coffman Conditions for Deadlock"
          color="var(--accent-red)"
          text={<>A deadlock requires <em>all four</em> Coffman conditions simultaneously: (1) <strong>Mutual exclusion</strong> — resources can't be shared; (2) <strong>Hold and wait</strong> — processes hold resources while requesting more; (3) <strong>No preemption</strong> — resources can't be forcibly taken; (4) <strong>Circular wait</strong> — processes form a cycle of dependencies. Prevention removes any one condition.</>}
        />
      </div>
    </div>
  )
}

export default DeadlockSim
