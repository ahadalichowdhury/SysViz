import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

interface StackFrame {
  funcName: string
  args: string
  retAddr: string
  locals: { name: string; value: string }[]
  color: string
}

const PROGRAMS = {
  factorial: {
    label: 'factorial(5)',
    frames: [
      { funcName: 'main', args: '', retAddr: '0xDEAD', locals: [{ name: 'result', value: 'pending' }], color: '#00d4ff' },
      { funcName: 'factorial', args: 'n=5', retAddr: 'main+12', locals: [{ name: 'n', value: '5' }], color: '#8b5cf6' },
      { funcName: 'factorial', args: 'n=4', retAddr: 'fact+28', locals: [{ name: 'n', value: '4' }], color: '#f59e0b' },
      { funcName: 'factorial', args: 'n=3', retAddr: 'fact+28', locals: [{ name: 'n', value: '3' }], color: '#10b981' },
      { funcName: 'factorial', args: 'n=2', retAddr: 'fact+28', locals: [{ name: 'n', value: '2' }], color: '#f97316' },
      { funcName: 'factorial', args: 'n=1', retAddr: 'fact+28', locals: [{ name: 'n', value: '1' }], color: '#ec4899' },
    ],
  },
  fibonacci: {
    label: 'fib(4)',
    frames: [
      { funcName: 'main', args: '', retAddr: '0xDEAD', locals: [{ name: 'result', value: 'pending' }], color: '#00d4ff' },
      { funcName: 'fib', args: 'n=4', retAddr: 'main+8', locals: [{ name: 'n', value: '4' }], color: '#8b5cf6' },
      { funcName: 'fib', args: 'n=3', retAddr: 'fib+36', locals: [{ name: 'n', value: '3' }], color: '#f59e0b' },
      { funcName: 'fib', args: 'n=2', retAddr: 'fib+36', locals: [{ name: 'n', value: '2' }], color: '#10b981' },
    ],
  },
}

const StackFrameSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [prog, setProg] = useState<keyof typeof PROGRAMS>('factorial')
  const [frameCount, setFrameCount] = useState(1)
  const [unwinding, setUnwinding] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const frames = PROGRAMS[prog].frames
  const visibleFrames = frames.slice(0, frameCount)

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setFrameCount((prev) => {
          if (!unwinding && prev < frames.length) return prev + 1
          if (!unwinding && prev === frames.length) { setUnwinding(true); return prev }
          if (unwinding && prev > 1) return prev - 1
          if (unwinding && prev === 1) { setUnwinding(false); return 1 }
          return prev
        })
      }, 800 / speed)
    }
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed, frames.length, unwinding])

  const topFrame = visibleFrames[visibleFrames.length - 1]
  const STACK_BASE = 0xFF00

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 2 · Process & Memory</div>
        <h1 className="section-title">Stack Frames & Recursion</h1>
        <p className="section-subtitle">Every function call pushes a stack frame. Watch the call stack grow and unwind during recursion.</p>
      </div>

      <SimControls onReset={() => { setFrameCount(1); setUnwinding(false) }} />

      <div style={{ display: 'flex', gap: 12, margin: '20px 0 0' }}>
        {(Object.keys(PROGRAMS) as (keyof typeof PROGRAMS)[]).map((key) => (
          <button
            key={key}
            id={`stack-prog-${key}`}
            onClick={() => { setProg(key); setFrameCount(1); setUnwinding(false) }}
            style={{
              padding: '8px 16px', borderRadius: 8,
              border: `2px solid ${prog === key ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`,
              background: prog === key ? 'rgba(0,212,255,0.1)' : 'var(--bg-card)',
              color: prog === key ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              cursor: 'pointer', fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
            }}
          >
            {PROGRAMS[key].label}
          </button>
        ))}
      </div>

      <div className="sim-container" style={{ marginTop: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Stack visualization (grows down from top) */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Call Stack
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
                  SP: 0x{(STACK_BASE - (visibleFrames.length - 1) * 48).toString(16).toUpperCase()}
                </span>
                <span className="badge badge-purple" style={{ fontSize: 10 }}>
                  {unwinding ? '📤 Unwinding' : '📥 Growing'}
                </span>
              </div>
            </div>

            {/* High address */}
            <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>
              ↑ High Address (0xFF00) — Stack Base
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {/* Show frames in reverse so newest is at top visually */}
              {[...visibleFrames].reverse().map((frame, revIdx) => {
                const isTop = revIdx === 0
                const actualIdx = visibleFrames.length - 1 - revIdx
                const addr = `0x${(STACK_BASE - actualIdx * 48).toString(16).toUpperCase()}`

                return (
                  <div
                    key={actualIdx}
                    style={{
                      padding: '10px 14px',
                      background: isTop ? `${frame.color}18` : 'var(--bg-card)',
                      border: `2px solid ${isTop ? frame.color : frame.color + '40'}`,
                      borderRadius: 8,
                      transition: 'all 0.3s',
                      boxShadow: isTop ? `0 0 16px ${frame.color}40` : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {isTop && <span style={{ fontSize: 10, color: frame.color, animation: 'blink 1s infinite' }}>▶ SP →</span>}
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: isTop ? frame.color : 'var(--text-secondary)' }}>
                          {frame.funcName}({frame.args})
                        </span>
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' }}>{addr}</span>
                    </div>
                    {isTop && (
                      <div style={{ marginTop: 6, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {frame.locals.map((l) => (
                          <span key={l.name} style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: 4 }}>
                            <span style={{ color: 'var(--accent-yellow)' }}>{l.name}</span>
                            <span style={{ color: 'var(--text-muted)' }}>=</span>
                            <span style={{ color: 'var(--accent-green)' }}>{l.value}</span>
                          </span>
                        ))}
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: 4 }}>
                          <span style={{ color: 'var(--text-muted)' }}>ret→</span>
                          <span style={{ color: 'var(--accent-cyan)' }}>{frame.retAddr}</span>
                        </span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
              ↓ Low Address — Stack grows downward
            </div>
          </div>

          {/* Code & explanation */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
              Current Frame Info
            </div>

            {topFrame && (
              <div>
                <div style={{ padding: '12px 16px', background: `${topFrame.color}12`, border: `1px solid ${topFrame.color}40`, borderRadius: 10, marginBottom: 12 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: topFrame.color, fontWeight: 700, marginBottom: 8 }}>
                    {topFrame.funcName}({topFrame.args})
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {[
                      { label: 'Return Address', value: topFrame.retAddr },
                      { label: 'Depth', value: `${visibleFrames.length} frame${visibleFrames.length > 1 ? 's' : ''}` },
                      { label: 'Stack Used', value: `${visibleFrames.length * 48} bytes` },
                      { label: 'Phase', value: unwinding ? 'Returning' : 'Calling' },
                    ].map((item) => (
                      <div key={item.label} style={{ background: 'rgba(0,0,0,0.2)', padding: '6px 10px', borderRadius: 6 }}>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{item.label}</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-code)', fontWeight: 600 }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ padding: '12px 16px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Stack Meter</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ flex: 1, height: 16, background: 'var(--bg-tertiary)', borderRadius: 8, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${(visibleFrames.length / frames.length) * 100}%`,
                        background: visibleFrames.length > frames.length * 0.8
                          ? 'linear-gradient(90deg, #f97316, #ef4444)'
                          : `linear-gradient(90deg, ${topFrame.color}, ${topFrame.color}80)`,
                        borderRadius: 8,
                        transition: 'width 0.4s ease',
                      }} />
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {visibleFrames.length}/{frames.length}
                    </span>
                  </div>
                  {visibleFrames.length > frames.length * 0.8 && (
                    <div style={{ marginTop: 8, fontSize: 11, color: 'var(--accent-red)' }}>
                      ⚠️ Deep recursion! Stack overflow risk!
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <ExplanationPanel
          title="Stack Frame Mechanics"
          color={topFrame?.color || 'var(--accent-cyan)'}
          text={
            unwinding
              ? <>The function returns its result. The stack pointer moves <strong>up</strong> (to higher address), popping the frame. The saved return address tells the CPU where to continue in the calling function.</>
              : <>Each function call <strong>pushes a stack frame</strong>: saved registers, return address, local variables. The Stack Pointer (SP) moves <strong>down</strong> (to lower address) as the stack grows. With deep recursion, this can cause a <em>stack overflow</em>.</>
          }
        />
      </div>
    </div>
  )
}

export default StackFrameSim
