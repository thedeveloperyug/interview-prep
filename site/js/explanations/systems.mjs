// Beginner explanations and worked examples; concept names match the curriculum.
export const systemsExplanations = {
  "threads": [
    [
      "std::thread, join and detach",
      "A process is a running program, and a thread is a sequence of execution within that process. Threads can run concurrently and share process memory, so they can perform background work while another thread handles user input. std::thread represents a worker thread that must be joined or detached before its owning thread object is destroyed.",
      "std::thread worker([] { /* compute result */ }); starts a worker. worker.join() blocks the caller until that worker finishes; the worker's completed writes are synchronized with the successful join. detach() lets it run independently, so captured local references may become dangerous if their scope ends."
    ],
    [
      "std::jthread and stop_token",
      "std::jthread, introduced in C++20, is a thread owner with automatic joining and cooperative stop support. Its stop_token communicates a request to finish; the worker decides how and when to respond. A stop request does not forcibly kill a thread.",
      "A background worker can accept std::stop_token token and loop while !token.stop_requested(). Calling request_stop() asks it to exit. A worker stuck in an unrelated blocking operation may still delay joining, so design a way to wake it during shutdown."
    ],
    [
      "Passing arguments",
      "Thread arguments need special lifetime care because the new thread may run after the caller's current function returns. The thread constructor generally stores its own copies or moved values. A reference is an explicit borrow, not an automatic lifetime extension.",
      "std::thread t(process, data) usually copies or moves data into thread storage. If process needs int&, use std::ref(value) and ensure value remains alive until the thread finishes, for example by joining before leaving its scope. Synchronize any concurrent conflicting accesses."
    ]
  ],
  "data-races": [
    [
      "Data race and race condition",
      "A data race occurs when threads perform conflicting actions on the same memory location, such as a write and a read, without required synchronization and at least one action is non-atomic. C++ gives such a program undefined behavior. A race condition is a wider logic problem where the outcome depends on the order of events, even if individual operations are synchronized.",
      "Two threads running ++counter on an ordinary int may interfere because increment includes reading, modifying and writing. Protect it with a mutex or use an atomic increment. Even an atomic check of seats followed by a separate atomic decrement can still oversell unless the whole decision is coordinated."
    ],
    [
      "std::mutex",
      "A mutex is a mutual exclusion mechanism: only one thread can own an ordinary mutex at a time. A critical section is code that must not run concurrently with other conflicting accesses. Threads acquire the same mutex before accessing the protected shared state and release it afterward.",
      "If two workers update one balance, each can use std::lock_guard<std::mutex> lock(gate); before updating it. The second worker waits until the first releases the lock. Protect readers too when they conflict with writes; locking only one writer is insufficient."
    ],
    [
      "recursive_mutex and timed_mutex",
      "A recursive mutex permits its current owner to lock it again, keeping an ownership count. A timed mutex supports attempts that give up after a specified duration or deadline rather than waiting indefinitely. These solve different problems and are not automatic fixes for poor lock ordering.",
      "A recursive function that takes the same recursive_mutex on each call must release every acquisition. A timed_mutex can use try_lock_for to attempt access before reporting a timeout. Prefer a nonrecursive design with a clear ownership rule where possible."
    ],
    [
      "std::shared_mutex",
      "A shared mutex distinguishes shared access from exclusive access. Several readers may hold shared locks together, but a writer needs exclusive ownership and cannot coexist with those readers. It is useful when reads are frequent and writes are less common.",
      "A configuration cache can use std::shared_lock for lookups and std::unique_lock for updates on the same shared_mutex. Do not assume fairness or starvation freedom; compare performance with a normal mutex for the actual workload."
    ]
  ],
  "locks": [
    [
      "std::lock_guard",
      "std::lock_guard is an RAII owner for a mutex lock. Creating the guard locks the mutex (unless adopting an already-held lock), and destroying the guard unlocks it. A named guard tied to the critical section makes cleanup automatic.",
      "Write { std::lock_guard<std::mutex> guard(m); ++counter; } to protect the increment. The closing brace unlocks m, including when an exception leaves the block. An unnamed temporary guard can unlock immediately at the end of the statement."
    ],
    [
      "std::unique_lock",
      "std::unique_lock owns a mutex lock but offers more control than lock_guard. It can be moved, constructed without immediately locking, unlocked temporarily, and locked again. It tracks whether it currently owns the mutex.",
      "A consumer uses std::unique_lock<std::mutex> lock(m) before cv.wait(lock, predicate). wait needs a wrapper that can release m while sleeping and reacquire it before returning. For a simple fixed critical section, lock_guard is often sufficient."
    ],
    [
      "std::scoped_lock",
      "std::scoped_lock is an RAII wrapper introduced in C++17 that can lock one or more mutexes. When given several mutexes, it uses a deadlock-avoidance algorithm to acquire them as a group. Its destructor releases the acquired locks.",
      "Transferring money between accounts may require both account mutexes. std::scoped_lock guard(aMutex, bMutex); protects the two balances together. This does not prevent every possible deadlock if other code acquires locks inconsistently or calls unknown code while holding them."
    ],
    [
      "std::call_once and std::once_flag",
      "std::call_once coordinates one-time initialization among several threads using a shared std::once_flag. One successful call executes the initialization, while other callers observe its completion. If initialization throws, the flag allows another attempt.",
      "Several worker threads may call std::call_once(flag, loadConfiguration). Only one successful initialization runs. For a simple shared object, a function-local static with thread-safe initialization may be an even simpler alternative."
    ]
  ],
  "communication": [
    [
      "std::condition_variable",
      "A condition variable allows a thread to sleep until another thread signals that shared state may have changed. It works with a mutex that protects that state and a predicate that answers whether the thread can proceed. Waiting temporarily unlocks the mutex, so another thread can update the state instead of being blocked by the sleeping thread.",
      "Imagine a producer adding a job to an empty queue. The consumer holds a unique_lock and calls cv.wait(lock, [&] { return !queue.empty(); });. While it waits, the producer locks the same mutex, adds a job, unlocks and calls notify_one(). The consumer reacquires the mutex, checks the queue again and only then removes a job. A notification alone is not stored like a queue item; the predicate handles early notifications and spurious wakeups."
    ],
    [
      "Counting and binary semaphores",
      "A semaphore maintains a count of available permits. acquire() consumes a permit, blocking when none is available; release() adds permits and may wake waiting threads. A binary semaphore is a counting semaphore with a least maximum value of one and is commonly used as a single-permit signal. Unlike a mutex, a semaphore need not be released by the same thread that acquired a permit.",
      "A pool with three reusable connections can start with three permits. Each worker acquires a permit before taking a connection and releases it when finished, while separate synchronization protects the pool's data as needed. A binary semaphore initialized to zero can let a producer release a permit and a consumer acquire it later, even if the release happens before the wait. Maintain the permitted count."
    ],
    [
      "std::latch and std::barrier",
      "A latch and a barrier allow threads to wait until a group has reached a coordination point. A latch is a one-time countdown: once the count reaches zero, waiters can proceed and the latch cannot be reset. A barrier is reusable: participating threads arrive at the end of each phase and proceed when that phase completes. Both were introduced in C++20.",
      "For startup, std::latch ready(3) lets three workers count_down after initialization, while the main thread waits until all are ready. For an image processed in repeated passes, std::barrier sync(3) lets three workers call arrive_and_wait at the end of every pass before any starts the next one. A condition variable is more suitable when progress depends on a changing condition such as a nonempty queue."
    ]
  ],
  "async": [
    [
      "std::async and launch policy",
      "std::async creates a shared state for a callable's result and returns a future that can later retrieve it. The launch policy determines whether the callable runs asynchronously or is deferred until a suitable wait. Without an explicit policy, do not assume it starts a separate worker immediately.",
      "auto f = std::async(std::launch::async, [] { return 6*7; }); requests asynchronous execution. The caller can perform other work before f.get() obtains 42. With std::launch::deferred, the callable instead executes on the thread performing the first eligible non-timed wait."
    ],
    [
      "future and shared_future",
      "A future is a handle to a result or exception that may not yet be available. get() waits when necessary and normally consumes an ordinary std::future's shared-state association. shared_future provides copyable handles to the same state and permits repeated retrieval.",
      "A calculation can return a future<int> whose get() returns 42 or rethrows the worker's stored exception. If several consumers need the same result, use f.share() to create a shared_future. An async-created state's last relevant handle may block when released, so discarding futures is not always fire-and-forget."
    ],
    [
      "promise and packaged_task",
      "A promise lets a producer explicitly fulfill a shared state with a value or exception. A packaged_task wraps a callable and makes its eventual return value or exception available through a future. Neither facility chooses a thread or starts execution on its own.",
      "Create std::promise<int> p, obtain auto f = p.get_future(), and call p.set_value(7) from the producer. A packaged_task<int()> can wrap a computation, be submitted to an existing worker, and fulfill its future when that worker invokes it."
    ]
  ],
  "atomics": [
    [
      "std::atomic and compare-and-swap",
      "An atomic object supports operations that are indivisible with respect to other atomic accesses to that object. Read-modify-write operations such as fetch_add and compare_exchange combine reading and updating without a separate intervening atomic operation. Lock-free implementation is a separate property.",
      "std::atomic<int> count{0}; count.fetch_add(1); safely increments that atomic counter from multiple threads. With compare_exchange_weak(expected, desired), a failed comparison updates expected to the observed value; retry loops must handle both contention and permitted spurious failure."
    ],
    [
      "Memory ordering",
      "Memory ordering specifies how atomic operations interact with other memory operations across threads. Relaxed operations preserve atomicity for the atomic object but do not by themselves publish unrelated writes. Release and acquire can establish synchronization when the acquire observes the appropriate release; sequential consistency adds a stronger ordering model.",
      "A producer writes ordinary data and then ready.store(true, std::memory_order_release). A consumer that observes true with ready.load(std::memory_order_acquire) can read that published data if no later conflicting writes occur. Use the default sequentially consistent ordering unless a weaker order has a clear correctness argument."
    ],
    [
      "ABA and lock-free algorithms",
      "Lock-free algorithms aim to guarantee system-wide progress even when some threads are delayed; they do not guarantee every individual operation finishes quickly. ABA describes a value changing from A to B and back to A, making a later equality check miss the intervening change. Memory reclamation adds another challenge.",
      "In a lock-free stack, a node address might be removed, reused and then observed again as the same pointer value. A compare-exchange may succeed despite the stack having changed. Tagged values, hazard pointers or epoch-based reclamation can address particular issues when designed correctly."
    ],
    [
      "Cache coherence and false sharing",
      "Processors commonly cache data in fixed-size cache lines and use coherence mechanisms to keep copies consistent. False sharing occurs when threads modify distinct objects located on the same cache line, causing costly coherence traffic despite the objects being logically independent.",
      "Two worker counters stored next to each other may update separate atomic ints yet contend on one cache line. Separating frequently written per-thread counters or aggregating updates locally can reduce the traffic. Measure with profiling rather than assuming every adjacent pair suffers false sharing."
    ]
  ],
  "coroutines": [
    [
      "co_await, co_yield and co_return",
      "A coroutine is a function whose execution can suspend and resume while preserving state needed across suspension. co_await can suspend while awaiting an operation, co_yield produces a value through the coroutine's promise, and co_return completes the coroutine. Coroutines do not automatically create threads.",
      "A generator can co_yield 1 and then co_yield 2; the caller resumes it to request each value. An async task might co_await a network operation and let an event loop resume it when ready. The return type and awaitable determine the precise behavior."
    ],
    [
      "Promise type",
      "The coroutine's promise type is part of the protocol between the coroutine body and its return object. It defines how results, exceptions, initial suspension, final suspension and other hooks are handled. It is unrelated to std::promise unless a design explicitly connects them.",
      "A generator promise can implement yield_value to store the next produced value and return a suspension object. get_return_object gives the caller a generator wrapper. An unhandled_exception hook defines what happens if the coroutine body throws."
    ],
    [
      "Coroutine handles and lifetime",
      "A suspended coroutine has a frame containing state that must survive suspension, and a coroutine_handle can refer to that frame. A handle is not automatically an owning smart pointer. The surrounding coroutine type must define who resumes or destroys the frame and when.",
      "A generator wrapper may own its handle, resume it to produce values and destroy a suspended frame in its destructor. Resuming a completed coroutine or destroying an invalid or already destroyed frame is unsafe. Borrowed parameters can dangle while a coroutine is suspended."
    ]
  ],
  "build-systems": [
    [
      "CMake targets and CMakeLists.txt",
      "CMake describes how to build a project using targets and their requirements rather than hard-coding every compiler command. A target can be an executable or library with source files, include paths, compile features and dependencies. CMake generates build files for a selected backend.",
      "A CMakeLists.txt can use add_executable(app main.cpp), target_compile_features(app PRIVATE cxx_std_20), and target_link_libraries(app PRIVATE mathlib). Configure with cmake -S . -B build, then build with cmake --build build. PUBLIC and PRIVATE dependencies affect which requirements consumers inherit."
    ],
    [
      "Make and Ninja",
      "Make and Ninja execute build rules and rebuild outputs when inputs change. They use dependency information to avoid repeating work that is already up to date. CMake can generate rules for either backend, and both can run independent build jobs concurrently.",
      "After editing only math.cpp, a correctly configured build can recompile its object and relink the executable without recompiling unrelated files. Ninja often provides efficient dependency execution, while Make is widely used and can also run parallel jobs."
    ],
    [
      "Static and shared linking",
      "A static library is typically an archive of object files that the linker uses to build a program. A shared library is typically loaded as a separate binary dependency at runtime, with symbols resolved according to the platform's linking and loading rules. Deployment and ABI compatibility differ between the two approaches.",
      "An application linked with a static math library may carry the needed compiled code in its executable. With a shared math library, the appropriate compatible library must be available when the application loads it. Static linkage does not guarantee the program has no other runtime dependencies."
    ]
  ],
  "debugging": [
    [
      "GDB and LLDB",
      "GDB and LLDB are debuggers that let you pause a running program, inspect variables and stack frames, and step through source instructions. Debug symbols connect machine code to source locations; optimization can make some variables unavailable or stepping less intuitive.",
      "Build with -g and a suitable debugging optimization level. In GDB, break main, run, next, print variable and bt let you inspect the program and its call stack. Use a small reproducible failing input instead of stepping through unrelated code."
    ],
    [
      "ASan and UBSan",
      "AddressSanitizer instruments code to detect many memory-access errors, including out-of-bounds access and use-after-free. UndefinedBehaviorSanitizer checks selected operations that violate C++ rules. They can report bugs close to their cause but cannot prove that a program is correct.",
      "Compile and link a test build with -fsanitize=address,undefined -g using a compatible compiler. A heap buffer overrun may produce an ASan report with allocation and access locations. UBSan can report selected signed-overflow or invalid-shift cases. Run meaningful tests to exercise the affected paths."
    ],
    [
      "TSan and Valgrind",
      "ThreadSanitizer instruments memory and synchronization operations to identify many data races. Valgrind provides runtime analysis tools such as Memcheck for invalid memory access and leaks on supported platforms. They have different coverage, overhead and environment requirements.",
      "Use a separate -fsanitize=thread build to investigate concurrent writes to a shared variable. Memcheck can investigate leaks in a compatible native executable. A clean run only covers observed paths; do not combine TSan with ASan in a single incompatible sanitizer build."
    ]
  ],
  "performance": [
    [
      "Locality and SoA versus AoS",
      "Locality describes how effectively code reuses nearby or recently accessed memory. Array of Structures (AoS) stores complete records next to one another; Structure of Arrays (SoA) groups corresponding fields into separate arrays. Access patterns determine which organization is better.",
      "For millions of particles, AoS stores x, y and mass together per particle. SoA stores all x values in one vector, all y values in another and so on. If a loop only reads x, SoA may reduce unnecessary data movement; if it uses every field, AoS may be suitable."
    ],
    [
      "Branch prediction",
      "Modern processors predict which direction conditional branches will take to keep instruction pipelines busy. An incorrect prediction can require discarding speculative work and restarting with the correct path. Predictability and compiler-generated code matter more than the number of if statements alone.",
      "A loop with a nearly always true condition may be easier to predict than one with random true/false outcomes. Before replacing a branch with arithmetic, benchmark representative input and check that the transformation preserves correctness and does not increase other costs."
    ],
    [
      "Optimization flags",
      "Optimization flags control which transformations a compiler may apply, subject to language and flag-specific rules. Common GCC and Clang levels such as -O0, -O2 and -O3 trade compilation effort, debugging convenience and runtime performance. Some flags change assumptions or floating-point semantics.",
      "Use -O2 for a representative release benchmark and compare against -O3 if performance matters. Keep the workload and other settings consistent; -O3 is not always faster. An optimized build exposing undefined behavior is not proof of a compiler bug."
    ],
    [
      "perf and flamegraphs",
      "Profiling measures where a program actually spends time or other resources. Linux perf can sample execution and collect supported hardware or software counters. A flame graph visualizes aggregated call stacks, where wider frames represent more sampled weight rather than a chronological timeline.",
      "Record a representative workload with perf record -g and inspect perf report; use suitable symbols and call-stack collection settings. A wide parsing frame may identify a hot path to investigate. Compare before and after measurements rather than optimizing code solely because it looks expensive."
    ]
  ]
};
