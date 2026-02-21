import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

type CacheLineState = 'Modified' | 'Exclusive' | 'Shared' | 'Invalid'

interface CoreCacheState {
  coreId: number
  state: CacheLineState
  value: number
  color: string
}

const STATE_COLORS: Record<CacheLineState, string> = {
  Modified: '#ef4444',
  Exclusive: '#00d4ff',
  Shared: '#10b981',
  Invalid: '#6b7280',
}

const MESI_DESC: Record<CacheLineState, string> = {
  Modified: 'This core has a dirty copy — other caches must be invalidated before this writes to RAM.',
  Exclusive: 'This core is the only one with this line. Can upgrade to Modified without bus traffic.',
  Shared: 'Multiple cores may have a clean copy. Any write requires invalidating other caches.',
  Invalid: 'This cache line is stale — must fetch from another cache or RAM on next access.',
}

const CacheCoherenceSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [cores, setCores] = useState<CoreCacheState[]>([
    { coreId: 0, state: 'Exclusive', value: 42, color: '#00d4ff' },
    { coreId: 1, state: 'Invalid', value: 0, color: '#8b5cf6' },
    { coreId: 2, state: 'Invalid', value: 0, color: '#10b981' },
    { coreId: 3, state: 'Invalid', value: 0, color: '#f59e0b' },
  ])
  const [busEvent, setBusEvent] = useState<string>('')
  const [memValue, setMemValue] = useState(42)
  const [log, setLog] = useState<string[]>(['Core 0 has Exclusive access to cache line (value=42)'])
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const addLog = (msg: string) => setLog((p) => [...p.slice(-6), msg])

  const handleRead = (coreId: number) => {
    setCores((prev) => {
      const updated = prev.map((c) => ({ ...c }))
      const target = updated[coreId]
      const owner = updated.find((c) => c.state === 'Modified')

      if (target.state !== 'Invalid') {
        addLog(`Core ${coreId}: Cache HIT! State=${target.state} Value=${target.value}`)
        return updated
      }

      // Cache miss — fetch
      if (owner) {
        // Write back and share
        setBusEvent(`BusRd from Core ${coreId} — Core ${owner.coreId} writes back (M→S)`)
        addLog(`BusRd: Core ${coreId} misses. Core ${owner.coreId} flushes (M→S).`)
        setMemValue(owner.value)
        updated[owner.coreId] = { ...owner, state: 'Shared' }
        target.state = 'Shared'
        target.value = owner.value
      } else {
        const sharedOwners = updated.filter((c) => c.state === 'Shared' || c.state === 'Exclusive')
        if (sharedOwners.length > 0) {
          setBusEvent(`BusRd from Core ${coreId} — Sharing line (E→S or cache-to-cache)`)
          addLog(`BusRd: Core ${coreId} gets Shared copy.`)
          updated.forEach((c) => { if (c.state === 'Exclusive') c.state = 'Shared' })
          target.state = 'Shared'
          target.value = sharedOwners[0].value
        } else {
          setBusEvent(`BusRd from Core ${coreId} — Fetching from RAM (Miss)`)
          addLog(`BusRd: Core ${coreId} fetches from RAM. E state.`)
          target.state = 'Exclusive'
          target.value = memValue
        }
      }
      return updated
    })
  }

  const handleWrite = (coreId: number, val: number) => {
    setCores((prev) => {
      const updated = prev.map((c) => ({ ...c }))
      const target = updated[coreId]

      // Invalidate all other caches
      setBusEvent(`BusInvalidate from Core ${coreId} → All others go Invalid (MESI)`)
      addLog(`BusInvalidate: Core ${coreId} writes ${val}. All other cores → Invalid.`)

      updated.forEach((c) => {
        if (c.coreId !== coreId) c.state = 'Invalid'
      })
      target.state = 'Modified'
      target.value = val
      return updated
    })
  }

  useEffect(() => {
    if (!isPlaying) return
    let tick = 0
    timerRef.current = setInterval(() => {
      const coreId = tick % 4
      if (tick % 3 === 0) handleRead(coreId)
      else handleWrite(coreId, Math.floor(Math.random() * 100))
      tick++
    }, 1500 / speed)
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed, memValue])

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 5 · Advanced Concepts</div>
        <h1 className="section-title">Cache Coherence (MESI Protocol)</h1>
        <p className="section-subtitle">When multiple cores cache the same memory line, the MESI protocol keeps them consistent. Click Read/Write to see the protocol in action.</p>
      </div>

      <SimControls onReset={() => {
        setCores([
          { coreId: 0, state: 'Exclusive', value: 42, color: '#00d4ff' },
          { coreId: 1, state: 'Invalid', value: 0, color: '#8b5cf6' },
          { coreId: 2, state: 'Invalid', value: 0, color: '#10b981' },
          { coreId: 3, state: 'Invalid', value: 0, color: '#f59e0b' },
        ])
        setMemValue(42); setLog(['Reset.']); setBusEvent('')
      }} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        {/* Bus event */}
        {busEvent && (
          <div style={{ padding: '8px 14px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, marginBottom: 16, fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-yellow)', animation: 'slideInUp 0.3s ease' }}>
            📡 {busEvent}
          </div>
        )}

        {/* Core grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
          {cores.map((core) => (
            <div key={core.coreId} style={{
              padding: '14px 12px',
              background: `${STATE_COLORS[core.state]}10`,
              border: `2px solid ${STATE_COLORS[core.state]}50`,
              borderRadius: 10,
              textAlign: 'center',
              transition: 'all 0.3s',
            }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: core.color, marginBottom: 8 }}>Core {core.coreId}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 900, color: STATE_COLORS[core.state], marginBottom: 4 }}>
                {core.state === 'Invalid' ? '?' : core.value}
              </div>
              <div style={{ fontSize: 10, fontWeight: 700, color: STATE_COLORS[core.state], padding: '2px 6px', borderRadius: 4, background: `${STATE_COLORS[core.state]}15`, marginBottom: 10 }}>
                {core.state[0]} — {core.state}
              </div>
              <div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
                <button onClick={() => handleRead(core.coreId)}
                  style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid rgba(16,185,129,0.4)', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-green)', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}>
                  Read
                </button>
                <button onClick={() => handleWrite(core.coreId, Math.floor(Math.random() * 100))}
                  style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}>
                  Write
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* RAM */}
        <div style={{ textAlign: 'center', padding: '12px 20px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 10, marginBottom: 16 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--accent-yellow)' }}>
            🧠 RAM — value: <strong>{memValue}</strong> (source of truth for non-Modified lines)
          </span>
        </div>

        {/* MESI state legend */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
          {(['Modified', 'Exclusive', 'Shared', 'Invalid'] as CacheLineState[]).map((state) => (
            <div key={state} style={{ padding: '8px 10px', background: `${STATE_COLORS[state]}08`, border: `1px solid ${STATE_COLORS[state]}30`, borderRadius: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 12, color: STATE_COLORS[state], marginBottom: 3 }}>{state[0]} — {state}</div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.4 }}>{MESI_DESC[state].slice(0, 60)}...</div>
            </div>
          ))}
        </div>

        {/* Log */}
        <div style={{ background: '#050810', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 10, height: 100, overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
          {log.map((l, i) => <div key={i} style={{ color: l.includes('HIT') ? 'var(--accent-green)' : l.includes('M→') || l.includes('Invalid') ? 'var(--accent-red)' : 'var(--accent-yellow)', marginBottom: 2 }}>{l}</div>)}
        </div>

        <ExplanationPanel
          title="MESI Cache Coherence Protocol"
          color="var(--accent-cyan)"
          text={<>MESI prevents <em>stale reads</em> in multi-core systems. When a core writes, it broadcasts a <strong>BusInvalidate</strong> — other cores mark their copy Invalid. The next read from an invalid core causes a <em>cache miss</em> and fetches the latest value. This bus traffic is why multi-core synchronization has overhead.</>}
        />
      </div>
    </div>
  )
}

export default CacheCoherenceSim
