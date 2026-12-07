export default {
  "threads": {
    programNote: "The photo stores four brightness values in one buffer. Each worker receives a name and a half-open range. job.change reads a pixel, applies your formula, clips the result to 0–255 and records the write under a lock. Both joins finish before main reads the image. Move the split, overlap the ranges or change the formula and compare the replay. Worker order may differ each time.",
    title: "Brightening a photo while the toolbar responds",
    setup: "Imagine clicking Brighten on a large photo and immediately trying to open the toolbar. If the UI thread adjusts every pixel before returning to the event loop, clicks have to wait. A worker is another path of execution inside the same running editor. The editor can give workers separate parts of the image and keep the UI available while they work. The miniature program below stands in for the UI by printing a toolbar message.",
    scenes: [
      {
        title: "Following two workers inside one editor process",
        steps: [
          ["Open the editor", "[10, 20, 30, 40]", "One process contains the editor’s code and an address space. On a typical desktop, main runs with its own stack and register state. Main owns the photo. Inside it, a vector keeps these four brightness values together in one dynamic buffer."],
          ["Launch worker A", "left half [0, 2)", "Constructing the first std::thread starts another execution path in this process. The worker has its own call stack and instruction position. Its start and end arguments are copied, while the captured reference leads back to the original photo. The image stays in one buffer."],
          ["Launch worker B", "right half [2, 4)", "The second worker receives a different index range. The scheduler can interleave runnable threads on one core or run them simultaneously on different cores. This animation shows one possible order. A worker could finish before the next one starts."],
          ["Do independent work", "10 → 20 and 30 → 40", "During this interval A changes pixel 0 and B changes pixel 2. Main can handle the toolbar because it does not read or resize the image during the edits. Each worker modifies distinct int elements. Sharing the address space alone does not make conflicting writes safe."],
          ["Wait for A", "20 → 30", "Main calls left.join(). If A is still working, main waits. A changes pixel 1 and returns. Its local loop variables end with the call. An OS or runtime may retain stack storage for reuse. B can keep running independently."],
          ["Wait for B", "40 → 50", "Main calls right.join(). B finishes its last pixel and returns. Successful joins make the workers’ writes visible to main. The vector remains alive because main still owns it."],
          ["Display the image", "[20, 30, 40, 50]", "Main can now read all four results. A real UI normally receives a completion event before displaying the new image so a long join does not block input. detach would give up the handle’s ability to join and would require a separate lifetime and completion design."],
        ],
      },
      {
        title: "Cancelling an export between image tiles",
        steps: [
          ["Start", "jthread + stop_token", "A photo export can take minutes. Use a jthread and let its function inspect the supplied stop token between tiles."],
          ["User cancels", "request_stop()", "The request changes shared stop state. It cannot interrupt arbitrary C++ instructions or instantly exit a blocking call."],
          ["Worker exits", "finish tile → check → return", "The worker sees the request at a checkpoint and exits normally. A joinable jthread requests stop and joins on destruction, so arrange for checkpoints to be reached promptly."],
        ],
      },
      {
        title: "Passing a range and a live image",
        steps: [
          ["Caller", "bounds 0 and 2", "The editor passes small boundary numbers by value. The worker needs a stable copy of which pixels to touch."],
          ["Worker stack", "first = 0, last = 2", "These ordinary function parameters belong to this invocation. The lambda’s reference capture gives access to the vector owned in main."],
          ["Lifetime", "join before destruction", "The vector and its elements must stay alive while the worker uses them. When passing a reference as a thread argument instead of capturing one, std::ref can express that intent."],
        ],
      },
    ],
  },
  "data-races": {
    programNote: "Each of two workers adds one exactly 1000 times. Both acquire the same mutex before changing total. Once both joins return, the counter must read 2000. The order in which individual updates happened can differ each run.",
    title: "Counting completed uploads",
    setup: "Two background uploaders finish files while the app displays a total. The operation “add one” can involve a read, arithmetic, and a write. Think about which steps another uploader could interrupt.",
    scenes: [
      {
        title: "Losing an update in a multi-step counter",
        steps: [
          ["Starting state", "atomic count = 10", "To model this timing bug with defined behavior, suppose the count is atomic but each worker performs a separate load and store to implement an increment."],
          ["Overlap", "A reads 10, B reads 10", "Each worker independently computes eleven. Both reads were valid and neither worker saw the other’s update."],
          ["Finish", "both store 11", "Two uploads completed but the counter advanced once. fetch_add or a mutex can fix this. Using an ordinary int concurrently here would introduce a C++ data race and undefined behavior."],
        ],
      },
      {
        title: "Serializing the whole increment",
        steps: [
          ["A acquires", "count = 10", "A holds the same mutex that protects every update of this counter."],
          ["B waits", "A writes 11", "B cannot enter the protected section until A releases the mutex."],
          ["B acquires", "reads 11 → writes 12", "Locking around the complete operation ensures B reads A’s update. The displayed total now reflects both completions."],
        ],
      },
      {
        title: "Keeping previews responsive",
        steps: [
          ["Lock busy", "uploader owns gate", "The preview could wait for the counter or keep showing its previous snapshot."],
          ["Timed attempt", "try_lock_for(5 ms)", "A timed mutex lets the preview request a bounded attempt, subject to scheduling. On failure the preview must skip access to the protected state."],
          ["Nested calls", "recursive owner only", "A recursive_mutex addresses a separate issue. The same owner may reacquire it through nested calls and must release it the same number of times."],
        ],
      },
      {
        title: "Displaying a read-mostly catalogue",
        steps: [
          ["Readers", "two previews open", "Both preview windows may acquire shared locks and inspect the catalogue together."],
          ["Writer requests", "exclusive ownership", "The updater needs exclusive access to change the catalogue. It must wait for current readers to release."],
          ["Publish", "writer unlocks", "Later readers can acquire the shared mutex and see the updated catalogue. Measure contention before choosing this design."],
        ],
      },
    ],
  },
  "locks": {
    programNote: "Treat left and right as seat or balance counts. The scoped_lock guards both while one unit moves from left to right. They finish at 4 and 1, and the sum stays five. The sample isolates the transfer in one caller.",
    title: "Moving a booking between two trains",
    setup: "A reservation desk must release a seat on one train and reserve another. The operation needs a clear lock lifetime even when validation fails or returns early.",
    scenes: [
      {
        title: "Guarding one seat map",
        steps: [
          ["Acquire", "lock_guard enters", "Construction locks the mutex protecting the seat map."],
          ["Validate", "seat already taken", "The booking function returns early without changing the map."],
          ["Exit", "guard unlocks", "Destruction releases the mutex automatically so the next request can enter."],
        ],
      },
      {
        title: "Releasing before a slow operation",
        steps: [
          ["Reserve", "unique_lock owns gate", "Hold the seat-map lock while checking and changing the chosen seat."],
          ["Unlock", "release before printing", "After the invariant is restored the unique_lock can explicitly release ownership."],
          ["Receipt", "printer may take time", "Other bookings can now proceed while the printer works. Recheck protected state after any later relock."],
        ],
      },
      {
        title: "Transferring between maps",
        steps: [
          ["Two requests", "A → B and B → A", "Opposite requests could deadlock if each independently held its source lock and waited for the destination."],
          ["Acquire together", "scoped_lock(A, B)", "Give both distinct mutexes to the multi-lock operation so it can coordinate acquisition."],
          ["Commit", "update both then release", "Once the guard owns both locks the operation can update both seat maps. Both unlock when it leaves scope."],
        ],
      },
      {
        title: "Loading fares once",
        steps: [
          ["First request", "call_once(flag, load)", "A caller starts loading the fare table under the shared once_flag."],
          ["Other requests", "wait for initialization", "Concurrent calls that share the flag coordinate on the same initialization attempt."],
          ["Ready", "reuse fare table", "After a successful call later callers see the initialized table. If loading throws, another call may retry."],
        ],
      },
    ],
  },
  "communication": {
    programNote: "If the producer sets ready before the wait starts, the predicate is already true. If it runs later, the wait releases the mutex and sleeps until it can recheck. In either order the consumer eventually prints “Data is ready”.",
    title: "Waking a thumbnail worker",
    setup: "An image import queue is often empty. Keeping a worker awake to check it wastes CPU time. Give the worker a way to sleep and a reliable condition to check when it wakes.",
    scenes: [
      {
        title: "Waiting for a queued image",
        steps: [
          ["Empty queue", "wait(lock, hasWork)", "The worker tests the predicate while holding the mutex. If false, wait releases the lock and blocks as one coordinated operation."],
          ["Producer", "enqueue → notify", "The producer adds an image under that same mutex and sends a notification. The queue retains the fact that work exists."],
          ["Worker", "relock → test → pop", "The awakened worker checks the predicate again. If another worker took the item or a wakeup was spurious, it waits again."],
        ],
      },
      {
        title: "Limiting simultaneous decodes",
        steps: [
          ["Capacity", "2 permits", "A counting semaphore models two available decoder slots."],
          ["Acquire", "2 → 1 → 0", "Two workers take permits. A third worker has to wait while no permit is available."],
          ["Release", "a slot opens", "A completed worker returns a permit. A binary semaphore can instead signal a one-at-a-time handoff."],
        ],
      },
      {
        title: "Coordinating processing phases",
        steps: [
          ["Startup", "latch count = 3", "Three setup tasks each complete once. The last count_down releases the waiting importer."],
          ["First image pass", "workers arrive at barrier", "In a phased image algorithm, every worker must finish its current region before the next pass starts."],
          ["Next pass", "barrier reusable", "The barrier starts another phase for the same team. A latch is a one-shot countdown."],
        ],
      },
    ],
  },
  "async": {
    programNote: "The asynchronous calculation puts 42 into a future. Independently the promise supplies 8 to shared state. Each get reads its corresponding result, which is why the printed numbers differ.",
    title: "Fetching an album cover",
    setup: "The music player wants to start fetching artwork, draw the rest of the album page, then retrieve either the cover or an error. A future describes how the result travels back.",
    scenes: [
      {
        title: "Choosing when work begins",
        steps: [
          ["Request", "async(fetchCover)", "Without an explicit policy, the implementation may choose between asynchronous and deferred execution."],
          ["Async policy", "fetch can run alongside UI", "launch::async schedules the work asynchronously. Keep the future while doing independent work."],
          ["Deferred policy", "get() starts fetch", "With launch::deferred the first eligible wait executes the callable on the waiting thread. Calling get on the UI could stall it."],
        ],
      },
      {
        title: "Sharing a finished cover",
        steps: [
          ["Producer", "one shared result state", "The fetch can store an image or an exception in the asynchronous shared state."],
          ["One consumer", "future.get()", "An ordinary future retrieves the result once. If several views need access, convert to a shared_future first."],
          ["Two views", "shared_future copies", "Both views can observe the result. A mutable object referenced by the result can still require separate synchronization."],
        ],
      },
      {
        title: "Connecting a callback to a future",
        steps: [
          ["Before request", "get_future()", "A promise creates the path through which the player will receive a result from a later callback."],
          ["Callback", "set_value(cover)", "The networking callback fulfills the promise or records an exception on failure."],
          ["Consumer", "get() receives cover", "A packaged_task wraps a callable and records its result automatically when invoked. Supplying these objects alone starts no thread."],
        ],
      },
    ],
  },
  "atomics": {
    programNote: "The producer writes the ordinary payload before its release store to ready. When the acquire load sees true, the consumer can read the published 42. No other thread rewrites this payload in the example.",
    title: "Publishing a decoded video frame",
    setup: "One thread prepares pixels while another presents a frame. A small atomic flag can announce readiness, but the protocol must also make the pixel writes visible and keep the storage alive.",
    scenes: [
      {
        title: "Reserving the next sequence number",
        steps: [
          ["Attempt", "expected 8 → want 9", "A producer uses compare_exchange to update a sequence counter only while it has the observed value."],
          ["Interference", "current = 9", "Another producer won first. A failed comparison updates expected to the actual current value."],
          ["Retry", "expected 9 → want 10", "Recompute the desired value and retry. The weak operation can also fail spuriously, so a loop is normal."],
        ],
      },
      {
        title: "Publishing ordinary pixel data",
        steps: [
          ["Write", "result = 42", "The producer completes the ordinary payload write before announcing readiness."],
          ["Release", "ready.store(true)", "Release ordering allows a matching acquire observation of this publication to establish synchronization."],
          ["Acquire", "read true → read 42", "When the consumer reads this published true with acquire, it may safely read the preceding payload. A relaxed flag alone does not establish that ordering."],
        ],
      },
      {
        title: "Spotting the ABA sequence",
        steps: [
          ["Snapshot", "head = slot A", "A worker remembers the head of a reusable free list before it updates the list."],
          ["Interleave", "A → B → A", "Another worker removes and returns entries. The same address is visible again even though the list history has changed."],
          ["Check history", "address plus version", "A comparison based only on address can miss the change. Versioning and safe object reclamation address different parts of the design."],
        ],
      },
      {
        title: "Separating frequently written counters",
        steps: [
          ["Layout", "counters share one line", "Two workers update different atomic counters that happen to occupy the same cache line."],
          ["Traffic", "core 1 ↔ core 2", "Repeated writes can bounce ownership of that line between caches even though the two logical counters are independent."],
          ["Measure", "separate hot counters", "Try separating the hot objects using a target-appropriate layout and measure throughput. Cache line size and observed cost are platform dependent."],
        ],
      },
    ],
  },
  "coroutines": {
    programNote: "The first resume prints “before suspension” and pauses inside pulse. The second resumes after the await and prints “after resumption”. Final suspension leaves the frame available for the wrapper to destroy.",
    title: "Pausing a streaming parser",
    setup: "A network message may arrive in pieces. A coroutine can remember its parsing position while waiting for the next piece, letting the caller do other work in the meantime.",
    scenes: [
      {
        title: "Suspending a partial parse",
        steps: [
          ["Input", "header received", "The parser has local state such as a byte offset and partial message length."],
          ["Await", "more bytes needed", "An awaiter can suspend the coroutine. The frame retains local values needed after resumption."],
          ["Resume", "continue at saved position", "The coroutine may co_yield a complete record or co_return a final result. Its resumption need not create a new thread."],
        ],
      },
      {
        title: "Defining a parser’s promise",
        steps: [
          ["Create", "construct promise_type", "The coroutine machinery uses the promise to connect the function body to its return object."],
          ["Begin", "initial_suspend", "This hook helps choose whether the parser starts immediately or lets the caller resume it later."],
          ["Finish", "result and final_suspend", "The promise handles returned values or exceptions and final suspension according to the chosen ownership protocol."],
        ],
      },
      {
        title: "Owning a suspended frame",
        steps: [
          ["Return object", "holds handle", "A parser wrapper can own the coroutine handle and make copying that ownership impossible."],
          ["Next chunk", "resume suspended frame", "Resuming a suspended, unfinished coroutine continues its body. The owner must avoid resuming a finished or destroyed frame."],
          ["Close stream", "destroy frame once", "For this final-suspending design the owning wrapper destroys the frame when done. Borrowed input buffers also need a valid lifetime across suspension."],
        ],
      },
    ],
  },
  "build-systems": {
    programNote: "The commented lines describe the CMake target that would compile main.cpp in a native project. Run executes the already-built C++ example in your browser and prints the target’s message. The build graph walkthrough explains which earlier steps produced it.",
    title: "Rebuilding one part of a navigation app",
    setup: "Changing a route calculation should rebuild the affected code and relink the app. The build description tells the tools exactly which products depend on that change.",
    scenes: [
      {
        title: "Describing a target",
        steps: [
          ["Sources", "route.cpp", "Add the routing code to a library target and the screen code to an executable in CMakeLists.txt."],
          ["Dependency", "app links route", "target_link_libraries records which library the executable needs."],
          ["Requirements", "PUBLIC includes propagate", "Publish interface requirements needed by consumers. Keep implementation-only flags private to the target."],
        ],
      },
      {
        title: "Rebuilding after an edit",
        steps: [
          ["Change", "route.cpp updated", "The saved source is newer than its previous compiled output."],
          ["Graph", "Ninja rebuilds route.o", "CMake can generate a Ninja or Make graph. The executor uses dependencies to skip unaffected work."],
          ["Link", "refreshed executable", "Downstream products rebuild as required by the graph. A shared header edit can affect several translation units."],
        ],
      },
      {
        title: "Choosing library delivery",
        steps: [
          ["Archive", "route.a", "A static link can pull needed object code into the executable. Shipping a fix typically means relinking the consumer."],
          ["Shared object", "route.so", "On a typical Linux deployment the executable can depend on a separately loaded shared library."],
          ["Run", "compatible library required", "A shared-library update must preserve the contract the executable expects. Windows uses its own DLL and import-library conventions."],
        ],
      },
    ],
  },
  "debugging": {
    programNote: "A three-element array has valid indices 0, 1, and 2. at(3) checks the index and throws, so the handler prints a clear bounds message. This example exercises a standard checked operation. A native sanitizer build is a separate way to inspect other memory errors.",
    title: "Finding a missing reading in a weather app",
    setup: "A dashboard sometimes drops the last station reading. Start from a repeatable input, observe the failure, then choose a tool that can test your explanation.",
    scenes: [
      {
        title: "Stopping at the missing item",
        steps: [
          ["Reproduce", "three station records", "Use the same small input on two runs so changes in observations are meaningful."],
          ["Breakpoint", "stop at updateStation", "In GDB or LLDB inspect the current index, collection size, and call stack."],
          ["Evidence", "index equals size", "A zero-based index equal to the size is one past the last element. Fix the bounds and replay this input."],
        ],
      },
      {
        title: "Choosing an instrumentation build",
        steps: [
          ["Memory symptom", "stale sample pointer", "AddressSanitizer can report many invalid accesses, including some uses of released storage."],
          ["Arithmetic symptom", "signed overflow", "UndefinedBehaviorSanitizer can instrument selected undefined operations and report where they executed."],
          ["Rerun", "exercise affected path", "Build with the suitable flags, reproduce the problem, and check the corrected behavior. A quiet run only covers paths exercised."],
        ],
      },
      {
        title: "Tracing an intermittent failure",
        steps: [
          ["Concurrent path", "two station writers", "ThreadSanitizer on supported native targets can report conflicting accesses and show the two relevant call stacks."],
          ["Memory path", "uninitialized reading", "Valgrind Memcheck can track many uninitialized-value uses and invalid accesses in native programs."],
          ["Verify", "stress original workload", "Repair the reported cause and test the original symptom again with representative scheduling and inputs."],
        ],
      },
    ],
  },
  "performance": {
    programNote: "The loop reads only the x array and adds 2 + 4 + 8 + 16 to get 30. It illustrates the access pattern that a layout change could help. To compare speed, benchmark both layouts on representative input sizes.",
    title: "Speeding up a location dashboard",
    setup: "A map repeatedly scans the x coordinates of many points. The arithmetic is simple. Time may go into moving unused fields through the cache, so measure how data is arranged and accessed.",
    scenes: [
      {
        title: "Scanning just one field",
        steps: [
          ["Array of structs", "x0 y0 x1 y1", "A loop that reads only x touches cache lines also containing y values."],
          ["Struct of arrays", "x0 x1 x2 x3", "Storing x values together can let one cache line serve more useful reads for this particular loop."],
          ["Compare", "same sum, timed scans", "Both layouts should produce the same sum. Other workloads that read x and y together may prefer a different layout."],
        ],
      },
      {
        title: "Predicting a common path",
        steps: [
          ["Workload", "most points on screen", "A branch that usually takes the same direction may be predicted accurately."],
          ["Change input", "mixed visibility", "With a less predictable sequence the processor can discard speculative work after a wrong prediction."],
          ["Benchmark", "use real distribution", "Measure with the kind of points actual map users see. A conveniently sorted test set can hide the cost."],
        ],
      },
      {
        title: "Selecting build flags",
        steps: [
          ["Baseline", "release build with -O2", "Record the compiler, flags, workload, and timing before comparing alternatives."],
          ["Experiment", "rebuild with -O3", "Additional optimizations can change code size and speed. Verify results and compare on the same target."],
          ["Distribute", "choose CPU baseline", "-march=native may emit instructions missing from another user’s CPU. Choose an appropriate distribution target."],
        ],
      },
      {
        title: "Reading a profile",
        steps: [
          ["Capture", "sample a slow pan", "Run the optimized build on representative map data and collect native samples, for example with perf."],
          ["Inspect", "wide frame in drawPoints", "A wide flamegraph frame accounts for a large share of samples, including descendants. Its width alone does not explain the bottleneck."],
          ["Test", "change hot path and resample", "Compare user-visible pan time as well as sample shares to see whether the optimization helped."],
        ],
      },
    ],
  },
};
