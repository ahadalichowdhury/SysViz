import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

const SystemCallsSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [step, setStep] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  const SYSCALL_STEPS = [
    { title: 'User Space: printf()', desc: 'Application calls printf("Hello\\n"). This is a C library wrapper function, running in user space.', mode: 'user', code: 'printf("Hello\\n");', highlight: 'call printf@PLT' },
    { title: 'C Library: write() wrapper', desc: 'glibc wraps the system call. It sets up the syscall number and arguments in registers (RAX=1, RDI=1, RSI=ptr, RDX=6).', mode: 'user', code: 'mov rax, 1    ; syscall #1 = write\nmov rdi, 1    ; fd = stdout\nlea rsi, msg  ; buffer ptr\nmov rdx, 6    ; length', highlight: 'mov rax, 1' },
    { title: 'SYSCALL Instruction (mode switch!)', desc: 'The SYSCALL instruction saves the return address and switches the CPU from Ring 3 (user) to Ring 0 (kernel). This is the privilege boundary.', mode: 'transition', code: 'syscall       ; ← TRAP to kernel!', highlight: 'syscall' },
    { title: 'Kernel: sys_write()', desc: 'Now in kernel space. The kernel validates arguments, then writes to the file descriptor (stdout = terminal driver).', mode: 'kernel', code: 'SYSCALL_DEFINE3(write, unsigned int, fd,\n  const char __user *, buf,\n  size_t, count)\n{\n  return ksys_write(fd, buf, count);\n}', highlight: 'ksys_write' },
    { title: 'Return to User Space', desc: 'SYSRET instruction restores user registers, switches back to Ring 3. printf() returns. Application continues normally.', mode: 'user', code: 'sysret        ; ← back to user space\n; rax = return value (bytes written)', highlight: 'sysret' },
  ]

  const current = SYSCALL_STEPS[step]

  useEffect(() => {
    if (!isPlaying) return
    timerRef.current = setInterval(() => {
      setStep((s) => Math.min(s + 1, SYSCALL_STEPS.length - 1))
    }, 1800 / speed)
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed])

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 4 · OS Internals</div>
        <h1 className="section-title">System Calls: User → Kernel Mode</h1>
        <p className="section-subtitle">Watch how a simple printf() crosses the user/kernel boundary via a privileged SYSCALL instruction.</p>
      </div>

      <SimControls maxSteps={SYSCALL_STEPS.length - 1} onReset={() => setStep(0)} />

      <div className="sim-container" style={{ marginTop: 20 }}>
        {/* Ring diagram */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <div style={{ position: 'relative', width: 340, height: 340 }}>
            {/* Kernel ring */}
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(239,68,68,0.06)', border: `3px solid ${current.mode === 'kernel' || current.mode === 'transition' ? '#ef4444' : 'rgba(239,68,68,0.2)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.5s', boxShadow: current.mode === 'kernel' ? '0 0 40px rgba(239,68,68,0.25)' : 'none' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, color: current.mode === 'kernel' ? '#ef4444' : 'var(--text-muted)', marginBottom: 4, transition: 'color 0.5s' }}>Ring 0</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Kernel Space</div>
                {current.mode === 'kernel' && (
                  <div style={{ marginTop: 8, padding: '6px 12px', background: 'rgba(239,68,68,0.1)', borderRadius: 8, fontSize: 11, color: '#ef4444', fontFamily: 'var(--font-mono)', animation: 'pulse-glow 1s infinite' }}>
                    sys_write()
                  </div>
                )}
              </div>
            </div>
            {/* User ring */}
            <div style={{ position: 'absolute', inset: 60, borderRadius: '50%', background: 'rgba(0,212,255,0.06)', border: `3px solid ${current.mode === 'user' ? '#00d4ff' : current.mode === 'transition' ? '#f59e0b' : 'rgba(0,212,255,0.15)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.5s', boxShadow: current.mode === 'user' ? '0 0 30px rgba(0,212,255,0.2)' : current.mode === 'transition' ? '0 0 30px rgba(245,158,11,0.3)' : 'none' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, color: current.mode === 'user' ? '#00d4ff' : current.mode === 'transition' ? '#f59e0b' : 'var(--text-muted)', transition: 'color 0.5s' }}>Ring 3</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>User Space</div>
                {current.mode === 'user' && step > 0 && (
                  <div style={{ marginTop: 8, padding: '6px 12px', background: 'rgba(0,212,255,0.1)', borderRadius: 8, fontSize: 11, color: '#00d4ff', fontFamily: 'var(--font-mono)' }}>
                    printf()
                  </div>
                )}
              </div>
            </div>
            {/* Arrow showing direction */}
            {current.mode === 'transition' && (
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 50, height: 50, borderRadius: '50%', background: 'rgba(245,158,11,0.2)', border: '2px solid #f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pulse-glow 0.5s infinite', fontSize: 20, zIndex: 10 }}>
                ⬇
              </div>
            )}
          </div>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto' }}>
          {SYSCALL_STEPS.map((s, i) => (
            <button key={i} onClick={() => setStep(i)}
              style={{
                padding: '8px 12px', borderRadius: 8, flexShrink: 0, border: `2px solid ${i === step ? (s.mode === 'kernel' ? '#ef4444' : s.mode === 'transition' ? '#f59e0b' : '#00d4ff') : 'var(--border-subtle)'}`,
                background: i === step ? (s.mode === 'kernel' ? 'rgba(239,68,68,0.1)' : s.mode === 'transition' ? 'rgba(245,158,11,0.1)' : 'rgba(0,212,255,0.1)') : 'var(--bg-card)',
                color: i === step ? (s.mode === 'kernel' ? '#ef4444' : s.mode === 'transition' ? '#f59e0b' : '#00d4ff') : 'var(--text-muted)',
                cursor: 'pointer', fontWeight: 600, fontSize: 11, transition: 'all 0.2s',
              }}
            >
              {i + 1}. {s.title}
            </button>
          ))}
        </div>

        {/* Code view */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>
              {current.mode === 'kernel' ? '🔴 Kernel Code' : current.mode === 'transition' ? '⚡ Mode Switch' : '🔵 User Code'}
            </div>
            <div className="code-block">
              {current.code.split('\n').map((line, i) => (
                <div key={i} className={`code-line ${line.includes(current.highlight) ? 'highlighted' : ''}`}>
                  <span className="code-line-number">{i + 1}</span>
                  <span className="code-line-content" style={{ color: line.startsWith(';') ? 'var(--text-muted)' : 'var(--text-code)' }}>{line}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>What Happens</div>
            <div style={{ padding: '16px', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 10, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {current.desc}
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <span className={`badge ${current.mode === 'kernel' ? 'badge-red' : current.mode === 'transition' ? 'badge-yellow' : 'badge-cyan'}`}>
                {current.mode === 'kernel' ? '🔴 Kernel Mode' : current.mode === 'transition' ? '⚡ Switching' : '🔵 User Mode'}
              </span>
              <span className="badge badge-blue">Step {step + 1}/{SYSCALL_STEPS.length}</span>
            </div>
          </div>
        </div>

        <ExplanationPanel
          title="System Call Overhead"
          color="var(--accent-yellow)"
          text={<>System calls are expensive — they involve saving/restoring register state, TLB flushes, and a CPU privilege level change. This is why languages buffer I/O (stdio). A single <code>write()</code> syscall beats calling <code>write()</code> in a tight loop for each character. The Linux kernel handles ~300+ different system calls.</>}
        />
      </div>
    </div>
  )
}

export default SystemCallsSim
