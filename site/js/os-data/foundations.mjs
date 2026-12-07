export default [
  [
    "os-foundations",
    "OS Fundamentals & Kernel",
    "Understand the OS as the layer between applications and hardware.",
    "Beginner",
    "chip",
    [
      [
        "os-introduction",
        "What an Operating System Does",
        "Opening a music player while downloading a file shows how many programs share one machine.",
        [
          [
            "Operating system and resource management",
            "The OS manages CPU time, memory, storage and devices, and offers applications a consistent way to use them. Without coordination, programs could overwrite one another's data or monopolize the machine.",
            "A music player and downloader both request CPU time. The OS schedules each runnable task and routes file and device operations through controlled interfaces.",
            "The kernel enforces protection and resource policies; user-space services and libraries also form part of an operating system.",
            "Application|Kernel|Hardware",
            [
              [
                "Request work",
                "play audio + download",
                "Both applications request resources through OS interfaces.",
                "Music;Download|Requests pending|CPU;Disk"
              ],
              [
                "Allocate resources",
                "CPU slices + buffers",
                "The OS chooses runnable tasks and manages separate buffers.",
                "Runnable tasks|Schedule;Memory allocation|CPU;RAM"
              ],
              [
                "Deliver results",
                "audio + file",
                "Devices and software services complete work; each app receives its own result.",
                "Playing;Saved file|Completion|Audio;Storage"
              ]
            ],
            "int cpu=12; for(int demand : {5,9}) { int granted=demand<cpu?demand:cpu; cpu-=granted; std::cout << \"CPU units granted: \" << granted << \", remaining: \" << cpu << '\\n'; }",
            "Why is an OS needed?",
            "It coordinates shared hardware, protects programs from each other and provides abstractions such as files, processes and virtual memory."
          ],
          [
            "Kernel mode and user mode",
            "Modern CPUs provide privilege levels. User programs run with restricted privileges, while the kernel can perform privileged operations such as configuring page tables and device access.",
            "A text editor cannot directly command a disk controller. It requests a file write through the operating system, which checks whether the request is allowed.",
            "On Linux a system call transfers control to a kernel entry point; the kernel validates arguments and returns to user mode. A mode switch is not necessarily a process context switch.",
            "User program|Privilege boundary|Kernel",
            [
              [
                "User executes",
                "unprivileged code",
                "The application performs normal computation without kernel privilege.",
                "Editor running|User mode|Idle"
              ],
              [
                "Request service",
                "write(fd, data, n)",
                "A controlled system-call entry transfers execution to kernel mode.",
                "Request|Kernel entry|Validate descriptor"
              ],
              [
                "Return",
                "bytes written or error",
                "The kernel returns a result and restores user-mode execution.",
                "Editor resumes|User mode|Request complete"
              ]
            ],
            "bool userMode=true; std::cout << \"Direct device access: \" << (userMode?\"denied\":\"allowed\") << '\\n'; userMode=false; std::cout << \"Kernel performs validated request\\n\"; userMode=true; std::cout << \"Return to user mode\\n\";",
            "Does entering kernel mode always switch processes?",
            "No. The same thread can execute a system call in kernel mode and return without a scheduler context switch."
          ],
          [
            "System calls and APIs",
            "A system call is a controlled request to the kernel. A library API is a function available to the application; it may call the kernel, or it may complete entirely in user space.",
            "On Linux, opening a file uses an API such as open and the kernel returns a file descriptor or an error. A buffered library function may delay a write until its buffer is flushed.",
            "System-call ABIs specify argument passing and return conventions; POSIX APIs are not necessarily one-to-one with system calls. Check return values and errno where applicable.",
            "Application|System call|Kernel resource",
            [
              [
                "Call API",
                "open(path)",
                "The application requests access to a file.",
                "Path|open request|File exists"
              ],
              [
                "Validate",
                "permissions",
                "The kernel resolves the path and checks access.",
                "Waiting|Access granted|Open file"
              ],
              [
                "Return descriptor",
                "fd = 3",
                "The application uses the descriptor for later operations.",
                "fd 3|Return|Open-file reference"
              ]
            ],
            "int nextFd=3; for(bool exists : {true,false}) { int fd=exists?nextFd++:-1; std::cout << (fd<0?\"open failed: \":\"open succeeded: \") << fd << '\\n'; }",
            "Is every library function a system call?",
            "No. A function such as strlen can run in user space; a library wrapper for open typically requests kernel service."
          ]
        ]
      ],
      [
        "os-architecture",
        "Kernel Architecture & Boot",
        "Follow the startup of a computer and distinguish kernel design choices.",
        [
          [
            "Monolithic kernels and microkernels",
            "A monolithic kernel places many OS services in privileged kernel space. A microkernel keeps a smaller privileged core and moves more services into isolated user-space servers.",
            "Linux uses a modular monolithic design; a microkernel design may send file-system requests to a separate server instead of implementing that service in the kernel.",
            "Microkernels use IPC heavily; monolithic systems may also use dynamically loadable modules. The choice changes isolation, failure boundaries and communication overhead.",
            "Application|Kernel core|Service",
            [
              [
                "Request",
                "read a file",
                "The application asks the OS for file data.",
                "Read request|Entry|File system"
              ],
              [
                "Monolithic path",
                "in-kernel call",
                "The kernel can call its file-system implementation directly.",
                "Waiting|File-system code|Kernel module"
              ],
              [
                "Microkernel path",
                "IPC to server",
                "A small kernel can mediate a message to a user-space server and return its response.",
                "Waiting|IPC|User-space file server"
              ]
            ],
            "for(bool micro : {false,true}) std::cout << (micro?\"App -> core -> IPC server -> reply\":\"App -> kernel file service -> reply\") << '\\n';",
            "Is Linux a microkernel because it supports modules?",
            "No. Linux is generally classified as a modular monolithic kernel; loaded modules still execute in kernel space."
          ],
          [
            "Boot sequence and initialization",
            "Booting is the sequence that turns a powered-on machine into a usable OS. Firmware initializes enough hardware to choose a boot entry, a loader or firmware loads the kernel, and the kernel initializes its subsystems.",
            "On a typical Linux PC, UEFI starts a bootloader or EFI kernel image. The kernel initializes drivers and starts the first user-space process, often systemd as PID 1.",
            "Boot paths vary by platform. An initramfs can supply early drivers and mount the real root file system before normal services start.",
            "Firmware|Kernel|User space",
            [
              [
                "Power on",
                "firmware / UEFI",
                "Firmware initializes hardware and selects a boot target.",
                "Hardware ready|Not loaded|"
              ],
              [
                "Load kernel",
                "boot image",
                "Kernel starts, initializes memory and devices, and prepares root storage.",
                "Boot entry|Kernel;Drivers|"
              ],
              [
                "Start services",
                "PID 1",
                "The kernel starts the first user-space process; services and login follow.",
                "Complete|Running|init;Services;Login"
              ]
            ],
            "const char* stages[]={\"Firmware\",\"Boot loader\",\"Kernel initialization\",\"PID 1\",\"Services\"}; for(int i=0;i<5;++i) std::cout << i+1 << \". \" << stages[i] << '\\n';",
            "What is PID 1?",
            "It is the first user-space process in a Linux PID namespace, responsible for special lifecycle duties such as reaping adopted children."
          ],
          [
            "Interrupts, traps and exceptions",
            "An interrupt is usually an asynchronous signal from hardware requesting CPU attention. Synchronous exceptions arise from the current instruction; a deliberate trap can enter an OS service.",
            "A keyboard interrupt announces input. A page fault happens during an instruction that accesses a page and may be resolved by the kernel.",
            "Exact terminology varies across architectures. The CPU saves required execution state and invokes an appropriate handler; the handler may return or trigger scheduling.",
            "CPU|Event|Handler",
            [
              [
                "Execute",
                "application instruction",
                "The CPU is executing a user task.",
                "Task running|None|"
              ],
              [
                "Event arrives",
                "keyboard interrupt",
                "Hardware requests attention; the processor enters the handler.",
                "Saved context|IRQ|Read device event"
              ],
              [
                "Resume",
                "return from handler",
                "The kernel handles or defers work, then returns or schedules another task.",
                "Task resumes|Acknowledged|Work queued"
              ]
            ],
            "for(int tick=0;tick<5;++tick){ if(tick==2) std::cout << \"IRQ: handle keyboard\\n\"; std::cout << \"Application tick \" << tick << '\\n'; }",
            "How is an interrupt different from a page fault?",
            "A hardware interrupt is generally asynchronous to the current instruction; a page fault is a synchronous exception caused by an access."
          ]
        ]
      ]
    ]
  ],
  [
    "os-processes",
    "Processes, Threads & Execution",
    "Study process state, scheduling context, and program lifetime.",
    "Beginner",
    "branch",
    [
      [
        "os-process-life",
        "Processes & Process Control Block",
        "Imagine starting a browser and watching it wait for a network response.",
        [
          [
            "Program versus process",
            "A program is stored code and data, while a process is a running instance with an address space and OS-managed resources. The same program can have multiple independent instances.",
            "Opening the same editor twice can create two processes with different identifiers and separate virtual address spaces.",
            "A process can contain one or many threads. On Linux scheduling entities are tasks; the process abstraction groups threads sharing resources.",
            "Disk|Process table|RAM",
            [
              [
                "Stored program",
                "editor executable",
                "A file contains program instructions; it is not running yet.",
                "editor|No PID|"
              ],
              [
                "Launch",
                "PID 101",
                "The OS creates a process and maps its executable and data.",
                "editor|PID 101|Address space A"
              ],
              [
                "Launch again",
                "PID 102",
                "A second instance has independent private state.",
                "editor|PID 101;PID 102|Address space A;Address space B"
              ]
            ],
            "int nextPid=101; for(int instance=0;instance<2;++instance) { int local=0; local+=instance+1; std::cout << \"PID \" << nextPid++ << \": local=\" << local << '\\n'; }",
            "Can two processes run the same executable?",
            "Yes. They can share read-only executable pages while maintaining separate private virtual address spaces and identities."
          ],
          [
            "Process states and transitions",
            "A task is ready when it can run, running while using a CPU, and blocked when waiting for an event such as I/O. Creation and termination complete the simplified lifecycle.",
            "A browser thread runs, requests network data, blocks, becomes ready when data arrives and later resumes on a CPU.",
            "Real kernels have more states. A blocked task does not consume CPU simply by waiting; ready tasks compete for CPU scheduling.",
            "Ready queue|CPU|Blocked queue",
            [
              [
                "Dispatch",
                "Ready → Running",
                "The scheduler selects a runnable task.",
                "Other tasks|Browser|"
              ],
              [
                "Wait for I/O",
                "Running → Blocked",
                "The browser cannot proceed until data arrives.",
                "Other tasks|Other task|Browser"
              ],
              [
                "I/O completion",
                "Blocked → Ready",
                "The event makes the browser eligible to run again.",
                "Browser|Other task|"
              ]
            ],
            "std::string state=\"Ready\"; for(const char* next : {\"Running\",\"Blocked\",\"Ready\",\"Running\",\"Terminated\"}) { std::cout << state << \" -> \" << next << '\\n'; state=next; }",
            "What is the difference between ready and blocked?",
            "A ready task only needs CPU time; a blocked task must wait for an event before it can become runnable."
          ],
          [
            "PCB and context switching",
            "A process control block is a conceptual record of execution and resource information, such as identifiers, state, saved registers and address-space metadata. Context switching saves one task's execution context and restores another's.",
            "When the OS pauses a browser and runs a music player, it preserves the browser's instruction position and register state so execution can continue later.",
            "Exact saved state depends on the kernel and architecture. Switching address spaces can affect TLB and cache behavior; a thread switch within one process may avoid some costs.",
            "Task A context|CPU|Task B context",
            [
              [
                "A running",
                "PC = 100",
                "The CPU holds A's current execution state.",
                "Saved A|A: PC 100|B: PC 500"
              ],
              [
                "Save A",
                "PC = 104",
                "The scheduler saves the point where A can resume.",
                "A: PC 104|Switching|B: PC 500"
              ],
              [
                "Restore B",
                "PC = 500",
                "The CPU restores B's context and runs B.",
                "A: PC 104|B: PC 500|Loaded"
              ]
            ],
            "int savedA=100,savedB=500,cpuPC=savedA; cpuPC+=4; savedA=cpuPC; cpuPC=savedB; std::cout << \"A saved PC=\" << savedA << \", B running PC=\" << cpuPC << '\\n';",
            "Why does a context switch have overhead?",
            "The OS must save/restore state and schedule tasks; memory-translation and cache effects can also increase cost."
          ]
        ]
      ],
      [
        "os-threads",
        "Threads & Parallel Execution",
        "Think of an editor that runs background work without blocking its interface.",
        [
          [
            "Process versus thread",
            "A thread is an execution path within a process. Threads in a process normally share its virtual address space, while each has its own stack and execution context.",
            "A browser can have a UI thread and a download worker sharing an application buffer. Independent processes do not automatically share ordinary private memory.",
            "Threads need synchronization for conflicting access to shared objects. A fault in one thread can affect the whole process; separate processes provide stronger isolation.",
            "Thread A|Shared process memory|Thread B",
            [
              [
                "Start workers",
                "one process",
                "Both threads execute within the same address space.",
                "Own stack A|Buffer: 0|Own stack B"
              ],
              [
                "Write",
                "A updates buffer",
                "The shared object is visible to other threads when synchronized.",
                "A writes|Buffer: 7|Waits"
              ],
              [
                "Read",
                "B observes value",
                "The second thread reads after appropriate synchronization.",
                "A finished|Buffer: 7|B reads 7"
              ]
            ],
            "int shared=0; std::thread a([&]{shared=7;}); a.join(); std::thread b([&]{std::cout << \"Shared value: \" << shared << '\\n';}); b.join();",
            "What does each thread own?",
            "Its execution context, stack and thread-local state; threads in a process normally share code, heap and other address-space resources.",
            "thread",
            true
          ],
          [
            "Concurrency versus parallelism",
            "Concurrency means tasks make progress during overlapping periods. Parallelism means tasks actually execute at the same time on multiple execution resources.",
            "A single-core CPU can alternate between a music player and downloader. Two cores can run them simultaneously.",
            "Concurrency can exist without parallelism; more threads than cores do not guarantee speedup. I/O waits and scheduling can overlap work.",
            "Time slice|Core 1|Core 2",
            [
              [
                "One core",
                "A then B",
                "Both tasks progress by taking turns.",
                "t0; t1|A → B|Unavailable"
              ],
              [
                "Two cores",
                "A and B",
                "Separate cores can execute the two tasks simultaneously.",
                "t0|A|B"
              ],
              [
                "Complete",
                "compare elapsed work",
                "Parallelism may reduce time for independent CPU work.",
                "t1|A done|B done"
              ]
            ],
            "int workA=4,workB=4; std::cout << \"One core ideal ticks: \" << workA+workB << '\\n'; std::cout << \"Two cores ideal ticks: \" << (workA>workB?workA:workB) << '\\n';",
            "Can one CPU core support concurrency?",
            "Yes, through interleaving tasks and overlapping waits; it cannot execute two ordinary instruction streams simultaneously in this simplified one-core model."
          ],
          [
            "User-level and kernel-level threads",
            "User-level threading libraries can schedule lightweight work units in user space. Kernel threads or OS-scheduled threads are visible to the kernel scheduler.",
            "A runtime can multiplex many fibers onto a few OS threads. Blocking a carrier thread can delay fibers assigned to it unless the runtime uses nonblocking operations or additional carriers.",
            "Models include many-to-one, one-to-one and many-to-many. C++ std::thread typically maps to an OS thread on mainstream platforms.",
            "User tasks|OS threads|CPU",
            [
              [
                "Create work",
                "fibers A, B, C",
                "The runtime manages several user-level work units.",
                "A;B;C|Carrier 1|Core"
              ],
              [
                "Schedule",
                "A then B",
                "A runtime chooses which fiber runs on a carrier.",
                "C waiting|Carrier 1: A → B|Core"
              ],
              [
                "Scale",
                "two carriers",
                "More OS threads can let eligible fibers run in parallel.",
                "A;B;C|Carrier 1;Carrier 2|Core 1;Core 2"
              ]
            ],
            "const char* fibers[]={\"A\",\"B\",\"C\",\"D\"}; int carriers=2; for(int i=0;i<4;++i) std::cout << fibers[i] << \" -> carrier \" << i%carriers+1 << '\\n';",
            "Why can a blocking system call hurt many-to-one threading?",
            "If the only kernel-visible carrier blocks, user-level tasks multiplexed onto that carrier cannot execute until it resumes."
          ]
        ]
      ],
      [
        "os-process-api",
        "Process Creation & Termination",
        "Follow how a Linux shell launches commands and collects their exit status.",
        [
          [
            "fork and copy-on-write",
            "On Unix-like systems fork creates a child process from the caller. The child receives a distinct process identity and initially sees a copy of the parent's address-space contents.",
            "A shell forks a child before launching a command. If the child changes a private variable, the parent's variable does not change.",
            "Linux typically implements private memory duplication using copy-on-write. fork returns 0 in the child, the child's PID in the parent, or -1 on failure. After fork in a multithreaded process, the child has special restrictions until exec.",
            "Parent|Shared physical page|Child",
            [
              [
                "Before fork",
                "x = 10",
                "The parent owns a private virtual mapping.",
                "x: 10|Page: 10|"
              ],
              [
                "Fork",
                "two mappings",
                "Both may initially reference the same physical page with copy-on-write protection.",
                "x: 10|Shared page: 10|x: 10"
              ],
              [
                "Child writes",
                "x = 20",
                "The write triggers copying when needed; private values diverge.",
                "x: 10|Page A: 10;Page B: 20|x: 20"
              ]
            ],
            "int parent=10; int child=parent; child=20; std::cout << \"Parent \" << parent << \", child \" << child << '\\n';",
            "Does fork immediately copy all RAM?",
            "Not usually on Linux. Copy-on-write lets private mappings share physical pages until a write requires separation."
          ],
          [
            "exec and wait",
            "The exec family replaces the calling process image with another program. The process identity generally stays the same; successful exec does not return. A parent uses wait or waitpid to obtain child termination status.",
            "A shell forks a child, the child executes ls, and the shell waits for it to finish before showing the prompt for a foreground command.",
            "File descriptors generally survive exec unless marked close-on-exec; many other process attributes change. A wait operation reaps a terminated child and collects its status.",
            "Shell parent|Child PID|Program image",
            [
              [
                "Fork",
                "PID 202",
                "The parent creates a child to run a command.",
                "PID 201|PID 202|Shell copy"
              ],
              [
                "Exec",
                "ls",
                "The child replaces its program image, not its PID.",
                "Waits|PID 202|ls executable"
              ],
              [
                "Wait",
                "exit status 0",
                "The child exits and the parent collects the status.",
                "Prompt|Reaped|Complete"
              ]
            ],
            "int pid=202; std::string image=\"shell\"; image=\"ls\"; int exitStatus=0; std::cout << \"PID \" << pid << \" runs \" << image << \"; status=\" << exitStatus << '\\n';",
            "Does exec create a new process?",
            "No. A successful exec replaces the current process image. A separate operation such as fork creates a child."
          ],
          [
            "Zombie and orphan processes",
            "A zombie is a terminated process whose parent has not yet collected its exit status. An orphan is a child whose original parent has exited while the child still exists.",
            "If a parent ignores a finished child, a small process-table record can remain. If the parent exits before a running child, the child is reparented to a suitable reaper.",
            "On Linux reparenting can target a subreaper or namespace init. Zombies no longer execute and cannot be fixed by killing the already-dead child; their termination status must be reaped.",
            "Parent|Child|Reaper",
            [
              [
                "Child exits",
                "status retained",
                "The child stops executing, but the parent has not waited.",
                "Alive|Zombie|"
              ],
              [
                "Parent waits",
                "status collected",
                "wait removes the retained child record.",
                "Receives status|Reaped|"
              ],
              [
                "Alternative",
                "parent exits first",
                "A still-running child is adopted by an appropriate reaper.",
                "Exited|Orphan running|Adopts child"
              ]
            ],
            "bool childExited=true,parentWaited=false; std::cout << (childExited&&!parentWaited?\"Zombie\":\"Not zombie\") << '\\n'; parentWaited=true; std::cout << (parentWaited?\"Reaped\":\"Pending\") << '\\n';",
            "Does a zombie consume CPU?",
            "No. It has terminated; only bookkeeping such as exit status remains until a parent or reaper collects it."
          ]
        ]
      ]
    ]
  ]
];
