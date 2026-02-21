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

const MEMORY_STEPS = [
  {
    title: 'Registers',
    speed: 'Instant — < 1 billionth of a second!',
    speedVal: 100,
    capacity: 'Tiny — just 16 slots',
    color: '#00d4ff',
    icon: '⚡',
    simple: 'The CPU\'s own hands — the numbers it\'s holding RIGHT NOW.',
    desc: 'Registers are built directly into the CPU chip. They are the only place the CPU can actually do math. There are only about 16 registers, but accessing them takes ZERO extra time — they\'re already right there!',
    analogy: '🤚 Like holding a pencil in your hand. You don\'t have to go anywhere to get it — it\'s already there. Instant!',
  },
  {
    title: 'L1 Cache',
    speed: 'Extremely fast — ~4 clock ticks',
    speedVal: 80,
    capacity: 'Small — 32 to 64 KB',
    color: '#8b5cf6',
    icon: '🔥',
    simple: 'A tiny fast notebook right on the CPU chip.',
    desc: 'L1 Cache is a tiny memory sitting right on the CPU chip, next to the registers. When the CPU needs a piece of data, it first checks L1. If it\'s there, great! (that\'s a "cache hit"). If not, it has to look deeper.',
    analogy: '📓 Like your pencil case on your desk. A bit bigger than your hand, but still super easy to grab from.',
  },
  {
    title: 'L2 Cache',
    speed: 'Very fast — ~12 clock ticks',
    speedVal: 60,
    capacity: 'Small-medium — 256 KB to 1 MB',
    color: '#3b82f6',
    icon: '💨',
    simple: 'A slightly bigger notebook, also on the chip.',
    desc: 'L2 Cache is bigger than L1 but a bit slower. If the data wasn\'t in L1, the CPU checks here next. L2 holds more stuff, so there\'s a better chance of finding the data without going all the way to RAM.',
    analogy: '🎒 Like your school bag under your desk. Bigger than the pencil case, takes a second more to dig through.',
  },
  {
    title: 'L3 Cache (shared)',
    speed: 'Moderately fast — ~40 clock ticks',
    speedVal: 40,
    capacity: 'Medium — 4 to 32 MB',
    color: '#f59e0b',
    icon: '🐢',
    simple: 'A bigger shared cache used by all the CPU cores.',
    desc: 'L3 Cache is the last cache level before RAM. It\'s shared between all the CPU\'s cores, like a shared bookshelf in a classroom. If the data isn\'t here, the CPU has to leave the chip and go fetch it from RAM — which is MUCH slower.',
    analogy: '📚 Like the shared bookshelf at the back of the classroom. Every student (CPU core) can use it, but it takes longer to walk there.',
  },
  {
    title: 'RAM (Main Memory)',
    speed: 'Slow — about 200 clock ticks',
    speedVal: 20,
    capacity: 'Large — 8 to 64 GB',
    color: '#f97316',
    icon: '🐌',
    simple: 'The big storage area that holds all your running programs.',
    desc: 'RAM (Random Access Memory) is where your open programs live. It\'s much bigger than cache, but the CPU has to leave the chip to get data from here. That journey is way slower — like running to the library. When you turn off your computer, RAM is wiped clean.',
    analogy: '🏫 Like the school library. Huge, has everything, but you have to walk there. And when school ends ✔, everything gets put away.',
  },
  {
    title: 'SSD / Hard Drive',
    speed: 'Very slow — thousands of clock ticks',
    speedVal: 8,
    capacity: 'Huge — 256 GB to 8 TB',
    color: '#ec4899',
    icon: '🦥',
    simple: 'Permanent storage — saves files even when the computer is off.',
    desc: 'Your SSD or hard drive stores everything permanently — photos, games, documents. But it is MUCH slower than RAM. The computer only loads stuff into RAM when it needs to use it. This is why opening a big app for the first time takes a few seconds.',
    analogy: '🏠 Like your bedroom at home. Huge, stores everything permanently, but you can\'t work there — you have to bring stuff to school (RAM) first.',
  },
]

const MemorySystemSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [activeLevel, setActiveLevel] = useState(0)
  const [searchPath, setSearchPath] = useState<number[]>([])
  const [hitLevel, setHitLevel] = useState<number | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const simulateSearch = (targetHit: number) => {
    setSearchPath([])
    setHitLevel(null)
    let i = 0
    const t = setInterval(() => {
      setSearchPath((prev) => [...prev, i])
      if (i === targetHit) {
        setHitLevel(targetHit)
        clearInterval(t)
      }
      i++
      if (i > targetHit) clearInterval(t)
    }, 500 / speed)
  }

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setActiveLevel((prev) => {
          const next = (prev + 1) % MEMORY_STEPS.length
          simulateSearch(next)
          return next
        })
      }, 2500 / speed)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed])

  const level = MEMORY_STEPS[activeLevel]

  return (
    <div>
      <StoryBanner
        chapter="Chapter 5 — Where Does All This Data Live?"
        scene={`Your Minecraft world is HUGE. There are thousands of blocks, monsters, your inventory items, the sky, the water... all of it is data. 🌍
But the CPU (your tiny chip) can only hold a tiny bit of data at a time. So where does the rest live?
The answer is: memory! There are different "storage levels" — some very fast but tiny (like registers and cache), and some huge but slow (like RAM and your hard drive). The computer is smart — it keeps the stuff you're using RIGHT NOW in the fast spots, and everything else further away.`}
        highlight="In this lesson, you'll discover all the places data can live — from ultra-fast to permanently saved."
      />
      <div className="section-header">
        <div className="section-eyebrow">Phase 1 · Lesson 5 of 5</div>
        <h1 className="section-title">Memory — Where Does Data Live? 🏠</h1>
        <p className="section-subtitle">
          Your computer has several places to store data. Some are tiny but lightning fast.
          Others are huge but slow. The CPU always looks in the fastest place first!
          <strong> Click any level to learn what it does.</strong>
        </p>
      </div>

      {/* Simple analogy */}
      <div style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 28, flexShrink: 0 }}>🏫</span>
        <div>
          <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text-primary)', marginBottom: 4 }}>Think of memory like places at school</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65 }}>
            Your <strong style={{ color: '#00d4ff' }}>hands</strong> (registers) are fastest but hold almost nothing.
            Your <strong style={{ color: '#8b5cf6' }}>pencil case</strong> (L1 cache) is close and quick.
            Your <strong style={{ color: '#f97316' }}>school library</strong> (RAM) has everything but takes a walk.
            Your <strong style={{ color: '#ec4899' }}>bedroom at home</strong> (SSD) saves things forever but you can't use them until you bring them to school.
          </div>
        </div>
      </div>

      <SimControls onReset={() => { setSearchPath([]); setHitLevel(null); setActiveLevel(0) }} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        {/* Intro hint */}
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.5 }}>
          🔍 When the CPU needs data, it searches from TOP to BOTTOM. First registers, then L1, then L2...  
          A <strong style={{ color: '#10b981' }}>✅ HIT</strong> means found it! A <strong style={{ color: '#f59e0b' }}>❌ MISS</strong> means keep searching deeper.
        </div>
        {/* Memory pyramid */}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', marginBottom: 24 }}>
          {MEMORY_STEPS.map((mem, i) => {
            const isActive = i === activeLevel
            const isInPath = searchPath.includes(i)
            const isHit = hitLevel === i
            const widthPct = 30 + i * 11

            return (
              <button
                key={mem.title}
                id={`mem-level-${i}`}
                onClick={() => { setActiveLevel(i); simulateSearch(i) }}
                style={{
                  width: `${widthPct}%`,
                  minWidth: 200,
                  padding: '12px 20px',
                  background: isHit
                    ? `${mem.color}20`
                    : isInPath
                    ? `${mem.color}10`
                    : isActive
                    ? `${mem.color}15`
                    : 'var(--bg-card)',
                  border: `2px solid ${isActive || isHit ? mem.color : isInPath ? mem.color + '60' : 'var(--border-subtle)'}`,
                  borderRadius: 10,
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: isHit ? `0 0 24px ${mem.color}50` : isActive ? `0 0 16px ${mem.color}30` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{mem.icon}</span>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 700, color: isActive ? mem.color : 'var(--text-primary)', fontSize: 14 }}>{mem.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{mem.simple}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexShrink: 0 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{mem.capacity}</span>
                  <div style={{ width: 90, height: 6, background: 'var(--bg-tertiary)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ width: `${mem.speedVal}%`, height: '100%', background: `linear-gradient(90deg, ${mem.color}, ${mem.color}80)`, borderRadius: 3, transition: 'width 0.5s ease' }} />
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: mem.color, fontWeight: 700, minWidth: 100, textAlign: 'right' }}>{mem.speed}</span>
                  {isHit && <span style={{ color: 'var(--accent-green)', fontWeight: 700, fontSize: 12 }}>HIT ✓</span>}
                  {isInPath && !isHit && <span style={{ color: mem.color, fontWeight: 700, fontSize: 12, animation: 'blink 0.5s infinite' }}>MISS →</span>}
                </div>
              </button>
            )
          })}
        </div>

        {/* Active level detail card */}
        <div style={{ padding: '16px 18px', borderRadius: 12, background: `${level.color}08`, border: `1px solid ${level.color}30`, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 24 }}>{level.icon}</span>
            <div style={{ fontWeight: 900, fontSize: 15, color: level.color }}>{level.title}</div>
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.7, marginBottom: 8, fontWeight: 600 }}>{level.desc}</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic' }}>{level.analogy}</div>
        </div>

        {/* Speed comparison */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
          <div style={{ padding: '12px 16px', background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 10, textAlign: 'center' }}>
            <div style={{ fontSize: 24, marginBottom: 4 }}>⚡</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-cyan)', fontWeight: 700 }}>Registers</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Fastest — baseline</div>
          </div>
          <div style={{ padding: '12px 16px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, textAlign: 'center' }}>
            <div style={{ fontSize: 24, marginBottom: 4 }}>🐌</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-yellow)', fontWeight: 700 }}>RAM</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>~200× slower</div>
          </div>
          <div style={{ padding: '12px 16px', background: 'rgba(236,72,153,0.06)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: 10, textAlign: 'center' }}>
            <div style={{ fontSize: 24, marginBottom: 4 }}>🦥</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent-pink)', fontWeight: 700 }}>SSD</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>~100,000× slower</div>
          </div>
        </div>

        {/* Recap */}
        <div style={{ padding: '18px 20px', borderRadius: 14, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--text-primary)', marginBottom: 12 }}>✅ What you just learned</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { e: '🔥', t: 'Closer to the CPU = faster, but smaller. The CPU always checks the fastest level first.' },
              { e: '✅', t: 'A "cache HIT" means the data was found. A "MISS" means keep looking deeper.' },
              { e: '🐌', t: 'RAM is where all open programs live. It\'s wiped clean when you turn off the computer.' },
              { e: '🏠', t: 'SSD/Hard drive saves things forever — even after you turn off. But it\'s very slow to use.' },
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

export default MemorySystemSim
