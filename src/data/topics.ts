export interface Topic {
  id: string
  title: string
  icon: string
  phase: number
  description: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  prerequisite?: string
}

export interface Phase {
  id: number
  title: string
  subtitle: string
  color: string
  icon: string
  topics: Topic[]
}

export const PHASES: Phase[] = [
  {
    id: 1,
    title: 'Inside the Computer',
    subtitle: 'Start here — no prior knowledge needed',
    color: '#00d4ff',
    icon: '🖥️',
    topics: [
      {
        id: 'cpu-anatomy',
        title: 'What is a CPU?',
        icon: '🧩',
        phase: 1,
        description: 'The brain of every computer — its parts, how they connect, and what they do',
        difficulty: 'Beginner',
      },
      {
        id: 'cpu-cycle',
        title: 'Fetch → Decode → Execute',
        icon: '⚙️',
        phase: 1,
        description: 'The three-step loop the CPU repeats billions of times per second',
        difficulty: 'Beginner',
        prerequisite: 'What is a CPU?',
      },
      {
        id: 'alu',
        title: 'How the ALU Does Math',
        icon: '🔢',
        phase: 1,
        description: 'See how your CPU adds, subtracts and compares using just 0s and 1s',
        difficulty: 'Beginner',
        prerequisite: 'Fetch → Decode → Execute',
      },
      {
        id: 'registers',
        title: 'CPU Registers',
        icon: '📦',
        phase: 1,
        description: "The CPU's ultra-fast scratch pads — faster than RAM by 100×",
        difficulty: 'Beginner',
        prerequisite: 'How the ALU Does Math',
      },
      {
        id: 'memory-system',
        title: 'Memory Hierarchy',
        icon: '🧠',
        phase: 1,
        description: 'Registers → Cache → RAM → SSD: why speed and size trade off',
        difficulty: 'Intermediate',
        prerequisite: 'CPU Registers',
      },
    ],
  },
  {
    id: 2,
    title: 'How Programs Run',
    subtitle: 'From source code to instructions on the CPU',
    color: '#8b5cf6',
    icon: '▶️',
    topics: [
      {
        id: 'program-run',
        title: 'From Code to Execution',
        icon: '📄',
        phase: 2,
        description: 'Write → Compile → Link → Load → Run — the full journey of your code',
        difficulty: 'Beginner',
        prerequisite: 'Memory Hierarchy',
      },
      {
        id: 'memory-layout',
        title: 'Program Memory Layout',
        icon: '🗺️',
        phase: 2,
        description: "Code, Data, Stack, Heap — how every program's memory is arranged",
        difficulty: 'Intermediate',
        prerequisite: 'From Code to Execution',
      },
      {
        id: 'stack-frames',
        title: 'Call Stack & Recursion',
        icon: '📚',
        phase: 2,
        description: 'How function calls work under the hood — stack frames visualized',
        difficulty: 'Intermediate',
        prerequisite: 'Program Memory Layout',
      },
      {
        id: 'heap-alloc',
        title: 'Heap & Dynamic Memory',
        icon: '💾',
        phase: 2,
        description: 'malloc/free, memory leaks, and fragmentation in slow motion',
        difficulty: 'Intermediate',
        prerequisite: 'Call Stack & Recursion',
      },
    ],
  },
  {
    id: 3,
    title: 'The Operating System',
    subtitle: 'How the OS manages programs, memory, and hardware',
    color: '#10b981',
    icon: '🖧',
    topics: [
      {
        id: 'process-lifecycle',
        title: 'What is a Process?',
        icon: '♻️',
        phase: 3,
        description: 'A running program — its states: New, Running, Waiting, Terminated',
        difficulty: 'Intermediate',
        prerequisite: 'Heap & Dynamic Memory',
      },
      {
        id: 'cpu-scheduling',
        title: 'CPU Scheduling',
        icon: '📅',
        phase: 3,
        description: 'How the OS decides which process runs next — FCFS, Round Robin, Priority',
        difficulty: 'Intermediate',
        prerequisite: 'What is a Process?',
      },
      {
        id: 'system-calls',
        title: 'System Calls',
        icon: '📞',
        phase: 3,
        description: 'How your program asks the OS for help — user mode vs kernel mode',
        difficulty: 'Intermediate',
        prerequisite: 'CPU Scheduling',
      },
      {
        id: 'virtual-memory',
        title: 'Virtual Memory & Paging',
        icon: '🗃️',
        phase: 3,
        description: 'How every process gets its own private address space — page tables & TLB',
        difficulty: 'Advanced',
        prerequisite: 'System Calls',
      },
    ],
  },
  {
    id: 4,
    title: 'Concurrency & Threads',
    subtitle: 'Running multiple things at once — and the problems it causes',
    color: '#f59e0b',
    icon: '🧵',
    topics: [
      {
        id: 'threads-vs-process',
        title: 'Threads vs Processes',
        icon: '⚖️',
        phase: 4,
        description: "What's the difference? Shared memory vs isolated memory",
        difficulty: 'Intermediate',
        prerequisite: 'Virtual Memory & Paging',
      },
      {
        id: 'context-switch',
        title: 'Context Switching',
        icon: '🔀',
        phase: 4,
        description: 'How the OS pauses and resumes threads without losing their state',
        difficulty: 'Advanced',
        prerequisite: 'Threads vs Processes',
      },
      {
        id: 'race-condition',
        title: 'Race Conditions',
        icon: '⚡',
        phase: 4,
        description: 'Watch two threads corrupt shared data — the classic concurrency bug',
        difficulty: 'Advanced',
        prerequisite: 'Context Switching',
      },
      {
        id: 'mutex-semaphore',
        title: 'Mutex & Locks',
        icon: '🔒',
        phase: 4,
        description: 'The tools that prevent race conditions — how locks and semaphores work',
        difficulty: 'Advanced',
        prerequisite: 'Race Conditions',
      },
      {
        id: 'deadlock',
        title: 'Deadlock',
        icon: '🔴',
        phase: 4,
        description: 'When two threads each wait for the other forever — all 4 Coffman conditions',
        difficulty: 'Advanced',
        prerequisite: 'Mutex & Locks',
      },
    ],
  },
  {
    id: 5,
    title: 'Advanced Internals',
    subtitle: 'Deep dive into modern hardware and language runtimes',
    color: '#ec4899',
    icon: '🚀',
    topics: [
      {
        id: 'multicore',
        title: 'Multi-core CPUs',
        icon: '🧬',
        phase: 5,
        description: 'True parallel execution across independent cores — cores vs threads',
        difficulty: 'Advanced',
        prerequisite: 'Deadlock',
      },
      {
        id: 'cache-coherence',
        title: 'Cache Coherence',
        icon: '🔗',
        phase: 5,
        description: 'MESI protocol — how caches on different cores stay in sync',
        difficulty: 'Advanced',
        prerequisite: 'Multi-core CPUs',
      },
      {
        id: 'go-runtime',
        title: 'Go Runtime Scheduler',
        icon: '🐹',
        phase: 5,
        description: 'M:P:G model — how Go schedules thousands of goroutines efficiently',
        difficulty: 'Advanced',
        prerequisite: 'Cache Coherence',
      },
    ],
  },
]

export const ALL_TOPICS = PHASES.flatMap((p) => p.topics)
