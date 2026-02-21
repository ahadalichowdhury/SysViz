import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

interface HeapBlock {
  id: number
  size: number
  addr: string
  freed: boolean
  label: string
  color: string
}

let blockIdCounter = 0

const COLORS = ['#00d4ff', '#8b5cf6', '#10b981', '#f59e0b', '#f97316', '#ec4899']

const HeapAllocSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [blocks, setBlocks] = useState<HeapBlock[]>([])
  const [log, setLog] = useState<string[]>(['Heap initialized. Ready for allocations.'])
  const [allocSize, setAllocSize] = useState(64)
  const [heapUsed, setHeapUsed] = useState(0)
  const HEAP_TOTAL = 1024
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const addLog = (msg: string) => setLog((prev) => [...prev.slice(-9), msg])

  const malloc = (size: number, label = `obj_${blockIdCounter}`) => {
    if (heapUsed + size > HEAP_TOTAL) {
      addLog(`❌ malloc(${size}B) FAILED — out of memory!`)
      return
    }
    const block: HeapBlock = {
      id: blockIdCounter++,
      size,
      addr: `0x${(0x10000 + heapUsed).toString(16).toUpperCase()}`,
      freed: false,
      label,
      color: COLORS[blockIdCounter % COLORS.length],
    }
    setBlocks((prev) => [...prev, block])
    setHeapUsed((p) => p + size)
    addLog(`✅ malloc(${size}B) → ${block.addr} [${label}]`)
  }

  const free = (id: number) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id === id && !b.freed) {
          addLog(`🗑️ free(${b.addr}) — freed ${b.size}B [${b.label}]`)
          setHeapUsed((p) => p - b.size)
          return { ...b, freed: true }
        }
        return b
      })
    )
  }

  const compact = () => {
    setBlocks((prev) => {
      const active = prev.filter((b) => !b.freed)
      let offset = 0
      const compacted = active.map((b) => {
        const newAddr = `0x${(0x10000 + offset).toString(16).toUpperCase()}`
        offset += b.size
        return { ...b, addr: newAddr }
      })
      setHeapUsed(offset)
      addLog('🔧 Heap compacted — fragmentation eliminated')
      return compacted
    })
  }

  useEffect(() => {
    if (isPlaying) {
      const labels = ['string', 'array', 'struct', 'buffer', 'node']
      let step = 0
      timerRef.current = setInterval(() => {
        if (step % 3 === 2 && blocks.length > 0) {
          const active = blocks.filter((b) => !b.freed)
          if (active.length > 0) free(active[0].id)
        } else {
          malloc(Math.floor(Math.random() * 120) + 32, labels[step % labels.length])
        }
        step++
      }, 1200 / speed)
    }
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed, blocks])

  const fragmentation = blocks.filter((b) => b.freed).reduce((acc, b) => acc + b.size, 0)

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 2 · Process & Memory</div>
        <h1 className="section-title">Heap Allocation (malloc / free)</h1>
        <p className="section-subtitle">Visualize dynamic memory allocation, deallocation, and fragmentation on the heap.</p>
      </div>

      <SimControls onReset={() => { setBlocks([]); setHeapUsed(0); setLog(['Heap reset.']); blockIdCounter = 0 }} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
          {/* Heap map */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Heap Map (1 KB)
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="badge badge-green">{heapUsed}B used</span>
                <span className="badge badge-red">{fragmentation}B fragmented</span>
              </div>
            </div>

            {/* Heap bar */}
            <div style={{ height: 40, background: 'var(--bg-tertiary)', borderRadius: 8, overflow: 'hidden', position: 'relative', marginBottom: 16, border: '1px solid var(--border-subtle)' }}>
              {blocks.map((block) => {
                const startPct = (parseInt(block.addr, 16) - 0x10000) / HEAP_TOTAL * 100
                const widthPct = block.size / HEAP_TOTAL * 100
                return (
                  <div
                    key={block.id}
                    style={{
                      position: 'absolute',
                      left: `${startPct}%`,
                      width: `${widthPct}%`,
                      height: '100%',
                      background: block.freed
                        ? 'rgba(239,68,68,0.2)'
                        : `${block.color}60`,
                      borderRight: `1px solid ${block.freed ? '#ef4444' : block.color}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      transition: 'all 0.3s',
                    }}
                  >
                    {widthPct > 5 && (
                      <span style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: block.freed ? '#ef4444' : block.color, fontWeight: 700 }}>
                        {block.freed ? '✗' : block.label?.slice(0, 6)}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Block list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 240, overflowY: 'auto' }}>
              {blocks.map((block) => (
                <div
                  key={block.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 12px',
                    background: block.freed ? 'rgba(239,68,68,0.06)' : `${block.color}0a`,
                    border: `1px solid ${block.freed ? 'rgba(239,68,68,0.3)' : block.color + '30'}`,
                    borderRadius: 8,
                    opacity: block.freed ? 0.6 : 1,
                    transition: 'all 0.3s',
                  }}
                >
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: block.freed ? '#ef4444' : block.color }} />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{block.addr}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: block.freed ? '#ef4444' : block.color, flex: 1 }}>{block.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{block.size}B</span>
                  {!block.freed ? (
                    <button
                      onClick={() => free(block.id)}
                      style={{ padding: '3px 8px', borderRadius: 4, border: '1px solid rgba(239,68,68,0.5)', background: 'rgba(239,68,68,0.1)', color: '#ef4444', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}
                    >
                      free()
                    </button>
                  ) : (
                    <span style={{ fontSize: 10, color: '#ef4444' }}>FREED</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Controls & log */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Manual Allocate</div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                {[32, 64, 128, 256].map((s) => (
                  <button
                    key={s}
                    onClick={() => setAllocSize(s)}
                    style={{
                      padding: '4px 8px', borderRadius: 6, border: `1px solid ${allocSize === s ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`,
                      background: allocSize === s ? 'rgba(0,212,255,0.1)' : 'var(--bg-card)',
                      color: allocSize === s ? 'var(--accent-cyan)' : 'var(--text-muted)',
                      cursor: 'pointer', fontSize: 11, fontWeight: 600,
                    }}
                  >
                    {s}B
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  id="heap-malloc-btn"
                  onClick={() => malloc(allocSize)}
                  style={{ flex: 1, padding: '8px', borderRadius: 8, border: '1px solid rgba(16,185,129,0.4)', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-green)', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700 }}
                >
                  malloc({allocSize})
                </button>
                <button
                  id="heap-compact-btn"
                  onClick={compact}
                  style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(139,92,246,0.4)', background: 'rgba(139,92,246,0.1)', color: 'var(--accent-purple)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                >
                  Compact
                </button>
              </div>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Used', value: heapUsed + 'B', color: 'var(--accent-green)' },
                { label: 'Free', value: (HEAP_TOTAL - heapUsed) + 'B', color: 'var(--accent-cyan)' },
                { label: 'Blocks', value: String(blocks.filter(b => !b.freed).length), color: 'var(--accent-blue)' },
                { label: 'Fragmented', value: fragmentation + 'B', color: 'var(--accent-red)' },
              ].map((stat) => (
                <div key={stat.label} style={{ padding: '8px 10px', background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{stat.label}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: stat.color, fontWeight: 700 }}>{stat.value}</div>
                </div>
              ))}
            </div>

            {/* Log */}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Event Log</div>
              <div style={{ background: '#050810', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '10px', fontFamily: 'var(--font-mono)', fontSize: 11, height: 160, overflowY: 'auto' }}>
                {log.map((l, i) => (
                  <div key={i} style={{ color: l.startsWith('❌') ? 'var(--accent-red)' : l.startsWith('🗑') ? 'var(--accent-yellow)' : 'var(--accent-green)', marginBottom: 3 }}>
                    {l}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ExplanationPanel
          title="Heap Allocation"
          color="var(--accent-green)"
          text={<>The heap is a region of memory managed dynamically at runtime. <code>malloc(n)</code> asks the OS for <code>n</code> bytes and returns a pointer. <code>free(ptr)</code> returns it. Over time, freed blocks can leave gaps — this is <strong>fragmentation</strong>, which wastes memory and slows allocation. Garbage-collected languages handle this automatically.</>}
        />
      </div>
    </div>
  )
}

export default HeapAllocSim
