import React, { useEffect, useRef, useState } from 'react'

// ── Each step in the journey ─────────────────────────────────────
interface FlowStep {
  id: number
  phase: 'FETCH' | 'DECODE' | 'EXECUTE'
  phaseColor: string
  phaseEmoji: string
  from: string
  to: string
  title: string               // very short label on diagram
  simple: string              // one sentence a 7-year-old understands
  detail: string              // 2–3 sentences with the actual detail
  analogy: string             // everyday comparison
  analogyEmoji: string
}

const FLOW_STEPS: FlowStep[] = [
  {
    id: 0,
    phase: 'FETCH', phaseColor: '#00d4ff', phaseEmoji: '📡',
    from: 'pc', to: 'mar',
    title: 'PC → MAR',
    simple: 'The CPU looks at its bookmark to find where in memory to go.',
    detail: 'The Program Counter (PC) is like a bookmark — it always points to the NEXT instruction the CPU needs to run. The CPU reads this address and copies it into the Memory Address Register (MAR), which is like putting the address into the GPS before driving.',
    analogy: 'You look at your homework planner to see which page of your textbook you need to read.',
    analogyEmoji: '📖',
  },
  {
    id: 1,
    phase: 'FETCH', phaseColor: '#00d4ff', phaseEmoji: '📡',
    from: 'mar', to: 'ram',
    title: 'MAR → RAM',
    simple: 'The CPU sends the address to RAM and says "find this for me!"',
    detail: 'The address in MAR travels down the Address Bus (like a road) all the way to RAM. RAM is like a giant library — it has millions of slots, each with an address. Now RAM starts searching for the right slot.',
    analogy: 'You shout to the librarian: "I need book number 1000!" The librarian (RAM) goes to find it.',
    analogyEmoji: '📚',
  },
  {
    id: 2,
    phase: 'FETCH', phaseColor: '#00d4ff', phaseEmoji: '📡',
    from: 'ram', to: 'mdr',
    title: 'RAM → MDR',
    simple: 'RAM finds the instruction and sends it back to the CPU!',
    detail: 'RAM finds the instruction stored at the address it was given. It then sends those instruction bytes back through the Data Bus into the Memory Data Register (MDR). The MDR is a temporary holding spot — like a table near the door where deliveries are placed.',
    analogy: 'The librarian finds the book and places it on the front desk. You can now pick it up.',
    analogyEmoji: '🧑‍💼',
  },
  {
    id: 3,
    phase: 'FETCH', phaseColor: '#00d4ff', phaseEmoji: '📡',
    from: 'mdr', to: 'ir',
    title: 'MDR → IR',
    simple: 'The instruction moves into the "reading" register so the CPU can study it.',
    detail: 'The instruction bytes are moved from MDR into the Instruction Register (IR). Think of IR as the CPU\'s "currently reading" slot. Whatever is in IR is what the CPU is working on right now.',
    analogy: 'You pick up the book from the desk, open it to the right page, and hold it in your hands ready to read.',
    analogyEmoji: '📕',
  },
  {
    id: 4,
    phase: 'FETCH', phaseColor: '#00d4ff', phaseEmoji: '📡',
    from: 'pc', to: 'pc',
    title: 'PC + 1',
    simple: 'The bookmark moves to the NEXT instruction automatically.',
    detail: 'While the current instruction is being worked on, the Program Counter quietly increments itself — it moves forward to point at the NEXT instruction in memory. This way, the CPU is always ready to fetch the next thing without thinking about it.',
    analogy: 'As you start reading page 5, your bookmark automatically moves to page 6 so you\'re ready for next time.',
    analogyEmoji: '🔖',
  },
  {
    id: 5,
    phase: 'DECODE', phaseColor: '#f59e0b', phaseEmoji: '🔍',
    from: 'ir', to: 'cu',
    title: 'IR → CU',
    simple: 'The Control Unit reads the instruction and figures out what it means.',
    detail: 'The Control Unit (CU) reads the bits sitting in the Instruction Register and decodes them. It figures out: Is this an ADD? A LOAD? A JUMP? Which registers are needed? Are there any numbers baked into the instruction itself? It\'s like translating a foreign language.',
    analogy: 'You read the words on the page: "Add 5 + 3". Now you understand — you need to do some math!',
    analogyEmoji: '🤔',
  },
  {
    id: 6,
    phase: 'EXECUTE', phaseColor: '#10b981', phaseEmoji: '⚡',
    from: 'cu', to: 'regs',
    title: 'CU → Registers',
    simple: 'The boss tells the registers to get the numbers ready.',
    detail: 'Now that the Control Unit knows what operation to do, it tells the Registers to output the numbers that will be used in the calculation. Registers are tiny super-fast storage slots inside the CPU — they hold the working numbers. The CU points at the right ones.',
    analogy: 'Your teacher says: "Everyone who has a number, hold it up!" Two students raise their hands with "5" and "3".',
    analogyEmoji: '🙋',
  },
  {
    id: 7,
    phase: 'EXECUTE', phaseColor: '#10b981', phaseEmoji: '⚡',
    from: 'regs', to: 'alu',
    title: 'Registers → ALU',
    simple: 'The numbers travel from the registers to the calculator part (ALU).',
    detail: 'The values stored in the registers flow through the internal data bus into the ALU (Arithmetic Logic Unit) — the calculator of the CPU. The ALU now has both inputs it needs: for example, the number 5 and the number 3, ready to be added together.',
    analogy: 'The two students walk up to the chalkboard and write their numbers. The calculator is ready!',
    analogyEmoji: '🧮',
  },
  {
    id: 8,
    phase: 'EXECUTE', phaseColor: '#10b981', phaseEmoji: '⚡',
    from: 'cu', to: 'alu',
    title: 'CU → ALU (do it!)',
    simple: 'The Control Unit tells the ALU which operation to perform.',
    detail: 'The Control Unit sends a signal to the ALU saying exactly what to do — "ADD!", "SUBTRACT!", "COMPARE!" etc. This signal is called the opcode. The ALU takes its two inputs and performs the operation. For ADD, it adds the numbers and gets the result.',
    analogy: 'Your teacher says "Now add those two numbers!" The student does it and writes the answer: 8.',
    analogyEmoji: '👩‍🏫',
  },
  {
    id: 9,
    phase: 'EXECUTE', phaseColor: '#f97316', phaseEmoji: '✅',
    from: 'alu', to: 'regs',
    title: 'ALU → Registers',
    simple: 'The result (the answer!) is saved back into a register.',
    detail: 'The ALU computed the result — say, 8 — and now writes it back into a destination register. The CPU also updates FLAGS — tiny indicator lights that say "was the result zero?", "was it negative?", "did it overflow?". Then the whole cycle starts again from Step 1!',
    analogy: 'The student writes the answer 8 on the board, the teacher says "correct!" — and immediately you flip to page 6 (the next instruction). Loop!',
    analogyEmoji: '🎉',
  },
]

