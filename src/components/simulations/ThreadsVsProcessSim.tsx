import React, { useState } from 'react'
import ExplanationPanel from '../ExplanationPanel'

const ThreadsVsProcessSim: React.FC = () => {
  const [view, setView] = useState<'process' | 'thread'>('process')

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 3 · Threads & Concurrency</div>
        <h1 className="section-title">Thread vs Process</h1>
        <p className="section-subtitle">Processes are isolated — threads share memory within a process. Each model has trade-offs.</p>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        {(['process', 'thread'] as const).map((v) => (
          <button key={v} id={`tvsprocess-${v}`} onClick={() => setView(v)}
            style={{ padding: '8px 20px', borderRadius: 8, border: `2px solid ${view === v ? (v === 'process' ? 'var(--accent-cyan)' : 'var(--accent-green)') : 'var(--border-subtle)'}`, background: view === v ? (v === 'process' ? 'rgba(0,212,255,0.1)' : 'rgba(16,185,129,0.1)') : 'var(--bg-card)', color: view === v ? (v === 'process' ? 'var(--accent-cyan)' : 'var(--accent-green)') : 'var(--text-muted)', cursor: 'pointer', fontWeight: 700, fontSize: 14, transition: 'all 0.2s' }}>
            {v === 'process' ? '🔒 Multi-Process' : '🧵 Multi-Thread'}
          </button>
        ))}
      </div>

      <div className="sim-container">
        {view === 'process' ? (
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>Each process has its own: virtual address space, file descriptors, PID, signal handlers. Processes communicate via IPC (pipes, sockets, shared memory).</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[
                { name: 'Process A', pid: 1234, color: '#00d4ff', segments: ['Code A', 'Heap A', 'Stack A'] },
                { name: 'Process B', pid: 5678, color: '#8b5cf6', segments: ['Code B', 'Heap B', 'Stack B'] },
                { name: 'Process C', pid: 9012, color: '#10b981', segments: ['Code C', 'Heap C', 'Stack C'] },
              ].map((p) => (
                <div key={p.pid} style={{ padding: '16px', background: `${p.color}08`, border: `2px solid ${p.color}40`, borderRadius: 12 }}>
                  <div style={{ fontWeight: 800, color: p.color, marginBottom: 4 }}>{p.name}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginBottom: 12 }}>PID: {p.pid}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Private virtual address space:</div>
                  {p.segments.map((s) => (
                    <div key={s} style={{ padding: '6px 10px', background: 'var(--bg-card)', border: `1px solid ${p.color}25`, borderRadius: 6, marginBottom: 4, fontFamily: 'var(--font-mono)', fontSize: 11, color: p.color }}>
                      {s}
                    </div>
                  ))}
                  <div style={{ marginTop: 8, padding: '4px 8px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 4, fontSize: 10, color: 'var(--accent-red)', textAlign: 'center' }}>
                    🔒 ISOLATED — cannot touch other processes
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 16 }}>
              {[['✅ Fault isolated', "Crash doesn't spread"], ['✅ Security boundary', 'OS-enforced protection'], ['❌ IPC overhead', 'Slow cross-process comms']].map(([t, d]) => (
                <div key={t} style={{ padding: '10px 12px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 12, color: t.startsWith('✅') ? 'var(--accent-green)' : 'var(--accent-red)' }}>{t}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>Threads within a process share: virtual address space, file descriptors, heap. Each thread has its own PC, stack, and registers.</div>
            <div style={{ padding: '16px', background: 'rgba(16,185,129,0.06)', border: '2px solid rgba(16,185,129,0.3)', borderRadius: 12 }}>
              <div style={{ fontWeight: 800, color: 'var(--accent-green)', marginBottom: 4 }}>Process (PID: 4321)</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                {['Code (shared)', 'Heap (shared)', 'Data segment (shared)', 'File descriptors (shared)'].map((s) => (
                  <div key={s} style={{ padding: '8px 12px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 6, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent-green)' }}>🔗 {s}</div>
                ))}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Each thread has its own stack + registers:</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {[
                  { name: 'Thread 1 (main)', color: '#00d4ff' },
                  { name: 'Thread 2 (worker)', color: '#8b5cf6' },
                  { name: 'Thread 3 (I/O)', color: '#f59e0b' },
                ].map((t) => (
                  <div key={t.name} style={{ padding: '10px', background: `${t.color}10`, border: `1px solid ${t.color}40`, borderRadius: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 12, color: t.color, marginBottom: 6 }}>{t.name}</div>
                    {['Private Stack', 'Registers', 'Thread ID (TID)'].map((item) => (
                      <div key={item} style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', padding: '2px 0' }}>• {item}</div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 16 }}>
              {[['✅ Low creation cost', '~2KB stack vs MB for process'], ['✅ Fast communication', 'Shared memory — no IPC needed'], ['❌ Race conditions', 'Shared state requires synchronization']].map(([t, d]) => (
                <div key={t} style={{ padding: '10px 12px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 12, color: t.startsWith('✅') ? 'var(--accent-green)' : 'var(--accent-red)' }}>{t}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        <ExplanationPanel
          title={view === 'process' ? 'Multi-Process Model' : 'Multi-Thread Model'}
          color={view === 'process' ? 'var(--accent-cyan)' : 'var(--accent-green)'}
          text={view === 'process'
            ? <>Processes offer <strong>strong isolation</strong>. The kernel enforces memory boundaries via MMU hardware. A crash in one process cannot corrupt another. Used by web servers (Apache prefork), browsers (Chrome tab isolation), and microservices.</>
            : <>Threads share the process's virtual memory. Communication is fast — just write to a shared variable. But shared state requires careful synchronization (mutexes, atomics). Used for parallelism within a single application.</>}
        />
      </div>
    </div>
  )
}

export default ThreadsVsProcessSim
