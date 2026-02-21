import React from 'react'

interface ExplanationPanelProps {
  title: string
  text: React.ReactNode
  color?: string
}

const ExplanationPanel: React.FC<ExplanationPanelProps> = ({ title, text, color = 'var(--accent-cyan)' }) => (
  <div className="explanation-panel" style={{ borderColor: color + '44', background: `linear-gradient(135deg, ${color}08, transparent)` }}>
    <div className="explanation-title" style={{ color }}>
      <span>💡</span> {title}
    </div>
    <div className="explanation-text">{text}</div>
  </div>
)

export default ExplanationPanel
