export default [
  [
    "os-memory",
    "Memory Management & Virtual Memory",
    "Follow addresses, allocations, page tables and memory pressure.",
    "Intermediate",
    "layers",
    [
      [
        "os-memory-basics",
        "Address Spaces & Allocation",
        "Imagine two applications each using a desk numbered from zero, even though their real storage is separate.",
        [
          [
            "Virtual versus physical addresses",
            "A virtual address is the address a program uses. Hardware translation maps it to a physical RAM address under OS-managed mappings. Two programs can use the same virtual address without accessing the same RAM.",
            "Editor A and B both read virtual address 0x1000. Their page tables can map it to different physical frames, so each sees its own data.",
            "The MMU translates addresses and checks access permissions. Shared mappings can deliberately map the same physical frames into different processes.",
            "Process A|MMU / page tables|Process B",
            [
              [
                "Same virtual address",
                "0x1000",
                "Both programs have their own address space.",
                "VA 0x1000|Separate mappings|VA 0x1000"
              ],
              [
                "Translate",
                "A → frame 2; B → frame 7",
                "The address-space-specific mapping selects physical storage.",
                "Frame 2|MMU checks rights|Frame 7"
              ],
              [
                "Access",
                "independent values",
                "Each program accesses its own mapped page.",
                "Reads 10|Isolation|Reads 20"
              ]
            ],
            "int offset=16,pageSize=4096;int frameA=2,frameB=7;std::cout << \"A physical \" << frameA*pageSize+offset << \"; B physical \" << frameB*pageSize+offset << '\\n';",
            "Why can two processes use the same virtual address?",
            "Their distinct page tables can map the address to different physical frames.",
            null,
            null,
            ""
          ],
          [
            "Contiguous allocation and fragmentation",
            "Contiguous allocation assigns a consecutive region of storage. External fragmentation means free space is scattered into small holes; internal fragmentation means some space inside an allocated unit is unused.",
            "A shelf has two free gaps of 3 and 4 units. A box needing 6 contiguous units cannot fit despite 7 total free units. A fixed-size 8-unit slot holding 6 wastes 2 internally.",
            "Paging avoids external fragmentation of fixed-size page frames but may have internal fragmentation in partially used pages. Real allocators manage additional forms of fragmentation.",
            "Free blocks|Request|Result",
            [
              [
                "Inspect",
                "holes 3 and 4",
                "There are seven free units, but none is six units long.",
                "3;4|Need 6 contiguous|"
              ],
              [
                "Attempt",
                "no fitting hole",
                "The allocator cannot use separated holes for one contiguous request.",
                "3;4|6|External fragmentation"
              ],
              [
                "Fixed-size alternative",
                "slot 8 for 6",
                "An allocated eight-unit slot leaves two unused units.",
                "Slot 8|Used 6|Internal waste 2"
              ]
            ],
            "int holes[]={3,4};int request=6;bool fits=false;for(int h:holes)if(h>=request)fits=true;std::cout << \"Contiguous fit: \" << fits << \"; internal waste in 8: \" << 8-request << '\\n';",
            "What is external fragmentation?",
            "Total free space may be sufficient, but it is divided into separate holes that cannot satisfy a contiguous request.",
            null,
            null,
            ""
          ],
          [
            "Segmentation and memory protection",
            "Segmentation describes memory as logical variable-sized regions, with bounds and permissions. Modern systems commonly implement logical regions using paging rather than relying solely on hardware segmentation.",
            "A program has read-only executable code and writable data. Attempting to write the code region can trigger a protection fault.",
            "In a base-and-limit model an offset must lie within a segment's limit; protection checks must also allow the requested operation. Architecture support varies.",
            "Logical segment|Bounds / rights|Result",
            [
              [
                "Select",
                "data segment",
                "The application selects a region with defined size and permissions.",
                "Data|Limit 100;Read/write|"
              ],
              [
                "Valid access",
                "offset 40",
                "The offset falls inside the region and write access is allowed.",
                "Offset 40|40 < 100|Allowed"
              ],
              [
                "Invalid access",
                "offset 120",
                "The offset exceeds the segment's permitted bounds.",
                "Offset 120|120 >= 100|Protection fault"
              ]
            ],
            "int limit=100;for(int offset:{40,120})std::cout << offset << \": \" << (offset>=0&&offset<limit?\"allowed\":\"fault\") << '\\n';",
            "What does a segment limit protect?",
            "It prevents accesses outside the segment's permitted range in the base-and-limit model.",
            null,
            null,
            ""
          ]
        ]
      ],
      [
        "os-paging",
        "Paging, Page Tables & TLB",
        "Think of numbered book pages stored in different numbered physical slots.",
        [
          [
            "Pages, frames and address translation",
            "Paging divides virtual memory into fixed-size pages and physical memory into frames. A page table records which frame a mapped page uses. The offset inside a page is preserved during translation.",
            "With page size 4096, virtual address 8197 is page 2 plus offset 5. If page 2 maps to frame 9, the physical address is 36869.",
            "Page-table entries can contain permissions, present bits and other metadata. Frame numbering and page sizes depend on the system.",
            "Virtual address|Page table|Physical memory",
            [
              [
                "Split",
                "8197 = page 2 + 5",
                "Divide by page size to get page number and remainder.",
                "VPN 2;Offset 5|2 → 9|"
              ],
              [
                "Lookup",
                "frame 9",
                "The page-table entry provides the physical frame.",
                "VPN 2|Frame 9|Frame 9"
              ],
              [
                "Combine",
                "9 × 4096 + 5",
                "Preserve the offset and compute the physical address.",
                "Offset 5|Translation complete|36869"
              ]
            ],
            "int va=8197,size=4096,frame=9;std::cout << \"Page \" << va/size << \", offset \" << va%size << \", physical \" << frame*size+va%size << '\\n';",
            "Does the offset change during paging translation?",
            "No. The virtual page number is translated to a physical frame number; the within-page offset stays the same.",
            null,
            null,
            ""
          ],
          [
            "Multilevel page tables",
            "A flat page table can be huge for a sparse virtual address space. A multilevel page table divides the lookup into levels so unused branches need not allocate lower-level tables.",
            "A library catalog first selects a shelf group and then a book slot. Empty shelf groups need no detailed list of slots.",
            "A hardware page-table walk follows indexes through the hierarchy. Huge pages may terminate the walk at a higher level. Layout is architecture-specific.",
            "Virtual page|Directory|Leaf table",
            [
              [
                "Split indexes",
                "group 1; slot 3",
                "Use parts of the virtual page number at different levels.",
                "VPN bits|Group 1|"
              ],
              [
                "Walk",
                "directory points to table",
                "Only populated branches require lower-level table storage.",
                "Group 1|Leaf table address|Slot 3"
              ],
              [
                "Resolve",
                "frame 8",
                "The leaf entry supplies a frame and access flags.",
                "VPN|Valid branch|Frame 8"
              ]
            ],
            "int vpn=19,entries=16;std::cout << \"Directory \" << vpn/entries << \", leaf index \" << vpn%entries << '\\n';",
            "Why use multilevel page tables?",
            "They avoid allocating all lower-level entries for unused virtual address ranges.",
            null,
            null,
            ""
          ],
          [
            "Translation lookaside buffer (TLB)",
            "The TLB is a hardware cache of recent address translations. A TLB hit avoids a full page-table walk; a miss requires translation lookup, which may fill the TLB.",
            "A courier memorizes a frequently used room number instead of consulting the directory for every delivery. The cache must be updated or invalidated when mappings change.",
            "A TLB miss is not necessarily a page fault. A page-table walk can find a valid present mapping; address-space tags and invalidation mechanisms vary.",
            "Virtual page|TLB|Page table",
            [
              [
                "First access",
                "page 3",
                "The cache has no translation for page 3.",
                "VPN 3|Miss|3 → frame 8"
              ],
              [
                "Fill",
                "cache 3 → 8",
                "A valid page-table entry supplies the translation.",
                "VPN 3|3 → 8|Present"
              ],
              [
                "Repeat access",
                "TLB hit",
                "The processor can use the cached translation.",
                "VPN 3|Hit: frame 8|No full walk"
              ]
            ],
            "int cached=-1;for(int page:{3,3,4,4}){bool hit=page==cached;std::cout << \"Page \" << page << (hit?\" hit\":\" miss\") << '\\n';cached=page;}",
            "Is every TLB miss a page fault?",
            "No. Most misses can be resolved by a page-table walk if the mapping is valid and present.",
            null,
            null,
            ""
          ]
        ]
      ],
      [
        "os-virtual-memory",
        "Demand Paging & Page Replacement",
        "Imagine a student with a small desk and a large bookshelf.",
        [
          [
            "Demand paging and page faults",
            "Demand paging loads or creates pages when needed rather than making every possible page resident immediately. Accessing a nonpresent page can raise a fault, and the kernel decides whether it is valid and resolvable.",
            "Opening a large document may initially map its file without reading all pages. The first access to a missing valid page can bring data into RAM and retry the instruction.",
            "Page faults can be minor or major depending on whether storage I/O is needed. Invalid accesses may cause a signal such as SIGSEGV rather than loading a page.",
            "CPU|Page table|RAM / storage",
            [
              [
                "Access",
                "page 4 absent",
                "The instruction references a page that is not currently present.",
                "Load page 4|Not present|Page backing"
              ],
              [
                "Fault handler",
                "validate and load",
                "The OS verifies the mapping, obtains a frame, and reads or creates data if needed.",
                "Instruction paused|Update entry|Frame 6"
              ],
              [
                "Retry",
                "page now present",
                "The instruction resumes with a valid mapping.",
                "Load succeeds|4 → 6|Frame 6"
              ]
            ],
            "bool resident=false;for(int i=0;i<2;++i){if(!resident){std::cout << \"Page fault: load page\\n\";resident=true;}std::cout << \"Read succeeds\\n\";}",
            "Does a page fault always indicate a bug?",
            "No. A valid nonresident page can be loaded or created transparently; an invalid access may instead be rejected.",
            null,
            null,
            ""
          ],
          [
            "FIFO, LRU and Clock replacement",
            "When usable frames are scarce, a replacement policy chooses a page to evict. FIFO removes the oldest loaded page; LRU removes the least recently used page; Clock approximates recency using reference bits.",
            "With two frames holding A and B, access A again, then request C. FIFO can evict A if it was loaded first; LRU evicts B because A was recently used.",
            "Exact LRU can be costly, so systems use approximations. Dirty pages may need writeback; clean file-backed pages can sometimes be discarded.",
            "Access stream|Frames|Eviction decision",
            [
              [
                "Fill",
                "A, B",
                "Two frames are occupied.",
                "A;B|A;B|None"
              ],
              [
                "Hit",
                "A again",
                "A is now more recently used than B.",
                "A|A;B|LRU: B oldest"
              ],
              [
                "Miss",
                "C requested",
                "LRU replaces B; FIFO would replace A in this sequence.",
                "C|A;C|Evicted B"
              ]
            ],
            "std::vector<char> cache;for(char p:{'A','B','A','C'}){auto it=std::find(cache.begin(),cache.end(),p);if(it!=cache.end())cache.erase(it);else if(cache.size()==2){std::cout << \"Evict \" << cache.front() << '\\n';cache.erase(cache.begin());}cache.push_back(p);}for(char p:cache)std::cout << p << ' ';",
            "Why can FIFO and LRU evict different pages?",
            "FIFO considers insertion order; LRU considers most recent access.",
            null,
            null,
            ""
          ],
          [
            "Working set, thrashing and swap",
            "A working set is the collection of pages a program actively needs over a recent interval. Thrashing occurs when memory pressure causes excessive page movement and little useful progress.",
            "A desk fits two books but the student repeatedly needs three, so books keep being moved between desk and shelf. More frames or fewer active workloads can reduce repeated faults.",
            "Swap can back some anonymous pages; it is not a substitute for sufficient RAM. File-backed pages can often be reread from their files. Measure faults, I/O and memory pressure.",
            "Active pages|RAM capacity|Storage traffic",
            [
              [
                "Working set fits",
                "A, B in 2 frames",
                "Repeated use of A and B hits resident pages.",
                "A;B|A;B|Low"
              ],
              [
                "Pressure",
                "also need C",
                "The working set exceeds the small resident capacity.",
                "A;B;C|Only 2 slots|Repeated evictions"
              ],
              [
                "Reduce pressure",
                "3 frames or fewer tasks",
                "The active pages can remain resident longer.",
                "A;B;C|A;B;C|Reduced faults"
              ]
            ],
            "for(int frames:{2,3}){std::vector<int> q;int faults=0;for(int p:{1,2,3,1,2,3})if(std::find(q.begin(),q.end(),p)==q.end()){++faults;if(int(q.size())==frames)q.erase(q.begin());q.push_back(p);}std::cout << frames << \" frames: \" << faults << \" faults\\n\";}",
            "Why can adding more runnable processes reduce throughput?",
            "Their combined working sets can exceed available memory, causing frequent page faults and storage traffic.",
            null,
            null,
            ""
          ]
        ]
      ]
    ]
  ],
  [
    "os-ipc",
    "Interprocess Communication",
    "Learn how isolated processes exchange data and coordinate.",
    "Intermediate",
    "network",
    [
      [
        "os-ipc-mechanisms",
        "Pipes, Shared Memory & Message Queues",
        "Two separate applications need to exchange a small job without sharing private variables.",
        [
          [
            "Anonymous and named pipes",
            "A pipe is a kernel-managed byte stream with read and write ends. Anonymous pipes are often inherited across process creation; named pipes (FIFOs) can be opened through a filesystem name.",
            "In a shell pipeline, the output of one command becomes the input of another. The reader may wait while no bytes are available, and EOF occurs when all write ends close and buffered data is drained.",
            "Pipes are not general message queues: reads may split or combine writes. POSIX defines atomicity for certain writes up to PIPE_BUF; handle partial I/O and closure.",
            "Writer|Pipe buffer|Reader",
            [
              [
                "Write",
                "hello",
                "The writer sends bytes into the kernel buffer.",
                "hello|hello|Waiting"
              ],
              [
                "Read",
                "take bytes",
                "The reader receives bytes in order.",
                "Done|Empty|hello"
              ],
              [
                "Close",
                "EOF",
                "Once all write ends close and data is drained, the reader sees end of file.",
                "Closed|Empty|EOF"
              ]
            ],
            "std::queue<char> pipe;for(char c:std::string(\"hello\"))pipe.push(c);while(!pipe.empty()){std::cout << pipe.front();pipe.pop();}std::cout << \"\\nEOF (model)\\n\";",
            "Why can a pipe reader wait indefinitely for EOF?",
            "Some process may still hold an open write end, even if the original writer has exited.",
            "queue",
            null,
            ""
          ],
          [
            "Shared memory and synchronization",
            "Shared memory maps a common physical backing into separate address spaces, allowing processes to exchange data without copying each message through a pipe. Access must still be coordinated.",
            "A producer places a reading into a shared buffer; a consumer reads it after a process-shared synchronization primitive signals readiness.",
            "Pointers stored inside shared memory may not be valid at the same virtual address in every process. Use appropriate offsets, process-shared primitives, and lifetime rules.",
            "Process A|Shared mapping|Process B",
            [
              [
                "Map",
                "same backing",
                "Processes map a common memory region.",
                "Mapping A|Shared slot|Mapping B"
              ],
              [
                "Publish",
                "write 42",
                "A writes the value and synchronizes publication.",
                "Writes 42|42;Ready|Waits"
              ],
              [
                "Read",
                "observe 42",
                "B acquires synchronization before reading.",
                "Done|42|Reads 42"
              ]
            ],
            "int sharedSlot=0;bool ready=false;sharedSlot=42;ready=true;if(ready)std::cout << \"Shared slot \" << sharedSlot << '\\n';",
            "Is shared memory automatically race-free?",
            "No. It shares bytes; synchronization and a data ownership protocol are still required.",
            null,
            null,
            ""
          ],
          [
            "Message queues and sockets",
            "A message queue transports discrete messages through an IPC interface. Sockets connect endpoints and can communicate locally or across networks, depending on address family and socket type.",
            "A print service receives jobs through a message queue; a local Unix-domain socket can carry requests and replies between a client and server.",
            "Stream sockets do not preserve message boundaries; datagram and sequenced-packet semantics differ. Use framing, backpressure and error handling suitable for the transport.",
            "Sender|IPC channel|Receiver",
            [
              [
                "Send",
                "job A",
                "The sender submits a message or framed request.",
                "Job A|Job A queued|Waiting"
              ],
              [
                "Receive",
                "job A delivered",
                "The receiver consumes the request according to channel semantics.",
                "Waiting reply|Empty|Job A"
              ],
              [
                "Respond",
                "OK",
                "The receiver sends an acknowledgment on a suitable reply channel.",
                "Receives OK|OK → sender|Sent OK"
              ]
            ],
            "std::queue<std::string> messages;messages.push(\"print A\");messages.push(\"print B\");while(!messages.empty()){std::cout << \"Received: \" << messages.front() << '\\n';messages.pop();}",
            "What is a key difference between a stream socket and a message queue?",
            "A stream supplies ordered bytes without application message boundaries; a message queue delivers discrete messages.",
            "queue",
            null,
            ""
          ]
        ]
      ],
      [
        "os-ipc-signals",
        "Signals, Blocking & I/O Multiplexing",
        "A server must respond to several clients while also handling shutdown.",
        [
          [
            "Signals and signal handling",
            "A signal is a process or thread notification for an event such as termination, interruption or a fault. Its disposition may be default, ignored, or handled when permitted.",
            "A terminal Ctrl+C commonly sends SIGINT to the foreground process group. An application can request an orderly shutdown in response.",
            "POSIX asynchronous signal handlers may call only async-signal-safe functions. SIGKILL and SIGSTOP cannot be caught or ignored. Signal delivery and masking rules matter.",
            "Terminal|Kernel signal state|Process",
            [
              [
                "Input",
                "Ctrl+C",
                "The terminal generates an interrupt notification.",
                "Ctrl+C|SIGINT pending|Running"
              ],
              [
                "Deliver",
                "handler or default",
                "The kernel delivers according to masking and disposition.",
                "|SIGINT|Sets shutdown flag"
              ],
              [
                "Respond",
                "cleanup in normal flow",
                "The program handles cleanup outside a minimal handler.",
                "Prompt later|Delivered|Exits"
              ]
            ],
            "bool stop=false;for(int t=0;t<5&&!stop;++t){std::cout << \"Work \" << t << '\\n';if(t==2)stop=true;}std::cout << \"Clean shutdown (model)\\n\";",
            "Can every signal be caught?",
            "No. SIGKILL and SIGSTOP cannot be caught, blocked or ignored on POSIX systems.",
            null,
            null,
            ""
          ],
          [
            "Blocking, nonblocking and asynchronous I/O",
            "A blocking operation may wait until it can make progress. A nonblocking operation returns promptly with a result or an indication such as EAGAIN. Asynchronous I/O submits work and later receives a completion notification.",
            "A server reading an empty socket can block its calling thread, or use nonblocking mode and handle other work until the socket is ready.",
            "Nonblocking readiness is not the same as completed asynchronous I/O. Always handle short reads, errors and changing readiness.",
            "Application|I/O request|Device / socket",
            [
              [
                "No data",
                "read requested",
                "The socket buffer is empty.",
                "Read|Pending|Empty"
              ],
              [
                "Nonblocking alternative",
                "would block",
                "Return to application instead of sleeping in the operation.",
                "Can do other work|EAGAIN|Empty"
              ],
              [
                "Ready",
                "retry read",
                "Data arrives, and the app can retry.",
                "Reads bytes|Completion|Data"
              ]
            ],
            "bool available=false;for(int attempt=0;attempt<2;++attempt){std::cout << (available?\"Read data\":\"Would block; do other work\") << '\\n';available=true;}",
            "Does nonblocking I/O mean an operation completes in the background?",
            "No. It returns without waiting; asynchronous I/O is a different submission-and-completion model.",
            null,
            null,
            ""
          ],
          [
            "select, poll and epoll",
            "I/O multiplexing lets one thread wait for readiness across multiple descriptors rather than blocking on just one. select and poll inspect descriptor sets; Linux epoll maintains registrations and reports ready events.",
            "A chat server monitors many client sockets. When two are readable, it handles them and returns to waiting without dedicating a thread to each connection.",
            "Readiness is not a guarantee of a full message. Edge-triggered epoll commonly requires draining nonblocking I/O until EAGAIN. APIs have different scaling and portability properties.",
            "Registered sockets|Event wait|Handler",
            [
              [
                "Register",
                "A, B, C",
                "The server registers interest in readable sockets.",
                "A;B;C|Waiting|"
              ],
              [
                "Ready",
                "B and C",
                "The OS reports readiness for two descriptors.",
                "A;B;C|B;C|"
              ],
              [
                "Handle",
                "read available bytes",
                "The event loop services ready sockets and waits again.",
                "A;B;C|Waiting|Handled B;C"
              ]
            ],
            "bool ready[]={false,true,true};for(int i=0;i<3;++i)if(ready[i])std::cout << \"Handle socket \" << char('A'+i) << '\\n';",
            "Why use epoll instead of one blocking read per connection?",
            "An event loop can efficiently monitor many registered descriptors and service those that become ready on Linux.",
            null,
            null,
            ""
          ]
        ]
      ]
    ]
  ]
];
