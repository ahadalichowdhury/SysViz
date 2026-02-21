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


// The example instruction we trace through: "Put the number 42 into R1"
// ─────────────────────────────────────────────────────────────
const CYCLE_STEPS = [
  {
    name: 'FETCH',
    icon: '📡',
    color: '#00d4ff',
    pc: '0x1000',
    ir: '—',
    regHighlight: 'PC',
    memAddressActive: 0,
    // Kid-friendly explanation content
    headline: 'Step 1 — Go get the instruction!',
    simple: 'The CPU needs to know what to do. It looks at its "bookmark" (the Program Counter) to find where the next instruction lives in memory.',
    detail: 'The Program Counter (PC) is like a bookmark. Right now it points to slot 0x1000 in RAM. The CPU reads that address, sends it along the address bus to RAM, and RAM sends back the instruction bytes through the data bus. The instruction lands in a special register called the MDR, then moves to the IR.',
    analogy: '📚 You open your reading book to the page your bookmark is on. That\'s where you left off — that\'s the instruction you need to read next.',
    what_changed: 'PC is active — it sent memory address 0x1000 to RAM. RAM is now sending back the instruction.',
  },
  {
    name: 'DECODE',
    icon: '🔍',
    color: '#f59e0b',
    pc: '0x1004',
    ir: 'MOV R1, #42',
    regHighlight: 'IR',
    memAddressActive: -1,
    headline: 'Step 2 — Figure out what the instruction means!',
    simple: 'The instruction is now sitting in the Instruction Register (IR). The Control Unit reads it and figures out what it\'s asking for.',
    detail: 'The Control Unit (CU) looks at the bits in the IR and decodes them. It sees: "this is a MOV instruction — it means copy the number 42 into register R1." It also notices the PC has already moved forward to 0x1004, so it\'s ready for the NEXT instruction after this one.',
    analogy: '🤔 You just read the sentence "Put 5 red apples in the basket". You had to understand: action = PUT, what = 5 red apples, where = the basket. That\'s decoding!',
    what_changed: 'IR now holds the instruction "MOV R1, #42". PC has moved to 0x1004 (the next instruction). Control Unit is reading the instruction.',
  },
  {
    name: 'EXECUTE',
    icon: '⚡',
    color: '#10b981',
    pc: '0x1004',
    ir: 'MOV R1, #42',
    regHighlight: 'R1',
    memAddressActive: -1,
    headline: 'Step 3 — Do it!',
    simple: 'The CPU carries out the instruction. "MOV R1, #42" means: put the number 42 into register R1. Done!',
    detail: 'The Control Unit tells the register file to write the value 42 into R1. MOV doesn\'t need the ALU (it\'s just copying a number, not doing math). R1 now holds 42. Then the whole cycle starts again from FETCH — but this time PC points to 0x1004, so it fetches the NEXT instruction.',
    analogy: '✅ You read "Put 5 apples in the basket" — now you actually pick up the apples and put them in. That\'s execute! The job is done.',
    what_changed: 'R1 now holds the value 42! The cycle is done. PC is ready to fetch the next instruction from 0x1004.',
  },
]

const CpuCycleSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [localStep, setLocalStep] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const maxSteps = CYCLE_STEPS.length

  useEffect(() => {
    if (isPlaying) {
      const interval = 1600 / speed
      timerRef.current = setInterval(() => {
        setLocalStep((prev) => (prev + 1) % maxSteps)
      }, interval)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [isPlaying, speed, maxSteps])

  const handleReset = () => setLocalStep(0)
  const current = CYCLE_STEPS[localStep]

  const REGISTERS = [
    { label: 'PC',   value: current.pc,              tip: 'Bookmark — where is the next instruction?' },
    { label: 'IR',   value: localStep === 0 ? '—' : 'MOV', tip: 'What instruction are we working on?' },
    { label: 'R1',   value: localStep === 2 ? '42' : '0',  tip: 'General purpose — store any number' },
    { label: 'SP',   value: '0xFF00',                tip: 'Stack Pointer — not used this cycle' },
    { label: 'FLAG', value: localStep === 2 ? 'Z=0' : '—', tip: 'Result flags (zero? negative? overflow?)' },
  ]

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>

      {/* ── STORY BANNER ──────────────────────────────────── */}
      <StoryBanner
        chapter="Chapter 2 — The CPU Starts Reading"
        scene={`The CPU is awake. Now what? It needs to know WHAT to do. The game (Minecraft) has millions of tiny instructions stored in memory — like a giant recipe book. 📚
The CPU reads one instruction at a time. First it FETCHES the instruction (goes to get it), then DECODES it (figures out what it means), then EXECUTES it (actually does it).
This 3-step loop happens BILLIONS of times every single second!`}
        highlight="In this lesson, you'll see exactly how the CPU reads and executes one instruction."
      />

      {/* ── HERO ────────────────────────────────────────────── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#00d4ff', marginBottom: 8 }}>
          Phase 1 · Lesson 2 of 5
        </div>
        <h1 style={{ fontSize: 34, fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 12px', lineHeight: 1.2 }}>
          Fetch → Decode → Execute
        </h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0, maxWidth: 620 }}>
          Remember the 3 steps the CPU repeats forever? Let's slow them way down and watch each one happen — step by step — for a real instruction.
        </p>
      </div>

      {/* ── WHAT WE'RE TRACING ──────────────────────────────── */}
      <div style={{ padding: '16px 20px', borderRadius: 14, background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.2)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 28 }}>🔬</span>
        <div>
          <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>
            Today we're tracing one instruction:&nbsp;
            <code style={{ background: 'rgba(0,212,255,0.12)', color: '#00d4ff', padding: '2px 8px', borderRadius: 5, fontSize: 14 }}>MOV R1, #42</code>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            In plain English: <strong>"Put the number 42 into register R1."</strong> That's it. Three steps to do one tiny thing.
          </div>
        </div>
      </div>

      {/* ── PIPELINE STAGES ─────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {CYCLE_STEPS.map((stage, i) => (
          <React.Fragment key={stage.name}>
            <button
              onClick={() => { setLocalStep(i) }}
              style={{
                padding: '14px 22px', borderRadius: 14, cursor: 'pointer', border: 'none',
                background: i === localStep ? `${stage.color}18` : i < localStep ? 'rgba(16,185,129,0.08)' : 'var(--bg-card)',
                outline: i === localStep ? `2px solid ${stage.color}` : i < localStep ? '2px solid #10b98160' : '1px solid var(--border-subtle)',
                boxShadow: i === localStep ? `0 0 24px ${stage.color}35` : 'none',
                transition: 'all 0.3s', position: 'relative',
              }}
            >
              {i === localStep && (
                <div style={{
                  position: 'absolute', inset: -2, borderRadius: 16,
                  border: `2px solid ${stage.color}`,
                  animation: 'pulse-glow 1.5s infinite', pointerEvents: 'none',
                }} />
              )}
              <div style={{ fontSize: 26, marginBottom: 4 }}>{stage.icon}</div>
              <div style={{ fontWeight: 900, fontSize: 13, color: i === localStep ? stage.color : i < localStep ? '#10b981' : 'var(--text-muted)', letterSpacing: '0.08em' }}>
                {stage.name}
              </div>
              {i < localStep && <div style={{ fontSize: 10, color: '#10b981', marginTop: 2 }}>✓ Done</div>}
              {i === localStep && <div style={{ fontSize: 10, color: stage.color, marginTop: 2 }}>● Now</div>}
              {i > localStep && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>Coming up</div>}
            </button>
            {i < CYCLE_STEPS.length - 1 && (
              <div style={{ fontSize: 22, color: i < localStep ? '#10b981' : 'var(--border-subtle)', fontWeight: 900 }}>→</div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* ── SIM CONTROLS ─────────────────────────────────────── */}
      <SimControls maxSteps={maxSteps} onReset={handleReset} />

      {/* ── 3-COLUMN VISUALIZATION ──────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 20, marginBottom: 20 }}>

        {/* RAM / Memory */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: 14, padding: '16px', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase' }}>
            💾 RAM (Main Memory)
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.4 }}>
            Like a library. Each slot has an address and holds one instruction.
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[
              { addr: '0x1000', val: 'MOV R1, #42',  label: 'Put 42 into R1', active: localStep === 0 },
              { addr: '0x1004', val: 'ADD R2, R1',   label: 'Add R1 to R2',   active: false },
              { addr: '0x1008', val: 'JMP 0x1000',   label: 'Jump back to start', active: false },
              { addr: '0x100C', val: 'HLT',           label: 'Stop.',          active: false },
            ].map((m) => (
              <div key={m.addr} style={{
                borderRadius: 8, border: `1px solid ${m.active ? current.color : 'var(--border-subtle)'}`,
                background: m.active ? `${current.color}12` : 'var(--bg-card)',
                padding: '8px 10px',
                boxShadow: m.active ? `0 0 12px ${current.color}30` : 'none',
                transition: 'all 0.3s',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'monospace', fontSize: 10, color: m.active ? current.color : 'var(--text-muted)' }}>{m.addr}</span>
                  {m.active && <span style={{ fontSize: 10, color: current.color, fontWeight: 800 }}>◀ PC here!</span>}
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: 12, color: m.active ? current.color : 'var(--text-primary)', fontWeight: 700, marginTop: 2 }}>{m.val}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>{m.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* What's happening on the Bus */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: 14, padding: '16px', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>
            🚌 What's happening?
          </div>

          {/* Active step visual */}
          <div style={{ padding: '14px', borderRadius: 12, background: `${current.color}10`, border: `1px solid ${current.color}40`, flex: 1 }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{current.icon}</div>
            <div style={{ fontWeight: 900, fontSize: 13, color: current.color, marginBottom: 8, letterSpacing: '0.08em' }}>
              {current.name} STAGE
            </div>

            {localStep === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'monospace', fontSize: 12 }}>
                <div style={{ padding: '6px 10px', background: 'rgba(0,212,255,0.1)', borderRadius: 6, color: '#00d4ff' }}>
                  📤 Address Bus: 0x1000
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>RAM searching…</div>
                <div style={{ padding: '6px 10px', background: 'rgba(0,212,255,0.1)', borderRadius: 6, color: '#00d4ff' }}>
                  📥 Data Bus: 10110001 00101010
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  (those 0s and 1s mean "MOV R1, #42")
                </div>
              </div>
            )}

            {localStep === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontFamily: 'monospace', fontSize: 12 }}>
                <div style={{ padding: '6px 10px', background: 'rgba(245,158,11,0.1)', borderRadius: 6, color: '#f59e0b' }}>
                  🔍 Opcode: <strong>MOV</strong> (copy a value)
                </div>
                <div style={{ padding: '6px 10px', background: 'rgba(245,158,11,0.1)', borderRadius: 6, color: '#f59e0b' }}>
                  📌 Destination: <strong>R1</strong> (register 1)
                </div>
                <div style={{ padding: '6px 10px', background: 'rgba(245,158,11,0.1)', borderRadius: 6, color: '#f59e0b' }}>
                  🔢 Value: <strong>42</strong> (decimal) = 0x2A
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                  Control Unit is planning the EXECUTE step
                </div>
              </div>
            )}

            {localStep === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 28, textAlign: 'center', margin: '8px 0' }}>42</div>
                <div style={{ padding: '6px 10px', background: 'rgba(16,185,129,0.1)', borderRadius: 6, color: '#10b981', fontFamily: 'monospace', fontSize: 12, textAlign: 'center' }}>
                  R1 ← 42 ✓
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 4 }}>
                  Done! R1 now holds 42.
                  <br />PC moves to 0x1004.
                  <br />Cycle starts again! 🔁
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Registers */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: 14, padding: '16px', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase' }}>
            📦 Registers
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.4 }}>
            The CPU's sticky notes. Super fast. Watch R1 change at step 3!
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {REGISTERS.map((reg) => {
              const isHighlighted = reg.label === current.regHighlight
              return (
                <div key={reg.label} style={{
                  borderRadius: 8, padding: '9px 12px',
                  border: `1px solid ${isHighlighted ? current.color : 'var(--border-subtle)'}`,
                  background: isHighlighted ? `${current.color}12` : 'var(--bg-card)',
                  boxShadow: isHighlighted ? `0 0 12px ${current.color}30` : 'none',
                  transition: 'all 0.3s',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 900, fontSize: 12, color: isHighlighted ? current.color : 'var(--text-muted)', fontFamily: 'monospace' }}>
                      {reg.label}
                      {isHighlighted && ' ◀'}
                    </span>
                    <span style={{ fontFamily: 'monospace', fontSize: 13, fontWeight: 700, color: isHighlighted ? current.color : '#00d4ff' }}>
                      {reg.value}
                    </span>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{reg.tip}</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── STEP EXPLANATION (kid friendly) ─────────────────── */}
      <div style={{
        padding: '20px 22px', borderRadius: 14, marginBottom: 24,
        background: `${current.color}06`, border: `1px solid ${current.color}30`,
        boxShadow: `0 0 30px ${current.color}08`,
        transition: 'all 0.4s',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span style={{ fontSize: 26 }}>{current.icon}</span>
          <div>
            <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 900, background: current.color + '20', color: current.color, border: `1px solid ${current.color}40`, letterSpacing: '0.08em' }}>
              {current.name}
            </span>
          </div>
          <span style={{ fontWeight: 900, fontSize: 17, color: 'var(--text-primary)' }}>{current.headline}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {/* Explanation */}
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.65, marginBottom: 10 }}>
              {current.simple}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {current.detail}
            </div>
          </div>

          {/* Analogy + what changed */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ padding: '12px 14px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                Think of it like this 👇
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.65, fontStyle: 'italic' }}>
                {current.analogy}
              </div>
            </div>
            <div style={{ padding: '10px 14px', background: current.color + '08', border: `1px solid ${current.color}25`, borderRadius: 10 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: current.color, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                ✅ What just changed?
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                {current.what_changed}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── RECAP + NEXT ─────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ padding: '18px 20px', borderRadius: 14, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text-primary)', marginBottom: 12 }}>✅ What you just learned</div>
          {[
            { e: '📡', t: 'FETCH — the CPU grabs the next instruction from RAM using the PC address.' },
            { e: '🔍', t: 'DECODE — the Control Unit reads the instruction and plans the work.' },
            { e: '⚡', t: 'EXECUTE — the CPU does the actual work (math, copy, jump, etc.).' },
            { e: '🔁', t: 'It repeats. PC moves forward. Next instruction begins. Billions of times per second!' },
          ].map((p, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{p.e}</span>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p.t}</span>
            </div>
          ))}
        </div>

        <div style={{
          padding: '18px 20px', borderRadius: 14,
          background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(0,212,255,0.08))',
          border: '1px solid rgba(139,92,246,0.2)',
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
        }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>🚀</div>
          <div style={{ fontWeight: 900, fontSize: 15, color: 'var(--text-primary)', marginBottom: 6 }}>Ready for Lesson 3?</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65, marginBottom: 12 }}>
            Next up: <strong style={{ color: '#8b5cf6' }}>How the ALU Does Math</strong> — we'll zoom into the calculator part and see how 5 + 3 becomes 8 using only 0s and 1s!
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>👈 Lesson 3 in the sidebar</div>
        </div>
      </div>

    </div>
  )
}

export default CpuCycleSim
