import React from 'react'
import { useSimStore } from '../store/simStore'

interface SimControlsProps {
  maxSteps?: number
  onReset?: () => void
}

const SimControls: React.FC<SimControlsProps> = ({ maxSteps, onReset }) => {
  const { isPlaying, speed, step, togglePlay, nextStep, reset, setSpeed } = useSimStore()

  const handleReset = () => {
    reset()
    onReset?.()
  }

  return (
    <div className="sim-controls">
      <button
        id="sim-toggle-btn"
        className={`sim-btn ${isPlaying ? 'sim-btn-pause' : 'sim-btn-play'}`}
        onClick={togglePlay}
      >
        {isPlaying ? '⏸' : '▶'} {isPlaying ? 'Pause' : 'Play'}
      </button>
      <button
        id="sim-step-btn"
        className="sim-btn sim-btn-step"
        onClick={nextStep}
        disabled={isPlaying}
        style={{ opacity: isPlaying ? 0.5 : 1 }}
      >
        ⏭ Step
      </button>
      <button
        id="sim-reset-btn"
        className="sim-btn sim-btn-reset"
        onClick={handleReset}
      >
        ↺ Reset
      </button>

      {maxSteps && (
        <div style={{ marginLeft: '8px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="text-xs text-muted text-mono">Step {step}/{maxSteps}</span>
          <div className="progress-bar" style={{ width: 120 }}>
            <div
              className="progress-fill"
              style={{
                width: `${Math.min((step / maxSteps) * 100, 100)}%`,
                background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-blue))',
              }}
            />
          </div>
        </div>
      )}

      <div className="speed-control">
        <span className="speed-label">Speed</span>
        <input
          type="range"
          className="speed-slider"
          min="0"
          max="3"
          step="1"
          value={[0.5, 1, 2, 4].indexOf(speed)}
          onChange={(e) => {
            const speeds = [0.5, 1, 2, 4] as const
            setSpeed(speeds[parseInt(e.target.value)])
          }}
          id="speed-slider"
        />
        <span className="speed-label">{speed}x</span>
      </div>
    </div>
  )
}

export default SimControls
