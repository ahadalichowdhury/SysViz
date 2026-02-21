import React, { useState } from 'react';
import FlowDiagram from './FlowDiagram';

// ── Reusable story banner ────────────────────────────────────────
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
      <div style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.75, marginBottom: 6 }}>
        {scene}
      </div>
      <div style={{ fontSize: 12, color: '#f59e0b', fontWeight: 700 }}>
        👉 {highlight}
      </div>
    </div>
  </div>
)

interface Part {
  id: string
  icon: string
  name: string
  tagline: string
  color: string
  analogy: string
  detail: string
  funFact: string
}

const PARTS: Part[] = [
  {
    id: 'cu',
    icon: '🎮',
    name: 'Control Unit',
    tagline: 'The boss. Tells all the other parts what to do.',
    color: '#00d4ff',
    analogy: '🏫 Like a teacher in a classroom. The teacher doesn\'t do the homework — but tells every student exactly what to do and when.',
    detail: 'The Control Unit reads instructions one by one. It says things like "hey ALU, add these two numbers!" or "hey Registers, save this result!". It\'s always in charge.',
    funFact: '💡 Fun fact: The Control Unit never does any actual math. It just tells others to do it!',
  },
  {
    id: 'alu',
    icon: '🔢',
    name: 'ALU (the Calculator)',
    tagline: 'Does all the actual math — adding, subtracting, comparing.',
    color: '#8b5cf6',
    analogy: '🧮 Like the fastest calculator in the universe. Every time you add a score in a game, watch a video, or move your mouse — the ALU is doing the math.',
    detail: 'ALU stands for "Arithmetic Logic Unit". Big fancy name, simple job: do math really really fast. It can add numbers, subtract numbers, and check things like "is 5 bigger than 3?".',
    funFact: '💡 Fun fact: Every single game frame, every YouTube video frame, every Google Maps direction — they all go through the ALU!',
  },
  {
    id: 'registers',
    icon: '📝',
    name: 'Registers',
    tagline: 'Tiny sticky notes inside the CPU — the fastest memory ever.',
    color: '#10b981',
    analogy: '🖐️ Like holding numbers in your hands while you do math. If you\'re adding 5 + 3, you remember "5" and "3" in your head while you work. Registers are the CPU\'s "working memory".',
    detail: 'Registers are super tiny (only about 16!) but super fast. When the CPU is doing math, it keeps the numbers it\'s working with right here — in the registers. Way faster than going to RAM.',
    funFact: '💡 Fun fact: Registers are 100 times faster than RAM, but you only get about 16 of them!',
  },
  {
    id: 'cache',
    icon: '⚡',
    name: 'Cache',
    tagline: 'A fast shortcut so the CPU doesn\'t have to go far for data.',
    color: '#f59e0b',
    analogy: '🎒 Like keeping your pencil case on your desk instead of walking to your locker every 5 seconds. Cache keeps the stuff you use most often close by.',
    detail: 'Cache is a small, super fast memory built right onto the CPU chip. There are 3 levels — L1, L2, L3. L1 is the smallest and fastest (like your pencil case). L3 is bigger but slightly slower (like a nearby shelf).',
    funFact: '💡 Fun fact: L1 cache can be as small as 32KB — that\'s barely enough for a small picture file — but it\'s 200× faster than RAM!',
  },
  {
    id: 'clock',
    icon: '⏱️',
    name: 'Clock',
    tagline: 'The heartbeat of the CPU — it keeps everything in rhythm.',
    color: '#ec4899',
    analogy: '🥁 Like a drum at a parade. Everything moves to the beat — one beat, one step. The faster the drum, the faster everyone moves.',
    detail: 'The clock sends out a tiny electrical "ping" over and over. Every single ping, the CPU does one little thing. A 3 GHz CPU gets 3,000,000,000 pings every second. That\'s why computers feel so fast!',
    funFact: '💡 Fun fact: "3 GHz" means 3 billion drum beats per second. Your heart beats about once per second. The CPU beats 3 billion times in that same time!',
  },
  {
    id: 'buses',
    icon: '🚌',
    name: 'Buses',
    tagline: 'The roads that carry information between the parts.',
    color: '#f97316',
    analogy: '🛣️ Like the hallways in a school. Students (data) travel through them to get from one classroom to another. Without hallways, nothing gets anywhere.',
    detail: 'Buses are tiny wires that carry information between the CPU and RAM and other parts. There\'s one bus for "where do I look?" (address), one for "here\'s the data" (data), and one for "what should we do?" (control).',
    funFact: '💡 Fun fact: A 64-bit bus is like a road with 64 lanes — 64 bits of data travel at the same time!',
  },
]

