import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

interface MutexState {
  locked: boolean
  owner: number | null
}

interface ThreadState {
  id: number
  name: string
  color: string
  state: 'idle' | 'waiting' | 'critical' | 'done'
  counter: number
  ops: number
}

const MutexSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [mutex, setMutex] = useState<MutexState>({ locked: false, owner: null })
  const [threads, setThreads] = useState<ThreadState[]>([
    { id: 1, name: 'Thread-A', color: '#00d4ff', state: 'idle', counter: 0, ops: 0 },
    { id: 2, name: 'Thread-B', color: '#8b5cf6', state: 'idle', counter: 0, ops: 0 },
    { id: 3, name: 'Thread-C', color: '#10b981', state: 'idle', counter: 0, ops: 0 },
  ])
  const [sharedCounter, setSharedCounter] = useState(0)
  const [log, setLog] = useState<string[]>(['Threads initialized.'])
  const [mode, setMode] = useState<'mutex' | 'nolock'>('mutex')
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const addLog = (msg: string) => setLog((prev) => [...prev.slice(-9), msg])

  useEffect(() => {
    if (!isPlaying) return

    const tick = () => {
      setThreads((prev) => {
        const updated = [...prev]
        let mutexRef = { ...mutex }

        updated.forEach((t) => {
          if (t.state === 'idle' && Math.random() > 0.5) {
            if (mode === 'nolock') {
              // Race condition — just increment without locking
              setSharedCounter((c) => {
                const newVal = c + 1
                addLog(`⚡ ${t.name} → counter = ${newVal} (NO LOCK!)`)
                return newVal
              })
              t.ops++
            } else {
              // Try to acquire mutex
              if (!mutexRef.locked) {
                mutexRef = { locked: true, owner: t.id }
                t.state = 'critical'
                addLog(`🔒 ${t.name} acquired mutex`)
              } else {
                t.state = 'waiting'
                addLog(`⏳ ${t.name} waiting for mutex (held by Thread-${mutexRef.owner})`)
              }
            }
          } else if (t.state === 'critical') {
            setSharedCounter((c) => {
              const newVal = c + 1
              addLog(`✅ ${t.name} → counter = ${newVal}`)
              return newVal
            })
            t.ops++
            mutexRef = { locked: false, owner: null }
            t.state = 'idle'
            addLog(`🔓 ${t.name} released mutex`)
          } else if (t.state === 'waiting') {
            if (!mutexRef.locked) {
              mutexRef = { locked: true, owner: t.id }
              t.state = 'critical'
              addLog(`🔒 ${t.name} acquired mutex (was waiting)`)
            }
          }
        })

        setMutex(mutexRef)
        return updated
      })
    }

    timerRef.current = setInterval(tick, 800 / speed)
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed, mode, mutex])

  const getStateColor = (state: ThreadState['state']) => ({
    idle: 'var(--text-muted)',
    waiting: '#f59e0b',
    critical: '#10b981',
    done: 'var(--text-muted)',
  }[state])

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 3 · Threads & Concurrency</div>
        <h1 className="section-title">Mutex & Race Conditions</h1>
        <p className="section-subtitle">See what happens when threads access shared data without synchronization — and how mutexes fix it.</p>
      </div>

      <SimControls onReset={() => {
        setMutex({ locked: false, owner: null })
        setThreads([
          { id: 1, name: 'Thread-A', color: '#00d4ff', state: 'idle', counter: 0, ops: 0 },
          { id: 2, name: 'Thread-B', color: '#8b5cf6', state: 'idle', counter: 0, ops: 0 },
          { id: 3, name: 'Thread-C', color: '#10b981', state: 'idle', counter: 0, ops: 0 },
        ])
        setSharedCounter(0)
        setLog(['System reset.'])
      }} />

      <div style={{ display: 'flex', gap: 12, margin: '16px 0 0' }}>
        {[
          { key: 'mutex' as const, label: '🔒 With Mutex', color: 'var(--accent-green)' },
          { key: 'nolock' as const, label: '⚡ No Lock (Race!)', color: 'var(--accent-red)' },
        ].map((m) => (
          <button
            key={m.key}
            id={`mutex-mode-${m.key}`}
            onClick={() => setMode(m.key)}
            style={{
              padding: '8px 18px', borderRadius: 8,
              border: `2px solid ${mode === m.key ? m.color : 'var(--border-subtle)'}`,
              background: mode === m.key ? (m.key === 'mutex' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)') : 'var(--bg-card)',
              color: mode === m.key ? m.color : 'var(--text-muted)',
              cursor: 'pointer', fontWeight: 700, fontSize: 13, transition: 'all 0.2s',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="sim-container" style={{ marginTop: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 24, alignItems: 'start' }}>
          {/* Threads */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Threads</div>
            {threads.map((t) => (
              <div
                key={t.id}
                style={{
                  padding: '12px 16px', borderRadius: 10, marginBottom: 10,
                  background: t.state === 'critical' ? `${t.color}15` : t.state === 'waiting' ? 'rgba(245,158,11,0.08)' : 'var(--bg-card)',
                  border: `2px solid ${t.state === 'critical' ? t.color : t.state === 'waiting' ? '#f59e0b' : 'var(--border-subtle)'}`,
                  transition: 'all 0.3s',
                  boxShadow: t.state === 'critical' ? `0 0 16px ${t.color}40` : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: getStateColor(t.state), animation: t.state === 'critical' ? 'pulse-green 1s infinite' : 'none' }} />
                  <span style={{ fontWeight: 700, color: t.state === 'critical' ? t.color : 'var(--text-primary)', flex: 1 }}>{t.name}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: getStateColor(t.state) }}>
                    {t.state === 'critical' ? '🔒 CRITICAL SECTION' : t.state === 'waiting' ? '⏳ WAITING' : 'IDLE'}
                  </span>
                </div>
                {t.state === 'critical' && mode === 'mutex' && (
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: t.color }}>
                    counter++ ← executing
                  </div>
                )}
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Ops completed: {t.ops}</div>
              </div>
            ))}
          </div>

          {/* Mutex lock visual */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Mutex</div>
            <div
              style={{
                width: 80, height: 80, borderRadius: '50%',
                background: mode === 'nolock' ? 'rgba(239,68,68,0.15)' : mutex.locked ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                border: `3px solid ${mode === 'nolock' ? '#ef4444' : mutex.locked ? '#10b981' : '#f59e0b'}`,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 0 20px ${mode === 'nolock' ? 'rgba(239,68,68,0.3)' : mutex.locked ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
                transition: 'all 0.3s',
                fontSize: 28,
              }}
            >
              {mode === 'nolock' ? '🔓' : mutex.locked ? '🔒' : '🔓'}
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: mode === 'nolock' ? '#ef4444' : mutex.locked ? '#10b981' : '#f59e0b' }}>
                {mode === 'nolock' ? 'DISABLED' : mutex.locked ? 'LOCKED' : 'UNLOCKED'}
              </div>
              {mutex.owner && mode === 'mutex' && (
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                  owner: Thread-{mutex.owner}
                </div>
              )}
            </div>

            {/* Shared counter */}
            <div style={{
              padding: '12px 20px', textAlign: 'center',
              background: 'var(--bg-card)', border: `1px solid var(--border-subtle)`, borderRadius: 10,
            }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>Shared Counter</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 900, color: mode === 'nolock' ? 'var(--accent-orange)' : 'var(--accent-green)' }}>
                {sharedCounter}
              </div>
            </div>
          </div>

          {/* Log */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Event Log</div>
            <div style={{ background: '#050810', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 10, height: 300, overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
              {log.map((l, i) => (
                <div key={i} style={{
                  color: l.includes('🔒') ? 'var(--accent-green)' : l.includes('🔓') ? 'var(--accent-cyan)' : l.includes('⏳') ? 'var(--accent-yellow)' : l.includes('⚡') ? 'var(--accent-red)' : 'var(--text-secondary)',
                  marginBottom: 3
                }}>
                  {l}
                </div>
              ))}
            </div>

            {mode === 'nolock' && (
              <div style={{ marginTop: 8, padding: '8px 12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: 'var(--accent-red)', fontWeight: 700 }}>⚠️ Race Condition Active!</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Multiple threads modify the counter simultaneously — results are unpredictable!</div>
              </div>
            )}
          </div>
        </div>

        <ExplanationPanel
          title={mode === 'mutex' ? 'Mutex Protection' : '⚠️ Race Condition'}
          color={mode === 'mutex' ? 'var(--accent-green)' : 'var(--accent-red)'}
          text={mode === 'mutex'
            ? <>A <strong>mutex</strong> (mutual exclusion) ensures only one thread enters the <em>critical section</em> at a time. Others spin or sleep while waiting. This prevents concurrent modification of shared state.</>
            : <>Without a lock, threads can read →modify → write the same variable concurrently. The final value depends on timing — a <strong>race condition</strong>. This causes hard-to-reproduce bugs.</>}
        />
      </div>
    </div>
  )
}

export default MutexSim
