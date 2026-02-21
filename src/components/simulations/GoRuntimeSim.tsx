import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

interface Goroutine {
  id: number
  name: string
  state: 'running' | 'runnable' | 'blocked' | 'dead'
  p: number | null   // P (processor) currently on
  color: string
  work: number       // 0-100 progress
}

const GoRuntimeSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const NUM_P = 3

  const [goroutines, setGoroutines] = useState<Goroutine[]>([
    { id: 1, name: 'G1 (http handler)', state: 'running', p: 0, color: '#00d4ff', work: 20 },
    { id: 2, name: 'G2 (db query)', state: 'blocked', p: null, color: '#8b5cf6', work: 45 },
    { id: 3, name: 'G3 (worker)', state: 'running', p: 1, color: '#10b981', work: 10 },
    { id: 4, name: 'G4 (timer)', state: 'runnable', p: null, color: '#f59e0b', work: 0 },
    { id: 5, name: 'G5 (goroutine)', state: 'runnable', p: null, color: '#ec4899', work: 0 },
    { id: 6, name: 'G6 (writer)', state: 'running', p: 2, color: '#f97316', work: 70 },
  ])

  const [gcRunning, setGcRunning] = useState(false)
  const [gcPhase, setGcPhase] = useState<string>('')
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  useEffect(() => {
    if (!isPlaying) return

    timerRef.current = setInterval(() => {
      setGoroutines((prev) => {
        const updated = prev.map((g) => ({ ...g }))

        updated.forEach((g) => {
          if (g.state === 'running' && g.p !== null) {
            g.work = Math.min(g.work + Math.random() * 12, 100)
            // Potentially block (I/O simulation)
            if (Math.random() > 0.85) {
              g.state = 'blocked'
              g.p = null
            }
          } else if (g.state === 'blocked') {
            // Can become runnable
            if (Math.random() > 0.6) g.state = 'runnable'
          } else if (g.state === 'runnable') {
            // Find an idle P
            const usedPs = updated.filter((x) => x.state === 'running').map((x) => x.p)
            for (let p = 0; p < NUM_P; p++) {
              if (!usedPs.includes(p)) {
                g.state = 'running'
                g.p = p
                break
              }
            }
          }
        })

        return updated
      })

      // Random GC trigger
      if (Math.random() > 0.95 && !gcRunning) {
        setGcRunning(true)
        setGcPhase('Mark Start (STW)')
        setTimeout(() => setGcPhase('Mark (concurrent)'), 400 / speed)
        setTimeout(() => setGcPhase('Mark Termination (STW)'), 800 / speed)
        setTimeout(() => setGcPhase('Sweep (concurrent)'), 1200 / speed)
        setTimeout(() => { setGcRunning(false); setGcPhase('') }, 1600 / speed)
      }
    }, 600 / speed)

    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed, gcRunning])

  const getStateColor = (s: Goroutine['state']) =>
    ({ running: '#10b981', runnable: '#3b82f6', blocked: '#f59e0b', dead: '#6b7280' })[s]

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 5 · Advanced Concepts</div>
        <h1 className="section-title">Go Runtime: M:P:G Model</h1>
        <p className="section-subtitle">Go's scheduler maps Goroutines (G) onto OS Threads (M) via logical Processors (P). Goroutines are ultra-lightweight vs OS threads.</p>
      </div>

      <SimControls onReset={() => {
        setGoroutines([
          { id: 1, name: 'G1 (http handler)', state: 'running', p: 0, color: '#00d4ff', work: 20 },
          { id: 2, name: 'G2 (db query)', state: 'blocked', p: null, color: '#8b5cf6', work: 45 },
          { id: 3, name: 'G3 (worker)', state: 'running', p: 1, color: '#10b981', work: 10 },
          { id: 4, name: 'G4 (timer)', state: 'runnable', p: null, color: '#f59e0b', work: 0 },
          { id: 5, name: 'G5 (goroutine)', state: 'runnable', p: null, color: '#ec4899', work: 0 },
          { id: 6, name: 'G6 (writer)', state: 'running', p: 2, color: '#f97316', work: 70 },
        ])
        setGcRunning(false); setGcPhase('')
      }} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        {gcRunning && (
          <div style={{ padding: '10px 16px', background: 'rgba(236,72,153,0.1)', border: '2px solid rgba(236,72,153,0.4)', borderRadius: 10, marginBottom: 16, textAlign: 'center', animation: 'pulse-glow 0.8s infinite' }}>
            <span style={{ fontWeight: 800, color: 'var(--accent-pink)', fontSize: 14 }}>🗑️ GC RUNNING: {gcPhase}</span>
          </div>
        )}

        {/* P lanes */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
            Logical Processors (P) — OS Thread (M) per P
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${NUM_P}, 1fr)`, gap: 16 }}>
            {Array.from({ length: NUM_P }, (_, i) => {
              const runningG = goroutines.find((g) => g.p === i && g.state === 'running')
              return (
                <div key={i} style={{
                  padding: '16px', borderRadius: 12,
                  background: runningG ? `${runningG.color}10` : 'var(--bg-card)',
                  border: `2px solid ${runningG ? runningG.color : 'var(--border-subtle)'}`,
                  transition: 'all 0.4s',
                  boxShadow: runningG ? `0 0 20px ${runningG.color}30` : 'none',
                }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, marginBottom: 6 }}>P{i} · M{i} (OS Thread)</div>
                  {runningG ? (
                    <>
                      <div style={{ fontWeight: 700, color: runningG.color, fontSize: 13, marginBottom: 6 }}>{runningG.name}</div>
                      <div style={{ height: 6, background: 'var(--bg-tertiary)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${runningG.work}%`, background: `linear-gradient(90deg, ${runningG.color}, ${runningG.color}80)`, borderRadius: 3, transition: 'width 0.4s' }} />
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{Math.round(runningG.work)}% complete</div>
                    </>
                  ) : (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '8px 0' }}>🌀 Idle — stealing work...</div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Goroutine queue */}
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
            Global Run Queue + Blocked Goroutines
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {goroutines.filter((g) => g.state !== 'running').map((g) => (
              <div key={g.id} style={{
                padding: '10px 12px', borderRadius: 8,
                background: `${getStateColor(g.state)}10`,
                border: `1px solid ${getStateColor(g.state)}40`,
                transition: 'all 0.3s',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: getStateColor(g.state) }} />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: g.color }}>{g.name}</span>
                </div>
                <span className={`badge ${g.state === 'runnable' ? 'badge-blue' : g.state === 'blocked' ? 'badge-yellow' : 'badge-red'}`}>
                  {g.state.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 20 }}>
          {[
            { label: 'Goroutines', value: goroutines.length, color: 'var(--accent-cyan)' },
            { label: 'Running', value: goroutines.filter((g) => g.state === 'running').length, color: 'var(--accent-green)' },
            { label: 'Runnable', value: goroutines.filter((g) => g.state === 'runnable').length, color: 'var(--accent-blue)' },
            { label: 'Blocked', value: goroutines.filter((g) => g.state === 'blocked').length, color: 'var(--accent-yellow)' },
          ].map((s) => (
            <div key={s.label} style={{ padding: '10px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 8, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 900, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <ExplanationPanel
          title="Go's M:P:G Model"
          color="var(--accent-cyan)"
          text={<><strong>G</strong> (Goroutine) = lightweight thread, ~2KB stack, millions possible. <strong>P</strong> (Processor) = logical CPU, runs one goroutine at a time. <strong>M</strong> (Machine) = OS thread. Go's scheduler uses <em>work stealing</em>: idle Ps steal goroutines from busy Ps' queues. The <strong>tricolor mark-and-sweep GC</strong> runs mostly concurrent with goroutines.</>}
        />
      </div>
    </div>
  )
}

export default GoRuntimeSim
