import React, { useEffect, useRef, useState } from 'react'
import { useSimStore } from '../../store/simStore'
import ExplanationPanel from '../ExplanationPanel'
import SimControls from '../SimControls'

const PROGRAM_STEPS = [
  {
    stage: 'Source Code',
    icon: '📝',
    color: '#00d4ff',
    badge: 'Human Readable',
    content: `// Hello World in C
#include <stdio.h>

int main() {
    int x = 42;
    printf("Hello %d\\n", x);
    return 0;
}`,
    desc: <>You write code in a high-level language. The computer cannot directly understand text — it must be translated to binary machine instructions.</>,
  },
  {
    stage: 'Compilation',
    icon: '⚙️',
    color: '#8b5cf6',
    badge: 'Compiler (cc1)',
    content: `; Assembly (x86-64)
main:
    push   rbp
    mov    rbp, rsp
    sub    rsp, 16
    mov    DWORD PTR [rbp-4], 42
    mov    esi, 42
    lea    rdi, .LC0[rip]     ; "Hello %d\\n"
    call   printf@PLT
    mov    eax, 0
    pop    rbp
    ret`,
    desc: <>The <strong>compiler</strong> translates source code to assembly language, performing lexical analysis → parsing → semantic analysis → optimization → code generation.</>,
  },
  {
    stage: 'Assembly → Object',
    icon: '🔧',
    color: '#f59e0b',
    badge: 'Assembler (as)',
    content: `; Machine code (hex dump)
ELF header: 7F 45 4C 46...
.text section:
  55           ; push rbp
  48 89 E5     ; mov rbp, rsp  
  48 83 EC 10  ; sub rsp, 16
  C7 45 FC     ; mov [rbp-4], 42
  2A 00 00 00
  8B 75 FC     ; mov esi, ...
  e8 XX XX     ; call printf`,
    desc: <>The <strong>assembler</strong> converts assembly mnemonics into binary machine code, producing a relocatable <em>object file (.o)</em>. Addresses are not yet finalized.</>,
  },
  {
    stage: 'Linking',
    icon: '🔗',
    color: '#10b981',
    badge: 'Linker (ld)',
    content: `Resolving symbols...
  printf → /lib/x86_64-linux-gnu/libc.so.6
  Mapping:
   .text  → 0x401000
   .data  → 0x404000
   .bss   → 0x405000

Output: hello           (ELF binary)
File:   hello: ELF 64-bit LSB executable
        x86-64, dynamically linked`,
    desc: <>The <strong>linker</strong> resolves external symbols (like <code>printf</code>) and combines object files into a complete executable, assigning final virtual addresses.</>,
  },
  {
    stage: 'OS Loader',
    icon: '📂',
    color: '#f97316',
    badge: 'exec() syscall',
    content: `User runs: ./hello

Kernel execve():
1. Read ELF header
2. Map segments to virtual memory:
   [0x401000 - 0x402000] r-x .text
   [0x404000 - 0x405000] rw- .data
   [0x7fff000 - grows ↓] stack

3. Set up argc, argv on stack
4. Jump to _start (entry point)`,
    desc: <>When you run a program, the OS kernel's <strong>exec()</strong> system call reads the ELF headers and maps the binary's segments into the process's virtual address space.</>,
  },
  {
    stage: 'Execution',
    icon: '▶️',
    color: '#ec4899',
    badge: 'CPU Running',
    content: `Process created! PID: 12345

Thread 0 (main): RUNNING
  PC = 0x401040 (_start)
  → calls __libc_start_main()
  → calls main()
  
  x = 42 stored at [rbp-4]
  printf("Hello 42\\n") → syscall write(1,...)
  
Output: Hello 42

Process exited (status=0)`,
    desc: <>The CPU starts fetching instructions from the entry point. The main thread executes the program, making system calls to the OS kernel for I/O operations like printing.</>,
  },
]

const ProgramRunSim: React.FC = () => {
  const { isPlaying, speed } = useSimStore()
  const [stageIdx, setStageIdx] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval>>()

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setStageIdx((i) => {
          if (i < PROGRAM_STEPS.length - 1) return i + 1
          clearInterval(timerRef.current)
          return i
        })
      }, 2000 / speed)
    }
    return () => clearInterval(timerRef.current)
  }, [isPlaying, speed])

  const s = PROGRAM_STEPS[stageIdx]

  return (
    <div>
      <div className="section-header">
        <div className="section-eyebrow">Phase 1 · How a Program Runs</div>
        <h1 className="section-title">Source Code → CPU Execution</h1>
        <p className="section-subtitle">Follow a C program from human-readable source code all the way to the CPU executing instructions.</p>
      </div>

      <SimControls maxSteps={PROGRAM_STEPS.length - 1} onReset={() => setStageIdx(0)} />

      {/* Progress pipeline */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, margin: '20px 0', overflowX: 'auto', paddingBottom: 8 }}>
        {PROGRAM_STEPS.map((step, i) => (
          <React.Fragment key={step.stage}>
            <button
              id={`prog-stage-${i}`}
              onClick={() => setStageIdx(i)}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: `2px solid ${i === stageIdx ? step.color : i < stageIdx ? 'var(--accent-green)' : 'var(--border-subtle)'}`,
                background: i === stageIdx ? `${step.color}15` : i < stageIdx ? 'rgba(16,185,129,0.08)' : 'var(--bg-card)',
                color: i === stageIdx ? step.color : i < stageIdx ? 'var(--accent-green)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: 11,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                transition: 'all 0.3s',
                boxShadow: i === stageIdx ? `0 0 16px ${step.color}40` : 'none',
                flexShrink: 0,
              }}
            >
              {step.icon} {step.stage}
            </button>
            {i < PROGRAM_STEPS.length - 1 && (
              <span style={{ color: i < stageIdx ? 'var(--accent-green)' : 'var(--text-muted)', fontSize: 14, flexShrink: 0 }}>→</span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="sim-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <span style={{ fontSize: 28 }}>{s.icon}</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, color: s.color }}>{s.stage}</div>
            <span className={`badge badge-cyan`} style={{ background: `${s.color}18`, color: s.color, borderColor: `${s.color}40` }}>
              {s.badge}
            </span>
          </div>
        </div>

        <div className="code-block">
          {s.content.split('\n').map((line, i) => (
            <div key={i} className="code-line" style={{ paddingLeft: 8 }}>
              <span className="code-line-number">{String(i + 1).padStart(2, ' ')}</span>
              <span
                className="code-line-content"
                style={{
                  color: line.startsWith(';') || line.startsWith('//')
                    ? 'var(--text-muted)'
                    : line.includes(':') && !line.includes('→') && !line.includes('=')
                    ? 'var(--accent-yellow)'
                    : 'var(--text-code)',
                }}
              >
                {line}
              </span>
            </div>
          ))}
        </div>

        <ExplanationPanel title={s.stage} text={s.desc} color={s.color} />
      </div>
    </div>
  )
}

export default ProgramRunSim
