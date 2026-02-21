import React from 'react'
import { PHASES } from '../data/topics'

interface HomePageProps {
  onTopicSelect: (id: string) => void
  onStartJourney: () => void
}

const HomePage: React.FC<HomePageProps> = ({ onTopicSelect, onStartJourney }) => {
  return (
    <div style={{ padding: '40px 40px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 60, position: 'relative' }}>
        <div style={{
          position: 'absolute', inset: -100, pointerEvents: 'none',
          background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.06) 0%, transparent 70%)',
        }} />
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.25)', borderRadius: 20, marginBottom: 20, fontSize: 12, color: 'var(--accent-cyan)', fontWeight: 600 }}>
          <span style={{ animation: 'pulse-glow 1.5s infinite', display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-cyan)' }} />
          Interactive System-Level Visualizer
        </div>
        <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: 'clamp(36px, 6vw, 64px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 20, letterSpacing: '-0.02em' }}>
          <span style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #00d4ff 50%, #8b5cf6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Understand Computers
          </span>
          <br />
          <span style={{ color: 'var(--text-secondary)', fontWeight: 400, fontSize: '60%' }}>from first principles, visually</span>
        </h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 32px', lineHeight: 1.7 }}>
          Animated simulations that teach you how CPUs, memory, processes, threads, and operating systems actually work — step-by-step.
        </p>

        {/* Journey CTA — new prominent block */}
        <div style={{
          marginBottom: 24,
          padding: '24px 32px',
          borderRadius: 20,
          background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(0,212,255,0.08))',
          border: '1px solid rgba(139,92,246,0.3)',
          maxWidth: 560, margin: '0 auto 28px',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 80% 50%, rgba(139,92,246,0.1), transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ fontSize: 11, fontWeight: 800, color: '#8b5cf6', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 8 }}>✨ Recommended for everyone</div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 900, color: '#f9fafb', marginBottom: 8 }}>
            🗺️ Take the Complete Journey
          </div>
          <div style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.6, marginBottom: 18 }}>
            An interactive story: from <code style={{ background: 'rgba(255,255,255,0.07)', padding: '1px 6px', borderRadius: 4, color: '#00d4ff' }}>go run main.go</code> → CPU → ALU → memory → threads → gRPC. 11 chapters, any level.
          </div>
          <button
            id="home-journey-btn"
            onClick={onStartJourney}
            style={{
              padding: '14px 32px', borderRadius: 12, border: 'none',
              background: 'linear-gradient(135deg, #8b5cf6, #00d4ff)',
              color: '#fff', fontSize: 15, fontWeight: 900,
              cursor: 'pointer', fontFamily: 'var(--font-sans)',
              boxShadow: '0 8px 28px rgba(139,92,246,0.4)',
              transition: 'all 0.2s',
              display: 'inline-flex', alignItems: 'center', gap: 8,
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 36px rgba(139,92,246,0.5)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(139,92,246,0.4)' }}
          >
            🚀 Start the Journey
          </button>
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            id="home-start-btn"
            onClick={() => onTopicSelect('cpu-anatomy')}
            style={{
              padding: '14px 32px',
              borderRadius: 12,
              background: 'linear-gradient(135deg, #00d4ff, #3b82f6)',
              border: 'none',
              color: 'white',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 8px 32px rgba(0,212,255,0.3)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            ▶ Start Learning
          </button>
          <button
            id="home-explore-btn"
            onClick={() => onTopicSelect('cpu-scheduling')}
            style={{
              padding: '14px 32px',
              borderRadius: 12,
              background: 'transparent',
              border: '2px solid var(--border-glow)',
              color: 'var(--accent-cyan)',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,212,255,0.08)' }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent' }}
          >
            🎯 Skip to Advanced
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 60 }}>
        {[
          { icon: '🎯', value: '20+', label: 'Simulations', color: '#00d4ff' },
          { icon: '📚', value: '5', label: 'Learning Phases', color: '#8b5cf6' },
          { icon: '⚡', value: '100%', label: 'Interactive', color: '#10b981' },
          { icon: '🔬', value: '0→∞', label: 'Beginner → Expert', color: '#f59e0b' },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              padding: '20px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 16,
              textAlign: 'center',
              transition: 'all 0.3s',
            }}
          >
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 900, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Phases */}
      {PHASES.map((phase) => (
        <div key={phase.id} style={{ marginBottom: 48 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${phase.color}20`, border: `2px solid ${phase.color}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
              {phase.icon}
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: phase.color, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Phase {phase.id}
              </div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>
                {phase.title}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {phase.topics.map((topic) => (
              <button
                key={topic.id}
                id={`home-topic-${topic.id}`}
                onClick={() => onTopicSelect(topic.id)}
                style={{
                  padding: '18px 20px',
                  background: 'var(--bg-card)',
                  border: `1px solid var(--border-subtle)`,
                  borderRadius: 14,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.25s',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLElement
                  el.style.border = `1px solid ${phase.color}50`
                  el.style.background = `${phase.color}08`
                  el.style.transform = 'translateY(-3px)'
                  el.style.boxShadow = `0 8px 24px ${phase.color}20`
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLElement
                  el.style.border = '1px solid var(--border-subtle)'
                  el.style.background = 'var(--bg-card)'
                  el.style.transform = 'translateY(0)'
                  el.style.boxShadow = 'none'
                }}
              >
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 2, background: `linear-gradient(90deg, ${phase.color}, transparent)` }} />
                <div style={{ fontSize: 24, marginBottom: 8 }}>{topic.icon}</div>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', marginBottom: 6 }}>{topic.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 10 }}>{topic.description}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10,
                    background: topic.difficulty === 'Beginner' ? 'rgba(16,185,129,0.15)' : topic.difficulty === 'Intermediate' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                    color: topic.difficulty === 'Beginner' ? '#10b981' : topic.difficulty === 'Intermediate' ? '#f59e0b' : '#ef4444',
                  }}>
                    {topic.difficulty}
                  </span>
                  <span style={{ fontSize: 14, color: phase.color }}>→</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '40px 0 20px', borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
          SysViz — Built for systems learners. From zeros and ones to goroutine schedulers.
        </div>
      </div>
    </div>
  )
}

export default HomePage