// ── SVG box positions ────────────────────────────────────────────
interface Box { x: number; y: number; w: number; h: number; cx: number; cy: number; label: string; sub: string; color: string; icon: string }
const COMPS: Record<string, Box> = {
  ram:  { x: 150, y:   4, w: 360, h: 56, cx: 330, cy: 32,  label: 'RAM', sub: 'Main Memory — stores all your programs & data', color: '#ec4899', icon: '💾' },
  pc:   { x:   8, y: 120, w: 120, h: 54, cx: 68,  cy: 147, label: 'PC',  sub: 'Program Counter (bookmark)', color: '#00d4ff', icon: '📍' },
  mar:  { x:   8, y: 244, w: 120, h: 54, cx: 68,  cy: 271, label: 'MAR', sub: 'Memory Address Register', color: '#ec4899', icon: '📮' },
  mdr:  { x: 182, y: 244, w: 120, h: 54, cx: 242, cy: 271, label: 'MDR', sub: 'Memory Data Register', color: '#f97316', icon: '📬' },
  ir:   { x: 182, y: 120, w: 120, h: 54, cx: 242, cy: 147, label: 'IR',  sub: 'Instruction Register', color: '#8b5cf6', icon: '📋' },
  cu:   { x: 342, y: 110, w: 140, h: 74, cx: 412, cy: 147, label: 'CU',  sub: 'Control Unit (the boss)', color: '#00d4ff', icon: '🎮' },
  alu:  { x: 330, y: 288, w: 130, h: 62, cx: 395, cy: 319, label: 'ALU', sub: 'Calculator', color: '#8b5cf6', icon: '🔢' },
  regs: { x: 520, y: 180, w: 140, h: 100, cx: 590, cy: 230, label: 'Registers', sub: 'R0  R1  R2  R3', color: '#10b981', icon: '📦' },
}

