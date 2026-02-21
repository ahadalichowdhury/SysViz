import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

interface Thread {
  id: number
  name: string
  pc: string
  state: 'running' | 'ready' | 'blocked'
  progress: number
  color: string
  cpuCore: number | null
}

const ContextSwitchSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [threads, setThreads] = useState<Thread[]>([
    { id: 1, name: 'Thread-1', pc: '0x401080', state: 'running', progress: 0, color: '#00d4ff', cpuCore: 0 },
    { id: 2, name: 'Thread-2', pc: '0x402030', state: 'ready', progress: 0, color: '#8b5cf6', cpuCore: null },
    { id: 3, name: 'Thread-3', pc: '0x403010', state: 'blocked', progress: 15, color: '#10b981', cpuCore: null },
  ])
  const [switching, setSwitching] = useState(false)
  const [switchLog, setSwitchLog] = useState<string[]>(['System started.'])
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const addLog = (msg: string) => setSwitchLog((prev) => [...prev.slice(-7), msg])

  const doContextSwitch = () => {
    setSwitching(true)
    addLog('⏩ Timer interrupt! Saving CPU context...')
    setTimeout(() => {
      setThreads((prev) => {
        const running = prev.find((t) => t.state === 'running')
        const ready = prev.find((t) => t.state === 'ready')
        if (!running || !ready) return prev
        addLog(`📦 Saved ${running.name} context (PC=${running.pc})`)
        addLog(`🔄 Restoring ${ready.name} context`)
        return prev.map((t) => {
          if (t.id === running.id) return { ...t, state: 'ready' as const, cpuCore: null }
          if (t.id === ready.id) return { ...t, state: 'running' as const, cpuCore: 0, pc: `0x${(parseInt(t.pc, 16) + 4).toString(16)}` }
          return t
        })
      })
      setSwitching(false)
      addLog('✅ Context switch complete')
    }, 800 / speed)
  }

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setThreads((prev) =>
          prev.map((t) =>
            t.state === 'running'
              ? { ...t, progress: Math.min(t.progress + 8, 100), pc: `0x${(parseInt(t.pc, 16) + 4).toString(16).padStart(6, '0')}` }
              : t.state === 'blocked' && Math.random() > 0.7
              ? { ...t, state: 'ready' as const }
              : t
          )
        )
      }, 400 / speed)

      const switchTimer = setInterval(doContextSwitch, 2500 / speed)
      return () => { clearInterval(timerRef.current); clearInterval(switchTimer) }
    }
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed])

  const runningThread = threads.find((t) => t.state === 'running')

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 3 · Threads & Concurrency</div>
        <h1 className="section-title">Context Switching</h1>
        <p className="section-subtitle">When the OS switches threads, it saves the entire CPU state of the current thread and restores another's. This has a real cost.</p>
      </div>

      <SimControls onReset={() => {
        setThreads([
          { id: 1, name: 'Thread-1', pc: '0x401080', state: 'running', progress: 0, color: '#00d4ff', cpuCore: 0 },
          { id: 2, name: 'Thread-2', pc: '0x402030', state: 'ready', progress: 0, color: '#8b5cf6', cpuCore: null },
          { id: 3, name: 'Thread-3', pc: '0x403010', state: 'blocked', progress: 15, color: '#10b981', cpuCore: null },
        ])
        setSwitchLog(['System reset.'])
      }} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
          <div>
            {/* CPU Core */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
                CPU Core 0
              </div>
              <div
                style={{
                  padding: '16px 20px',
                  background: switching ? 'rgba(245,158,11,0.08)' : runningThread ? `${runningThread.color}10` : 'var(--bg-card)',
                  border: `2px solid ${switching ? '#f59e0b' : runningThread ? runningThread.color : 'var(--border-subtle)'}`,
                  borderRadius: 12,
                  transition: 'all 0.4s',
                  boxShadow: switching ? '0 0 24px rgba(245,158,11,0.3)' : runningThread ? `0 0 24px ${runningThread.color}30` : 'none',
                }}
              >
                {switching ? (
                  <div style={{ textAlign: 'center', padding: '8px 0' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: '#f59e0b', animation: 'blink 0.4s infinite' }}>
                      ⏳ CONTEXT SWITCHING...
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Saving & restoring registers</div>
                  </div>
                ) : runningThread ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 16, color: runningThread.color, fontWeight: 700, marginBottom: 4 }}>
                        {runningThread.name}
                      </div>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>PC: {runningThread.pc}</span>
                        <span className="badge badge-green">RUNNING</span>
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 8, background: 'var(--bg-tertiary)', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${runningThread.progress}%`,
                          background: `linear-gradient(90deg, ${runningThread.color}, ${runningThread.color}80)`,
                          borderRadius: 4,
                          transition: 'width 0.3s ease',
                        }} />
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>Task Progress: {runningThread.progress}%</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Idle</div>
                )}
              </div>
            </div>

            {/* Thread queue */}
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
                Thread Queue
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {threads.map((t) => (
                  <div
                    key={t.id}
                    className="thread-lane"
                    style={{
                      background: t.state === 'running' ? `${t.color}10` : 'var(--bg-card)',
                      borderColor: t.state === 'running' ? t.color : t.state === 'blocked' ? 'var(--accent-red)' : 'var(--border-subtle)',
                    }}
                  >
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: t.state === 'running' ? t.color : t.state === 'blocked' ? 'var(--accent-red)' : 'var(--accent-blue)', animation: t.state === 'running' ? 'pulse-glow 1s infinite' : 'none' }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: t.state === 'running' ? t.color : 'var(--text-secondary)', flex: 1 }}>{t.name}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{t.pc}</span>
                    <span className={`badge ${t.state === 'running' ? 'badge-green' : t.state === 'blocked' ? 'badge-red' : 'badge-blue'}`}>
                      {t.state.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              id="context-switch-btn"
              onClick={doContextSwitch}
              disabled={switching}
              style={{
                marginTop: 16, width: '100%', padding: '10px',
                borderRadius: 8, border: '1px solid rgba(245,158,11,0.4)',
                background: 'rgba(245,158,11,0.1)', color: 'var(--accent-yellow)',
                cursor: switching ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 13,
                opacity: switching ? 0.5 : 1,
              }}
            >
              ⏩ Force Context Switch
            </button>
          </div>

          {/* Context save area */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
              Saved Context (TCB)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {threads.map((t) => (
                <div
                  key={t.id}
                  style={{
                    padding: '10px 12px',
                    background: t.state !== 'running' ? `${t.color}08` : 'var(--bg-card)',
                    border: `1px solid ${t.state !== 'running' ? t.color + '30' : 'var(--border-subtle)'}`,
                    borderRadius: 8,
                    opacity: t.state === 'running' ? 0.5 : 1,
                  }}
                >
                  <div style={{ fontSize: 11, color: t.color, fontWeight: 700, marginBottom: 6 }}>{t.name} TCB {t.state !== 'running' ? '(saved)' : '(active)'}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                    {[
                      ['PC', t.pc],
                      ['SP', '0xFF98'],
                      ['R1', `0x${t.id * 42}`],
                      ['FLAGS', 'ZF=0'],
                    ].map(([reg, val]) => (
                      <div key={reg} style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                        <span style={{ color: 'var(--text-muted)' }}>{reg}:</span>
                        <span style={{ color: 'var(--text-code)', marginLeft: 4 }}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Switch log */}
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Switch Log</div>
              <div style={{ background: '#050810', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 10, height: 140, overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                {switchLog.map((l, i) => (
                  <div key={i} style={{ color: l.includes('✅') ? 'var(--accent-green)' : l.includes('📦') || l.includes('🔄') ? 'var(--accent-yellow)' : 'var(--text-secondary)', marginBottom: 3 }}>
                    {l}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ExplanationPanel
          title="Context Switch Cost"
          color="var(--accent-yellow)"
          text={<>A context switch saves all registers, PC, SP, and memory mappings into a <strong>Thread Control Block (TCB)</strong>. On modern CPUs this costs <em>1–10 µs</em> and invalidates CPU caches. Too many context switches cause <em>thrashing</em> — the CPU spends more time switching than doing useful work.</>}
        />
      </div>
    </div>
  )
}

export default ContextSwitchSim
