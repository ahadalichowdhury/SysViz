import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

type Algorithm = 'FCFS' | 'RR' | 'Priority'

interface Job {
  id: number
  name: string
  burstTime: number
  remaining: number
  priority: number
  color: string
  arrival: number
  waitTime: number
  turnaround: number
  done: boolean
}

const initialJobs = (): Job[] => [
  { id: 1, name: 'P1', burstTime: 8, remaining: 8, priority: 3, color: '#00d4ff', arrival: 0, waitTime: 0, turnaround: 0, done: false },
  { id: 2, name: 'P2', burstTime: 4, remaining: 4, priority: 1, color: '#8b5cf6', arrival: 1, waitTime: 0, turnaround: 0, done: false },
  { id: 3, name: 'P3', burstTime: 6, remaining: 6, priority: 2, color: '#10b981', arrival: 2, waitTime: 0, turnaround: 0, done: false },
  { id: 4, name: 'P4', burstTime: 3, remaining: 3, priority: 4, color: '#f59e0b', arrival: 3, waitTime: 0, turnaround: 0, done: false },
]

const CpuSchedulingSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [algo, setAlgo] = useState<Algorithm>('FCFS')
  const [jobs, setJobs] = useState<Job[]>(initialJobs())
  const [time, setTime] = useState(0)
  const [running, setRunning] = useState<number | null>(null)
  const [quantum, setQuantum] = useState(2)
  const [quantumLeft, setQuantumLeft] = useState(2)
  const [gantt, setGantt] = useState<{ pid: number; color: string; start: number; end: number }[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const getNextJob = (currentJobs: Job[], currentTime: number): number | null => {
    const available = currentJobs.filter((j) => !j.done && j.arrival <= currentTime && j.remaining > 0)
    if (available.length === 0) return null
    switch (algo) {
      case 'FCFS': return available.sort((a, b) => a.arrival - b.arrival)[0].id
      case 'RR': return available[0].id
      case 'Priority': return available.sort((a, b) => b.priority - a.priority)[0].id
      default: return null
    }
  }

  useEffect(() => {
    if (!isPlaying) return
    timerRef.current = setInterval(() => {
      setTime((t) => {
        const currentTime = t
        setJobs((prev) => {
          const updated = prev.map((j) => ({ ...j }))
          const nextId = getNextJob(updated, currentTime)

          if (nextId !== null) {
            setRunning(nextId)
            const job = updated.find((j) => j.id === nextId)!
            job.remaining--

            if (algo === 'RR') {
              setQuantumLeft((q) => {
                if (q <= 1) { setTimeout(() => setQuantumLeft(quantum), 0); return quantum }
                return q - 1
              })
            }

            if (job.remaining === 0) {
              job.done = true
              job.turnaround = currentTime + 1
              job.waitTime = job.turnaround - job.burstTime
            }

            setGantt((g) => {
              const last = g[g.length - 1]
              if (last && last.pid === nextId) return [...g.slice(0, -1), { ...last, end: currentTime + 1 }]
              return [...g, { pid: nextId, color: job.color, start: currentTime, end: currentTime + 1 }]
            })

            updated.filter((j) => !j.done && j.id !== nextId && j.arrival <= currentTime).forEach((j) => j.waitTime++)
          } else {
            setRunning(null)
          }
          return updated
        })
        return t + 1
      })
    }, 600 / speed)
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed, algo, quantum])

  const allDone = jobs.every((j) => j.done)

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 4 · OS Internals</div>
        <h1 className="section-title">CPU Scheduling Algorithms</h1>
        <p className="section-subtitle">Watch how FCFS, Round Robin, and Priority scheduling dictate which process runs and when.</p>
      </div>

      <SimControls onReset={() => { setJobs(initialJobs()); setTime(0); setRunning(null); setGantt([]); setQuantumLeft(quantum) }} />

      {/* Algorithm selector */}
      <div style={{ display: 'flex', gap: 10, margin: '20px 0 0', flexWrap: 'wrap' }}>
        {(['FCFS', 'RR', 'Priority'] as Algorithm[]).map((a) => (
          <button
            key={a}
            id={`sched-algo-${a}`}
            onClick={() => { setAlgo(a); setJobs(initialJobs()); setTime(0); setRunning(null); setGantt([]) }}
            style={{
              padding: '8px 20px', borderRadius: 8, fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all 0.2s',
              border: `2px solid ${algo === a ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`,
              background: algo === a ? 'rgba(0,212,255,0.1)' : 'var(--bg-card)',
              color: algo === a ? 'var(--accent-cyan)' : 'var(--text-muted)',
              boxShadow: algo === a ? 'var(--glow-cyan)' : 'none',
            }}
          >
            {a === 'FCFS' ? 'First Come First Serve' : a === 'RR' ? `Round Robin (q=${quantum})` : 'Priority'}
          </button>
        ))}
        {algo === 'RR' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Quantum:</span>
            {[1, 2, 3, 4].map((q) => (
              <button key={q} onClick={() => setQuantum(q)} style={{ padding: '4px 10px', borderRadius: 6, border: `1px solid ${q === quantum ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`, background: q === quantum ? 'rgba(0,212,255,0.1)' : 'var(--bg-card)', color: q === quantum ? 'var(--accent-cyan)' : 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}>{q}</button>
            ))}
          </div>
        )}
      </div>

      <div className="sim-container" style={{ marginTop: 16 }}>
        {/* Current time */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, color: 'var(--accent-cyan)', fontWeight: 900 }}>
            T = {time}
          </div>
          {running && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent-green)', animation: 'pulse-green 1s infinite' }} />
              <span style={{ fontSize: 14, color: 'var(--accent-green)', fontWeight: 700 }}>
                Running: {jobs.find((j) => j.id === running)?.name}
              </span>
              {algo === 'RR' && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>quantum left: {quantumLeft}</span>}
            </div>
          )}
          {allDone && <span className="badge badge-green">All processes complete!</span>}
        </div>

        {/* Process table */}
        <div style={{ marginBottom: 20 }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 6px' }}>
            <thead>
              <tr>
                {['Process', 'Burst', 'Remaining', 'Priority', 'Wait Time', 'Status'].map((h) => (
                  <th key={h} style={{ textAlign: 'left', fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', padding: '0 12px 8px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr
                  key={j.id}
                  style={{
                    background: running === j.id ? `${j.color}12` : j.done ? 'rgba(16,185,129,0.05)' : 'var(--bg-card)',
                    borderRadius: 8,
                    transition: 'all 0.3s',
                  }}
                >
                  {[
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: running === j.id ? j.color : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>{running === j.id && <span style={{ animation: 'blink 0.5s infinite' }}>▶</span>}{j.name}</span>,
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{j.burstTime}</span>,
                    <div style={{ width: 80, height: 6, background: 'var(--bg-tertiary)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: `${(j.remaining / j.burstTime) * 100}%`, height: '100%', background: j.done ? 'var(--accent-green)' : j.color, borderRadius: 3, transition: 'width 0.3s' }} />
                    </div>,
                    <span className="badge badge-blue">{j.priority}</span>,
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{j.waitTime}</span>,
                    j.done
                      ? <span className="badge badge-green">Done</span>
                      : running === j.id
                      ? <span className="badge badge-green">Running</span>
                      : j.arrival <= time
                      ? <span className="badge badge-blue">Ready</span>
                      : <span className="badge" style={{ background: 'rgba(100,116,139,0.1)', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}>Not arrived</span>
                  ].map((cell, ci) => (
                    <td key={ci} style={{ padding: '10px 12px', borderTop: `1px solid var(--border-subtle)`, borderBottom: '1px solid transparent' }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Gantt chart */}
        {gantt.length > 0 && (
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Gantt Chart</div>
            <div style={{ display: 'flex', height: 44, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
              {gantt.map((g, i) => {
                const totalTime = gantt[gantt.length - 1].end
                const width = Math.max(((g.end - g.start) / totalTime) * 100, 2)
                return (
                  <div
                    key={i}
                    style={{
                      width: `${width}%`,
                      background: `${g.color}40`,
                      borderRight: i < gantt.length - 1 ? `1px solid ${g.color}80` : 'none',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {width > 4 && (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: g.color, fontWeight: 700 }}>
                        {jobs.find((j) => j.id === g.pid)?.name}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
            <div style={{ display: 'flex', gap: 0, marginTop: 4 }}>
              {gantt.map((g, i) => {
                const totalTime = gantt[gantt.length - 1].end
                const width = Math.max(((g.end - g.start) / totalTime) * 100, 2)
                return (
                  <div key={i} style={{ width: `${width}%`, textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)' }}>
                    {g.start}
                  </div>
                )
              })}
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)', marginLeft: 'auto' }}>{time}</div>
            </div>
          </div>
        )}

        <ExplanationPanel
          title={algo === 'FCFS' ? 'First Come First Serve' : algo === 'RR' ? 'Round Robin' : 'Priority Scheduling'}
          color="var(--accent-cyan)"
          text={
            algo === 'FCFS'
              ? <>FCFS runs processes in arrival order. Simple but can cause the <em>convoy effect</em> — a long job blocks all shorter ones behind it. Average wait time can be high.</>
              : algo === 'RR'
              ? <>Round Robin gives each process a fixed time <strong>quantum</strong>. Fair CPU sharing! Context switch overhead increases with smaller quantum. Good for interactive systems.</>
              : <>Priority scheduling always runs the highest-priority ready process. Can cause <em>starvation</em> of low-priority jobs — solved by <em>aging</em> (gradually increasing priority over time).</>
          }
        />
      </div>
    </div>
  )
}

export default CpuSchedulingSim
