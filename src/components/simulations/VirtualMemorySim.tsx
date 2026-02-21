import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

interface Page {
  virtualPage: number
  physicalFrame: number | null
  valid: boolean
  dirty: boolean
  accessed: boolean
  swapped: boolean
}

const VirtualMemorySim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const NUM_VIRTUAL = 12
  const NUM_PHYSICAL = 6

  const [pages, setPages] = useState<Page[]>(
    Array.from({ length: NUM_VIRTUAL }, (_, i) => ({
      virtualPage: i,
      physicalFrame: i < NUM_PHYSICAL ? i : null,
      valid: i < NUM_PHYSICAL,
      dirty: false,
      accessed: false,
      swapped: i >= NUM_PHYSICAL,
    }))
  )
  const [tlb, setTlb] = useState<{ vp: number; pf: number }[]>([])
  const [accessVP, setAccessVP] = useState<number | null>(null)
  const [tlbHit, setTlbHit] = useState<boolean | null>(null)
  const [log, setLog] = useState<string[]>(['Virtual memory initialized.'])
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const addLog = (m: string) => setLog((p) => [...p.slice(-7), m])

  const accessPage = (vp: number) => {
    setAccessVP(vp)
    const page = pages[vp]

    // Check TLB first
    const tlbEntry = tlb.find((t) => t.vp === vp)
    if (tlbEntry) {
      setTlbHit(true)
      addLog(`✅ TLB Hit! VP${vp} → Frame ${tlbEntry.pf} (fast!)`)
      setPages((prev) => prev.map((p) => p.virtualPage === vp ? { ...p, accessed: true } : p))
      return
    }

    setTlbHit(false)
    // Walk page table
    if (page.valid) {
      addLog(`📋 Page Table Hit: VP${vp} → Frame ${page.physicalFrame}`)
      setTlb((prev) => [...prev.slice(-3), { vp, pf: page.physicalFrame! }])
      setPages((prev) => prev.map((p) => p.virtualPage === vp ? { ...p, accessed: true } : p))
    } else {
      // Page fault
      addLog(`⚠️ PAGE FAULT for VP${vp}! Loading from swap...`)
      // Replace first non-accessed frame
      const victim = pages.find((p) => p.valid && !p.accessed)
      if (victim) {
        setPages((prev) => prev.map((p) => {
          if (p.virtualPage === victim.virtualPage) return { ...p, valid: false, physicalFrame: null, swapped: true, accessed: false }
          if (p.virtualPage === vp) return { ...p, valid: true, physicalFrame: victim.physicalFrame!, swapped: false, accessed: true }
          return p
        }))
        setTlb((prev) => [...prev.filter((t) => t.vp !== victim.virtualPage).slice(-3), { vp, pf: victim.physicalFrame! }])
        addLog(`🔄 Swapped VP${victim.virtualPage} out, VP${vp} loaded into Frame ${victim.physicalFrame}`)
      }
    }
  }

  useEffect(() => {
    if (!isPlaying) return
    timerRef.current = setInterval(() => {
      const vp = Math.floor(Math.random() * NUM_VIRTUAL)
      accessPage(vp)
    }, 1500 / speed)
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed, pages, tlb])

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 4 · OS Internals</div>
        <h1 className="section-title">Virtual Memory & Paging</h1>
        <p className="section-subtitle">Virtual addresses are translated to physical frames via the page table. Click any virtual page to simulate an access.</p>
      </div>

      <SimControls onReset={() => {
        setPages(Array.from({ length: NUM_VIRTUAL }, (_, i) => ({ virtualPage: i, physicalFrame: i < NUM_PHYSICAL ? i : null, valid: i < NUM_PHYSICAL, dirty: false, accessed: false, swapped: i >= NUM_PHYSICAL })))
        setTlb([])
        setAccessVP(null)
        setTlbHit(null)
        setLog(['System reset.'])
      }} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 24, alignItems: 'start' }}>
          {/* Virtual address space */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>Virtual Address Space</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {pages.map((page) => (
                <button
                  key={page.virtualPage}
                  id={`vpage-${page.virtualPage}`}
                  onClick={() => accessPage(page.virtualPage)}
                  style={{
                    padding: '10px 8px',
                    borderRadius: 8,
                    border: `2px solid ${accessVP === page.virtualPage ? 'var(--accent-cyan)' : page.valid ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                    background: accessVP === page.virtualPage ? 'rgba(0,212,255,0.1)' : page.valid ? 'rgba(16,185,129,0.06)' : 'rgba(239,68,68,0.06)',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.3s',
                    boxShadow: accessVP === page.virtualPage ? 'var(--glow-cyan)' : 'none',
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>VP {page.virtualPage}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: page.valid ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                    {page.valid ? `PF ${page.physicalFrame}` : 'SWAP'}
                  </div>
                  <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>
                    {page.accessed ? '🔵' : ''}{page.dirty ? '✏️' : ''}{page.swapped ? '💤' : ''}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* TLB in the middle */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>TLB</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>Translation Lookaside Buffer</div>
            {tlbHit !== null && (
              <span className={`badge ${tlbHit ? 'badge-green' : 'badge-yellow'}`}>
                {tlbHit ? 'TLB HIT ⚡' : 'TLB MISS'}
              </span>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%' }}>
              {tlb.length === 0 ? (
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: '12px' }}>Empty</div>
              ) : (
                tlb.map((entry, i) => (
                  <div key={i} style={{
                    padding: '6px 10px', borderRadius: 6,
                    background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
                    display: 'flex', justifyContent: 'space-between', gap: 10,
                    fontFamily: 'var(--font-mono)', fontSize: 11,
                  }}>
                    <span style={{ color: 'var(--text-muted)' }}>VP{entry.vp}</span>
                    <span style={{ color: 'var(--text-muted)' }}>→</span>
                    <span style={{ color: 'var(--accent-cyan)' }}>F{entry.pf}</span>
                  </div>
                ))
              )}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
              ↕ Page Table<br/>(in RAM)
            </div>
          </div>

          {/* Physical memory */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>Physical RAM Frames</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {Array.from({ length: NUM_PHYSICAL }, (_, f) => {
                const occupant = pages.find((p) => p.physicalFrame === f && p.valid)
                return (
                  <div
                    key={f}
                    style={{
                      padding: '10px 14px',
                      background: occupant ? 'rgba(16,185,129,0.08)' : 'var(--bg-card)',
                      border: `1px solid ${occupant ? 'rgba(16,185,129,0.3)' : 'var(--border-subtle)'}`,
                      borderRadius: 8,
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>Frame {f}</span>
                    {occupant ? (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: 'var(--accent-green)' }}>
                        VP {occupant.virtualPage}
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>free</span>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Swap area */}
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>💤 Swap (Disk)</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {pages.filter((p) => p.swapped).map((p) => (
                  <span key={p.virtualPage} style={{ padding: '4px 8px', borderRadius: 6, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent-red)' }}>
                    VP{p.virtualPage}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Log */}
        <div style={{ marginTop: 16, background: '#050810', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 10, fontFamily: 'var(--font-mono)', fontSize: 11, height: 100, overflowY: 'auto' }}>
          {log.map((l, i) => (
            <div key={i} style={{ color: l.includes('⚠️') ? 'var(--accent-red)' : l.includes('✅') ? 'var(--accent-green)' : l.includes('🔄') ? 'var(--accent-yellow)' : 'var(--text-secondary)', marginBottom: 3 }}>
              {l}
            </div>
          ))}
        </div>

        <ExplanationPanel
          title="Virtual Memory Translation"
          color="var(--accent-purple)"
          text={<>Each process sees a <strong>virtual address space</strong>. The <em>page table</em> maps virtual pages to physical frames. The <strong>TLB</strong> caches recent translations for speed. On a <em>page fault</em>, the OS loads the missing page from disk (swap), possibly evicting another page using algorithms like LRU.</>}
        />
      </div>
    </div>
  )
}

export default VirtualMemorySim
