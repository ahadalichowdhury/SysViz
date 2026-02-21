import React, { useEffect, useRef, useState } from 'react';
import { useSimStore } from '../../store/simStore';
import SimControls from '../SimControls';

const StoryBanner = ({ chapter, scene, highlight }: { chapter: string; scene: string; highlight: string }) => (
  <div style={{
    padding: '16px 20px', borderRadius: 14, marginBottom: 28,
    background: 'linear-gradient(135deg, rgba(251,191,36,0.07), rgba(251,146,60,0.07))',
    border: '1px solid rgba(251,191,36,0.3)',
    display: 'flex', gap: 14, alignItems: 'flex-start',
  }}>
    <span style={{ fontSize: 32, flexShrink: 0 }}>📖</span>
    <div>
      <div style={{ fontSize: 10, fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 5 }}>
        🎮 Your Story — {chapter}
      </div>
      <div style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.75, marginBottom: 6, whiteSpace: 'pre-line' }}>
        {scene}
      </div>
      <div style={{ fontSize: 12, color: '#f59e0b', fontWeight: 700 }}>
        👉 {highlight}
      </div>
    </div>
  </div>
)

const REGISTER_GROUPS = [
  {
    name: 'General Purpose Registers — the working hands',
    color: '#00d4ff',
    registers: [
      { name: 'RAX', bits: 64, desc: '🔢 The main "answer slot" — when you call a function, the result comes back here. Think of it as the answer box.' },
      { name: 'RBX', bits: 64, desc: '📦 A general storage slot — hold any number you need temporarily while doing work.' },
      { name: 'RCX', bits: 64, desc: '🔄 The counter — often used in loops ("do this 5 times"). Like counting on your fingers.' },
      { name: 'RDX', bits: 64, desc: '📤 Extra data holder — helps with big multiplication results and talking to hardware devices.' },
      { name: 'RSI', bits: 64, desc: '👆 Source slot — "where am I copying FROM?" Used when moving data from one place to another.' },
      { name: 'RDI', bits: 64, desc: '👇 Destination slot — "where am I copying TO?" Also holds the first argument when calling a function.' },
    ],
  },
  {
    name: 'Special Registers — the CPU\'s own bookkeeping',
    color: '#8b5cf6',
    registers: [
      { name: 'RIP', bits: 64, desc: '📍 The bookmark! This is the Program Counter. It always points to the NEXT instruction the CPU will run.' },
      { name: 'RSP', bits: 64, desc: '📄 Top of the stack — think of it as the top of a pile of papers. When you push something, the stack grows. When you pop, it shrinks.' },
      { name: 'RBP', bits: 64, desc: '📁 Base of the current function\'s "workspace" — like the bottom of your desk drawer for one job.' },
      { name: 'RFLAGS', bits: 64, desc: '🚦 A set of tiny indicator lights! ZF=1 means the last result was zero. CF means a number overflowed. Like warning lights on a car dashboard.' },
    ],
  },
]

const toBin = (n: number, bits = 16) => (n >>> 0).toString(2).padStart(bits, '0').slice(-bits)

const RegistersSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [values, setValues] = useState<Record<string, number>>({
    RAX: 0x2A, RBX: 0x10, RCX: 0x05, RDX: 0x00,
    RSI: 0x8048, RDI: 0x1000,
    RIP: 0x401080, RSP: 0xFFFF0, RBP: 0xFFFF8, RFLAGS: 0b0000,
  })
  const [activeReg, setActiveReg] = useState<string | null>('RAX')
  const [instruction, setInstruction] = useState('MOV RAX, 0x2A')
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const INSTRUCTIONS = [
    { code: 'MOV RAX, 0x2A', effect: () => ({ RAX: 0x2A }) },
    { code: 'ADD RBX, RAX', effect: (v: Record<string, number>) => ({ RBX: v.RBX + v.RAX, RFLAGS: v.RBX + v.RAX === 0 ? 0b0100 : 0 }) },
    { code: 'MOV RCX, 0x05', effect: () => ({ RCX: 0x05 }) },
    { code: 'LOOP: DEC RCX', effect: (v: Record<string, number>) => ({ RCX: v.RCX - 1, RFLAGS: v.RCX - 1 === 0 ? 0b0100 : 0 }) },
    { code: 'PUSH RBP', effect: (v: Record<string, number>) => ({ RSP: v.RSP - 8, RIP: v.RIP + 4 }) },
    { code: 'MOV RBP, RSP', effect: (v: Record<string, number>) => ({ RBP: v.RSP }) },
    { code: 'XOR RDX, RDX', effect: () => ({ RDX: 0, RFLAGS: 0b0100 }) },
    { code: 'POP RBP', effect: (v: Record<string, number>) => ({ RBP: v.RSP, RSP: v.RSP + 8 }) },
  ]
  const [instrIdx, setInstrIdx] = useState(0)

  const runInstruction = (idx: number) => {
    const instr = INSTRUCTIONS[idx]
    setInstruction(instr.code)
    const effect = instr.effect(values)
    setValues((prev) => ({ ...prev, ...effect, RIP: (prev.RIP + 4) }))
    setActiveReg(Object.keys(effect)[0])
  }

  useEffect(() => {
    if (!isPlaying) return
    timerRef.current = setInterval(() => {
      setInstrIdx((i) => {
        const next = (i + 1) % INSTRUCTIONS.length
        runInstruction(next)
        return next
      })
    }, 1200 / speed)
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed, values])

  return (
    <div>
      <StoryBanner
        chapter="Chapter 4 — Holding the Numbers Nearby"
        scene={`The game is running now! 🎮 Your character is walking around. At every moment, the game needs to know things like: Where is my player? How much health do they have? What direction are they facing?
These numbers change VERY fast. The CPU needs a place to keep them super close — not in RAM (that's too slow), but right there on the chip itself.
That's what registers are for! Think of them as the CPU's own hands, holding the numbers it's using RIGHT NOW.`}
        highlight="In this lesson, you'll see the registers — the CPU's tiny but ultra-fast memory slots."
      />
      <div className="section-header">
        <div className="section-eyebrow">Phase 1 · Lesson 4 of 5</div>
        <h1 className="section-title">CPU Registers 📝</h1>
        <p className="section-subtitle">
          Registers are the CPU's tiny, super-fast sticky notes — built right inside the chip.
          There are only about 16 of them, but they're 100× faster than RAM.
          The CPU can ONLY do math on numbers sitting in registers. <strong>Click any register to find out what it does!</strong>
        </p>
      </div>

      {/* Simple analogy */}
      <div style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.2)', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 28, flexShrink: 0 }}>🤚</span>
        <div>
          <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>Think of registers like your hands</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65 }}>
            Imagine you're doing math. You can only add numbers you're <strong>holding in your hands</strong>.
            If you need a number from your backpack (RAM), you first have to pick it up and hold it.
            That's exactly how the CPU works — it can only calculate with numbers currently in registers.
          </div>
        </div>
      </div>

      <SimControls onReset={() => {
        setValues({ RAX: 0x2A, RBX: 0x10, RCX: 0x05, RDX: 0x00, RSI: 0x8048, RDI: 0x1000, RIP: 0x401080, RSP: 0xFFFF0, RBP: 0xFFFF8, RFLAGS: 0b0000 })
        setActiveReg('RAX'); setInstruction('MOV RAX, 0x2A')
      }} />

      <div className="sim-container" style={{ marginTop: 16 }}>
        {/* Current instruction */}
        <div style={{ padding: '12px 16px', background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.25)', borderRadius: 10, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Running instruction:</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 15, color: 'var(--accent-cyan)', fontWeight: 700 }}>{instruction}</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>→ watch which register lights up!</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            {INSTRUCTIONS.map((i, idx) => (
              <button key={idx} onClick={() => { runInstruction(idx); setInstrIdx(idx) }}
                style={{ padding: '4px 10px', borderRadius: 6, border: `1px solid ${instrIdx === idx ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`, background: instrIdx === idx ? 'rgba(0,212,255,0.1)' : 'var(--bg-card)', color: instrIdx === idx ? 'var(--accent-cyan)' : 'var(--text-muted)', cursor: 'pointer', fontSize: 10, fontFamily: 'var(--font-mono)' }}>
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {REGISTER_GROUPS.map((group) => (
          <div key={group.name} style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, color: group.color, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 12, height: 12, borderRadius: 2, background: group.color, display: 'inline-block' }} />
              {group.name}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {group.registers.map((reg) => {
                const val = values[reg.name] ?? 0
                const isActive = activeReg === reg.name
                return (
                  <button
                    key={reg.name}
                    id={`reg-${reg.name}`}
                    onClick={() => setActiveReg(reg.name)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: `2px solid ${isActive ? group.color : 'var(--border-subtle)'}`,
                      background: isActive ? `${group.color}10` : 'var(--bg-card)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.25s',
                      boxShadow: isActive ? `0 0 16px ${group.color}40` : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 13, color: isActive ? group.color : 'var(--text-primary)' }}>{reg.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{reg.bits}-bit</span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-cyan)', fontWeight: 700, marginBottom: 4 }}>
                      0x{val.toString(16).toUpperCase().padStart(4, '0')}
                    </div>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {toBin(val, 16).split('').map((bit, bi) => (
                        <div key={bi} style={{ width: 9, height: 9, borderRadius: 1.5, background: bit === '1' ? group.color : 'var(--bg-tertiary)', opacity: bit === '1' ? 0.9 : 0.4 }} />
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        {activeReg && (
          <div style={{ marginTop: 16, padding: '16px 18px', borderRadius: 12, background: `${REGISTER_GROUPS.find(g => g.registers.some(r => r.name === activeReg))?.color ?? '#00d4ff'}08`, border: `1px solid ${REGISTER_GROUPS.find(g => g.registers.some(r => r.name === activeReg))?.color ?? '#00d4ff'}30` }}>
            <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text-primary)', marginBottom: 6 }}>
              📍 {activeReg} — what is it?
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {REGISTER_GROUPS.flatMap(g => g.registers).find(r => r.name === activeReg)?.desc}
            </div>
          </div>
        )}

        {/* Recap */}
        <div style={{ marginTop: 16, padding: '18px 20px', borderRadius: 14, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text-primary)', marginBottom: 12 }}>✅ What you just learned</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { e: '📝', t: 'Registers are tiny sticky notes inside the CPU — only about 16, but blazing fast.' },
              { e: '⚡', t: 'The CPU can ONLY do math on numbers in registers. Everything else must wait in RAM.' },
              { e: '📍', t: 'RIP (the Program Counter) is the CPU\'s bookmark — always pointing at the next instruction.' },
              { e: '🚦', t: 'RFLAGS has tiny indicator lights — they record if the last result was zero, negative, or overflowed.' },
            ].map((p, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{p.e}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p.t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegistersSim
