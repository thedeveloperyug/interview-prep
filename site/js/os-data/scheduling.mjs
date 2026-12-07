export default [
  [
    "os-scheduling",
    "CPU Scheduling",
    "Learn how a scheduler decides which runnable task gets the processor.",
    "Intermediate",
    "clock",
    [
      [
        "os-scheduling-basics",
        "Scheduling Metrics & Policies",
        "Three jobs arrive at a service desk with different work requirements.",
        [
          [
            "Preemptive and non-preemptive scheduling",
            "A preemptive scheduler can interrupt a running task and choose another runnable task. A non-preemptive policy lets a dispatched job keep the CPU until it blocks, exits or yields under the model.",
            "If a long calculation is running and a short interactive request arrives, preemption can let the short request start immediately rather than wait for the long job to finish.",
            "Preemption improves responsiveness but costs switching overhead. Interrupts, priority changes and time-slice expiry can cause scheduling decisions; actual policies vary.",
            "Ready queue|CPU|Completed",
            [
              [
                "Long job starts",
                "A needs 5 ticks",
                "Only A is available initially.",
                "|A: 5|"
              ],
              [
                "B arrives",
                "B needs 1 tick",
                "A preemptive policy may suspend A and dispatch B.",
                "A: 4|B: 1|"
              ],
              [
                "Finish B",
                "resume A",
                "B completes quickly; A can continue.",
                "|A: 4|B"
              ]
            ],
            "int a=5,b=1; --a; std::cout << \"B arrives; A remaining=\" << a << '\\n'; --b; std::cout << \"B complete=\" << (b==0) << \", resume A\\n\";",
            "What is preemption?",
            "It is the ability to suspend a running task and dispatch another before the first voluntarily blocks or finishes."
          ],
          [
            "Waiting, turnaround and response time",
            "Turnaround time measures from arrival to completion. Response time measures from arrival to first execution. Waiting time measures total time spent ready but not running; for a simple CPU-only job it equals turnaround minus CPU burst.",
            "A job arrives at time 2, starts at 5 and finishes at 9 after 4 CPU ticks. Its response time is 3, turnaround 7 and waiting time 3.",
            "For tasks with I/O waits or multiple bursts, subtract blocked time too when deriving ready-queue waiting time. Throughput counts completions per unit time.",
            "Arrival|CPU timeline|Metrics",
            [
              [
                "Arrive",
                "t = 2",
                "The job enters the ready queue.",
                "Job at 2|Other jobs|"
              ],
              [
                "First dispatch",
                "t = 5",
                "The job waited three ticks before first execution.",
                "Ready at 2|Runs 5–9|Response 3"
              ],
              [
                "Complete",
                "t = 9",
                "Compute elapsed and waiting times.",
                "Arrival 2|Burst 4|Turnaround 7;Waiting 3"
              ]
            ],
            "int arrival=2,start=5,finish=9,burst=4; std::cout << \"Response \" << start-arrival << \", turnaround \" << finish-arrival << \", waiting \" << finish-arrival-burst << '\\n';",
            "How do response and turnaround differ?",
            "Response ends at the first dispatch, while turnaround ends when the job completes."
          ],
          [
            "Throughput, utilization and fairness",
            "Throughput measures how many jobs finish per unit time. CPU utilization is the fraction of time a CPU is busy. Fairness concerns how CPU time is distributed among competing tasks.",
            "A CPU runs jobs for eight of ten ticks and completes four jobs. Utilization is 80% and throughput is 0.4 jobs per tick.",
            "High utilization alone does not imply good response times or fairness. Long queues can increase latency; real-time tasks may need a different policy.",
            "CPU ticks|Completed jobs|Statistics",
            [
              [
                "Observe",
                "10 ticks",
                "Record the time window.",
                "10 total|0|"
              ],
              [
                "Measure",
                "8 busy; 4 complete",
                "Two ticks are idle, and four jobs finish.",
                "8 busy;2 idle|4|"
              ],
              [
                "Calculate",
                "80% utilization",
                "Divide busy time and completions by observation time.",
                "10 total|4|80%;0.4 per tick"
              ]
            ],
            "double elapsed=10,busy=8,completed=4; std::cout << \"Utilization \" << busy/elapsed*100 << \"%, throughput \" << completed/elapsed << '\\n';",
            "Can 100% CPU utilization mean poor performance?",
            "Yes. A CPU may be fully busy while latency is high or some tasks starve."
          ]
        ]
      ],
      [
        "os-scheduling-algorithms",
        "FCFS, SJF & Round Robin",
        "Compare policies on the same small set of CPU bursts.",
        [
          [
            "First Come First Served (FCFS)",
            "FCFS runs ready jobs in arrival order, usually without preemption in the textbook model. It is simple but can make short jobs wait behind a long one.",
            "With bursts A=5, B=2, C=1 arriving together, FCFS runs A from 0 to 5, B from 5 to 7 and C from 7 to 8.",
            "The convoy effect occurs when short jobs queue behind long jobs. With all arrivals at zero, waiting time equals each job's starting time.",
            "Ready queue|CPU timeline|Waiting times",
            [
              [
                "Queue",
                "A5, B2, C1",
                "Jobs arrive in that order.",
                "A5;B2;C1||"
              ],
              [
                "Run A",
                "0–5",
                "The long job runs first; others wait.",
                "B2;C1|A 0–5|A: 0"
              ],
              [
                "Run B and C",
                "5–7, 7–8",
                "Later jobs wait for A and preceding jobs.",
                "|A 0–5;B 5–7;C 7–8|B: 5;C: 7"
              ]
            ],
            "int time=0; int bursts[]={5,2,1}; for(int i=0;i<3;++i){std::cout << char('A'+i) << \": wait=\" << time << \", finish=\" << time+bursts[i] << '\\n'; time+=bursts[i];}",
            "What is the convoy effect?",
            "Short jobs wait behind a long job in a queue, increasing average waiting time."
          ],
          [
            "Shortest Job First and SRTF",
            "Non-preemptive SJF chooses the available job with the smallest predicted CPU burst. Shortest remaining time first is its preemptive form: a newly ready shorter job may interrupt the current job.",
            "For A=5, B=2, C=1 all arriving together, SJF runs C, B, then A. Total waiting time is 0+1+3 rather than FCFS's 0+5+7.",
            "SJF minimizes average waiting time for known bursts and simultaneous arrivals in the non-preemptive model. Actual future burst lengths must usually be estimated; long jobs may starve.",
            "Ready jobs|CPU timeline|Waiting times",
            [
              [
                "Compare",
                "A5, B2, C1",
                "Choose the smallest available burst.",
                "A5;B2;C1||"
              ],
              [
                "Run C",
                "0–1",
                "The shortest job completes first.",
                "A5;B2|C 0–1|C: 0"
              ],
              [
                "Run B then A",
                "1–3, 3–8",
                "Finish the remaining jobs in increasing burst order.",
                "|C 0–1;B 1–3;A 3–8|B: 1;A: 3"
              ]
            ],
            "std::vector<int> bursts{5,2,1}; std::sort(bursts.begin(),bursts.end()); int time=0; for(int b:bursts){std::cout << \"Burst \" << b << \" waits \" << time << '\\n'; time+=b;}",
            "What makes SJF hard to implement perfectly?",
            "The scheduler usually does not know the exact future CPU burst length."
          ],
          [
            "Round Robin and time quantum",
            "Round Robin gives each ready task a time quantum, then puts an unfinished task at the back of the ready queue. Tasks that block or finish may give up the CPU earlier.",
            "With A=5 and B=3 and quantum 2, the execution order is A2, B2, A2, B1, A1. Each runnable task receives repeated opportunities.",
            "A very large quantum approaches FCFS; a very small quantum increases context-switch overhead. Equal quantum is not equivalent to equal total service if tasks block.",
            "Ready queue|CPU timeline|Remaining",
            [
              [
                "Dispatch A",
                "quantum = 2",
                "A uses two of its five ticks and returns to the queue.",
                "B3;A3|A 0–2|A3;B3"
              ],
              [
                "Dispatch B",
                "quantum = 2",
                "B uses two ticks; A gets the next turn.",
                "A3;B1|B 2–4|A3;B1"
              ],
              [
                "Repeat",
                "A2, B1, A1",
                "Run each unfinished job in turn until both finish.",
                "|A 4–6;B 6–7;A 7–8|A0;B0"
              ]
            ],
            "int rem[]={5,3},q=2,t=0; while(rem[0]||rem[1]) for(int i=0;i<2;++i) if(rem[i]){int run=std::min(q,rem[i]);std::cout << char('A'+i) << ' ' << t << '-' << t+run << '\\n';t+=run;rem[i]-=run;}",
            "What happens if the quantum is too small?",
            "More switches increase overhead; a quantum must balance responsiveness against switching cost."
          ]
        ]
      ],
      [
        "os-priorities",
        "Priority Scheduling, Starvation & Multicore",
        "Explore why priority decisions need fairness and how multiple CPUs share runnable work.",
        [
          [
            "Priority scheduling and aging",
            "Priority scheduling selects ready work according to priority. A stream of high-priority jobs can indefinitely delay lower-priority jobs. Aging gradually boosts waiting work to reduce starvation.",
            "If a low-priority report waits while urgent alerts continuously arrive, a scheduler may raise the report's effective priority over time.",
            "Priority policies may be preemptive or non-preemptive. Aging is one strategy; fair scheduling and quotas are other approaches.",
            "Waiting task|Urgent task|Scheduler",
            [
              [
                "Arrive",
                "report priority 1",
                "The report starts with low priority.",
                "Report 1|Alert 5|Select alert"
              ],
              [
                "Wait",
                "aging +1 per tick",
                "The report gains effective priority while waiting.",
                "Report 4|Alert 5|Still alert"
              ],
              [
                "Dispatch",
                "priority 6",
                "The aged report outranks the alert under this illustrative policy.",
                "Report 6|Alert 5|Select report"
              ]
            ],
            "int base=1,urgent=5; for(int wait=0;wait<=5;++wait) std::cout << \"Wait \" << wait << \": \" << (base+wait>urgent?\"report\":\"alert\") << '\\n';",
            "How can aging prevent starvation?",
            "It raises effective priority as a task waits so that it can eventually compete with high-priority arrivals under a suitable policy."
          ],
          [
            "Multilevel feedback queues",
            "MLFQ uses multiple ready queues with different priorities or time quanta. Tasks can move between queues based on observed behavior, allowing interactive work to receive quick service.",
            "A new task starts in a high-priority queue. A CPU-heavy task that repeatedly uses its whole slice can move down, while a task that frequently waits for input may remain responsive.",
            "Exact promotion, demotion and periodic priority-boost rules differ. Without safeguards, low-priority work may starve or tasks may game the policy.",
            "High queue|CPU|Low queue",
            [
              [
                "Start",
                "A and B high",
                "New tasks enter the high-priority queue.",
                "A;B||"
              ],
              [
                "Use full slice",
                "A CPU-heavy",
                "The policy demotes A after its allotment.",
                "B|A runs|A"
              ],
              [
                "I/O task yields",
                "B stays responsive",
                "B blocks early; a boost can later restore fairness.",
                "B after I/O|A can run|A"
              ]
            ],
            "int level=0; for(bool fullSlice:{true,true,false}){if(fullSlice&&level<2)++level; std::cout << \"Queue level \" << level << '\\n';}",
            "Why is MLFQ called feedback?",
            "It changes a task's scheduling class using observed execution behavior rather than a fixed burst prediction."
          ],
          [
            "CPU affinity and load balancing",
            "On a multicore system, the OS decides not only which task runs but which CPU runs it. Affinity describes a task's preference or allowed CPUs. Load balancing moves work to avoid overloaded and idle CPUs.",
            "If core 0 has four runnable tasks and core 1 has none, migrating a task may improve throughput. Keeping a task on its previous CPU can also preserve cache locality.",
            "Migration has cache and NUMA costs. Linux exposes CPU affinity controls, such as taskset, but exact scheduling policies depend on the kernel.",
            "Core 0 queue|Load balancer|Core 1 queue",
            [
              [
                "Imbalance",
                "4 versus 0",
                "Core 0 has queued work while core 1 is idle.",
                "A;B;C;D|Detect imbalance|"
              ],
              [
                "Migrate",
                "move C and D",
                "Choose eligible tasks to move to the idle CPU.",
                "A;B|C;D|"
              ],
              [
                "Balanced",
                "2 versus 2",
                "Both CPUs can service their own tasks.",
                "A;B|Balanced|C;D"
              ]
            ],
            "int left=4,right=0; while(left>right+1){--left;++right;} std::cout << \"Core 0: \" << left << \", core 1: \" << right << '\\n';",
            "Why not migrate tasks constantly?",
            "Migration can lose cache locality and incur synchronization or NUMA costs; load balancing trades those costs against idle capacity."
          ]
        ]
      ]
    ]
  ],
  [
    "os-sync",
    "Synchronization & Deadlocks",
    "Coordinate concurrent tasks and reason about locks and resource cycles.",
    "Intermediate",
    "layers",
    [
      [
        "os-critical",
        "Race Conditions & Critical Sections",
        "Two workers update the same ticket counter.",
        [
          [
            "Race conditions and critical sections",
            "A race condition occurs when correctness depends on uncontrolled timing. A critical section is code that accesses shared state and must coordinate conflicting operations.",
            "Two workers both read a counter at 10, independently compute 11 and both write 11. Two increments should produce 12, but a lost update occurs in this illustrative interleaving.",
            "In C++, conflicting unsynchronized ordinary memory accesses constitute a data race and are undefined behavior. Simulate interleavings rather than executing a data race.",
            "Worker A|Shared counter|Worker B",
            [
              [
                "Read",
                "both observe 10",
                "Both workers take the old value before either writes.",
                "Local 10|10|Local 10"
              ],
              [
                "Compute",
                "10 + 1",
                "Each worker independently computes 11.",
                "Local 11|10|Local 11"
              ],
              [
                "Write",
                "lost update",
                "Both write 11; one logical increment is lost.",
                "Wrote 11|11|Wrote 11"
              ]
            ],
            "int counter=10,a=counter,b=counter; ++a;++b; counter=a;counter=b; std::cout << \"Simulated lost update: \" << counter << \", expected 12\\n\";",
            "What is a critical section?",
            "A region of code accessing shared state whose conflicting operations must be coordinated to preserve correctness."
          ],
          [
            "Mutex and mutual exclusion",
            "A mutex lets at most one owner enter the protected critical section at a time. Other contenders wait or use a nonblocking attempt. All conflicting access must use the same synchronization discipline.",
            "A worker locks a ticket counter, increments it and unlocks. Another worker then observes the updated value and increments it again.",
            "Mutex acquisition and release establish synchronization according to the primitive's contract. A mutex usually has ownership semantics; use RAII in C++ to ensure release.",
            "Worker A|Mutex / counter|Worker B",
            [
              [
                "Acquire",
                "A owns mutex",
                "A has exclusive access to the counter.",
                "In section|Locked A;10|Waiting"
              ],
              [
                "Update and release",
                "10 → 11",
                "A finishes and releases the lock.",
                "Done|Unlocked;11|Can acquire"
              ],
              [
                "B updates",
                "11 → 12",
                "B acquires, increments and releases.",
                "Done|Unlocked;12|Done"
              ]
            ],
            "std::mutex m; int total=10; auto add=[&]{std::lock_guard<std::mutex> guard(m);++total;}; std::thread a(add),b(add);a.join();b.join();std::cout << \"Protected counter: \" << total << '\\n';",
            "Why must readers also use the mutex?",
            "A read can conflict with an unsynchronized write. Protect every access needed to maintain the shared invariant.",
            "mutex thread",
            true
          ],
          [
            "Spinlock and blocking lock",
            "A spinlock repeatedly tests for availability while consuming CPU. A blocking mutex may suspend a contending thread so other work can run; implementations sometimes combine spinning with blocking.",
            "If a lock is held for a tiny interval on another CPU, spinning may avoid a sleep/wakeup cost. If a lock is held during slow I/O, spinning wastes useful processor time.",
            "Spinlocks need short critical sections and appropriate execution-context constraints. Never assume busy waiting is faster; compare expected wait, CPU availability and contention.",
            "Owner|Lock|Contender",
            [
              [
                "Acquire",
                "owner holds lock",
                "The contender cannot enter yet.",
                "Working|Locked|Arrives"
              ],
              [
                "Spin or block",
                "two waiting strategies",
                "A spinner retries; a blocker gives the CPU back while waiting.",
                "Working|Locked|Spin or sleep"
              ],
              [
                "Release",
                "available",
                "The contender can acquire; a blocked task may need scheduling first.",
                "Done|Unlocked|Eligible"
              ]
            ],
            "int holdTicks=4,spinChecks=0,blockedTicks=0; while(holdTicks--){++spinChecks;++blockedTicks;} std::cout << \"Spin retries \" << spinChecks << \"; blocking wait \" << blockedTicks << \" ticks\\n\";",
            "When can a spinlock make sense?",
            "When expected waits are very short and the owner can run and release the lock; otherwise blocking is often more efficient."
          ]
        ]
      ],
      [
        "os-coordination",
        "Semaphores, Condition Variables & Monitors",
        "Coordinate producers, consumers and a finite number of shared resources.",
        [
          [
            "Counting and binary semaphores",
            "A semaphore stores permits. An acquire consumes a permit or waits if none is available, and release returns a permit or signals work. A binary semaphore is used with a maximum of at least one permit.",
            "A pool of two devices starts with two permits. Two workers acquire them; a third waits until one worker releases a permit.",
            "Semaphore operations must be atomic. Unlike a typical mutex, a semaphore does not require the releasing thread to be the acquiring thread. A separate lock may protect shared data.",
            "Available permits|Active workers|Waiting workers",
            [
              [
                "Start",
                "2 permits",
                "Two resources are available.",
                "2||"
              ],
              [
                "Acquire twice",
                "2 → 0",
                "A and B consume the permits; C cannot proceed.",
                "0|A;B|C"
              ],
              [
                "Release",
                "one permit transfers",
                "A releases; C acquires the permit and starts.",
                "0|B;C|"
              ]
            ],
            "int permits=2;for(char w:{'A','B','C'}){if(permits){--permits;std::cout << w << \" acquired\\n\";}else std::cout << w << \" waits\\n\";}++permits;--permits;std::cout << \"A releases, C acquires; permits \" << permits << '\\n';",
            "How does a semaphore differ from a mutex?",
            "A semaphore counts available permits or signals events; a mutex represents exclusive ownership of a critical section."
          ],
          [
            "Condition variables and producer-consumer",
            "A condition variable lets a consumer sleep until shared state may have changed. The consumer checks a predicate while holding a mutex. Waiting releases that mutex and blocks, then reacquires it before returning.",
            "When a job queue is empty the consumer waits. The producer locks the queue, pushes an item, unlocks and notifies; the consumer rechecks the queue before removing the item.",
            "Notifications are not stored as permits. Predicate-based waiting handles early notifications, other consumers taking data and spurious wakeups. Protect the predicate with the same mutex.",
            "Consumer|Shared queue / mutex|Producer",
            [
              [
                "Wait",
                "empty queue",
                "Consumer locks and checks, then wait unlocks and blocks.",
                "Sleeping|Empty;Unlocked|Can acquire"
              ],
              [
                "Publish",
                "push 42 + notify",
                "Producer locks, inserts a job, unlocks and notifies.",
                "Eligible to wake|42;Unlocked|Notifies"
              ],
              [
                "Consume",
                "relock + recheck + pop",
                "Consumer reacquires the mutex, verifies work and removes the item before unlocking.",
                "Takes 42|Empty;Unlocked|Done"
              ]
            ],
            "std::queue<int> jobs; std::mutex m; std::condition_variable cv; std::thread p([&]{{std::lock_guard<std::mutex> g(m);jobs.push(42);}cv.notify_one();}); std::unique_lock<std::mutex> lk(m);cv.wait(lk,[&]{return !jobs.empty();});int value=jobs.front();jobs.pop();lk.unlock();p.join();std::cout << \"Consumed \" << value << '\\n';",
            "Why recheck a condition after waking?",
            "A notification means state may have changed, not that the predicate is true for this waiter. Wakes can be spurious and other workers can consume the work.",
            "thread mutex condition_variable queue",
            true
          ],
          [
            "Monitors and bounded buffers",
            "A monitor encapsulates shared state, mutually exclusive operations and condition-based waiting. A bounded buffer has a fixed capacity: consumers wait for data and producers wait for space.",
            "A two-slot print queue rejects or blocks further insertions when full. After a consumer removes a job, a producer can insert a waiting job.",
            "A monitor's operations preserve invariants such as 0 <= size <= capacity. A typical blocking bounded buffer uses not_empty and not_full conditions and a shutdown policy.",
            "Producer|Buffer capacity 2|Consumer",
            [
              [
                "Fill",
                "jobs A and B",
                "The producer fills both slots.",
                "Produced A;B|A;B|"
              ],
              [
                "Full",
                "C waits",
                "The producer cannot insert C until space becomes available.",
                "C waiting|A;B|Ready"
              ],
              [
                "Remove and add",
                "A out, C in",
                "Removing A creates space; producer can enqueue C.",
                "C inserted|B;C|Took A"
              ]
            ],
            "std::queue<char> buffer;const unsigned cap=2; for(char job:{'A','B','C'}){if(buffer.size()==cap){std::cout << \"Full: remove \" << buffer.front() << '\\n';buffer.pop();}buffer.push(job);}while(!buffer.empty()){std::cout << \"Remaining \" << buffer.front() << '\\n';buffer.pop();}",
            "Why does a bounded buffer need two conditions?",
            "Consumers need to wait for nonempty data, while producers need to wait for nonfull capacity.",
            "queue"
          ]
        ]
      ],
      [
        "os-deadlocks",
        "Deadlock, Starvation & Livelock",
        "Follow two tasks competing for resources and see how circular waits arise.",
        [
          [
            "Deadlock and Coffman conditions",
            "A deadlock occurs when tasks cannot progress because each waits for a resource or event that another stuck task must provide. The classic resource-deadlock model has four necessary conditions: mutual exclusion, hold and wait, no preemption and circular wait.",
            "Task A holds a printer and waits for a scanner. Task B holds the scanner and waits for the printer. Neither can finish without the other releasing its resource.",
            "In the classic model all four Coffman conditions must hold for deadlock to occur. A resource-allocation cycle with single-instance resources is sufficient; with multiple instances it may not be.",
            "Task A|Resources|Task B",
            [
              [
                "Acquire",
                "different resources",
                "A owns printer; B owns scanner.",
                "Holds printer|Printer A;Scanner B|Holds scanner"
              ],
              [
                "Request",
                "A wants scanner",
                "A cannot proceed while B holds it.",
                "Waits scanner|Printer A;Scanner B|Working"
              ],
              [
                "Cycle",
                "B wants printer",
                "B waits for A while A waits for B.",
                "Waits B|Circular wait|Waits A"
              ]
            ],
            "int waitsFor[]={1,0}; bool cycle=waitsFor[waitsFor[0]]==0; std::cout << \"Two-task wait cycle: \" << (cycle?\"deadlock in model\":\"none\") << '\\n';",
            "What are the four necessary conditions?",
            "Mutual exclusion, hold and wait, no preemption, and circular wait in the classical resource-deadlock model."
          ],
          [
            "Deadlock prevention, avoidance and detection",
            "Prevention designs away at least one necessary condition, for example by requiring locks in a consistent global order. Avoidance checks whether granting a request preserves a safe state. Detection searches for existing deadlocks and then uses a recovery strategy.",
            "If every transfer locks account A before account B, the opposite-order cycle cannot arise for those two locks. A resource manager can instead examine whether all tasks can eventually complete before granting resources.",
            "Banker's algorithm requires declared maximum claims and available resource counts. Detection and recovery are separate strategies; safe does not mean no task ever waits.",
            "Task A|Lock order|Task B",
            [
              [
                "Request",
                "A before B",
                "Both tasks follow the same resource order.",
                "Locks A|A then B|Waits A"
              ],
              [
                "Complete",
                "A releases both",
                "A can obtain B without B being held by the waiting task.",
                "Releases A;B|Locks free|Ready"
              ],
              [
                "Continue",
                "B obtains A then B",
                "B follows the same order and finishes.",
                "Done|A then B|Completes"
              ]
            ],
            "std::vector<int> a{2,1},b{1,2};std::sort(a.begin(),a.end());std::sort(b.begin(),b.end());for(int v:a)std::cout << \"A lock \" << v << '\\n';for(int v:b)std::cout << \"B lock \" << v << '\\n';",
            "What is the difference between prevention and avoidance?",
            "Prevention rules out a necessary condition by design; avoidance evaluates requested allocations to keep the state safe."
          ],
          [
            "Starvation and livelock",
            "Starvation means a task is repeatedly denied a resource or CPU while others continue. Livelock means tasks keep responding or changing state but no useful progress occurs. In deadlock, the involved tasks are unable to progress because of a dependency cycle.",
            "Two polite workers repeatedly back off and retry at the same moment, never taking the resource: livelock. A low-priority worker that never receives CPU is starved.",
            "Fairness, randomized or bounded backoff and priority policies address different problems. A deadlock-free algorithm does not necessarily guarantee starvation freedom.",
            "Task A|Shared resource|Task B",
            [
              [
                "Conflict",
                "both try",
                "Two tasks encounter the same resource contention.",
                "Attempts|Busy|Attempts"
              ],
              [
                "Back off",
                "both yield",
                "They simultaneously release or back off without finishing.",
                "Retries|Free|Retries"
              ],
              [
                "Repeat or break symmetry",
                "one proceeds",
                "A tie-breaker or asymmetric delay can let one complete.",
                "Wins|Owned A|Waits"
              ]
            ],
            "int retries=0;for(int i=0;i<3;++i){++retries;std::cout << \"Both back off: retry \" << retries << '\\n';}std::cout << \"Tie-break: A proceeds\\n\";",
            "Can a livelocked task be active?",
            "Yes. Tasks may execute repeatedly while failing to make useful progress."
          ]
        ]
      ]
    ]
  ]
];
