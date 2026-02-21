import React, { useEffect, useRef, useState } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────
interface Chapter {
  id: number
  emoji: string
  tag: string
  title: string
  story: string
  detail: string
  simId?: string          // optional: opens a live sim
  simLabel?: string
  bg: string             // gradient bg colour token
  accent: string
  art: React.ReactNode   // inline SVG / emoji art
}

// ─── Art helpers ──────────────────────────────────────────────────────────────
const TerminalArt = ({ accent }: { accent: string }) => (
  <div style={{ fontFamily: 'monospace', fontSize: 13, lineHeight: 1.9, color: '#d4d4d4', padding: '18px 22px', background: '#0d1117', borderRadius: 12, border: `1px solid ${accent}44`, maxWidth: 420 }}>
    <div style={{ color: '#6b7280', marginBottom: 8 }}>~ bash</div>
    <div><span style={{ color: '#10b981' }}>$ </span><Typing text="go run main.go" accent={accent} /></div>
    <div style={{ color: '#6b7280', marginTop: 4 }}>Hello, World! ✓</div>
  </div>
)

function Typing({ text, accent }: { text: string; accent: string }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (shown >= text.length) return
    const t = setTimeout(() => setShown(s => s + 1), 80)
    return () => clearTimeout(t)
  }, [shown, text.length])
  return (
    <span>
      <span style={{ color: accent }}>{text.slice(0, shown)}</span>
      <span style={{ animation: 'blink 1s infinite', color: accent }}>|</span>
    </span>
  )
}

const CpuArt = ({ accent }: { accent: string }) => (
  <svg width="280" height="200" viewBox="0 0 280 200">
    {/* CPU chip */}
    <rect x="80" y="50" width="120" height="100" rx="8" fill={`${accent}18`} stroke={accent} strokeWidth="2" />
    <text x="140" y="105" textAnchor="middle" fill={accent} fontSize="28">🧠</text>
    <text x="140" y="126" textAnchor="middle" fill={accent} fontSize="10" fontFamily="monospace">CPU</text>
    {/* pins */}
    {[0,1,2,3,4].map(i => (
      <g key={i}>
        <line x1={95 + i * 23} y1="50" x2={95 + i * 23} y2="30" stroke={`${accent}80`} strokeWidth="2" />
        <line x1={95 + i * 23} y1="150" x2={95 + i * 23} y2="170" stroke={`${accent}80`} strokeWidth="2" />
      </g>
    ))}
    {[0,1,2].map(i => (
      <g key={i}>
        <line x1="80" y1={68 + i * 32} x2="50" y2={68 + i * 32} stroke={`${accent}80`} strokeWidth="2" />
        <line x1="200" y1={68 + i * 32} x2="230" y2={68 + i * 32} stroke={`${accent}80`} strokeWidth="2" />
      </g>
    ))}
    {/* labels */}
    <text x="35" y="72" textAnchor="middle" fill="#6b7280" fontSize="9" fontFamily="monospace">ALU</text>
    <text x="245" y="72" textAnchor="middle" fill="#6b7280" fontSize="9" fontFamily="monospace">RAM</text>
    <text x="245" y="104" textAnchor="middle" fill="#6b7280" fontSize="9" fontFamily="monospace">I/O</text>
  </svg>
)

const FetchArt = () => {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setStep(s => (s + 1) % 3), 1100)
    return () => clearInterval(t)
  }, [])
  const labels = ['FETCH', 'DECODE', 'EXECUTE']
  const colors = ['#00d4ff', '#8b5cf6', '#10b981']
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '12px 0' }}>
      {labels.map((l, i) => (
        <React.Fragment key={l}>
          <div style={{
            padding: '14px 18px', borderRadius: 10, fontFamily: 'monospace', fontWeight: 800,
            fontSize: 13, transition: 'all 0.4s',
            background: step === i ? `${colors[i]}18` : 'rgba(255,255,255,0.03)',
            border: `2px solid ${step === i ? colors[i] : '#374151'}`,
            color: step === i ? colors[i] : '#6b7280',
            boxShadow: step === i ? `0 0 20px ${colors[i]}40` : 'none',
          }}>
            {l}
          </div>
          {i < 2 && <div style={{ color: '#4b5563', fontSize: 20 }}>→</div>}
        </React.Fragment>
      ))}
    </div>
  )
}