// ── Static bus lines ─────────────────────────────────────────────
const BUSES = [
  { d: 'M 68 174 L 68 244',                              color: '#00d4ff', label: '' },
  { d: 'M 128 271 L 148 271 L 148 32 L 150 32',          color: '#ec4899', label: 'Address Bus' },
  { d: 'M 510 32 L 540 32 L 540 271 L 302 271',          color: '#f97316', label: 'Data Bus' },
  { d: 'M 242 244 L 242 174',                            color: '#8b5cf6', label: '' },
  { d: 'M 302 147 L 342 147',                            color: '#00d4ff', label: '' },
  { d: 'M 412 184 L 395 288',                            color: '#8b5cf6', label: '' },
  { d: 'M 482 147 L 520 200',                            color: '#10b981', label: '' },
  { d: 'M 520 260 L 460 319',                            color: '#10b981', label: '' },
]

const PHASE_COLORS: Record<string, string> = { FETCH: '#00d4ff', DECODE: '#f59e0b', EXECUTE: '#10b981' }
const PHASE_EMOJIS: Record<string, string> = { FETCH: '📡', DECODE: '🔍', EXECUTE: '⚡' }

const FlowDiagram: React.FC = () => {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [dotPos, setDotPos] = useState({ x: COMPS.pc.cx, y: COMPS.pc.cy })
  const [dotColor, setDotColor] = useState('#00d4ff')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cur = FLOW_STEPS[step]
  const isPulse = cur.from === cur.to

  // Move dot when step changes
  useEffect(() => {
    setDotColor(cur.phaseColor)
    setDotPos({ x: COMPS[cur.from].cx, y: COMPS[cur.from].cy })
    if (!isPulse) {
      const t = setTimeout(() => setDotPos({ x: COMPS[cur.to].cx, y: COMPS[cur.to].cy }), 150)
      return () => clearTimeout(t)
    }
  }, [step, cur, isPulse])

  // Auto-play
  useEffect(() => {
    if (!playing) return
    timerRef.current = setTimeout(() => {
      setStep((s) => {
        if (s >= FLOW_STEPS.length - 1) { setPlaying(false); return 0 }
        return s + 1
      })
    }, 2800)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [playing, step])

  const goNext  = () => { setPlaying(false); setStep((s) => Math.min(s + 1, FLOW_STEPS.length - 1)) }
  const goPrev  = () => { setPlaying(false); setStep((s) => Math.max(s - 1, 0)) }
  const doReset = () => { setPlaying(false); setStep(0) }
  const isActive = (id: string) => cur.from === id || (!isPulse && cur.to === id)

  return (
    <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 18, overflow: 'hidden' }}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 15, color: 'var(--text-primary)' }}>🎬 Watch the instruction travel step by step</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Press ▶ Play to watch automatically, or Next ▶ to step manually</div>
        </div>
        {/* Phase pills */}
        <div style={{ display: 'flex', gap: 6 }}>
          {(['FETCH', 'DECODE', 'EXECUTE'] as const).map((ph) => (
            <span key={ph} style={{
              padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 800, letterSpacing: '0.08em',
              background: cur.phase === ph ? PHASE_COLORS[ph] + '22' : 'transparent',
              color: cur.phase === ph ? PHASE_COLORS[ph] : 'var(--text-muted)',
              border: `1px solid ${cur.phase === ph ? PHASE_COLORS[ph] + '60' : 'var(--border-subtle)'}`,
              transition: 'all 0.3s',
            }}>
              {PHASE_EMOJIS[ph]} {ph}
            </span>
          ))}
        </div>
      </div>

      {/* ── SVG Diagram ────────────────────────────────────────── */}
      <div style={{ padding: '16px 20px 0', background: 'linear-gradient(180deg, #060d1a, #080f20)' }}>
        <svg viewBox="0 0 700 375" width="100%" style={{ display: 'block' }}>

          {/* Phase region labels */}
          <text x="10"  y="100" fontSize="9" fill="#00d4ff" fillOpacity="0.4" fontWeight="700" fontFamily="monospace">FETCH ZONE</text>
          <text x="340" y="100" fontSize="9" fill="#f59e0b" fillOpacity="0.4" fontWeight="700" fontFamily="monospace">DECODE</text>
          <text x="340" y="278" fontSize="9" fill="#10b981" fillOpacity="0.4" fontWeight="700" fontFamily="monospace">EXECUTE</text>
          <text x="520" y="170" fontSize="9" fill="#10b981" fillOpacity="0.4" fontWeight="700" fontFamily="monospace">REGISTERS</text>

          {/* Static bus lines */}
          {BUSES.map((b, i) => (
            <g key={i}>
              <path d={b.d} stroke={b.color} strokeOpacity={0.15} strokeWidth={2.5} fill="none" strokeDasharray="6 4" />
              {b.label && (
                <text fontSize="8" fill={b.color} fillOpacity={0.45} fontFamily="monospace" fontWeight="600"
                  x={b.label === 'Address Bus' ? 104 : 490}
                  y={b.label === 'Address Bus' ? 160 : 160}
                  textAnchor="middle" transform={`rotate(-90, ${b.label === 'Address Bus' ? 104 : 490}, 160)`}
                >{b.label}</text>
              )}
            </g>
          ))}

          {/* Active connection line */}
          {!isPulse && (
            <line
              x1={COMPS[cur.from].cx} y1={COMPS[cur.from].cy}
              x2={COMPS[cur.to].cx}   y2={COMPS[cur.to].cy}
              stroke={cur.phaseColor} strokeWidth={2} strokeOpacity={0.35}
              strokeDasharray="8 5"
            />
          )}

          {/* RAM memory cells at the top */}
          {[0,1,2,3,4,5].map((i) => (
            <g key={i}>
              <rect x={155 + i * 58} y={8} width={52} height={44} rx={4}
                fill={isActive('ram') ? '#ec489920' : 'none'}
                stroke={isActive('ram') ? '#ec4899' : '#ec489935'}
                strokeWidth={isActive('ram') ? 1.5 : 1} />
              <text x={181 + i * 58} y={26} textAnchor="middle" fontSize="8" fill="#ec489980" fontFamily="monospace">
                {['0x1000','0x1004','0x1008','0x100C','0x1010','...'][i]}
              </text>
              <text x={181 + i * 58} y={42} textAnchor="middle" fontSize="8" fill="#ec489960" fontFamily="monospace">
                {['ADD R1','R2','NOP','JMP','R3','...'][i]}
              </text>
            </g>
          ))}

          {/* Component boxes */}
          {Object.entries(COMPS).map(([id, c]) => {
            const active = isActive(id)
            if (id === 'ram') return null   // ram drawn above as cells
            return (
              <g key={id}>
                {/* Glow ring when active */}
                {active && (
                  <rect x={c.x - 4} y={c.y - 4} width={c.w + 8} height={c.h + 8} rx={12}
                    fill="none" stroke={c.color} strokeWidth={1.5} strokeOpacity={0.3} strokeDasharray="4 3" />
                )}
                <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={9}
                  fill={active ? c.color + '18' : '#0b1422'}
                  stroke={active ? c.color : c.color + '35'}
                  strokeWidth={active ? 2 : 1}
                  style={{ transition: 'all 0.4s' }}
                />
                {/* Icon + label */}
                <text x={c.x + 14} y={c.y + 24} fontSize="16" fontFamily="sans-serif">{c.icon}</text>
                <text x={c.x + 36} y={c.y + 22} fontSize="13" fontWeight="900" fontFamily="monospace"
                  fill={active ? c.color : c.color + 'aa'} style={{ transition: 'fill 0.4s' }}>
                  {c.label}
                </text>
                <text x={c.x + 36} y={c.y + 37} fontSize="8.5" fontFamily="sans-serif"
                  fill={active ? '#bbb' : '#444'} style={{ transition: 'fill 0.4s' }}>
                  {id === 'regs' ? 'R0=5  R1=3  R2=0  R3=0' : c.sub}
                </text>
                {/* Extra register rows */}
                {id === 'regs' && (
                  <>
                    <text x={c.x + 10} y={c.y + 56} fontSize="8" fontFamily="monospace" fill={active ? '#10b98170' : '#1e3d2a'}>R0: 0x05</text>
                    <text x={c.x + 10} y={c.y + 68} fontSize="8" fontFamily="monospace" fill={active ? '#10b98170' : '#1e3d2a'}>R1: 0x03</text>
                    <text x={c.x + 10} y={c.y + 80} fontSize="8" fontFamily="monospace" fill={active ? '#10b98170' : '#1e3d2a'}>R2: 0x00</text>
                    <text x={c.x + 75} y={c.y + 56} fontSize="8" fontFamily="monospace" fill={active ? '#10b98170' : '#1e3d2a'}>R3: 0xFF</text>
                  </>
                )}
              </g>
            )
          })}

          {/* RAM box outline */}
          <rect x="150" y="4" width="360" height="56" rx="9"
            fill={isActive('ram') ? '#ec489915' : 'none'}
            stroke={isActive('ram') ? '#ec4899' : '#ec489940'}
            strokeWidth={isActive('ram') ? 2 : 1}
            style={{ transition: 'all 0.4s' }}
          />
          <text x="522" y="22" fontSize="11" fontWeight="900" fontFamily="monospace"
            fill={isActive('ram') ? '#ec4899' : '#ec489980'} style={{ transition: 'fill 0.4s' }}>
            {'💾 RAM'}
          </text>

          {/* Animated packet dot */}
          <g style={{ transform: `translate(${dotPos.x}px, ${dotPos.y}px)`, transition: 'transform 0.8s cubic-bezier(0.4,0,0.2,1)' }}>
            <circle r={22} fill={dotColor} fillOpacity={0.04} />
            <circle r={14} fill={dotColor} fillOpacity={0.12} />
            <circle r={8}  fill={dotColor} fillOpacity={0.55} />
            <circle r={5}  fill={dotColor} />
            <circle r={10} fill="none" stroke={dotColor} strokeWidth={1.5} strokeOpacity={0.6}>
              <animate attributeName="r" from="6" to="22" dur="1.2s" repeatCount="indefinite" />
              <animate attributeName="stroke-opacity" from="0.7" to="0" dur="1.2s" repeatCount="indefinite" />
            </circle>
          </g>

          {/* Step label */}
          {!isPulse && (
            <text
              x={(COMPS[cur.from].cx + COMPS[cur.to].cx) / 2}
              y={(COMPS[cur.from].cy + COMPS[cur.to].cy) / 2 - 10}
              textAnchor="middle" fontSize="9" fontFamily="monospace"
              fontWeight="800" fill={cur.phaseColor} fillOpacity={0.9}
            >
              {cur.title}
            </text>
          )}
        </svg>
      </div>

      {/* ── Progress dots ──────────────────────────────────────── */}
      <div style={{ padding: '8px 20px 0' }}>
        <div style={{ display: 'flex', gap: 3 }}>
          {FLOW_STEPS.map((s, i) => (
            <button key={i} onClick={() => { setPlaying(false); setStep(i) }}
              title={`Step ${i + 1}: ${s.title}`}
              style={{
                flex: 1, height: 5, borderRadius: 3, border: 'none', cursor: 'pointer',
                background: i === step ? s.phaseColor : i < step ? s.phaseColor + '50' : 'var(--border-subtle)',
                transition: 'all 0.3s',
              }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>📡 FETCH (steps 1–5)</span>
          <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>🔍 DECODE (step 6)</span>
          <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>⚡ EXECUTE (steps 7–10)</span>
        </div>
      </div>

      {/* ── Step explanation card ──────────────────────────────── */}
      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border-subtle)', marginTop: 8 }}>
        {/* Step title row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
          <span style={{
            padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 900, letterSpacing: '0.08em',
            background: cur.phaseColor + '20', color: cur.phaseColor,
            border: `1px solid ${cur.phaseColor}40`,
          }}>
            {cur.phaseEmoji} {cur.phase}
          </span>
          <span style={{ fontWeight: 900, fontSize: 15, color: 'var(--text-primary)' }}>{cur.title}</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>
            Step {step + 1} of {FLOW_STEPS.length}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
          {/* What's happening */}
          <div style={{ padding: '12px 14px', background: cur.phaseColor + '08', border: `1px solid ${cur.phaseColor}25`, borderRadius: 10 }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: cur.phaseColor, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
              💬 What's happening?
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.65, fontWeight: 600, marginBottom: 8 }}>
              {cur.simple}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              {cur.detail}
            </div>
          </div>

          {/* Analogy */}
          <div style={{ padding: '12px 14px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
              {cur.analogyEmoji} Think of it like this
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7, fontStyle: 'italic' }}>
              "{cur.analogy}"
            </div>
          </div>
        </div>

        {/* Controls row */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button id="flow-reset" onClick={doReset}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-card)', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14 }}>
            ↺
          </button>
          <button id="flow-prev" onClick={goPrev} disabled={step === 0}
            style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-card)', color: step === 0 ? 'var(--text-muted)' : 'var(--text-primary)', cursor: step === 0 ? 'default' : 'pointer', fontWeight: 700, fontSize: 13 }}>
            ◀ Back
          </button>
          <button id="flow-play" onClick={() => setPlaying((p) => !p)}
            style={{ padding: '10px 24px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 900, fontSize: 14, background: playing ? '#f59e0b' : cur.phaseColor, color: '#000', minWidth: 100, transition: 'background 0.3s', boxShadow: `0 0 20px ${cur.phaseColor}40` }}>
            {playing ? '⏸ Pause' : '▶ Play'}
          </button>
          <button id="flow-next" onClick={goNext} disabled={step === FLOW_STEPS.length - 1}
            style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'var(--bg-card)', color: step === FLOW_STEPS.length - 1 ? 'var(--text-muted)' : 'var(--text-primary)', cursor: step === FLOW_STEPS.length - 1 ? 'default' : 'pointer', fontWeight: 700, fontSize: 13 }}>
            Next ▶
          </button>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' }}>
            {step === FLOW_STEPS.length - 1 ? '🎉 Cycle complete! Press ↺ to restart' : `${FLOW_STEPS.length - step - 1} steps left`}
          </span>
        </div>
      </div>

    </div>
  )
}

export default FlowDiagram
