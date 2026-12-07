export default {
  "threads": [
    [
      "Two chefs prepare different dishes in one shared kitchen",
      "Main thread|Worker threads|Shared results",
      "Start|launch two workers|The process starts two independent execution paths, each with its own stack.|Main runs|A;B|Dishes pending",
      "Work|A cooks soup, B cooks rice|Workers can overlap or run on separate cores; they touch distinct results.|Other work|A: soup;B: rice|Soup;Rice",
      "Join|both workers finish|join waits and synchronizes completed worker writes; detached work needs a separate lifetime design.|join A;join B|Finished|Serve both"
    ],
    [
      "A librarian cancels a book-sorting job",
      "Owner|Stop token|Worker",
      "Start|jthread|The owner starts a worker that checks a token.|jthread|false|Sorting",
      "Request|request_stop()|A stop request changes shared state without forcibly killing the thread.|Owner requests|true|Finish current item",
      "Finish|cooperative exit|Worker observes the request and returns; jthread can join automatically.|Join|true|Returned"
    ],
    [
      "Give a courier a copy of a delivery number but a shared map",
      "Caller|Thread arguments|Worker",
      "Start|number and map|Small numbers can be copied; shared objects need a lifetime contract.|number=7;map|Copy 7;Reference map|",
      "Launch|std::ref(map)|Reference wrapper explicitly borrows the object when needed.|Map alive|Borrow|Reads map",
      "Join|finish before owner dies|Synchronize conflicting accesses and keep borrowed objects alive until completion.|join|Done|Returned"
    ]
  ],
  "data-races": [
    [
      "Two cashiers accidentally sell the same last ticket",
      "Cashier A|Shared stock|Cashier B",
      "Read|both see one ticket|A logic race occurs when the check and update are not one coordinated operation.|sees 1|1|sees 1",
      "Decide|both approve|The timing allows two decisions based on stale state.|Approve|1|Approve",
      "Fix|lock whole transaction|Protect check and decrement together; ordinary unsynchronized conflicting C++ accesses can be UB.|Approved|0|Rejected"
    ],
    [
      "Two workers take turns using a single key to a cash drawer",
      "Worker A|Mutex + balance|Worker B",
      "Lock|A enters|Only A owns the mutex; B waits.|Inside|Locked A;100|Waiting",
      "Update|A adds 10|A changes shared data and unlocks.|Done|Unlocked;110|Ready",
      "Lock|B adds 10|B sees the updated balance and releases the mutex.|Done|Unlocked;120|Done"
    ],
    [
      "A repair worker borrows the same key twice or stops waiting after a timeout",
      "Owner|Lock|Contender",
      "Reenter|recursive_mutex|The owner can acquire again; acquisitions must be balanced by releases.|A owns twice|Count 2|Waits",
      "Release|one unlock|The owner still holds the recursive mutex.|A owns once|Count 1|Waits",
      "Timed attempt|try_lock_for|A timed mutex is a separate tool allowing a contender to give up after a wait bound.|Other example|Timed mutex held|Timeout"
    ],
    [
      "Many students can read a noticeboard, but updates need exclusive access",
      "Reader A|Shared mutex|Reader B / writer",
      "Read|shared locks|Two readers hold shared access simultaneously.|Reading|Shared A,B|Reading",
      "Write waits|exclusive lock|A writer cannot enter while readers hold the lock.|Finishes|Shared B|Writer waits",
      "Write|readers leave|Writer takes exclusive ownership, updates, releases.|Done|Exclusive then free|Writer updates"
    ]
  ],
  "locks": [
    [
      "An automatic key holder returns a key when leaving a room",
      "Scope|lock_guard|Mutex",
      "Enter|construct guard|A named guard locks on construction.|Enter|Owns lock|Locked",
      "Work|protected access|The guard stays alive throughout the critical section.|Inside|Owns lock|Locked",
      "Exit|destructor|The guard unlocks automatically, including on unwinding.|Outside|Destroyed|Unlocked"
    ],
    [
      "A worker temporarily hands back a key while waiting for a delivery",
      "Worker|unique_lock|Mutex",
      "Acquire|unique_lock(m)|The wrapper tracks lock ownership.|Working|Owns|Locked",
      "Wait|cv.wait(lock, pred)|The waiting operation can release the mutex temporarily.|Sleeping|Not owned during wait|Unlocked",
      "Resume|reacquire|Before returning, the wait reacquires and rechecks the predicate.|Awake|Owns|Locked"
    ],
    [
      "Transfer money between two accounts without conflicting lock orders",
      "Account A|scoped_lock|Account B",
      "Request|lock both|The operation needs both mutexes to preserve the transfer invariant.|100|Acquire group|50",
      "Transfer|move 20|The locks protect both updates as one coordinated operation.|80|Both held|70",
      "Finish|guard destructs|Both acquired locks are released.|80|Released|70"
    ],
    [
      "Open a shared shop exactly once before customers enter",
      "Caller A|once_flag|Caller B",
      "Call|call_once|Both workers attempt initialization.|Requests|Not done|Requests",
      "Initialize|one successful call|One caller performs the work; failures may allow retry.|Loading|Running|Waits",
      "Publish|done|Returning callers observe successful initialization.|Continues|Complete|Continues"
    ]
  ],
  "communication": [
    [
      "A chef, a food counter, a waiter and a bell",
      "Waiter / consumer|Counter / mutex|Chef / producer",
      "Lock and check|queue empty|The waiter locks the shared queue and finds no food ready.|Running|Empty;Locked by consumer|Ready",
      "Sleep|cv.wait(lock,predicate)|The predicate is false; wait releases the mutex and blocks the consumer.|Waiting|Empty;Unlocked|Can acquire",
      "Cook and place|push order 42|The chef locks the same mutex and puts a job on the shared counter.|Waiting|42;Locked by producer|Adds job",
      "Ring bell|unlock; notify_one()|The producer unlocks, then sends a notification. The queue, not the bell, holds the work.|Eligible to wake|42;Unlocked|Notifies",
      "Wake and recheck|relock; !queue.empty()|The consumer reacquires the mutex and checks again; if false it keeps waiting.|Running|42;Locked by consumer|Continues",
      "Serve order|pop; unlock; process|Take the job while protected, unlock, and process it outside the critical section.|Processes 42|Empty;Unlocked|Continues"
    ],
    [
      "A parking garage has two available entry permits",
      "Available permits|Cars inside|Waiting car",
      "Start|2 permits|Each permit represents an available parking space.|2||",
      "Acquire|A and B enter|Two acquisitions consume the two permits; C must wait.|0|A;B|C",
      "Release|A leaves|A release lets C acquire an available permit; a binary semaphore can signal a single permit.|0|B;C|"
    ],
    [
      "A school trip waits once for attendance and repeatedly for checkpoints",
      "Latch|Travelers|Barrier",
      "Departure|count = 3|One-time latch opens when all three travelers count down.|3 → 0|A;B;C|",
      "Checkpoint 1|all arrive|Barrier waits until the current phase's arrivals are complete.|Open|A;B;C|Phase 1 complete",
      "Checkpoint 2|reuse barrier|The barrier starts another phase; the latch cannot reset.|Still open|A;B;C|Phase 2"
    ]
  ],
  "async": [
    [
      "Order a meal now or ask the chef to start only when you collect it",
      "Customer|Launch policy|Task",
      "Request|async callable|A future represents the result of a callable.|Has future|Policy|Pending",
      "Async|launch::async|Work can proceed asynchronously while the caller does other work.|Other work|Async|Cooking",
      "Deferred|launch::deferred|An eligible non-timed wait executes deferred work on the waiting thread.|get()|Deferred|Starts on get"
    ],
    [
      "Two displays read the same finished weather report",
      "Producer|Shared state|Consumers",
      "Start|future|Result or exception will be stored in shared state.|Computing|Pending|Wait",
      "Ready|set result|An ordinary future can retrieve its result once.|Done|42|future.get()",
      "Share|shared_future copies|Several holders can observe the same stored result repeatedly.|Done|42|Display A;Display B"
    ],
    [
      "A delivery service hands out a tracking receipt before the parcel arrives",
      "Producer|Shared state|Future",
      "Create|promise + future|The promise gives the producer a way to complete the shared state.|Promise|Pending|Future",
      "Fulfill|set_value(42)|Producer stores the result explicitly.|Done|42|Ready",
      "Packaged task|call wrapped work|A packaged_task stores callable results automatically when invoked; it starts no thread itself.|Callable executes|Result|get()"
    ]
  ],
  "atomics": [
    [
      "A ticket dispenser must increment its number once per customer",
      "Worker A|Atomic counter|Worker B",
      "Read|count=8|Atomic accesses operate indivisibly with respect to this object.|Expected 8|8|",
      "Change|B increments|Another atomic increment changes the value.|Expected 8|9|Incremented",
      "CAS|compare_exchange retry|A mismatch updates expected; retry with the new observation and desired value.|Expected 9|10 after success|Done"
    ],
    [
      "Publish a finished notice before raising the ready flag",
      "Writer|Atomic flag|Reader",
      "Prepare|payload = 42|Writer initializes ordinary data before publication.|Payload 42|false|Waiting",
      "Publish|store release|The release operation publishes preceding writes to a suitable acquire.|Written|true|",
      "Read|load acquire sees true|Reader can observe published data if no conflicting later writes.|Done|true|Reads 42"
    ],
    [
      "A coat rack slot changes hands and later looks identical",
      "Observer|Atomic slot|Other worker",
      "Snapshot|A version 1|Observer records a value before attempting an update.|A v1|A v1|",
      "Change|A → B → A|The value returns to A, hiding intervening changes from value-only checks.|Old A v1|A v3|Changed twice",
      "Detect|compare value + version|A suitable version tag can distinguish visits; reclamation still requires care.|A v1|A v3|Mismatch"
    ],
    [
      "Neighbors share one cache line even though their counters differ",
      "Core A|Cache line|Core B",
      "Place|A and B adjacent|Independent objects occupy one illustrative cache line.|Writes A|A;B|Writes B",
      "Contend|line ownership moves|Coherence traffic can slow simultaneous writes.|A|Line bounces|B",
      "Separate|different cache lines|Padding or local accumulation may reduce false sharing; measure actual hardware.|Line A|Separated|Line B"
    ]
  ],
  "coroutines": [
    [
      "Pause a recipe while waiting for the oven",
      "Caller|Coroutine frame|Awaitable",
      "Start|execute to await|Coroutine runs until a suspension point if the awaitable requires it.|Starts|Local state|Oven pending",
      "Suspend|co_await|Necessary state survives in the frame; no new thread is implied.|Other work|Saved state|Pending",
      "Resume|oven ready|Execution continues from suspension; co_yield can produce values and co_return completes.|Resumes|Continues|Ready"
    ],
    [
      "A backstage stage manager controls a performer's entrance and exit",
      "Caller|Promise type|Coroutine",
      "Create|get_return_object|The promise provides hooks linking frame and returned wrapper.|Receives wrapper|Constructed|Frame created",
      "Yield|yield_value|A generator promise can store a yielded value and request suspension.|Reads result|Value 7|Suspended",
      "Finish|final_suspend|Final suspension and cleanup follow the return type's protocol.|Owner|Completion|Final state"
    ],
    [
      "A bookmark lets you resume a story only while its notebook exists",
      "Owner wrapper|coroutine_handle|Frame",
      "Create|valid handle|A handle refers to an existing coroutine frame.|Owns frame|Valid|Suspended",
      "Resume|handle.resume()|Resume only a suitable suspended, noncompleted coroutine.|Owner|Valid|Executing",
      "Destroy|owner cleanup|Destroy an owned suspended frame once; borrowed objects must still be alive when used.|Ends|Invalid after destroy|Released"
    ]
  ],
  "build-systems": [
    [
      "A bakery recipe lists ingredients and dependencies for each product",
      "Sources|CMake target|Executable",
      "Describe|add_executable(app main.cpp)|A target records its source files.|main.cpp|app|",
      "Declare|compile features + library|Target requirements define language mode and dependencies.|main.cpp|cxx_std_20;math|",
      "Build|cmake --build|Generator backend compiles sources and links the target.|Objects|Dependencies resolved|app"
    ],
    [
      "A workshop rebuilds only the part you changed",
      "Changed file|Make / Ninja|Outputs",
      "Edit|math.cpp|Only one input changes.|math.cpp|Dependency check|main.o;math.o",
      "Compile|math.o|A correct dependency graph rebuilds the affected object.|math.cpp|Compile|new math.o",
      "Link|app|Reuse unchanged objects and relink the executable.| |Link|new app"
    ],
    [
      "Pack a tool into your suitcase or borrow it at the destination",
      "Library|Link / load|Executable",
      "Static|archive .a|Linker includes needed object code in the executable.|math.a|Static link|Code included",
      "Shared|.so|Executable records a shared dependency instead of embedding that library's code.|math.so|Dynamic dependency|Needs library",
      "Run|load compatible library|Runtime loader resolves needed shared libraries; static apps may still have other dependencies.|Installed .so|Resolve|Running"
    ]
  ],
  "debugging": [
    [
      "Pause a conveyor belt to inspect a misplaced parcel",
      "Program|Debugger|Observation",
      "Set|breakpoint|Choose a source location near the defect.|Running|break main|",
      "Pause|inspect variables|Debug symbols help map machine code to source.|Stopped|print index|index = 3",
      "Trace|bt / step|Inspect active frames and execution; optimization can affect visibility.|Stopped|Backtrace|Cause located"
    ],
    [
      "An inspector detects a worker stepping outside a marked floor area",
      "Program|Instrumentation|Report",
      "Build|ASan + UBSan|Instrument selected memory and undefined-behavior checks.|Source|Sanitizers enabled|",
      "Execute|out-of-bounds access|ASan can report many invalid accesses.|Invalid access|Check|Location",
      "Fix|re-run tests|UBSan also detects selected undefined operations; clean runs are not proof.|Corrected|Instrumented|Test result"
    ],
    [
      "Two employees edit one ledger and an auditor flags conflicting entries",
      "Threads|Tool|Finding",
      "Run|TSan build|ThreadSanitizer observes memory and synchronization operations.|A;B|Instrumented|",
      "Conflict|unsynchronized writes|TSan can flag many observed data races.|A writes;B writes|Report|Conflicting accesses",
      "Alternative|Valgrind Memcheck|Use a suitable separate tool for leaks or invalid memory accesses.|Native executable|Memcheck|Memory report"
    ]
  ],
  "performance": [
    [
      "A warehouse stores complete kits or separates all screws into one bin",
      "Records|Memory layout|Access",
      "AoS|x,y,m together|Each record stores all of its fields together.|Particle 0;1|x0;y0;m0;x1;y1;m1|",
      "SoA|group x values|Store each field in a separate array.|x array;y array;m array|x0;x1;x2|",
      "Scan|only x|SoA may reduce irrelevant memory traffic when processing just one field.|x values|Sequential access|Measure"
    ],
    [
      "A cashier predicts the usual payment method",
      "Branch inputs|Prediction|Processor",
      "Predict|mostly card|Predictable conditions may be guessed correctly by the CPU.|Card;card;card|Likely card|Continue",
      "Miss|unexpected cash|A wrong prediction can discard speculative work.|Cash|Miss|Recover",
      "Compare|real workload|Predictability and generated code affect cost; benchmark before changing branches.|Mixed inputs|Measure|Results"
    ],
    [
      "Choose a workshop's speed setting before comparing output",
      "Source|Compiler flags|Measurement",
      "Debug|-O0|Minimal optimization often helps source-level debugging.|Program|-O0|Debug build",
      "Release|-O2 / -O3|Compiler applies permitted transformations; faster is not guaranteed.|Same code|Optimized|Release build",
      "Measure|same inputs|Compare correct results and repeated timings with equivalent workloads.|Same input|Benchmark|Observed time"
    ],
    [
      "A doctor finds which part of a routine consumes the most time",
      "Workload|Profiler|Flame graph",
      "Record|perf record|Collect representative samples and call stacks.|Program running|Samples|",
      "Inspect|wide hot frame|Width indicates sampled weight, not a timeline.|Same workload|Aggregated stacks|Hot function",
      "Improve|measure again|Optimize a verified bottleneck and compare new measurements.|Updated code|Repeat profile|New results"
    ]
  ],
  "input-records": [
    [
      "A ticket kiosk rejects a partly valid platform number",
      "Input|from_chars|Validation",
      "Read|12x|The field contains digits followed by an unexpected letter.|12x||",
      "Convert|12, next points to x|Numeric prefix conversion can succeed without consuming the whole field.|12x|12;next=x|",
      "Reject|next != end|Full consumption and range checks prevent accepting incomplete data.| |Error check|Rejected"
    ],
    [
      "Read a whole address line before splitting it",
      "Input line|Delimiter|Parsed fields",
      "Read|North Gate,4|getline preserves spaces in the station name.|North Gate,4||",
      "Split|find comma|Locate delimiter, then validate each side.|North Gate,4|Comma|North Gate;4",
      "Reject|missing comma|Malformed rows must not update the record; quoted CSV needs a proper parser.|North Gate 4|Not found|Rejected"
    ],
    [
      "A shipping label carries a format version",
      "Writer|Stored record|Reader",
      "Write|version 1, id 7, count 3|Use defined field ordering rather than object memory bytes.|Fields|1 7 3|",
      "Read|version = 1|Reader recognizes the layout before parsing the remaining fields.| |Version 1|id 7;count 3",
      "Reject|unknown version|Reader must reject or migrate unsupported formats.| |Version 2|Unsupported"
    ]
  ],
  "inventory-service": [
    [
      "An ATM must never allow an invalid withdrawal",
      "Request|Invariant check|Balance",
      "Start|balance = 100|An invariant constrains valid account state.| |balance ≥ 0|100",
      "Reject|withdraw 120|Validate before committing a change.|120|Insufficient|100",
      "Accept|withdraw 40|A valid operation preserves the invariant.|40|Allowed|60"
    ],
    [
      "Two shoppers try to buy the last concert ticket",
      "Buyer A|Stock + transaction|Buyer B",
      "Check|stock = 1|Checking and decrementing must be one coordinated operation.|Requests|1|Requests",
      "Reserve|A holds lock|A validates and updates stock before releasing the lock.|Success|0|Waits",
      "Reject|B checks again|B sees zero; across processes use storage-level coordination.|Ticket|0|Sold out"
    ],
    [
      "Test a shop using a fake payment terminal",
      "Service|Repository contract|Test double",
      "Inject|interface|Business logic receives the dependency through a contract.|Checkout|charge()|Fake terminal",
      "Simulate|returns false|Fake yields controlled failure without external infrastructure.|Calls|false|Declines",
      "Verify|response|Check service output; real integration tests remain necessary.|Declined|Verified|Test passes"
    ]
  ],
  "interview-algorithms": [
    [
      "Find the first shelf with a price at least 12",
      "Sorted prices|Search interval|Candidate",
      "Start|[4,8,15,20]|Maintain half-open interval [first,last).|4;8;15;20|[0,4)|",
      "Compare|15 >= 12|Keep midpoint as candidate and search left.|Same prices|[0,2)|15",
      "Finish|index 2|8 is too small; final bound points at first qualifying value.| |[2,2)|15"
    ],
    [
      "Find the fewest moves through rooms connected by doors",
      "Frontier queue|Discovered rooms|Distance",
      "Start|room A|Mark A discovered and enqueue it.|A|A|A:0",
      "Expand|B and C|Discover both neighbors at distance 1 and enqueue once.|B;C|A;B;C|B:1;C:1",
      "Reach|room D|First discovery from the next layer gives shortest unweighted distance.|D|A;B;C;D|D:2"
    ],
    [
      "Keep the two most recently used tools on a workbench",
      "Access|Recency front → back|Eviction",
      "Load|A then B|Front is most recent, back least recent.|A;B|B;A|None",
      "Hit|A again|Move existing A to front using a list position.|A|A;B|None",
      "Miss|C|Capacity is full; evict B and insert C at front. Hash map indexes nodes.|C|C;A|B"
    ]
  ]
};