const MemoryArt = () => {
  const levels = [
    { name: 'Registers', w: 60, color: '#00d4ff', emoji: '⚡' },
    { name: 'L1 Cache', w: 100, color: '#8b5cf6', emoji: '🔥' },
    { name: 'RAM', w: 160, color: '#f59e0b', emoji: '🐌' },
    { name: 'SSD', w: 220, color: '#ec4899', emoji: '🦥' },
  ]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', padding: '8px 0' }}>
      {levels.map(l => (
        <div key={l.name} style={{ width: l.w, padding: '8px 12px', borderRadius: 8, background: `${l.color}14`, border: `1px solid ${l.color}50`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.3s' }}>
          <span style={{ fontSize: 10, fontFamily: 'monospace', fontWeight: 700, color: l.color }}>{l.emoji} {l.name}</span>
        </div>
      ))}
    </div>
  )
}

const ThreadArt = () => {
  const accent = '#f59e0b'
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', padding: '8px 0' }}>
      {['Thread A', 'Thread B', 'Thread C'].map((t, i) => (
        <div key={t} style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'center' }}>
          <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#6b7280' }}>{t}</div>
          {[0, 1, 2, 3, 4].map(j => (
            <div key={j} style={{
              width: 50, height: 16, borderRadius: 4,
              background: (j + i) % 3 === 0 ? `${accent}30` : '#1f2937',
              border: `1px solid ${(j + i) % 3 === 0 ? accent : '#374151'}`,
              animation: (j + i) % 3 === 0 ? 'pulse-glow 1.5s infinite' : 'none',
            }} />
          ))}
        </div>
      ))}
      <div style={{ width: 4, height: 90, background: `linear-gradient(180deg, ${accent}, ${accent}00)`, borderRadius: 4, marginLeft: 4 }} />
      <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#6b7280', alignSelf: 'center' }}>CPU<br/>Core</div>
    </div>
  )
}

const GrpcArt = ({ accent }: { accent: string }) => {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const t = setInterval(() => setActive(a => !a), 800)
    return () => clearInterval(t)
  }, [])
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '8px 0' }}>
      <div style={{ padding: '12px 16px', borderRadius: 10, background: '#1f2937', border: `1px solid ${accent}50`, fontFamily: 'monospace', fontSize: 12, color: accent }}>
        🖥️ Client
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
        <div style={{ width: 80, height: 2, background: active ? accent : '#374151', transition: 'all 0.4s', boxShadow: active ? `0 0 8px ${accent}` : 'none' }} />
        <div style={{ fontSize: 9, fontFamily: 'monospace', color: active ? accent : '#6b7280', transition: 'all 0.4s' }}>
          {active ? 'request →' : '← response'}
        </div>
        <div style={{ width: 80, height: 2, background: active ? '#374151' : accent, transition: 'all 0.4s', boxShadow: active ? 'none' : `0 0 8px ${accent}` }} />
      </div>
      <div style={{ padding: '12px 16px', borderRadius: 10, background: '#1f2937', border: `1px solid ${accent}50`, fontFamily: 'monospace', fontSize: 12, color: accent }}>
        🖧 Server
      </div>
    </div>
  )
}

const FinishArt = () => (
  <div style={{ fontSize: 60, textAlign: 'center', lineHeight: 1.4 }}>
    🏆<br />
    <div style={{ fontSize: 16, color: '#10b981', fontWeight: 900, fontFamily: 'monospace', letterSpacing: '0.05em', marginTop: 8 }}>
      JOURNEY COMPLETE
    </div>
  </div>
)

