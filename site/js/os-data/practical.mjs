export default [
  [
    "os-storage",
    "Files, Storage & I/O",
    "Understand file descriptors, directories, storage layout and device I/O.",
    "Intermediate",
    "grid",
    [
      [
        "os-files",
        "File Systems & File Descriptors",
        "A photo editor opens, reads and saves a picture.",
        [
          [
            "Files, directories and metadata",
            "A file is a named or otherwise referenced data object in a file system. Directories associate names with file-system objects; metadata records information such as size, permissions and timestamps.",
            "Renaming a photo changes its directory entry without necessarily rewriting its contents. On Unix-like file systems an inode represents metadata and references to data blocks.",
            "File descriptors reference open file descriptions, which can contain current offsets and status flags. An inode is not the same as a filename.",
            "Directory|Metadata|Data",
            [
              [
                "Create",
                "photo.jpg",
                "A directory entry refers to a new file object.",
                "photo.jpg → inode 12|Size 0|Empty"
              ],
              [
                "Write",
                "4 bytes",
                "The file system records data and updates size.",
                "photo.jpg|Size 4|ABCD"
              ],
              [
                "Rename",
                "holiday.jpg",
                "The name changes; the file object can stay the same.",
                "holiday.jpg → inode 12|Size 4|ABCD"
              ]
            ],
            "std::string name=\"photo.jpg\",data=\"ABCD\";int inode=12;name=\"holiday.jpg\";std::cout << name << \" inode \" << inode << \" size \" << data.size() << '\\n';",
            "Is a filename stored in an inode?",
            "In typical Unix file systems, directory entries associate names with inode numbers; inode metadata is separate."
          ],
          [
            "Open, read, write and close",
            "An open operation gives an application a descriptor or handle to an open file. Reads and writes transfer bytes; close releases the descriptor. The file offset advances for ordinary sequential I/O.",
            "A reader opens a six-byte file, reads three bytes, then reads the next three using the same descriptor.",
            "POSIX read and write can transfer fewer bytes than requested; check results and handle errors. Descriptors can be duplicated, potentially sharing an open-file offset.",
            "File descriptor|Open-file offset|Content",
            [
              [
                "Open",
                "fd 3",
                "Create an open-file reference with offset zero.",
                "3|0|ABCDEF"
              ],
              [
                "Read",
                "3 bytes",
                "The first read returns ABC and advances the offset.",
                "3|3|DEF remaining"
              ],
              [
                "Read and close",
                "DEF, then close",
                "The second read reaches the end; close releases fd 3.",
                "Closed|Released|ABCDEF"
              ]
            ],
            "std::string file=\"ABCDEF\";unsigned offset=0;for(int i=0;i<2;++i){std::cout << file.substr(offset,3) << '\\n';offset+=3;}std::cout << \"Close descriptor (model)\\n\";",
            "Does close delete the file?",
            "No. It releases an open descriptor; unlinking a directory entry is a separate operation."
          ],
          [
            "Hard links, symbolic links and unlink",
            "A hard link is another directory name for the same file object. A symbolic link is a separate file containing a target path. Unlink removes a name rather than necessarily destroying data immediately.",
            "Two hard-linked names refer to the same photo. Removing one leaves the other usable. A symbolic link to a removed target can become dangling.",
            "Unix file data can remain while hard links or open references exist. Hard links normally cannot cross file systems; symlinks can refer across them.",
            "Names|File object|Open handles",
            [
              [
                "Link",
                "A and B → inode 7",
                "Both names refer to the same object.",
                "A;B|Inode 7;Links 2|"
              ],
              [
                "Unlink A",
                "B remains",
                "The link count decreases; data is still accessible.",
                "B|Inode 7;Links 1|"
              ],
              [
                "Open B then unlink",
                "no names",
                "An open reference may keep the object alive until closed.",
                "None|Links 0|Open handle"
              ]
            ],
            "int links=2,handles=1;--links;--links;std::cout << \"After unlink: alive=\" << (links>0||handles>0) << '\\n';--handles;std::cout << \"After close: alive=\" << (links>0||handles>0) << '\\n';",
            "Can an open file still be read after unlink?",
            "On Unix-like systems, an existing open reference can keep the object alive after its last directory entry is removed."
          ]
        ]
      ],
      [
        "os-storage-io",
        "Storage, Buffering & Device I/O",
        "Think of a disk request moving from an application through the kernel to a device.",
        [
          [
            "File allocation and disk scheduling",
            "File systems map logical file offsets to storage blocks using mechanisms such as extents or block indexes. Storage scheduling orders I/O requests to balance throughput, latency and fairness.",
            "On a rotating disk, serving nearby requests can reduce head movement. A solid-state drive has no mechanical seek head, so scheduling trade-offs differ.",
            "FCFS, SSTF and SCAN are textbook disk scheduling policies. File-system allocation and device scheduling are distinct layers.",
            "Requests|Disk head / scheduler|Served",
            [
              [
                "Queue",
                "10, 80, 25; head 20",
                "Three requests arrive at different locations.",
                "10;80;25|20|"
              ],
              [
                "Closest first",
                "25",
                "SSTF picks the nearest request to the current head.",
                "10;80|25|25"
              ],
              [
                "Continue",
                "10 then 80",
                "Head movement is recalculated from the new location.",
                "|80|25;10;80"
              ]
            ],
            "std::vector<int> req{10,80,25};int head=20;while(!req.empty()){auto p=std::min_element(req.begin(),req.end(),[&](int a,int b){return std::abs(a-head)<std::abs(b-head);});head=*p;std::cout << head << ' ';req.erase(p);}",
            "Why is SSTF not always fair?",
            "New nearby requests can repeatedly delay a far-away request."
          ],
          [
            "Page cache, buffering and fsync",
            "A cache retains recently accessed data; buffering groups transfers or decouples producer and consumer speeds. A successful write may only mean that the kernel accepted data, not that durable storage contains it.",
            "A text editor saves a document. Bytes may sit in a dirty page cache until writeback; an appropriate fsync request asks the OS to persist file changes.",
            "Durability depends on the file system, device and error handling. Persisting a newly created name can also require syncing its containing directory on Linux.",
            "Application|Page cache|Storage",
            [
              [
                "Write",
                "new contents",
                "The application writes into the OS-managed cache.",
                "Write success|Dirty data|Old data"
              ],
              [
                "Writeback",
                "flush dirty pages",
                "The kernel submits storage I/O.",
                "Continues|Flushing|New data pending"
              ],
              [
                "Sync",
                "completion or error",
                "A successful fsync provides the relevant persistence guarantee.",
                "Checks result|Clean|New data"
              ]
            ],
            "bool dirty=false,durable=false;dirty=true;std::cout << \"After write durable=\" << durable << '\\n';durable=true;dirty=false;std::cout << \"After simulated sync durable=\" << durable << \", dirty=\" << dirty << '\\n';",
            "Does write success guarantee durability?",
            "No. Buffered data can still be pending. Check the appropriate synchronization operation and its errors."
          ],
          [
            "Polling, interrupts and DMA",
            "Polling checks a device repeatedly. Interrupt-driven I/O lets hardware signal an event; DMA transfers data between a device and memory with limited CPU involvement in the transfer itself.",
            "A network card can use DMA to place received bytes in memory and interrupt the CPU to report completion, instead of requiring the CPU to copy each byte from a device register.",
            "Drivers configure DMA mappings and handle completion, coherence and ownership. Interrupts can be moderated or combined with polling for high-throughput devices.",
            "CPU|Device controller|RAM buffer",
            [
              [
                "Configure",
                "DMA destination",
                "The CPU programs a descriptor for the transfer.",
                "Setup|Descriptor|Empty"
              ],
              [
                "Transfer",
                "device → RAM",
                "The controller moves data while the CPU may do other work.",
                "Other work|DMA active|Data arriving"
              ],
              [
                "Complete",
                "interrupt",
                "The device reports completion; the driver verifies status.",
                "Handle IRQ|Done|Data ready"
              ]
            ],
            "int bytes=128;std::cout << \"CPU configures DMA for \" << bytes << \" bytes\\n\";std::cout << \"Device transfers bytes; CPU handles completion\\n\";",
            "Does DMA eliminate CPU involvement entirely?",
            "No. The CPU configures the transfer, manages mappings and handles completion or errors."
          ]
        ]
      ]
    ]
  ],
  [
    "os-linux",
    "Linux, Protection & Diagnostics",
    "Apply OS concepts to practical Linux commands and isolation.",
    "Intermediate",
    "terminal",
    [
      [
        "os-linux-tools",
        "Linux Process & Memory Diagnostics",
        "A service is slow and you want to know whether CPU, memory or I/O is responsible.",
        [
          [
            "ps, top and process inspection",
            "Linux exposes information about processes through interfaces such as /proc. Commands like ps display snapshots, while top samples activity repeatedly.",
            "Use ps -ef to inspect process identities and top to find sustained CPU usage. A process may use more than 100% CPU in tools that count one fully used core as 100%.",
            "Metrics depend on sampling windows and tool conventions. Inspect thread activity and blocked states when CPU percentages do not explain latency.",
            "Processes|Kernel metrics|Tool output",
            [
              [
                "Inspect",
                "ps -ef",
                "List processes and parent identities.",
                "PID 101;PID 102|Process records|Snapshot"
              ],
              [
                "Sample",
                "top",
                "Observe CPU and memory activity across intervals.",
                "Running tasks|CPU counters|CPU usage"
              ],
              [
                "Investigate",
                "thread / wait state",
                "Narrow down the cause rather than inferring it from one number.",
                "Selected PID|Task states|Diagnosis"
              ]
            ],
            "double cpuSeconds=1.5,elapsed=1.0;std::cout << \"Per-core CPU percentage (model): \" << 100*cpuSeconds/elapsed << '\\n';",
            "Can CPU usage exceed 100% in top?",
            "Yes, depending on display mode; a multithreaded process can consume more than one core's CPU time."
          ],
          [
            "free, vmstat and memory pressure",
            "Available memory estimates how much can be used without heavy reclaim, while free memory counts pages currently unused. File caches make Linux memory useful rather than idle.",
            "A machine with little completely free RAM can still have plenty of reclaimable cache. Use free -h and vmstat to examine available memory, swapping and activity.",
            "A snapshot is not enough to identify a memory leak. Monitor growth, working sets, reclaim and swap activity over time.",
            "RAM|Kernel reclaim|Observation",
            [
              [
                "Cache grows",
                "files recently read",
                "Unused memory becomes useful cache.",
                "App 4 GB;Cache 3 GB|Reclaimable cache|Free may be low"
              ],
              [
                "App requests RAM",
                "needs 1 GB",
                "Some clean cache may be reclaimed.",
                "App grows|Reclaim cache|Allocation succeeds"
              ],
              [
                "Pressure persists",
                "working sets too large",
                "Frequent reclaim or swap may cause latency.",
                "RAM busy|Repeated reclaim|Investigate"
              ]
            ],
            "int total=8,apps=4,cache=3;std::cout << \"Free \" << total-apps-cache << \" GB; simplified free+cache \" << total-apps << \" GB\\n\";",
            "Is low free memory always bad?",
            "No. Reclaimable cache may be useful and available to new work; check actual memory pressure and available memory."
          ],
          [
            "strace, lsof and performance diagnosis",
            "strace traces supported system calls of a process; lsof can list open files and sockets. These tools help connect application symptoms to kernel interactions.",
            "A slow service might spend time waiting in a read call, or repeatedly open files. Tracing reveals calls and errors; open-descriptor inspection can identify resource leaks.",
            "Tracing changes timing and may require permissions. Use profilers for CPU hotspots and collect representative samples rather than assuming every slow call is a defect.",
            "Application|Kernel boundary|Diagnostic",
            [
              [
                "Symptom",
                "request slow",
                "The app appears stalled.",
                "Slow response|Unknown|"
              ],
              [
                "Trace",
                "read waits",
                "A trace identifies system-call behavior and timing.",
                "Waiting|read pending|strace evidence"
              ],
              [
                "Inspect",
                "open descriptors",
                "Check resource state and correlate it with the symptom.",
                "Selected PID|Open socket|lsof evidence"
              ]
            ],
            "const char* calls[]={\"openat: fd 3\",\"read: 120 ms (illustrative)\",\"close: success\"};for(auto call:calls)std::cout << call << '\\n';",
            "What does strace reveal that a source-level debugger may not?",
            "It shows interactions at the system-call boundary, including arguments, results and optionally elapsed time."
          ]
        ]
      ],
      [
        "os-protection",
        "Permissions, Isolation & Virtualization",
        "Understand why one application cannot normally access another user's private data.",
        [
          [
            "Users, groups and file permissions",
            "An OS associates processes with security credentials. Unix-like file permissions express read, write and execute permissions for owner, group and others; other mechanisms such as ACLs may also apply.",
            "A private file with mode 0600 grants its owner read and write bits and grants no group or other permission bits.",
            "Access depends on effective credentials, directory traversal, ACLs and additional policies. Privileged processes may have capabilities that change checks.",
            "Process identity|Permission check|File",
            [
              [
                "Request",
                "user opens file",
                "The OS identifies the caller.",
                "Owner UID|Mode 0600|Private file"
              ],
              [
                "Owner access",
                "read bit set",
                "Owner can read when other relevant checks pass.",
                "Owner|Allowed|Read"
              ],
              [
                "Other user",
                "no other read bit",
                "A different unprivileged user is denied.",
                "Other UID|Denied|Protected"
              ]
            ],
            "unsigned mode=0600;std::cout << \"Owner read \" << bool(mode&0400) << \", other read \" << bool(mode&0004) << '\\n';",
            "What does chmod 600 mean?",
            "Owner read/write; no group or other permission bits."
          ],
          [
            "Namespaces, cgroups and containers",
            "Linux namespaces isolate selected views of system resources such as process IDs, mounts and networks. Cgroups organize processes for accounting and resource controls. Containers commonly combine these with other security mechanisms.",
            "Two containers can each see a process numbered 1 inside their own PID namespace while the host sees different task IDs. A cgroup can constrain resource usage.",
            "Containers generally share the host kernel; namespaces and cgroups do not alone guarantee a complete security boundary. Capabilities, seccomp and other controls can matter.",
            "Host kernel|Container A|Container B",
            [
              [
                "Create isolation",
                "separate PID views",
                "Both containers use the host kernel but see different namespace views.",
                "Host PIDs|PID 1|PID 1"
              ],
              [
                "Limit resources",
                "cgroup budgets",
                "Resource controls can account for or constrain each group.",
                "Controller|Budget A|Budget B"
              ],
              [
                "Execute",
                "separate workloads",
                "Applications run using the shared kernel under configured isolation.",
                "Shared kernel|App A|App B"
              ]
            ],
            "int hostA=501,hostB=702;std::cout << \"Container A PID 1 -> host \" << hostA << '\\n';std::cout << \"Container B PID 1 -> host \" << hostB << '\\n';",
            "Do containers have separate kernels?",
            "Ordinary Linux containers share the host kernel, unlike a virtual machine running a separate guest OS."
          ],
          [
            "Virtual machines and hypervisors",
            "A hypervisor provides virtual hardware on which a guest OS can run. A virtual machine typically has a guest kernel, virtual CPUs and virtual memory or devices.",
            "A developer runs Linux inside a VM on another host. The guest manages its processes while the hypervisor controls access to host hardware.",
            "Hardware virtualization supports privileged guest execution under hypervisor control. VM isolation and resource costs depend on configuration and implementation.",
            "Host hardware|Hypervisor|Guest VM",
            [
              [
                "Allocate",
                "vCPU + RAM",
                "The hypervisor assigns virtual resources.",
                "CPU;RAM|Allocation|Virtual hardware"
              ],
              [
                "Boot guest",
                "guest kernel",
                "The guest initializes its own operating system.",
                "Hardware|Virtualization|Guest OS"
              ],
              [
                "Run applications",
                "guest tasks",
                "Guest scheduling runs inside the assigned virtual resources.",
                "Host CPU|Schedules vCPU|Guest processes"
              ]
            ],
            "int hostCores=8,guestVcpus=2;std::cout << \"Host cores \" << hostCores << \", configured guest vCPUs \" << guestVcpus << '\\n';",
            "How does a VM differ from a container?",
            "A VM typically runs its own guest kernel on virtual hardware, while a container shares the host kernel."
          ]
        ]
      ]
    ]
  ],
  [
    "os-realtime",
    "Real-Time Operating Systems (RTOS)",
    "Learn deterministic scheduling and deadline-aware synchronization.",
    "Advanced",
    "clock",
    [
      [
        "os-rtos",
        "Real-Time Tasks & Scheduling",
        "A controller must read a sensor and update an actuator before a deadline.",
        [
          [
            "Hard, firm and soft real-time",
            "Real-time systems care about when results arrive as well as correctness. Hard real-time requirements treat a missed deadline as unacceptable; firm results may lose value after a deadline; soft results degrade in usefulness.",
            "An emergency control action may have a hard deadline. A video frame arriving late may be dropped or cause a visible stutter.",
            "Real-time is about bounded timing under stated assumptions, not simply high average speed. Requirements and failure consequences determine classification.",
            "Event|Task execution|Deadline",
            [
              [
                "Release",
                "sensor event at t=0",
                "A control job becomes ready.",
                "t=0|Needs work|t=5"
              ],
              [
                "Finish",
                "t=3",
                "The job completes before the required deadline.",
                "Released|Done at 3|Met"
              ],
              [
                "Late alternative",
                "t=7",
                "The same correct result can violate the timing requirement.",
                "Released|Done at 7|Missed"
              ]
            ],
            "int deadline=5;for(int finish:{3,7})std::cout << \"Finish \" << finish << \": \" << (finish<=deadline?\"met\":\"missed\") << '\\n';",
            "Does real-time mean fast?",
            "No. It means meeting timing requirements predictably under the specified conditions."
          ],
          [
            "Rate monotonic and earliest deadline first",
            "Rate monotonic assigns fixed higher priorities to shorter-period periodic tasks in its classic model. Earliest deadline first selects the ready job with the earliest absolute deadline dynamically.",
            "A periodic sensor task with period 5 has higher rate-monotonic priority than a logging task with period 20. EDF could choose a job with a nearer absolute deadline even if its period is longer.",
            "Classical schedulability results require assumptions about deadlines, release patterns, execution time and interference. Blocking and overhead must be considered in real systems.",
            "Ready jobs|Policy|Selected task",
            [
              [
                "Release",
                "A period 5; B period 20",
                "Both tasks become ready.",
                "A;B|Rate monotonic|A"
              ],
              [
                "New deadlines",
                "A due 12; B due 9",
                "Under EDF the earlier absolute deadline wins.",
                "A due 12;B due 9|EDF|B"
              ],
              [
                "Complete",
                "choose next ready",
                "The scheduler reevaluates after relevant events.",
                "Remaining A|EDF|A"
              ]
            ],
            "int periodA=5,periodB=20,deadlineA=12,deadlineB=9;std::cout << \"RM chooses \" << (periodA<periodB?'A':'B') << '\\n';std::cout << \"EDF chooses \" << (deadlineA<deadlineB?'A':'B') << '\\n';",
            "What is the main difference between RM and EDF?",
            "RM uses fixed priority based on period in its classic model; EDF uses dynamic absolute deadlines."
          ],
          [
            "Priority inversion and priority inheritance",
            "Priority inversion occurs when a high-priority task waits for a resource held by a lower-priority task, potentially delayed further by medium-priority work. Priority inheritance temporarily raises the lock holder's effective priority.",
            "A low-priority logging task holds a mutex. A high-priority control task blocks on it. Medium-priority computation can prevent the low-priority owner from running unless the scheduler addresses inversion.",
            "Priority inheritance bounds some forms of interference but does not remove all blocking or deadlock. Analyze critical sections and nested locks for real-time guarantees.",
            "Low task|Mutex / high task|Medium task",
            [
              [
                "Lock",
                "low owns mutex",
                "Low enters a critical section.",
                "Owns lock|High not ready|Ready"
              ],
              [
                "High blocks",
                "medium preempts low",
                "Without inheritance medium may delay the lock owner.",
                "Paused|High waiting|Running"
              ],
              [
                "Inherit",
                "low gets effective high priority",
                "Low finishes and releases the mutex; high becomes eligible.",
                "Boosted;Releases|High acquires|Delayed"
              ]
            ],
            "int low=1,medium=2,high=3;int effectiveLow=high;std::cout << \"Before boost medium=\" << medium << \" > low=\" << low << '\\n';std::cout << \"After inheritance low=\" << effectiveLow << \"; releases lock\\n\";",
            "How does priority inheritance reduce inversion?",
            "It temporarily boosts the resource owner so medium-priority tasks cannot indefinitely delay its release in the modeled case."
          ]
        ]
      ],
      [
        "os-rtos-design",
        "RTOS Timing, Interrupts & Reliability",
        "Design periodic control work with bounded delays and safe handoffs.",
        [
          [
            "Interrupt latency and deferred work",
            "Interrupt latency is the time from an interrupt event to the relevant handler starting; response time includes further handling and scheduling. Long masking intervals and higher-priority activity can increase latency.",
            "A sensor interrupt records a timestamp and wakes a control task. Lengthy formatting or logging is deferred so the handler completes promptly.",
            "Use only RTOS-approved ISR-safe operations. Exact latency definitions and bounds depend on hardware and configuration; measure worst cases under representative load.",
            "Device|ISR|Control task",
            [
              [
                "Event",
                "sensor ready",
                "Hardware raises an interrupt.",
                "IRQ pending|Not running|Waiting"
              ],
              [
                "Handler",
                "acknowledge and signal",
                "The ISR records minimal information and notifies a task.",
                "Acknowledged|Signal|Ready"
              ],
              [
                "Task runs",
                "process measurement",
                "The scheduler dispatches the eligible task.",
                "Next sample|Returned|Processing"
              ]
            ],
            "int event=10,isr=12,task=15;std::cout << \"Interrupt latency \" << isr-event << \"; task response \" << task-event << '\\n';",
            "Why keep ISR work short?",
            "Long handlers can delay other interrupts or tasks; defer noncritical work using supported mechanisms."
          ],
          [
            "WCET, jitter and deadline analysis",
            "Worst-case execution time (WCET) is a bound on a job's execution time under specified conditions. Jitter is variation in timing, such as release or response times. Deadline analysis considers execution, blocking and interference.",
            "A control task needs at most 2 ms CPU, can block 1 ms and suffer 1 ms interference in a simplified bound. Against a 5 ms deadline the total is 4 ms, leaving 1 ms slack.",
            "Real schedulability analysis must account for all relevant interference, release jitter, hardware and overhead. A maximum observed sample is not automatically a proven WCET.",
            "Timing budget|Task response|Deadline",
            [
              [
                "Estimate",
                "2 ms execution",
                "Use a justified worst-case execution bound.",
                "C=2 ms||5 ms"
              ],
              [
                "Add interference",
                "1 ms blocking + 1 ms interference",
                "Compute the simplified response bound.",
                "C=2;B=1;I=1|4 ms|5 ms"
              ],
              [
                "Compare",
                "slack 1 ms",
                "The stated simplified bound meets the deadline.",
                "Bound 4 ms|Met|Slack 1 ms"
              ]
            ],
            "int c=2,b=1,i=1,d=5;std::cout << \"Bound \" << c+b+i << \" ms; slack \" << d-c-b-i << \" ms\\n\";",
            "Is the longest measured execution time necessarily WCET?",
            "No. Unobserved paths and interference may take longer; a reliable bound needs justified analysis."
          ],
          [
            "Watchdogs and safe recovery",
            "A watchdog is a timer that expects a periodic indication of system health. If the indication stops, it may trigger a reset or another configured recovery action.",
            "A control task reports health only after completing its required checks. If it stalls, the watchdog expires and recovery can start.",
            "A watchdog alone does not guarantee safety. Define a safe state, fault handling, restart behavior and independent health criteria; avoid blindly feeding the timer.",
            "Control task|Watchdog|Recovery",
            [
              [
                "Healthy",
                "heartbeat",
                "The task finishes checks and refreshes the timer.",
                "Healthy|Refreshed|None"
              ],
              [
                "Stall",
                "heartbeat missing",
                "The timer reaches its configured timeout.",
                "Stalled|Expires|Fault detected"
              ],
              [
                "Recover",
                "configured response",
                "The system invokes its designed recovery or safe-state behavior.",
                "Stopped|Triggered|Safe recovery"
              ]
            ],
            "int timeout=3,age=0;for(int tick=0;tick<5;++tick){if(tick==0)age=0;else ++age;if(age>=timeout){std::cout << \"Watchdog timeout at tick \" << tick << '\\n';break;}}",
            "Why not refresh a watchdog unconditionally?",
            "It can hide failed or stuck tasks; refresh should be tied to meaningful evidence of system health."
          ]
        ]
      ]
    ]
  ]
];
