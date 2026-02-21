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

type AluOp = 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'NOT' | 'SHL' | 'SHR'


interface OpConfig {
  label: AluOp
  icon: string
  color: string
  a: number
  b: number
  compute: (a: number, b: number) => number
  desc: React.ReactNode
}

const OPS: OpConfig[] = [
  {
    label: 'ADD', icon: '+', color: '#00d4ff', a: 25, b: 17,
    compute: (a, b) => a + b,
    desc: <>🧮 <strong>ADD means add two numbers together.</strong> Here we do 25 + 17 = 42. It's the same as normal math — but the ALU does it in one tiny flash of electricity! In computer language (binary): 011001 + 010001 = 101010.</>
  },
  {
    label: 'SUB', icon: '−', color: '#f97316', a: 42, b: 17,
    compute: (a, b) => a - b,
    desc: <>➖ <strong>SUB means subtract (take away).</strong> Here we do 42 - 17 = 25. It's like normal subtraction! Secretly, the ALU actually adds a "flipped" version of 17 — but the result is the same. Math shortcut!</>
  },
  {
    label: 'AND', icon: '&', color: '#8b5cf6', a: 0b1101, b: 0b1010,
    compute: (a, b) => a & b,
    desc: <>🤝 <strong>AND checks two bits — both must be 1 to get a 1 out.</strong> Think of it like two light switches: the light only turns on if BOTH switches are ON at the same time. Used to check if specific features are turned on.</>
  },
  {
    label: 'OR', icon: '|', color: '#10b981', a: 0b1100, b: 0b0011,
    compute: (a, b) => a | b,
    desc: <>💡 <strong>OR checks two bits — if EITHER one is 1, you get a 1 out.</strong> Like a light that turns on if switch A OR switch B is flipped. Used to turn features ON.</>
  },
  {
    label: 'XOR', icon: '⊕', color: '#f59e0b', a: 0b1010, b: 0b1100,
    compute: (a, b) => a ^ b,
    desc: <>🔄 <strong>XOR means "one or the other, but not both".</strong> If the two bits are DIFFERENT, you get 1. If they're the SAME, you get 0. Fun trick: XOR a number with itself and you always get zero! Used for swapping values super fast.</>
  },
  {
    label: 'SHL', icon: '<<', color: '#ec4899', a: 5, b: 2,
    compute: (a, b) => (a << b) & 0xFF,
    desc: <>⬅️ <strong>SHL means Shift Left — it slides all the bits to the left.</strong> This is a secret trick to multiply by 2 really fast! Shifting left 1 time = ×2. Shifting left 2 times = ×4. So 5 shifted left 2 = 5 × 4 = 20. Way faster than normal multiplication!</>
  },
]

const toBin = (n: number, bits = 8) => (n >>> 0).toString(2).padStart(bits, '0')

const AluSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [opIdx, setOpIdx] = useState(0)
  const [animating, setAnimating] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  const op = OPS[opIdx]
  const result = op.compute(op.a, op.b) & 0xFF

  const runAnimation = () => {
    setShowResult(false)
    setAnimating(true)
    timerRef.current = setTimeout(() => {
      setShowResult(true)
      setAnimating(false)
    }, 800 / speed)
  }

  useEffect(() => {
    if (isPlaying) {
      const t = setInterval(() => {
        setOpIdx((i) => (i + 1) % OPS.length)
      }, 2000 / speed)
      return () => clearInterval(t)
    }
  }, [isPlaying, speed])

  useEffect(() => { runAnimation() }, [opIdx])

  return (
    <div>
      <StoryBanner
        chapter="Chapter 3 — Let's Do the Math!"
        scene={`The game is starting to load. Your character needs to jump over a wall. To figure out how HIGH the jump goes, the game needs to do maths — fast. 🧮
It asks the CPU: "What is the player's speed (25) plus the jump boost (17)?" The CPU sends those two numbers into the ALU.
The ALU adds them together in a tiny fraction of a second and sends back the answer: 42. Then the character jumps EXACTLY the right height!`}
        highlight="In this lesson, you'll see how the ALU (the CPU's calculator) does maths with real numbers."
      />
      <div className="section-header">
        <div className="section-eyebrow">Phase 1 · Lesson 3 of 5</div>
        <h1 className="section-title">ALU — The CPU's Calculator</h1>
        <p className="section-subtitle">
          Remember the ALU from Lesson 1? It's the part that does ALL the math.
          Let's see it work! Pick an operation below and watch the numbers go in — and the answer come out. 🔢
        </p>
      </div>

      {/* What is the ALU? */}
      <div style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.2)', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 28, flexShrink: 0 }}>🔢</span>
        <div>
          <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>What is the ALU?</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65 }}>
            ALU stands for <strong>Arithmetic Logic Unit</strong>. Big name, simple job: <strong>do math and answer yes/no questions</strong>.
            It takes two numbers (A and B), does an operation (like add or subtract), and gives back the result.
            Every calculation your computer ever does goes through here!
          </div>
        </div>
      </div>

      <SimControls onReset={() => { setOpIdx(0); setShowResult(false) }} />

      {/* Op selector */}
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 16, marginBottom: 8 }}>
        👇 <strong>Pick an operation</strong> to see the ALU do it:
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
        {OPS.map((o, i) => (
          <button
            key={o.label}
            id={`alu-op-${o.label}`}
            onClick={() => setOpIdx(i)}
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              border: `2px solid ${i === opIdx ? o.color : 'var(--border-subtle)'}`,
              background: i === opIdx ? `${o.color}18` : 'var(--bg-card)',
              color: i === opIdx ? o.color : 'var(--text-secondary)',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
              fontSize: 14,
              fontWeight: 700,
              transition: 'all 0.2s',
              boxShadow: i === opIdx ? `0 0 16px ${o.color}40` : 'none',
            }}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="sim-container" style={{ marginTop: 20 }}>
        {/* Current op explanation */}
        <div style={{ padding: '12px 16px', borderRadius: 10, background: `${op.color}08`, border: `1px solid ${op.color}30`, marginBottom: 18, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
          <strong style={{ color: op.color }}>🧠 What does {op.label} do?</strong> — {op.desc}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 24, alignItems: 'center' }}>
          {/* Inputs */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Input Numbers</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12 }}>The two numbers going IN to the ALU. Each square is one bit (a 0 or 1).</div>
            {[{ label: 'A', value: op.a }, { label: 'B', value: op.b }].map((inp) => (
              <div key={inp.label} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>Register {inp.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--text-code)', fontWeight: 700 }}>{inp.value}</span>
                </div>
                <div style={{ display: 'flex', gap: 3 }}>
                  {toBin(inp.value).split('').map((bit, bi) => (
                    <div
                      key={bi}
                      style={{
                        width: 28, height: 28,
                        borderRadius: 4,
                        background: bit === '1' ? `${op.color}30` : 'var(--bg-tertiary)',
                        border: `1px solid ${bit === '1' ? op.color : 'var(--border-subtle)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700,
                        color: bit === '1' ? op.color : 'var(--text-muted)',
                        transition: 'all 0.3s',
                        boxShadow: bit === '1' ? `0 0 8px ${op.color}50` : 'none',
                      }}
                    >
                      {bit}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* ALU Core */}
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 100, height: 100,
                background: `conic-gradient(from 0deg, ${op.color}22, ${op.color}44, ${op.color}22)`,
                border: `3px solid ${op.color}`,
                borderRadius: '50%',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 0 40px ${op.color}50`,
                animation: animating ? 'spin 0.5s linear infinite' : 'pulse-glow 2s infinite',
                margin: '0 auto 8px',
              }}
            >
              <span style={{ fontSize: 28, fontFamily: 'var(--font-mono)', color: op.color, fontWeight: 900 }}>{op.icon}</span>
            </div>
            <div style={{ fontSize: 11, color: op.color, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              ALU · {op.label}
            </div>
          </div>

          {/* Output */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>
              The Answer!
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12 }}>This is the result — the answer the ALU calculated. Watch it light up!</div>
            <div style={{ marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>Register C / ACC</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--accent-green)', fontWeight: 700 }}>
                {showResult ? result : '?'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 3 }}>
              {toBin(showResult ? result : 0).split('').map((bit, bi) => (
                <div
                  key={bi}
                  style={{
                    width: 28, height: 28,
                    borderRadius: 4,
                    background: showResult && bit === '1' ? 'rgba(16,185,129,0.2)' : 'var(--bg-tertiary)',
                    border: `1px solid ${showResult && bit === '1' ? 'var(--accent-green)' : 'var(--border-subtle)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700,
                    color: showResult && bit === '1' ? 'var(--accent-green)' : 'var(--text-muted)',
                    transition: 'all 0.3s',
                    boxShadow: showResult && bit === '1' ? '0 0 8px rgba(16,185,129,0.5)' : 'none',
                    opacity: showResult ? 1 : 0.3,
                  }}
                >
                  {showResult ? bit : '?'}
                </div>
              ))}
            </div>

            {showResult && (
              <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)' }}>DEC:</span>{' '}
                  <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>{result}</span>
                  {'  '}
                  <span style={{ color: 'var(--text-muted)' }}>HEX:</span>{' '}
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>0x{result.toString(16).toUpperCase().padStart(2, '0')}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recap */}
        <div style={{ marginTop: 20, padding: '18px 20px', borderRadius: 14, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text-primary)', marginBottom: 12 }}>✅ What you just learned</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { e: '🔢', t: 'The ALU does ALL the math in your CPU — add, subtract, and more.' },
              { e: '0️⃣1️⃣', t: 'Numbers are stored as bits (0s and 1s). The ALU works on those bits directly.' },
              { e: '⚡', t: 'ADD and SUBTRACT are the most common operations — every program uses them millions of times.' },
              { e: '🤝', t: 'AND, OR, XOR are logic operations — used to check conditions and set flags.' },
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

export default AluSim
