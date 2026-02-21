import React, { useState } from 'react'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

const SEGMENTS = [
  { name: 'Stack', color: '#8b5cf6', size: 80, desc: 'Local variables, function arguments, return addresses. Grows downward (high→low addresses). Fixed per-thread. Overflow = crash.', addr: 'High', icon: '📚', items: ['Local vars', 'Return addr', 'Saved regs', 'Stack frames'] },
  { name: 'Heap', color: '#10b981', size: 120, desc: 'Dynamic allocations via malloc()/new. Grows upward. Managed by runtime. Memory leaks if not freed. Fragmentation possible.', addr: '↕ Flexible', icon: '💾', items: ['malloc() objects', 'new[] arrays', 'std::string data', 'Runtime structs'] },
  { name: 'BSS', color: '#f59e0b', size: 40, desc: 'Block Started by Symbol — uninitialized global/static variables. Zeroed by OS at load time. Takes no space in binary file.', addr: 'Fixed', icon: '🔲', items: ['static int x;', 'global arrays', 'Zeroed by OS'] },
  { name: 'Data', color: '#f97316', size: 50, desc: 'Initialized global and static variables. Stored in binary. Read-write section.', addr: 'Fixed', icon: '📊', items: ['int g = 42;', 'const char* s', 'static vars'] },
  { name: 'Text (Code)', color: '#00d4ff', size: 90, desc: 'Machine code instructions. Read-only to prevent self-modification. Loaded from ELF .text section. Entry point (_start) is here.', addr: 'Low', icon: '⚙️', items: ['main()', 'printf()', 'Machine instructions', 'ELF .text section'] },
]

const MemoryLayoutSim: React.FC = () => {
  const [activeSegIdx, setActiveSegIdx] = useState(0)
  const active = SEGMENTS[activeSegIdx]

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 2 · Process & Memory</div>
        <h1 className="section-title">Process Memory Layout</h1>
        <p className="section-subtitle">Every process has a structured virtual address space divided into segments with different purposes and permissions.</p>
      </div>

      <SimControls onReset={() => setActiveSegIdx(0)} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 32, alignItems: 'start' }}>
          {/* Memory map diagram */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8, textAlign: 'center' }}>
              Virtual Address Space
            </div>
            <div style={{ fontSize: 9, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 4 }}>↑ HIGH (0xFFFFFFFF)</div>
            <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 8, overflow: 'hidden' }}>
              {SEGMENTS.map((seg, i) => (
                <button
                  key={seg.name}
                  id={`memlayout-seg-${seg.name.toLowerCase().replace(/\s/g, '-')}`}
                  onClick={() => setActiveSegIdx(i)}
                  style={{
                    width: '100%',
                    height: seg.size,
                    background: i === activeSegIdx ? `${seg.color}30` : `${seg.color}12`,
                    border: 'none',
                    borderBottom: i < SEGMENTS.length - 1 ? `1px solid ${seg.color}30` : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                    boxShadow: i === activeSegIdx ? `inset 0 0 20px ${seg.color}20` : 'none',
                    position: 'relative',
                  }}
                >
                  {i === 0 && (
                    <div style={{ position: 'absolute', left: '-40px', top: 8, fontSize: 9, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>0xFFFF↑</div>
                  )}
                  <span style={{ fontSize: 14 }}>{seg.icon}</span>
                  <span style={{ fontWeight: 700, fontSize: 12, color: i === activeSegIdx ? seg.color : 'var(--text-secondary)' }}>{seg.name}</span>
                  {i === 1 && (
                    <>
                      <span style={{ fontSize: 9, color: seg.color }}>↓ grows</span>
                      <div style={{ height: 16 }} />
                      <span style={{ fontSize: 9, color: SEGMENTS[0].color }}>↑ Stack grows</span>
                    </>
                  )}
                  {i === activeSegIdx && (
                    <div style={{ position: 'absolute', right: -2, top: '50%', transform: 'translateY(-50%)', width: 4, height: '80%', background: seg.color, borderRadius: 2 }} />
                  )}
                </button>
              ))}
            </div>
            <div style={{ fontSize: 9, color: 'var(--text-muted)', textAlign: 'center', marginTop: 4 }}>↓ LOW (0x00400000)</div>
          </div>

          {/* Segment details */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <span style={{ fontSize: 32 }}>{active.icon}</span>
              <div>
                <div style={{ fontWeight: 800, fontSize: 22, color: active.color }}>{active.name}</div>
                <span className={`badge badge-cyan`} style={{ background: `${active.color}18`, color: active.color, borderColor: `${active.color}40`, marginTop: 4 }}>
                  {active.addr} address
                </span>
              </div>
            </div>

            <div style={{ padding: '16px 20px', background: `${active.color}08`, border: `1px solid ${active.color}30`, borderRadius: 10, marginBottom: 16 }}>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{active.desc}</p>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Contents</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {active.items.map((item) => (
                  <div key={item} style={{ padding: '8px 12px', background: 'var(--bg-card)', border: `1px solid ${active.color}25`, borderRadius: 6 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: active.color }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Segment selector tabs */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {SEGMENTS.map((seg, i) => (
                <button key={seg.name} onClick={() => setActiveSegIdx(i)}
                  style={{
                    padding: '6px 12px', borderRadius: 8, border: `1px solid ${i === activeSegIdx ? seg.color : 'var(--border-subtle)'}`,
                    background: i === activeSegIdx ? `${seg.color}15` : 'var(--bg-card)',
                    color: i === activeSegIdx ? seg.color : 'var(--text-muted)',
                    cursor: 'pointer', fontSize: 12, fontWeight: 600, transition: 'all 0.2s',
                  }}
                >
                  {seg.icon} {seg.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ExplanationPanel
          title="Memory Segment Isolation"
          color={active.color}
          text={<>The OS gives each process its own <strong>virtual address space</strong>. Segments are isolated — a bug in one won't corrupt another. The hardware enforces permissions: <em>.text is read-only</em>, stack is non-executable (NX bit), preventing many attacks. C++ <code>new</code> uses the heap; local variables use the stack.</>}
        />
      </div>
    </div>
  )
}

export default MemoryLayoutSim