const CpuAnatomySim: React.FC = () => {
  const [activePart, setActivePart] = useState<Part | null>(null)
  const [clockTick, setClockTick] = useState(false)

  React.useEffect(() => {
    const t = setInterval(() => setClockTick((c) => !c), 600)
    return () => clearInterval(t)
  }, [])

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>

      {/* ── STORY BANNER ──────────────────────────────────── */}
      <StoryBanner
        chapter="Chapter 1 — The Game Wakes Up"
        scene={`You sit down at your computer and double-click your favourite game — let's say it's Minecraft. 🎮
In that ONE click, your computer goes from doing nothing to doing MILLIONS of things per second.
But WHO is doing all that work? Meet the hero of our story: the CPU — the brain of your computer!`}
        highlight="In this lesson, you'll learn who the CPU is and what parts it has inside."
      />

      {/* ── HERO ────────────────────────────────────────────── */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#00d4ff', marginBottom: 8 }}>
          Phase 1 · Lesson 1 · Start here 🎉
        </div>
        <h1 style={{ fontSize: 34, fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 14px', lineHeight: 1.2 }}>
          What is a CPU?
        </h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0, maxWidth: 600 }}>
          You've probably heard the word "CPU" before. But do you know what it actually does? 🤔
          <br /><br />
          Here's the simple truth: <strong>the CPU is the brain of your computer.</strong> Every game you play, every video you watch, every message you send — the CPU is doing all the work behind the scenes.
          <br /><br />
          Let's find out how! No experience needed at all. 😊
        </p>
      </div>

      {/* ── SUPER SIMPLE ANALOGY ────────────────────────────── */}
      <div style={{
        padding: '22px 24px', borderRadius: 16, marginBottom: 36,
        background: 'linear-gradient(135deg, rgba(0,212,255,0.07), rgba(139,92,246,0.07))',
        border: '1px solid rgba(0,212,255,0.2)',
      }}>
        <div style={{ fontWeight: 900, fontSize: 17, color: 'var(--text-primary)', marginBottom: 14 }}>
          � Think of your computer like a school
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
          {[
            { real: 'CPU', school: '🧠 The Teacher\'s Brain', desc: 'Makes all the decisions and does all the thinking' },
            { real: 'RAM', school: '📋 The Whiteboard', desc: 'Holds information while you\'re working on it — wiped clean when school ends' },
            { real: 'Hard Drive / SSD', school: '📚 The Notebook', desc: 'Saves things forever — even after you go home' },
            { real: 'Clock Speed', school: '⏱️ The Bell', desc: 'Faster bells = faster pace for everything' },
          ].map((item) => (
            <div key={item.real} style={{ padding: '12px', background: 'var(--bg-card)', borderRadius: 10, border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{item.school.split(' ')[0]}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#00d4ff', marginBottom: 2 }}>Computer: {item.real}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{item.school.slice(2)}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.4 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SECTION: THE PARTS ──────────────────────────────── */}
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 6px' }}>
          🔬 What's inside a CPU?
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
          A CPU has 6 main parts — like 6 workers in an office, each with a specific job. <strong>Click any part to see what it does!</strong>
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 36, alignItems: 'start' }}>
        {/* Left — part list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {PARTS.map((part) => {
            const isActive = activePart?.id === part.id
            const isClockPulse = part.id === 'clock' && clockTick
            return (
              <button
                key={part.id}
                id={`part-${part.id}`}
                onClick={() => setActivePart(isActive ? null : part)}
                style={{
                  padding: '14px 16px', borderRadius: 12, cursor: 'pointer', textAlign: 'left',
                  border: `2px solid ${isActive ? part.color : isClockPulse ? part.color + '60' : 'var(--border-subtle)'}`,
                  background: isActive ? `${part.color}12` : isClockPulse ? `${part.color}06` : 'var(--bg-card)',
                  display: 'flex', alignItems: 'center', gap: 12, transition: 'all 0.2s',
                  boxShadow: isActive ? `0 0 18px ${part.color}28` : 'none',
                }}
              >
                <span style={{ fontSize: 28, flexShrink: 0 }}>{part.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 13, color: isActive ? part.color : 'var(--text-primary)' }}>
                    {part.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, lineHeight: 1.4 }}>
                    {part.tagline}
                  </div>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{isActive ? '▲' : '▼'}</span>
              </button>
            )
          })}
        </div>

        {/* Right — detail card */}
        <div style={{ position: 'sticky', top: 20 }}>
          {activePart ? (
            <div style={{
              padding: '22px', borderRadius: 16,
              background: `${activePart.color}06`, border: `2px solid ${activePart.color}40`,
              boxShadow: `0 0 40px ${activePart.color}10`, transition: 'all 0.3s',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <span style={{ fontSize: 44 }}>{activePart.icon}</span>
                <div>
                  <div style={{ fontWeight: 900, fontSize: 20, color: activePart.color }}>{activePart.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>CPU Part</div>
                </div>
              </div>

              {/* Plain explanation */}
              <div style={{ fontSize: 15, color: 'var(--text-primary)', lineHeight: 1.75, marginBottom: 14 }}>
                {activePart.detail}
              </div>

              {/* Analogy box */}
              <div style={{ padding: '12px 14px', background: 'var(--bg-tertiary)', borderRadius: 10, marginBottom: 10 }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
                  Think of it like this 👇
                </div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {activePart.analogy}
                </div>
              </div>

              {/* Fun fact */}
              <div style={{
                padding: '10px 14px', borderRadius: 8,
                background: `${activePart.color}08`, border: `1px solid ${activePart.color}25`,
                fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5,
              }}>
                {activePart.funFact}
              </div>
            </div>
          ) : (
            <div style={{
              padding: '48px 24px', borderRadius: 16, textAlign: 'center',
              background: 'var(--bg-card)', border: '2px dashed var(--border-subtle)',
            }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>👈</div>
              <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-muted)' }}>
                Tap any part on the left!
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                Each part has a simple explanation + a fun analogy 😊
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── HOW IT WORKS — 3 simple steps ───────────────────── */}
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 6px' }}>
          🔄 How does the CPU actually work?
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
          The CPU has ONE job it repeats over and over — billions of times every second. Just 3 steps:
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
        {[
          {
            step: '1', phase: 'FETCH', icon: '📡', color: '#00d4ff',
            simple: '"What do I do next?"',
            detail: 'The CPU asks RAM: send me the next instruction! RAM sends back something like "add the number 5 to the number 3".',
          },
          {
            step: '2', phase: 'DECODE', icon: '🔍', color: '#f59e0b',
            simple: '"Okay, what does this mean?"',
            detail: 'The Control Unit reads the instruction and figures out: what operation is this? Which numbers? Who should do the work?',
          },
          {
            step: '3', phase: 'EXECUTE', icon: '⚡', color: '#10b981',
            simple: '"Do it!"',
            detail: 'The ALU does the actual work — adds 5 + 3, gets 8, saves the result. Then it\'s back to Step 1 for the next instruction!',
          },
        ].map((s) => (
          <div key={s.step} style={{ padding: '18px', borderRadius: 14, background: `${s.color}06`, border: `1px solid ${s.color}30` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: `${s.color}20`, border: `2px solid ${s.color}60`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13, color: s.color, flexShrink: 0 }}>
                {s.step}
              </div>
              <span style={{ fontSize: 18 }}>{s.icon}</span>
              <span style={{ fontWeight: 900, fontSize: 11, color: s.color, letterSpacing: '0.1em' }}>{s.phase}</span>
            </div>
            <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--text-primary)', marginBottom: 8 }}>
              {s.simple}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.65 }}>
              {s.detail}
            </div>
          </div>
        ))}
      </div>

      {/* repeat fact */}
      <div style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', marginBottom: 36, display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ fontSize: 24 }}>🤯</span>
        <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          Your CPU repeats those 3 steps <strong style={{ color: '#10b981' }}>3,000,000,000 times every second</strong>. That's 3 billion times! While you were reading this sentence, your CPU did it millions of times.
        </div>
      </div>

      {/* ── ANIMATED FLOW ───────────────────────────────────── */}
      <div style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 8px' }}>
          🎬 Watch data travel through the CPU
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '0 0 14px', lineHeight: 1.6 }}>
          See that glowing dot? That's a tiny piece of data — one instruction — moving through all the CPU parts.
          Press <strong>▶ Play</strong> to watch it travel automatically, or <strong>Next ▶</strong> to step through one piece at a time.
        </p>
        <FlowDiagram />
      </div>

      {/* ── RECAP ───────────────────────────────────────────── */}
      <div style={{ padding: '22px 24px', borderRadius: 14, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', marginBottom: 28 }}>
        <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--text-primary)', marginBottom: 14 }}>
          ✅ You just learned:
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { emoji: '🧠', text: 'The CPU is the brain of your computer — it does ALL the thinking.' },
            { emoji: '👥', text: 'It has 6 parts: Control Unit, ALU, Registers, Cache, Clock, and Buses. Each has one specific job.' },
            { emoji: '🔄', text: 'It repeats 3 steps forever: FETCH → DECODE → EXECUTE.' },
            { emoji: '⚡', text: 'It does this 3 billion times per second. That\'s why computers feel so fast!' },
          ].map((point, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{point.emoji}</span>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{point.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── NEXT STEP ───────────────────────────────────────── */}
      <div style={{
        padding: '22px 24px', borderRadius: 14,
        background: 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(139,92,246,0.08))',
        border: '1px solid rgba(0,212,255,0.25)',
        display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 36 }}>�</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 900, fontSize: 16, color: 'var(--text-primary)', marginBottom: 5 }}>
            You're ready for Lesson 2!
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Next, we'll slow down the 3 steps and zoom in — how exactly does "FETCH" work? What is a "Program Counter"? Let's find out! 👉
            <strong style={{ color: '#00d4ff' }}> Fetch → Decode → Execute</strong>
          </div>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-card)', padding: '8px 14px', borderRadius: 20, border: '1px solid var(--border-subtle)', flexShrink: 0, fontWeight: 700 }}>
          Sidebar → Lesson 2 →
        </div>
      </div>

    </div>
  )
}

export default CpuAnatomySim
