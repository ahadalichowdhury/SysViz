import React, { useState } from 'react'
import { PHASES } from '../data/topics'

interface SidebarProps {
  activeTopicId: string
  onTopicSelect: (id: string) => void
}

const Sidebar: React.FC<SidebarProps> = ({ activeTopicId, onTopicSelect }) => {
  const [expandedPhases, setExpandedPhases] = useState<number[]>([1, 2, 3, 4, 5])

  const togglePhase = (phaseId: number) => {
    setExpandedPhases((prev) =>
      prev.includes(phaseId) ? prev.filter((p) => p !== phaseId) : [...prev, phaseId]
    )
  }

  const difficultyDot = (d: string) => {
    const colors: Record<string, string> = {
      Beginner: '#10b981',
      Intermediate: '#f59e0b',
      Advanced: '#ef4444',
    }
    return (
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: colors[d] || '#fff',
          display: 'inline-block',
          flexShrink: 0,
        }}
      />
    )
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div
        style={{
          padding: '24px 20px 20px',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #00d4ff, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              boxShadow: '0 0 16px rgba(0,212,255,0.4)',
            }}
          >
            ⚙
          </div>
          <div>
            <div
              style={{
                font: '700 18px/1 var(--font-sans)',
                background: 'linear-gradient(135deg, #00d4ff, #8b5cf6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              SysViz
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
              SYSTEM VISUALIZER
            </div>
          </div>
        </div>
      </div>

      {/* Home link */}
      <button
        id="nav-home"
        onClick={() => onTopicSelect('home')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          width: '100%',
          padding: '12px 20px',
          background: activeTopicId === 'home' ? 'rgba(0,212,255,0.08)' : 'transparent',
          border: 'none',
          borderLeft: activeTopicId === 'home' ? '2px solid var(--accent-cyan)' : '2px solid transparent',
          color: activeTopicId === 'home' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
          cursor: 'pointer',
          fontSize: 13,
          fontFamily: 'var(--font-ui)',
          fontWeight: 600,
          transition: 'all 0.2s',
          textAlign: 'left',
        }}
      >
        🏠 <span>Home</span>
      </button>

      {/* Phases */}
      <nav className="sidebar-nav" style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
        {PHASES.map((phase) => (
          <div key={phase.id}>
            {/* Phase Header */}
            <button
              id={`nav-phase-${phase.id}`}
              onClick={() => togglePhase(phase.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                width: '100%',
                padding: '10px 20px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: phase.color,
                fontSize: 11,
                fontFamily: 'var(--font-ui)',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                textAlign: 'left',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)')
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLElement).style.background = 'transparent')
              }
            >
              <span>{phase.icon}</span>
              <span style={{ flex: 1 }}>Phase {phase.id}</span>
              <span
                style={{
                  transform: expandedPhases.includes(phase.id) ? 'rotate(90deg)' : 'none',
                  transition: 'transform 0.2s',
                  fontSize: 10,
                }}
              >
                ▶
              </span>
            </button>

            {expandedPhases.includes(phase.id) && (
              <div
                style={{
                  padding: '0 20px 6px',
                }}
              >
                <div style={{ fontSize: 12, color: phase.color, fontWeight: 700 }}>
                  {phase.title}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 1 }}>
                  {phase.subtitle}
                </div>
              </div>
            )}

            {/* Topics */}
            {expandedPhases.includes(phase.id) &&
              phase.topics.map((topic, topicIndex) => (
                <button
                  key={topic.id}
                  id={`nav-topic-${topic.id}`}
                  onClick={() => onTopicSelect(topic.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    width: '100%',
                    padding: '9px 20px 9px 28px',
                    background:
                      activeTopicId === topic.id
                        ? `${phase.color}12`
                        : 'transparent',
                    border: 'none',
                    borderLeft:
                      activeTopicId === topic.id
                        ? `2px solid ${phase.color}`
                        : '2px solid transparent',
                    color:
                      activeTopicId === topic.id ? phase.color : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontFamily: 'var(--font-ui)',
                    fontWeight: activeTopicId === topic.id ? 600 : 400,
                    transition: 'all 0.2s',
                    textAlign: 'left',
                    lineHeight: 1.3,
                  }}
                  onMouseEnter={(e) => {
                    if (activeTopicId !== topic.id)
                      (e.currentTarget as HTMLElement).style.background =
                        'rgba(255,255,255,0.03)'
                  }}
                  onMouseLeave={(e) => {
                    if (activeTopicId !== topic.id)
                      (e.currentTarget as HTMLElement).style.background = 'transparent'
                  }}
                >
                  {/* Step number badge */}
                  <span style={{
                    width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                    background: activeTopicId === topic.id ? phase.color : `${phase.color}25`,
                    color: activeTopicId === topic.id ? '#000' : phase.color,
                    fontSize: 9, fontWeight: 800,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s',
                  }}>
                    {topicIndex + 1}
                  </span>
                  <span style={{ flex: 1 }}>{topic.title}</span>
                  {difficultyDot(topic.difficulty)}
                </button>
              ))}

            <div
              style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 16px' }}
            />
          </div>
        ))}
      </nav>

      {/* Footer legend */}
      <div
        style={{
          padding: '12px 20px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          gap: 12,
        }}
      >
        {[
          { label: 'Beginner', color: '#10b981' },
          { label: 'Inter.', color: '#f59e0b' },
          { label: 'Advanced', color: '#ef4444' },
        ].map((d) => (
          <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: d.color,
                display: 'inline-block',
              }}
            />
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{d.label}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}

export default Sidebar
