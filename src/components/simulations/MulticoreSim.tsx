import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

interface Task {
  id: number
  name: string
  color: string
  type: 'cpu' | 'memory'
  progress: number
}

const MulticoreSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const NUM_CORES = 4
  const [coreTasks, setCoreTasks] = useState<(Task | null)[]>([null, null, null, null])
  const [taskQueue, setTaskQueue] = useState<Task[]>([
    { id: 1, name: 'HTTP Request', color: '#00d4ff', type: 'cpu', progress: 0 },
    { id: 2, name: 'Image Resize', color: '#8b5cf6', type: 'cpu', progress: 0 },
    { id: 3, name: 'DB Query', color: '#10b981', type: 'memory', progress: 0 },
    { id: 4, name: 'Compression', color: '#f59e0b', type: 'cpu', progress: 0 },
    { id: 5, name: 'ML Inference', color: '#f97316', type: 'cpu', progress: 0 },
    { id: 6, name: 'File I/O', color: '#ec4899', type: 'memory', progress: 0 },
  ])
  const [completed, setCompleted] = useState<number>(0)
  const [cacheState, setCacheState] = useState<Record<number, string[]>>({ 0: [], 1: [], 2: [], 3: [] })
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  useEffect(() => {
    if (!isPlaying) return

    timerRef.current = setInterval(() => {
      setCoreTasks((prev) => {
        const updated = [...prev]
        const queue = [...taskQueue]

        updated.forEach((task, coreIdx) => {
          if (task) {
            const newProgress = task.progress + (task.type === 'cpu' ? 15 : 8) * speed
            if (newProgress >= 100) {
              setCompleted((c) => c + 1)
              updated[coreIdx] = null

              // Try to assign from queue
              if (queue.length > 0) {
                const next = queue.shift()!
                updated[coreIdx] = { ...next, progress: 0 }
                setTaskQueue(queue)
              }
            } else {
              updated[coreIdx] = { ...task, progress: newProgress }
            }
          } else if (queue.length > 0) {
            const next = queue.shift()!
            updated[coreIdx] = { ...next, progress: 0 }
            setTaskQueue(queue)
          }
        })

        // Cache coherence simulation
        setCacheState((prev) => {
          const newState = { ...prev }
          updated.forEach((task, i) => {
            if (task) newState[i] = [`Line ${task.id * 10}`, `Line ${task.id * 10 + 1}`]
          })
          return newState
        })

        return updated
      })
    }, 400 / speed)

    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed, taskQueue])

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 5 · Advanced Concepts</div>
        <h1 className="section-title">Multi-core CPU & Parallel Execution</h1>
        <p className="section-subtitle">Modern CPUs run multiple tasks truly simultaneously across independent cores, each with its own cache.</p>
      </div>

      <SimControls onReset={() => {
        setCoreTasks([null, null, null, null])
        setTaskQueue([
          { id: 1, name: 'HTTP Request', color: '#00d4ff', type: 'cpu', progress: 0 },
          { id: 2, name: 'Image Resize', color: '#8b5cf6', type: 'cpu', progress: 0 },
          { id: 3, name: 'DB Query', color: '#10b981', type: 'memory', progress: 0 },
          { id: 4, name: 'Compression', color: '#f59e0b', type: 'cpu', progress: 0 },
          { id: 5, name: 'ML Inference', color: '#f97316', type: 'cpu', progress: 0 },
          { id: 6, name: 'File I/O', color: '#ec4899', type: 'memory', progress: 0 },
        ])
        setCompleted(0)
        setCacheState({ 0: [], 1: [], 2: [], 3: [] })
      }} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        {/* Completed counter */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          <div style={{ padding: '8px 16px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 900, color: 'var(--accent-green)' }}>{completed}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>tasks completed</span>
          </div>
          <div style={{ padding: '8px 16px', background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.3)', borderRadius: 8 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 900, color: 'var(--accent-cyan)' }}>{coreTasks.filter(Boolean).length}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>cores active</span>
          </div>
          <div style={{ padding: '8px 16px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 8 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 900, color: 'var(--accent-purple)' }}>{taskQueue.length}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>in queue</span>
          </div>
        </div>

        {/* CPU die diagram */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>CPU Die — 4 Cores</div>
          <div style={{ background: 'var(--bg-card)', border: '2px solid var(--border-subtle)', borderRadius: 16, padding: 20 }}>
            {/* Shared L3 Cache header */}
            <div style={{ textAlign: 'center', padding: '8px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 8, marginBottom: 16 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-purple)' }}>🔗 Shared L3 Cache (32 MB) — All cores access this</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              {Array.from({ length: NUM_CORES }, (_, i) => {
                const task = coreTasks[i]
                return (
                  <div
                    key={i}
                    style={{
                      background: task ? `${task.color}10` : 'var(--bg-tertiary)',
                      border: `2px solid ${task ? task.color : 'var(--border-subtle)'}`,
                      borderRadius: 10,
                      padding: '12px',
                      transition: 'all 0.4s',
                      boxShadow: task ? `0 0 16px ${task.color}30` : 'none',
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>Core {i}</div>

                    {/* L1/L2 Cache for this core */}
                    <div style={{ fontSize: 9, background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 4, padding: '3px 6px', marginBottom: 8, color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
                      L1: {cacheState[i]?.[0] || '—'}<br />
                      L2: {cacheState[i]?.[1] || '—'}
                    </div>

                    {task ? (
                      <>
                        <div style={{ fontWeight: 700, fontSize: 12, color: task.color, marginBottom: 6 }}>{task.name}</div>
                        <span className={`badge ${task.type === 'cpu' ? 'badge-blue' : 'badge-purple'}`} style={{ fontSize: 9, padding: '2px 6px' }}>
                          {task.type === 'cpu' ? 'CPU-bound' : 'Mem-bound'}
                        </span>
                        <div style={{ height: 6, background: 'var(--bg-secondary)', borderRadius: 3, overflow: 'hidden', marginTop: 8 }}>
                          <div style={{ height: '100%', width: `${task.progress}%`, background: `linear-gradient(90deg, ${task.color}, ${task.color}80)`, borderRadius: 3, transition: 'width 0.3s' }} />
                        </div>
                        <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 2 }}>{Math.round(task.progress)}%</div>
                      </>
                    ) : (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 11, padding: '8px 0' }}>💤 Idle</div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Memory bus */}
            <div style={{ textAlign: 'center', padding: '8px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, marginTop: 16 }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-yellow)' }}>🔌 Memory Bus / IMC → DRAM</span>
            </div>
          </div>
        </div>

        {/* Task Queue */}
        {taskQueue.length > 0 && (
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Task Queue</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {taskQueue.map((t) => (
                <div key={t.id} style={{ padding: '6px 12px', background: `${t.color}10`, border: `1px solid ${t.color}30`, borderRadius: 8, fontSize: 12, color: t.color, fontWeight: 600 }}>
                  {t.name}
                </div>
              ))}
            </div>
          </div>
        )}

        <ExplanationPanel
          title="True Parallelism vs Concurrency"
          color="var(--accent-cyan)"
          text={<>Multi-core CPUs run tasks <strong>simultaneously</strong> — true parallelism. Each core has independent registers, L1/L2 caches, and execution units. The <em>memory bus</em> is shared — memory-bound tasks compete here. <strong>CPU-bound</strong> tasks scale linearly with cores; <strong>I/O-bound</strong> tasks don't.</>}
        />
      </div>
    </div>
  )
}

export default MulticoreSim
