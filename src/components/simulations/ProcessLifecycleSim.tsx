import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import SimControls from '../SimControls'

type ProcessState = 'new' | 'ready' | 'running' | 'waiting' | 'terminated'

interface Process {
  pid: number
  name: string
  state: ProcessState
  cpu: number
  color: string
  children?: Process[]
}

const STATE_COLORS: Record<ProcessState, string> = {
  new: '#94a3b8',
  ready: '#3b82f6',
  running: '#10b981',
  waiting: '#f59e0b',
  terminated: '#6b7280',
}

const STATE_DESC: Record<ProcessState, string> = {
  new: 'Process just created, not yet admitted to the ready queue.',
  ready: 'Loaded into memory, waiting for the CPU scheduler.',
  running: 'Currently executing on the CPU.',
  waiting: 'Waiting for I/O or an event (e.g. disk read, network).',
  terminated: 'Process has finished. Resources being freed.',
}

const LIFECYCLE_SEQUENCE: ProcessState[] = ['new', 'ready', 'running', 'waiting', 'ready', 'running', 'terminated']

const PROCESS_TREE: Process[] = [
  {
    pid: 1, name: 'init / systemd', state: 'running', cpu: 0.1, color: '#00d4ff',
    children: [
      {
        pid: 1234, name: 'sshd', state: 'waiting', cpu: 0, color: '#8b5cf6',
        children: [
          { pid: 5678, name: 'bash', state: 'running', cpu: 1.2, color: '#10b981' },
        ],
      },
      {
        pid: 2345, name: 'nginx', state: 'running', cpu: 3.4, color: '#f59e0b',
        children: [
          { pid: 6789, name: 'nginx worker', state: 'running', cpu: 1.1, color: '#f59e0b' },
          { pid: 6790, name: 'nginx worker', state: 'waiting', cpu: 0.2, color: '#f59e0b' },
        ],
      },
    ],
  },
]

const ProcessNode: React.FC<{ proc: Process; depth: number }> = ({ proc, depth }) => (
  <div style={{ marginLeft: depth > 0 ? 28 : 0, position: 'relative' }}>
    {depth > 0 && (
      <div style={{ position: 'absolute', left: -16, top: 20, width: 16, height: 1, background: 'var(--border-subtle)' }} />
    )}
    {depth > 0 && (
      <div style={{ position: 'absolute', left: -16, top: 0, width: 1, height: 40, background: 'var(--border-subtle)' }} />
    )}
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
      background: 'var(--bg-card)', borderRadius: 8,
      border: `1px solid ${proc.state === 'running' ? proc.color + '50' : 'var(--border-subtle)'}`,
      marginBottom: 6,
      boxShadow: proc.state === 'running' ? `0 0 12px ${proc.color}25` : 'none',
    }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', minWidth: 40 }}>
        PID {proc.pid}
      </span>
      <div style={{
        width: 8, height: 8, borderRadius: '50%',
        background: STATE_COLORS[proc.state],
        boxShadow: proc.state === 'running' ? `0 0 8px ${STATE_COLORS[proc.state]}` : 'none',
        animation: proc.state === 'running' ? 'pulse-green 1.5s infinite' : 'none',
      }} />
      <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)', flex: 1 }}>{proc.name}</span>
      <span style={{ fontSize: 11, color: STATE_COLORS[proc.state], fontWeight: 600 }}>{proc.state.toUpperCase()}</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{proc.cpu.toFixed(1)}% CPU</span>
    </div>
    {proc.children?.map((child) => (
      <ProcessNode key={child.pid} proc={child} depth={depth + 1} />
    ))}
  </div>
)

const ProcessLifecycleSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [seqIdx, setSeqIdx] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setSeqIdx((i) => (i + 1) % LIFECYCLE_SEQUENCE.length)
      }, 1500 / speed)
    }
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed])

  const currentState = LIFECYCLE_SEQUENCE[seqIdx]

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 2 · Process & Memory</div>
        <h1 className="section-title">Process Lifecycle</h1>
        <p className="section-subtitle">A process moves through states as it competes for CPU time and waits for resources.</p>
      </div>

      <SimControls maxSteps={LIFECYCLE_SEQUENCE.length - 1} onReset={() => setSeqIdx(0)} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        {/* State machine */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>Process State Machine</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            {(['new', 'ready', 'running', 'waiting', 'terminated'] as ProcessState[]).map((state) => (
              <button
                key={state}
                id={`proc-state-${state}`}
                onClick={() => setSeqIdx(LIFECYCLE_SEQUENCE.indexOf(state))}
                style={{
                  padding: '12px 20px',
                  borderRadius: 10,
                  border: `2px solid ${currentState === state ? STATE_COLORS[state] : 'var(--border-subtle)'}`,
                  background: currentState === state ? `${STATE_COLORS[state]}18` : 'var(--bg-card)',
                  color: currentState === state ? STATE_COLORS[state] : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 13,
                  transition: 'all 0.3s',
                  boxShadow: currentState === state ? `0 0 20px ${STATE_COLORS[state]}40` : 'none',
                  minWidth: 100,
                  textAlign: 'center',
                }}
              >
                {currentState === state && (
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: STATE_COLORS[state], margin: '0 auto 4px', animation: 'pulse-glow 1s infinite' }} />
                )}
                {state.toUpperCase()}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 16, flexWrap: 'wrap' }}>
            {(['new→ready', 'ready→running', 'running→waiting', 'waiting→ready', 'running→terminated'] as const).map((t) => (
              <div key={t} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
                  {t.replace('→', ' → ')}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', opacity: 0.7 }}>
                  {t === 'new→ready' ? 'admitted' : t === 'ready→running' ? 'scheduler' : t === 'running→waiting' ? 'I/O wait' : t === 'waiting→ready' ? 'I/O done' : 'exit()'}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '16px 20px', background: `${STATE_COLORS[currentState]}15`, border: `1px solid ${STATE_COLORS[currentState]}40`, borderRadius: 10, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: STATE_COLORS[currentState], animation: currentState === 'running' ? 'pulse-green 1s infinite' : 'none' }} />
            <span style={{ fontWeight: 700, color: STATE_COLORS[currentState], fontSize: 15 }}>State: {currentState.toUpperCase()}</span>
          </div>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{STATE_DESC[currentState]}</p>
        </div>

        {/* Process tree */}
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Process Tree (Example)</div>
          {PROCESS_TREE.map((p) => <ProcessNode key={p.pid} proc={p} depth={0} />)}
        </div>
      </div>
    </div>
  )
}

export default ProcessLifecycleSim
