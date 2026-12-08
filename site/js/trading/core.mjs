export const coreAreas = [
  {
    id: 'lifetime',
    title: 'Memory management & lifetime',
    icon: 'layers',
    blurb: 'Give each price update storage with a clear owner and a predictable release point.',
    problem:
      'A feed handler receives a burst of prices every few milliseconds. If a fresh heap allocation is needed for every update, its slowest message may wait on allocator metadata or a new page. Decide who owns each byte and how long it has to survive.',
    parts: [
      [
        'Stack, heap and RAII',
        'A small automatic object commonly lives in a stack frame, or entirely in registers. Reserving a frame is usually inexpensive. Dynamic storage supports growing data and independent lifetimes but introduces allocation and locality costs. RAII ties resource release to destruction, including an early return or exception. Large automatic buffers can exhaust a thread’s stack.',
      ],
      [
        'Arena versus pool',
        'A monotonic arena advances through a preallocated block. Destroy all live objects before releasing the arena as a group. A fixed-size pool instead recycles individual free slots. Reserve capacity before processing the burst. In the example a null upstream resource makes exhaustion explicit through bad_alloc.',
      ],
      [
        'Unique versus shared',
        'A unique_ptr transfers exclusive responsibility by moving and commonly occupies one pointer with a stateless deleter. Stateful deleters can add bytes. A shared_ptr also refers to a control block with strong and weak ownership counts. Implementations usually update shared counts atomically. Concurrent copies can contend on one cache line. The pointed-to object still needs its own synchronization. make_shared commonly co-allocates object and control block.',
      ],
    ],
    note: 'Change the second snapshot copy or the reserve size. Watch the owner count, or observe what happens when the arena runs out of storage.',
    question: 'Why preallocate storage when new usually seems fast in a small benchmark?',
    answer:
      'Typical allocation time hides rare allocator contention, growth and page faults. Move the allocation into setup, establish a capacity and define how overflow is handled. Check tail latency under realistic bursts.',
    links: [
      ['Stack frames', 'memory-layout/2'],
      ['Free store', 'memory-layout/3'],
      ['RAII', 'raii/1'],
      ['Unique ownership', 'smart-pointers/1'],
      ['Shared ownership', 'smart-pointers/2'],
      ['Pools and arenas', 'allocators/3'],
    ],
  },
  {
    id: 'dispatch-types',
    title: 'Object model & polymorphism',
    icon: 'branch',
    blurb: 'Choose how a price request finds its implementation.',
    problem:
      'A price screen can read from a live feed or yesterday’s recording. The caller wants one read operation, but the choice of provider might be known when compiling, when starting the process, or for each message.',
    parts: [
      [
        'Objects and dynamic dispatch',
        'A common ABI puts a hidden vptr in a polymorphic subobject. It leads to a vtable that holds virtual call targets. A call can therefore require an indirect branch. Alignment and additional base subobjects affect object size. C++ specifies the behavior and leaves those layouts to the implementation. A virtual base destructor makes deletion through a base pointer safe.',
      ],
      [
        'Walk the diamond',
        'Live and Logged each inherit Feed. Virtual inheritance gives a Venue one shared Feed subobject, reachable by both paths. Ordinary inheritance along both paths would create two Feed subobjects. A conversion may adjust the pointer to reach the right subobject. The example compares converted pointers and prints the size for your build.',
      ],
      [
        'Remove or specialize the indirection',
        'When the concrete type is visible, a compiler may devirtualize a call, especially for a final type. CRTP passes the derived type into a base template and binds the target statically. A variant stores one of a closed list of alternatives inline and visit selects the active case. That still involves runtime selection and can use a jump table. Measure code size and branch behavior before choosing.',
      ],
    ],
    note: 'Change the active variant from Snapshot to Replay. Compare the static, variant and virtual prices. sizeof may differ between the browser and desktop compilers.',
    question: 'Does switching every virtual interface to std::variant guarantee faster code?',
    answer:
      'A variant keeps a closed set of alternatives together, which can improve locality. Visiting still selects a runtime case, and the largest alternative determines much of its size. Compare the whole access pattern and generated code.',
    links: [
      ['vptr and vtable', 'polymorphism/4'],
      ['Virtual destructors', 'polymorphism/3'],
      ['Diamond inheritance', 'inheritance/2'],
      ['std::variant', 'vocabulary/2'],
    ],
  },
  {
    id: 'mpmc',
    title: 'Concurrency & the C++ memory model',
    icon: 'network',
    threading: true,
    blurb: 'Follow one publication from a writer to a reader, then let several writers compete.',
    problem:
      'One thread fills a quote and sets a ready flag. Another sees the flag. What gives it permission to read the ordinary quote bytes? Now imagine two writers fighting for the same next position.',
    parts: [
      [
        'Ordering belongs to the contract',
        'An atomic operation is indivisible for that atomic object. Relaxed ordering is useful for an independent counter. A release store publishes preceding writes to a thread whose acquire load observes that publication. Sequentially consistent operations also participate in a single total order among those operations. Simply changing a flag to atomic does not protect unrelated concurrent payload accesses.',
      ],
      [
        'One producer or many?',
        'In the SPSC application only one thread advances each cursor. MPMC adds competition at each end. In TinyQueue four five-bit values, head and count fit in one 32-bit atomic. A successful compare-and-swap commits one whole FIFO change. On failure the caller recomputes from the updated word. Relaxed suffices here because this one word contains the entire state. With separate payload storage, publication and slot reuse need their own protocol.',
      ],
      [
        'Progress and cache lines',
        'TinyQueue requires a lock-free 32-bit atomic and guarantees system-wide progress under contention, while one thread may retry repeatedly. A larger bounded MPMC ring typically uses atomic tickets and per-slot sequence numbers. A design that stalls behind a suspended publisher needs particular care before claiming lock freedom. Different counters sharing a coherence line can bounce between cores even when threads touch different variables. alignas(64) separates them on a 64-byte-line target.',
      ],
    ],
    note: 'Replace queue.push(17) with queue.push(3). The combined total changes from 48 to 34. Which consumer gets which item can vary.',
    question:
      'Why can relaxed CAS be correct for this tiny MPMC queue but insufficient for an ordinary tick ring?',
    answer:
      'The atomic word contains every item and the queue metadata, so a successful CAS is the complete state transition. A tick stored separately needs a publication edge before a reader can touch its non-atomic fields.',
    links: [
      ['std::atomic and CAS', 'atomics/1'],
      ['Memory ordering', 'atomics/2'],
      ['Lock-free algorithms', 'atomics/3'],
      ['Cache coherence', 'atomics/4'],
      ['Data races', 'data-races/1'],
    ],
    references: [['C++ atomic ordering rules', 'https://eel.is/c++draft/atomics.order']],
  },
  {
    id: 'move-feed',
    title: 'Move semantics & value categories',
    icon: 'arrow',
    blurb: 'Deliver a packet either on loan or by transferring ownership.',
    problem:
      'A router accepts a reusable packet from a caller and temporary packets built for immediate delivery. Copying every payload wastes work. Moving from everything would silently consume the caller’s reusable packet.',
    parts: [
      [
        'Lvalue, prvalue and xvalue',
        'A named packet is an lvalue with identity. Packet{"ABC"} is a prvalue used to initialize a result. std::move(original) produces an xvalue, an expression that identifies an object whose resources may be reused. std::move itself performs a cast. The selected constructor or assignment performs a transfer.',
      ],
      [
        'Preserve the caller’s choice',
        'A deduced T&& is a forwarding reference. Inside route, the name packet is an lvalue expression even if it was bound to a temporary. std::forward<T>(packet) restores the incoming category so deliver borrows an lvalue or takes ownership of an rvalue. A moved-from standard string stays valid with unspecified contents.',
      ],
      [
        'Construction and the rule of 0/3/5',
        'Returning a same-type prvalue constructs the result directly since C++17. A named local may benefit from NRVO, otherwise an eligible local can move. Writing return std::move(local) generally prevents NRVO. Prefer the rule of zero by composing RAII members. The rule of three asks you to design the destructor, copy constructor and copy assignment together for a raw owner. The rule of five adds move construction and move assignment. Disable copying when only one owner is allowed.',
      ],
    ],
    note: 'Change route(std::move(original)) to route(original). The last line switches from taking ownership to borrowing.',
    question: 'Why can a named rvalue-reference parameter accidentally trigger a copy?',
    answer:
      'Its name is an lvalue expression. Use std::forward<T> for a forwarding reference and std::move when an explicitly consuming function is ready to transfer ownership.',
    links: [
      ['Value categories', 'copy-move/2'],
      ['Move construction', 'copy-move/3'],
      ['Rule of 0/3/5 and elision', 'copy-move/4'],
    ],
  },
  {
    id: 'compile-dispatch',
    title: 'Templates & compile-time programming',
    icon: 'braces',
    blurb: 'Choose a venue’s price scale when building the program.',
    problem:
      'A whole-tick venue and a half-tick venue use different scales. A quote arrives at runtime, but which venues the program supports is already known. Avoid asking the same configuration question on every message.',
    parts: [
      [
        'Specialize the policy',
        'Scale<WholeTicks> and Scale<HalfTicks> specialize a template for two known venue types. Each supplies a constant factor. Different instantiations can remove a repeated runtime branch at the expense of larger binaries and instruction-cache pressure.',
      ],
      [
        'Explain failures at the call site',
        'SFINAE removes an overload when substituting its template arguments fails in the immediate context. In the example enable_if restricts positive to integral types. A C++20 concept expresses the constraint directly on accepts. If no overload fits, the compiler rejects the call before the program runs.',
      ],
      [
        'Which work can happen early?',
        'constexpr permits compile-time evaluation when given constant inputs in a constant context. consteval requires a call to yield a compile-time result. Here the venue limit is baked in, while the incoming price comparison stays at runtime. if constexpr discards the inapplicable branch for a given type.',
      ],
    ],
    note: 'Change quote from 180 to 90. Both venues will accept it. Then try accepts<WholeTicks>(1.5) to see a constraint error.',
    question: 'Which part of validating a live tick can actually move to compile time?',
    answer:
      'Known protocol or venue policy can choose a specialization and precompute constants. Newly arrived data still requires runtime validation. Use constraints to reject unsuitable types and benchmark the resulting code size.',
    links: [
      ['Specialization', 'specialization/2'],
      ['SFINAE', 'compile-time/3'],
      ['Concepts', 'concepts/1'],
      ['constexpr and consteval', 'compile-time/1'],
      ['if constexpr', 'compile-time/2'],
    ],
  },
  {
    id: 'locality',
    title: 'STL internals & data locality',
    icon: 'grid',
    blurb: 'Find the same price in a packed table and a tree, then watch a short string grow.',
    problem:
      'Two price tables can have logarithmic lookup and still behave differently on hardware. A processor fetches nearby bytes together. A sorted row of small entries and a chain of individually allocated nodes make different demands on that cache.',
    parts: [
      [
        'Packed storage or stable nodes',
        'A vector stores contiguous elements. A sorted vector of price–quantity pairs illustrates flat lookup with binary search and O(N) insertion shifts. C++23 std::flat_map offers a sorted container adaptor with separate key and value containers by default. A std::map generally uses tree nodes with stable addresses, and a list follows links. Pointer chasing can stall on cache misses.',
      ],
      [
        'When handles expire',
        'vector distinguishes size from capacity. Growing beyond capacity relocates elements and invalidates all pointers, references and iterators to them. Growth factors depend on the implementation. Insertion without reallocation can still invalidate positions at or beyond the insertion. Reacquire an iterator from a key or index after a mutation.',
      ],
      [
        'Measure small-string optimization',
        'Many string implementations keep a short symbol inside the string object. Longer text can require external storage. CountingResource counts the allocations requested by a pmr::string, so you can discover the behavior of your current library. Inline capacity and thresholds are implementation details.',
      ],
    ],
    note: 'Change "ABC" to a much longer initial symbol. Compare the allocator counts in your build.',
    question: 'Why can a sorted vector beat a node-based map for a mostly read-only price table?',
    answer:
      'Both offer logarithmic comparisons for lookup. Packed data can reduce memory traffic and dependent pointer loads. The trade-off is shifting elements on insertion and losing stable addresses on growth.',
    links: [
      ['Vector growth', 'sequences/1'],
      ['List nodes', 'sequences/3'],
      ['std::map', 'associative/1'],
      ['Iterator invalidation', 'iterators/3'],
      ['std::string', 'arrays/2'],
    ],
  },
  {
    id: 'checked-wire',
    title: 'Undefined behavior & type safety',
    icon: 'wrench',
    blurb: 'Inspect the bits in a price and reject a quantity that cannot fit.',
    problem:
      'An incoming record holds a floating-point price and two quantities. A decoder wants to inspect the price bits, and an accumulator must add quantities. Code that looks fine on one build can silently become invalid when optimized.',
    parts: [
      [
        'Read the representation safely',
        'Dereferencing an unrelated reinterpreted pointer can violate type-access, alignment or lifetime rules. reinterpret_cast alone does not create an object of the target type. std::bit_cast copies a representation between equally sized trivially copyable types. For a wire protocol, also specify endianness, valid representations and field widths.',
      ],
      [
        'Check before adding',
        'Signed integer overflow is undefined in C++. Checking the result afterwards comes too late. For nonnegative quantities, compare a against max minus b before performing the addition. Unsigned arithmetic wraps modulo its width, which can also invalidate a business limit.',
      ],
      [
        'Ownership and concurrent access',
        'A dangling view can survive the destruction or reallocation of its owner and fail much later. Two conflicting non-atomic accesses to the same location without a happens-before relationship cause a data race when at least one writes. Use ownership, synchronization and bounded views together. Exercise ASan/UBSan and a separate TSan build on representative inputs.',
      ],
    ],
    note: 'Replace max() with 20 in the call to add_size. Observe the accepted quantity. Change the float and compare its hexadecimal representation.',
    question: 'Is a reinterpret_cast enough to decode a float from arbitrary packet bytes?',
    answer:
      'A pointer cast cannot establish alignment, an object lifetime or permission to access the representation through an unrelated type. Validate the packet and byte order, then copy the bytes into an appropriate representation or use bit_cast on a suitable value.',
    links: [
      ['Casts', 'variables/4'],
      ['Dangling pointers', 'pointers/3'],
      ['Data races', 'data-races/1'],
      ['Sanitizers', 'debugging/2'],
    ],
  },
  {
    id: 'modern-packet',
    title: 'Modern C++17 and C++20 idioms',
    icon: 'code',
    blurb: 'Parse a symbol and quantity straight from the receive buffer.',
    problem:
      'A receiver gets five bytes spelling ABC,4. The strategy needs the symbol only while it handles this update. Copying and allocating a new string per field would add unnecessary work.',
    parts: [
      [
        'Borrow the bytes',
        'A C++20 span carries a contiguous address range. A C++17 string_view describes character bytes without owning them or promising a trailing zero. Splitting at the comma creates another view. Keep the packet alive and unchanged for the whole use, and copy owned data when handing it to a longer-lived queue.',
      ],
      [
        'Represent parse failure',
        'optional<Trade> carries either a valid result or no result. from_chars checks conversion, and verifying the end pointer rejects trailing garbage. The structured binding auto [symbol, quantity] gives the fields readable local names. Copying the view still borrows the same characters.',
      ],
      [
        'Choose the capture lifetime',
        'The callback copies minimum at construction and borrows total by reference to update the original counter. That reference must remain live for every callback invocation. Capturing a view by value only copies the view, while an init-capture can move a genuinely owning object into a deferred job.',
      ],
    ],
    note: 'Change the last packet byte from 4 to 2. The trade parses but misses the minimum. Try X to exercise the malformed-record path.',
    question: 'Can a callback safely save a string_view by capturing it by value?',
    answer:
      'Only if the original bytes stay valid until the callback finishes. A copied view keeps a pointer and a length. Copy the underlying text or transfer buffer ownership when the callback can outlive its input.',
    links: [
      ['std::optional', 'vocabulary/1'],
      ['std::span', 'utilities/3'],
      ['std::string_view', 'arrays/2'],
      ['Structured bindings', 'deduction/3'],
      ['Captures', 'lambdas/1'],
    ],
  },
];