// ─── Chapter data ─────────────────────────────────────────────────────────────
const CHAPTERS: Chapter[] = [
  {
    id: 1,
    emoji: '⌨️',
    tag: 'Chapter 1',
    title: 'You type `go run main.go`',
    story: 'It all starts with you. You write some code, open a terminal, and press Enter.\nThat one keystroke kicks off a chain reaction inside your computer that involves the CPU, RAM, the operating system, and more.',
    detail: 'Your terminal sends the command to the Shell. The Shell finds the Go program on your SSD, loads it into RAM, asks the OS to create a new Process, and hands control to the CPU. The adventure begins!',
    bg: '#00d4ff',
    accent: '#00d4ff',
    art: <TerminalArt accent="#00d4ff" />,
  },
  {
    id: 2,
    emoji: '🏗️',
    tag: 'Chapter 2',
    title: 'Go compiles your code',
    story: 'Go reads your source file and translates it from human-readable text into machine code — the only language the CPU understands: pure 0s and 1s.',
    detail: 'The Go compiler: (1) Parses your text into a syntax tree, (2) Type-checks it, (3) Optimises the logic, (4) Outputs a binary file containing raw CPU instructions. This whole process takes less than a second!',
    bg: '#8b5cf6',
    accent: '#8b5cf6',
    simId: 'program-run',
    simLabel: 'See Code → Execution',
    art: (
      <div style={{ fontFamily: 'monospace', fontSize: 12, lineHeight: 1.9, color: '#d4d4d4', padding: '16px 20px', background: '#0d1117', borderRadius: 12, border: '1px solid #8b5cf650', maxWidth: 360 }}>
        <div style={{ color: '#6b7280' }}>// Your code</div>
        <div><span style={{ color: '#8b5cf6' }}>func </span><span style={{ color: '#60a5fa' }}>main</span>() {'{'}</div>
        <div>{'  '}<span style={{ color: '#60a5fa' }}>fmt</span>.Println(<span style={{ color: '#10b981' }}>"Hello!"</span>)</div>
        <div>{'}'}</div>
        <div style={{ color: '#6b7280', margin: '8px 0 4px' }}>↓ compile ↓</div>
        <div style={{ color: '#f59e0b', letterSpacing: '0.06em' }}>48 65 6c 6c 6f 21 00...  <span style={{ color: '#6b7280' }}>(binary)</span></div>
      </div>
    ),
  },
  {
    id: 3,
    emoji: '🗺️',
    tag: 'Chapter 3',
    title: 'The OS loads your program',
    story: 'The Operating System is the boss. It carves out a private chunk of RAM just for your program and divides it into sections: Code, Data, Stack, and Heap.',
    detail: 'The OS uses a "loader" to copy your binary from the SSD into RAM. It sets up a Stack (for function calls), a Heap (for dynamic data), and maps the Code segment so the CPU knows where to start running.',
    bg: '#10b981',
    accent: '#10b981',
    simId: 'memory-layout',
    simLabel: 'See Memory Layout',
    art: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 180 }}>
        {[
          { name: '💬 Stack', color: '#f59e0b', h: 40 },
          { name: '💾 Heap ↕', color: '#ec4899', h: 30 },
          { name: '📦 Data', color: '#8b5cf6', h: 24 },
          { name: '📄 Code', color: '#10b981', h: 40 },
        ].map(s => (
          <div key={s.name} style={{ height: s.h, background: `${s.color}18`, border: `1px solid ${s.color}60`, borderRadius: 6, display: 'flex', alignItems: 'center', paddingLeft: 10 }}>
            <span style={{ fontFamily: 'monospace', fontSize: 11, color: s.color, fontWeight: 700 }}>{s.name}</span>
          </div>
        ))}
        <div style={{ textAlign: 'center', fontSize: 9, color: '#6b7280', fontFamily: 'monospace', marginTop: 2 }}>RAM layout</div>
      </div>
    ),
  },
  {
    id: 4,
    emoji: '🧠',
    tag: 'Chapter 4',
    title: 'The CPU wakes up',
    story: 'The CPU is a tiny silicon chip the size of your fingernail, but it\'s the most powerful thing in your computer.\nIt has specialised parts: a Control Unit that reads instructions, an ALU that does math, and Registers that hold the numbers it\'s working with.',
    detail: 'Your CPU runs at 3–5 GHz — that means it completes up to 5 BILLION instruction cycles every single second. Every line of your Hello World program breaks down into many small CPU instructions.',
    bg: '#00d4ff',
    accent: '#00d4ff',
    simId: 'cpu-anatomy',
    simLabel: 'Explore CPU Anatomy',
    art: <CpuArt accent="#00d4ff" />,
  },
  {
    id: 5,
    emoji: '⚙️',
    tag: 'Chapter 5',
    title: 'Fetch → Decode → Execute',
    story: 'The CPU follows a 3-step loop for every single instruction. It fetches (picks up) the instruction from memory, decodes (figures out) what it means, then executes (does) the action.',
    detail: 'The Program Counter (PC) register acts as a bookmark. After fetching one instruction, the PC automatically moves to the next. This loop never stops while your program is running — billions of times per second!',
    bg: '#8b5cf6',
    accent: '#8b5cf6',
    simId: 'cpu-cycle',
    simLabel: 'Watch the Cycle',
    art: <FetchArt />,
  },
  {
    id: 6,
    emoji: '🔢',
    tag: 'Chapter 6',
    title: 'The ALU does the math',
    story: 'Every time your code does maths (adds scores, checks if HP > 0, calculates a position), the ALU does the actual calculation.\nIt takes two numbers, performs an operation, and spits out the result — in nanoseconds.',
    detail: 'ALU stands for Arithmetic Logic Unit. It does: ADD, SUB, AND, OR, XOR, and shift operations. These 6 operations are the building blocks of ALL computation — even complex machine learning runs on endless sequences of these.',
    bg: '#f59e0b',
    accent: '#f59e0b',
    simId: 'alu',
    simLabel: 'See ALU in Action',
    art: (
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '8px 0' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'monospace', fontSize: 22, color: '#f59e0b', fontWeight: 900 }}>25</div>
          <div style={{ fontSize: 9, color: '#6b7280', fontFamily: 'monospace' }}>Input A</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 24, color: '#f59e0b' }}>+</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'monospace', fontSize: 22, color: '#f59e0b', fontWeight: 900 }}>17</div>
          <div style={{ fontSize: 9, color: '#6b7280', fontFamily: 'monospace' }}>Input B</div>
        </div>
        <div style={{ fontSize: 24, color: '#6b7280' }}>→</div>
        <div style={{ padding: '10px 16px', borderRadius: 10, background: '#f59e0b18', border: '2px solid #f59e0b', boxShadow: '0 0 20px #f59e0b40' }}>
          <div style={{ fontFamily: 'monospace', fontSize: 26, color: '#f59e0b', fontWeight: 900 }}>42</div>
          <div style={{ fontSize: 9, color: '#6b7280', fontFamily: 'monospace', textAlign: 'center' }}>Result</div>
        </div>
      </div>
    ),
  },
  {
    id: 7,
    emoji: '🗃️',
    tag: 'Chapter 7',
    title: 'Memory — where does data live?',
    story: 'Your Hello World program is small. But a game or server has MILLIONS of bytes of data. There\'s no way to hold it all on the CPU.\nSo the computer has a layered storage system — fast things close, slow things far.',
    detail: 'Registers (inside CPU) → L1 Cache → L2 Cache → L3 Cache → RAM → SSD. Each level is slower but bigger. The CPU always checks the nearest cache first. A cache "miss" (not found) forces it to go deeper — wasting precious time.',
    bg: '#ec4899',
    accent: '#ec4899',
    simId: 'memory-system',
    simLabel: 'Explore Memory Hierarchy',
    art: <MemoryArt />,
  },
  {
    id: 8,
    emoji: '⚖️',
    tag: 'Chapter 8',
    title: 'Threads — doing many things at once',
    story: 'Your Hello World is one tiny program. Real software does dozens of things simultaneously: downloading data, rendering the UI, playing audio, checking for input...\nEach of these tasks runs on a Thread.',
    detail: 'A Process is a running program. Inside it, Threads are lightweight workers that share the same memory. The OS (and Go\'s runtime scheduler) decides which thread runs on which CPU core at each moment — switching between them thousands of times per second.',
    bg: '#f59e0b',
    accent: '#f59e0b',
    simId: 'threads-vs-process',
    simLabel: 'Threads vs Processes',
    art: <ThreadArt />,
  },
  {
    id: 9,
    emoji: '🐹',
    tag: 'Chapter 9',
    title: 'Go Goroutines — concurrency made easy',
    story: 'Go has a superpower: Goroutines. Instead of creating expensive OS threads, Go creates thousands of tiny goroutines and manages them itself using an M:P:G scheduler.',
    detail: 'M = OS threads, P = processors (CPU cores), G = goroutines. Go\'s scheduler multiplexes thousands of G\'s across a few M\'s, stealing work between P\'s to keep every core busy. This is why Go servers can handle 100,000+ concurrent requests on a normal laptop!',
    bg: '#00d4ff',
    accent: '#00d4ff',
    simId: 'go-runtime',
    simLabel: 'See Go Scheduler',
    art: (
      <div style={{ fontFamily: 'monospace', fontSize: 12, lineHeight: 1.9, color: '#d4d4d4', padding: '14px 18px', background: '#0d1117', borderRadius: 12, border: '1px solid #00d4ff44', maxWidth: 320 }}>
        <div style={{ color: '#6b7280', marginBottom: 4 }}>// 100,000 goroutines!</div>
        <div><span style={{ color: '#60a5fa' }}>for</span> i := 0; i &lt; 100000; i++ {'{'}</div>
        <div>{'  '}<span style={{ color: '#8b5cf6' }}>go</span> <span style={{ color: '#10b981' }}>handleRequest</span>(i)</div>
        <div>{'}'}</div>
        <div style={{ color: '#6b7280', marginTop: 6, fontSize: 10 }}>← runs on just 4 OS threads</div>
      </div>
    ),
  },
  {
    id: 10,
    emoji: '🌐',
    tag: 'Chapter 10',
    title: 'Talking to other services — gRPC & RPC',
    story: 'Modern apps aren\'t a single program. They\'re many services talking to each other over a network. Your frontend calls an API. That API calls a database. Services call other services.\nThis is called Remote Procedure Call (RPC).',
    detail: 'gRPC is Google\'s fast RPC system. It uses Protocol Buffers (binary serialization — much faster than JSON), HTTP/2 for multiplexing, and strict contracts (`.proto` files) so any language can call any service. Under the hood, it\'s just bits flowing over TCP/IP — the same network stack your browser uses.',
    bg: '#10b981',
    accent: '#10b981',
    art: <GrpcArt accent="#10b981" />,
  },
  {
    id: 11,
    emoji: '🏆',
    tag: 'The End',
    title: 'You now understand how computers really work!',
    story: 'From `go run main.go` all the way to gRPC — you\'ve traveled through every layer of a modern computer.\nThis is the knowledge that separates good engineers from great ones.',
    detail: 'You\'ve covered: CPU anatomy, the fetch-decode-execute cycle, the ALU, registers, memory hierarchy, process & thread management, the Go scheduler, and distributed RPC. That\'s a complete mental model of how software runs on hardware.',
    bg: '#8b5cf6',
    accent: '#8b5cf6',
    art: <FinishArt />,
  },
]

// ─── Main Journey component ───────────────────────────────────────────────────
interface JourneyProps {
  onOpenSim: (id: string) => void
  onClose: () => void
}

export default function Journey({ onOpenSim, onClose }: JourneyProps) {
  const [current, setCurrent] = useState(0)
  const [animating, setAnimating] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const ch = CHAPTERS[current]
  const isLast = current === CHAPTERS.length - 1

  const go = (next: number) => {
    if (animating || next < 0 || next >= CHAPTERS.length) return
    setAnimating(true)
    setTimeout(() => {
      setCurrent(next)
      setAnimating(false)
      containerRef.current?.scrollTo({ top: 0 })
    }, 300)
  }

  // keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') go(current + 1)
      if (e.key === 'ArrowLeft') go(current - 1)
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [current, animating])

  const progress = ((current + 1) / CHAPTERS.length) * 100

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: '#060a0f',
        overflowY: 'auto',
        display: 'flex', flexDirection: 'column',
      }}
    >
      {/* ── Top bar ── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 10,
        padding: '14px 28px', background: 'rgba(6,10,15,0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', gap: 20,
      }}>
        {/* close */}
        <button
          onClick={onClose}
          title="Exit Journey (Esc)"
          style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: 20, lineHeight: 1, padding: 4, flexShrink: 0 }}
        >✕</button>

        {/* title */}
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: '#9ca3af', flexShrink: 0 }}>
          🗺️ The Complete Journey
        </div>

        {/* progress bar */}
        <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 4,
            width: `${progress}%`,
            background: `linear-gradient(90deg, ${ch.accent}, ${ch.accent}99)`,
            transition: 'width 0.5s ease, background 0.5s ease',
            boxShadow: `0 0 10px ${ch.accent}80`,
          }} />
        </div>

        {/* chapter counter */}
        <div style={{ fontFamily: 'monospace', fontSize: 12, color: '#6b7280', flexShrink: 0 }}>
          {current + 1} / {CHAPTERS.length}
        </div>

        {/* chapter dots */}
        <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
          {CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => go(i)}
              title={`Chapter ${c.id}: ${c.title}`}
              style={{
                width: i === current ? 20 : 8, height: 8, borderRadius: 4,
                background: i <= current ? ch.accent : 'rgba(255,255,255,0.1)',
                border: 'none', cursor: 'pointer', transition: 'all 0.3s',
                opacity: i === current ? 1 : 0.5,
                padding: 0,
              }}
            />
          ))}
        </div>
      </div>

      {/* ── Chapter content ── */}
      <div
        style={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '60px 24px',
          opacity: animating ? 0 : 1, transition: 'opacity 0.3s ease',
          minHeight: 'calc(100vh - 60px)',
        }}
      >
        {/* Glow orb behind */}
        <div style={{
          position: 'fixed', top: '30%', left: '50%', transform: 'translate(-50%, -50%)',
          width: 500, height: 500, borderRadius: '50%',
          background: `radial-gradient(circle, ${ch.accent}12, transparent 70%)`,
          pointerEvents: 'none', transition: 'background 0.6s ease',
        }} />

        <div style={{ maxWidth: 720, width: '100%', position: 'relative' }}>

          {/* Tag + emoji */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{
              fontSize: 11, fontWeight: 800, color: ch.accent,
              textTransform: 'uppercase', letterSpacing: '0.15em',
              padding: '4px 12px', borderRadius: 20,
              background: `${ch.accent}18`, border: `1px solid ${ch.accent}40`,
            }}>
              {ch.tag}
            </div>
            <span style={{ fontSize: 28 }}>{ch.emoji}</span>
          </div>

          {/* Title */}
          <h1 style={{
            fontFamily: 'var(--font-sans)', fontSize: 'clamp(24px, 4vw, 42px)',
            fontWeight: 900, lineHeight: 1.2, marginBottom: 28,
            color: '#f9fafb',
          }}>
            {ch.title}
          </h1>

          {/* Art */}
          <div style={{
            marginBottom: 32,
            padding: '24px', borderRadius: 16,
            background: 'rgba(255,255,255,0.025)',
            border: `1px solid ${ch.accent}20`,
            display: 'flex', justifyContent: 'center',
          }}>
            {ch.art}
          </div>

          {/* Story */}
          <div style={{
            fontSize: 18, lineHeight: 1.8, color: '#e5e7eb',
            marginBottom: 20, whiteSpace: 'pre-line',
            fontFamily: 'var(--font-sans)',
          }}>
            {ch.story}
          </div>

          {/* Detail box */}
          <div style={{
            padding: '16px 20px', borderRadius: 12, marginBottom: 32,
            background: `${ch.accent}08`,
            border: `1px solid ${ch.accent}25`,
          }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: ch.accent, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
              🔬 Under the hood
            </div>
            <div style={{ fontSize: 14, color: '#9ca3af', lineHeight: 1.75 }}>
              {ch.detail}
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Open sim */}
            {ch.simId && (
              <button
                onClick={() => { onOpenSim(ch.simId!); onClose() }}
                style={{
                  padding: '12px 22px', borderRadius: 10, border: `2px solid ${ch.accent}`,
                  background: `${ch.accent}15`, color: ch.accent,
                  cursor: 'pointer', fontSize: 14, fontWeight: 700,
                  fontFamily: 'var(--font-sans)',
                  transition: 'all 0.2s',
                  boxShadow: `0 0 16px ${ch.accent}30`,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = `${ch.accent}28`)}
                onMouseLeave={e => (e.currentTarget.style.background = `${ch.accent}15`)}
              >
                🔬 {ch.simLabel}
              </button>
            )}

            {/* Next / Finish */}
            {!isLast ? (
              <button
                onClick={() => go(current + 1)}
                style={{
                  padding: '12px 28px', borderRadius: 10, border: 'none',
                  background: ch.accent, color: '#000',
                  cursor: 'pointer', fontSize: 14, fontWeight: 900,
                  fontFamily: 'var(--font-sans)',
                  transition: 'all 0.2s',
                  boxShadow: `0 4px 20px ${ch.accent}60`,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-1px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
              >
                Next Chapter →
              </button>
            ) : (
              <button
                onClick={onClose}
                style={{
                  padding: '12px 28px', borderRadius: 10, border: 'none',
                  background: 'linear-gradient(135deg, #8b5cf6, #10b981)',
                  color: '#fff',
                  cursor: 'pointer', fontSize: 14, fontWeight: 900,
                  fontFamily: 'var(--font-sans)',
                  boxShadow: '0 4px 24px rgba(139,92,246,0.5)',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}
              >
                🎓 Explore All Topics →
              </button>
            )}

            {/* Back */}
            {current > 0 && (
              <button
                onClick={() => go(current - 1)}
                style={{
                  padding: '12px 18px', borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'none', color: '#6b7280',
                  cursor: 'pointer', fontSize: 13,
                  fontFamily: 'var(--font-sans)',
                }}
              >
                ← Back
              </button>
            )}
          </div>

          {/* Keyboard hint */}
          <div style={{ marginTop: 32, fontSize: 11, color: '#374151', fontFamily: 'monospace' }}>
            💡 Tip: use ← → arrow keys or Space to navigate · Esc to exit
          </div>
        </div>
      </div>
    </div>
  )
}
