// Demonstration lines mirror the starter programs. The runtime renderer reads fresh stdout after every run.
export const applications = [
  {
    id: 'order-book',
    title: 'Limit order book',
    icon: 'layers',
    blurb: 'Watch a buy order take shares from the front of a price queue.',
    problem:
      'Two sellers offer shares at 103 ticks. The first seller has been waiting longer. A buyer will pay up to 103 for five shares. Who sells first, at what price, and what stays on the board? A tick is one allowed price increment.',
    parts: [
      [
        'Order tickets',
        'An order carries an ID, a side, a limit price in whole ticks and a remaining quantity. A bid is a buyer’s ceiling. An ask is a seller’s floor. The engine handles one command at a time for one instrument.',
      ],
      [
        'Price ladder and waiting line',
        'OrderBook keeps eight price levels per side in arrays. Each level stores the first and last order IDs. The orders themselves hold previous and next IDs, so removing one from the middle takes two link updates. An occupancy bit per price points the matcher to the best available level.',
      ],
      [
        'Match or rest',
        'add calls match before appending leftover shares. A buyer takes the lowest eligible ask, a seller takes the highest eligible bid, and each fill uses the resting order’s price. At one price the oldest order wins. modify preserves priority on size reductions and re-enters an increased or repriced order at the back. cancel releases its slot.',
      ],
      [
        'Cost and limits',
        'With bounded dense IDs and eight ticks, lookup, unlink, append and finding the best price each take O(1). Matching k resting orders takes O(k). In a sparse instrument a balanced price tree can cost O(log P) to add or erase a level among P active prices. A flat ladder gives locality at the cost of empty slots. Intrusive links give stable handles but walking dispersed nodes can miss cache. Diagnostic printing is outside a production latency budget.',
      ],
    ],
    frames: [
      [
        'Two sellers line up at 103. The leftmost ticket arrived first.',
        ['Bids [101 x 7 #3]', 'Asks [103 x 5 #1] [103 x 4 #2]'],
      ],
      [
        'Seller #1 reduces five shares to three. Its place at the front stays the same.',
        ['Bids [101 x 7 #3]', 'Asks [103 x 3 #1] [103 x 4 #2]'],
      ],
      [
        'A buy for five takes three from #1 and two from #2. Canceling bid #3 then clears the bid side.',
        ['Bids', 'Asks [103 x 2 #2]'],
      ],
    ],
    note: 'Change the incoming buy quantity from 5 to 2. Predict which seller still has shares, then run and replay the final book.',
    question: 'Can matching a large aggressive order always take O(1)?',
    answer:
      'Finding the best level can take constant time within a bounded price window. Producing k individual fills takes at least O(k) work. Specify the bounds and the number of touched orders when quoting complexity.',
    links: [
      ['Contiguous storage', 'sequences/1'],
      ['Iterator invalidation', 'iterators/3'],
    ],
  },
  {
    id: 'tick-ring',
    title: 'Market data parser & SPSC ring',
    icon: 'boxes',
    threading: true,
    blurb: 'Pass a price update between two threads and see exactly where a burst overflows.',
    problem:
      'A network thread hears prices through a feed while a strategy thread is busy with the previous price. Think of a four-tray conveyor. The writer fills a tray, publishes it and moves on. The reader must finish copying a tray before the writer can reuse it.',
    parts: [
      [
        'Decode at the boundary',
        'parse reads the three unsigned fields sequence, price and size directly from a string view. It rejects missing, zero, overflowing or partially parsed fields. The sample uses comma-separated packets so you can edit them. A binary feed would also check message length, byte order and protocol version.',
      ],
      [
        'Publish the finished tray',
        'Ring has four fixed slots with three usable entries. The producer writes a complete Tick, then release-stores the write cursor. The consumer acquire-loads that cursor before copying the payload. The reverse release/acquire pair on read protects slot reuse. The owner can load its own cursor relaxed.',
      ],
      [
        'Handle a slow reader',
        'push and pop each have bounded work and allocate nothing. On full, this demo counts a drop. The consumer flags the gap when tick 5 follows tick 3. In a live feed, mark the book stale, request a replay or snapshot, and resume decisions only after sequence continuity is restored.',
      ],
      [
        'Place the threads',
        'One owner per cursor makes the algorithm SPSC. The 64-byte alignment separates writer-owned words on a machine with 64-byte coherence lines. Other machines can differ. Phase gates in main deliberately hold the reader back to reproduce this exact overflow. The queue itself has no gate or lock.',
      ],
    ],
    frames: [
      [
        'The first packet is parsed into a complete tick before its cursor is published.',
        ['Queued tick 1'],
      ],
      [
        'Ticks 1–3 occupy the three usable trays. Tick 4 arrives while the queue is full.',
        ['Queued tick 1', 'Queued tick 2', 'Queued tick 3', 'Dropped tick 4'],
      ],
      [
        'After the reader drains the ring, tick 5 can enter. The missing sequence tells the strategy its view is incomplete.',
        [
          'Queued tick 1',
          'Queued tick 2',
          'Queued tick 3',
          'Dropped tick 4',
          'Tick 1 price 101 size 4',
          'Tick 2 price 102 size 3',
          'Tick 3 price 103 size 1',
          'Queued tick 5',
          'Gap: expected 4',
          'Tick 5 price 105 size 2',
        ],
      ],
    ],
    note: 'Change slots from 4 to 5. Four ticks then fit into the first burst. Check the drop count and whether a gap appears.',
    question: 'Why does an SPSC queue need a second release/acquire pair on the read cursor?',
    answer:
      'The consumer signals that it has finished reading the payload. A producer that observes this publication can reuse the slot safely. Publishing the write cursor alone protects only the original handoff.',
    links: [
      ['Atomic memory ordering', 'atomics/2'],
      ['False sharing', 'atomics/4'],
    ],
  },
  {
    id: 'event-dispatch',
    title: 'Low-latency event dispatcher',
    icon: 'branch',
    blurb: 'Send one quote to a midpoint calculator and a spread alarm.',
    problem:
      'A shop board lists a buyer’s bid of 100 and a seller’s ask of 106. One desk needs the halfway price, and another counts unusually wide gaps. Both should see the same quote exactly once without copying a subscription list on each update.',
    parts: [
      [
        'Subscribers own their state',
        'Midpoint stores twice the middle price, preserving half ticks with integers. SpreadAlarm increments a counter if ask minus bid is greater than its limit. main owns both objects for the entire lifetime of the bus.',
      ],
      [
        'One broadcast, two calls',
        'Dispatcher stores a tuple of references to the concrete types. std::apply expands the tuple and the comma fold calls each on_quote in subscription order. The compiler can see every target and may inline it. publish performs no heap allocation or virtual dispatch.',
      ],
      [
        'A bounded contract',
        'Publishing to S subscribers costs O(S). The list is fixed at construction and calls run synchronously on one thread. A slow subscriber delays all later ones. For runtime membership, a bounded table of context/function-pointer pairs trades static inlining for flexibility. A separate work queue needs an overflow policy.',
      ],
    ],
    frames: [
      [
        'A bid of 100 and an ask of 102 produce a midpoint of 101. The gap of two is within the alarm limit of three.',
        ['Quote 100/102 midpoint 101 wide alerts 0'],
      ],
      [
        'Both listeners receive 100/106. The midpoint becomes 103 and the wide-spread counter rises to one.',
        ['Quote 100/106 midpoint 103 wide alerts 1'],
      ],
      [
        'The tighter 103/104 quote has a half-tick midpoint. An earlier wide event stays in the cumulative count.',
        ['Quote 103/104 midpoint 103.5 wide alerts 1'],
      ],
    ],
    note: 'Change SpreadAlarm alarm{3} to alarm{1}. Run and compare the cumulative alert count after each quote.',
    question: 'How can a callback avoid both virtual dispatch and per-message allocation?',
    answer:
      'Store references to known subscriber types in a tuple at setup. Expand the tuple at compile time and call each concrete handler directly. Every subscriber must stay alive, and a slow synchronous handler delays its peers.',
    links: [
      ['Templates and static polymorphism', 'polymorphism/1'],
      ['Lambda captures', 'lambdas/1'],
    ],
  },
  {
    id: 'risk-gate',
    title: 'Order management & risk gateway',
    icon: 'grid',
    blurb: 'Decide whether an order can leave the machine and account for its entire lifetime.',
    problem:
      'A customer may own at most ten shares. Seven are already on order. A second buy for four looks small on its own, but both orders could fill before either acknowledgment arrives. The gate has to remember shares already promised.',
    parts: [
      [
        'Screen the request',
        'submit checks a monotonic millisecond timestamp, ID, quantity and duplicate status. An integer-tick price band of 95–105 around a reference of 100 catches a mistyped price such as 150. A live gateway also needs freshness and instrument checks for that reference.',
      ],
      [
        'Reserve before forwarding',
        'The highest reachable position is filled position plus open buys. The lowest is filled position minus open sells. Test the relevant extreme and reserve on acceptance. Opposing open orders cannot safely be assumed to offset. fill transfers a reservation into the filled position. cancel releases the unfilled remainder.',
      ],
      [
        'Bound the rate',
        'Three timestamps form a circular history of accepted submissions. If all three still fall inside the last 1,000 ms, reject the next order. An acceptance exactly 1,000 ms later can replace the oldest entry. Rate-limiting attempted messages would require a separate policy.',
      ],
      [
        'Replay and operate',
        'One writer owns this account. IDs index fixed slots and each decision takes O(1) work. main replays 10,000 logical arrivals so you can check a reproducible result. For a throughput claim, benchmark on target hardware with logging outside the timed path. A production gateway journals decisions, maps acknowledgments to unique order generations and reconciles open orders after reconnect.',
      ],
    ],
    frames: [
      [
        'Order #1 reserves seven buys. The filled position is still zero.',
        ['Order 1 -> accepted', 'Position 0 open buys 7 open sells 0'],
      ],
      [
        'Order #2 would take the high-water position to eleven. Rejecting it leaves the first seven reserved.',
        ['Order 2 -> position limit', 'Position 0 open buys 7 open sells 0'],
      ],
      [
        'Two shares fill and the rest of #1 is canceled. Future orders now start from a filled position of two.',
        ['Position 2 open buys 0 open sells 0'],
      ],
    ],
    note: 'Change the second buy quantity from 4 to 3. Check why it passes the position check and how it changes later rate decisions.',
    question: 'Why can two individually valid orders violate a pre-trade position limit?',
    answer:
      'Both can fill. Add open buys to the filled position for a worst-case long test and subtract open sells for a worst-case short test. Reserve accepted quantity before the next request is checked.',
    links: [
      ['Domain invariants', 'inventory-service/1'],
      ['Atomic reservation', 'inventory-service/2'],
    ],
  },
  {
    id: 'latency-budget',
    title: 'Packet path & latency budget',
    icon: 'chip',
    blurb: 'Follow a packet from the network card to the strategy and explain a slow p99.',
    problem:
      'Most price updates finish in under a microsecond in this model, but a few take several microseconds. A trader experiences those slow updates too. Which part of the path is worth measuring first?',
    parts: [
      [
        'From the wire to a thread',
        'A network interface card (NIC) uses DMA to place bytes in host memory. A conventional socket receive can involve kernel protocol work, waking a thread and copying payload into an application buffer. AMD Solarflare Onload accelerates supported socket calls with a user-level stack. DPDK poll-mode drivers let an application poll NIC descriptors and use packet buffers directly. Buffer ownership and recycling matter in both designs.',
      ],
      [
        'Keep a core ready',
        'CPU affinity pins a thread to a chosen set of CPUs. Linux cpusets or isolcpus can reduce competition, and interrupt placement and housekeeping still matter. Pinning alone cannot prevent every context switch, interrupt or page fault. Busy polling trades a dedicated core and power for prompt service. Blocking gives the CPU back while idle and adds wake-up delay when a packet arrives.',
      ],
      [
        'Read a budget',
        'The editable assumptions use 1 ns for an L1 hit, 80 ns for a dependent DRAM access (roughly 60–100 ns on some machines), 600 ns on receive and a separate illustrative 20 µs network round trip. Ten cache hits and two DRAM reads add to 770 ns locally. Three 4,000 ns wakes among 100 samples push nearest-rank p99 to 4,770 ns. This is an additive model of a serial path. Overlap, NUMA, topology and venue distance change real measurements.',
      ],
      [
        'Diagnose the long tail',
        'Timestamp receive, decode, queue handoff, risk and transmit using consistent clocks. Correlate one message by sequence ID. Compare p50, p99 and worst case under burst traffic. If handoff jumps while queue depth grows, investigate the consumer. If receive-to-run jumps with wakeups or migrations, inspect scheduling, IRQ affinity and page faults. Use synchronized hardware timestamps for comparisons across devices.',
      ],
    ],
    frames: [
      [
        'Ten cache reads and two dependent DRAM reads add 170 ns to 600 ns of receive work.',
        ['Local p50 770 ns'],
      ],
      [
        'Three slow wakeups are enough to move p99 while the median stays steady.',
        ['Local p50 770 ns', 'Local p99 4770 ns'],
      ],
      [
        'Keep the network round trip separate until estimating the complete response.',
        [
          'Local p50 770 ns',
          'Local p99 4770 ns',
          'External round trip 20000 ns',
          'Including external trip at p99 24770 ns',
        ],
      ],
    ],
    note: 'Change slept to false for all messages. Compare the new local p99 to the unchanged external round trip.',
    question: 'Does CPU pinning prevent context switches, and when would kernel bypass help?',
    answer:
      'Affinity restricts where a thread can run. Isolation, interrupt placement and a dedicated polling thread can reduce wakeups and interference. Kernel bypass can reduce kernel-stack work and copies on supported paths. Measure the tail at each boundary on the actual hardware.',
    links: [
      ['Locality and layout', 'performance/1'],
      ['Profiling', 'performance/4'],
    ],
    references: [
      ['Linux CPU isolation', 'https://docs.kernel.org/admin-guide/cpu-isolation.html'],
      ['DPDK poll-mode drivers', 'https://doc.dpdk.org/guides/prog_guide/ethdev/ethdev.html'],
      ['AMD OpenOnload', 'https://github.com/Xilinx-CNS/onload'],
      [
        'Intel Memory Latency Checker',
        'https://www.intel.com/content/www/us/en/developer/articles/tool/intelr-memory-latency-checker.html',
      ],
    ],
  },
  {
    id: 'trading-session',
    title: 'End-to-end trading engine',
    icon: 'network',
    threading: true,
    blurb:
      'Trace a feed update through a real queue, a strategy callback, a risk decision and a simulated exchange.',
    problem:
      'One packet offers three shares at 103. A strategy wants two. How does a message cross a thread boundary, become an order, receive a fill and finally change the account? What if the feed skips the next sequence?',
    parts: [
      [
        'Receive and publish',
        'The network worker parses a short feed into ticks and publishes them through the SPSC ring. An in-order end marker lets the consumer drain before shutdown. Here the sender can retry on a full ring because it is replaying a finite file. A live UDP source needs independent buffering, gap detection and recovery.',
      ],
      [
        'Own the decisions on one core',
        'The consumer checks sequence continuity, then loads the synthetic offer into a one-instrument venue book. It publishes a quote with a one-tick spread to the midpoint listener and the Router strategy. The router requests two shares and hands the request to the risk gateway. Only this thread owns mutable strategy, order and account state.',
      ],
      [
        'Follow the acknowledgment',
        'If accepted, the order enters the venue simulator. The book matches available shares at the resting price. The router measures the remaining quantity, records the fill and cancels any unfilled remainder in the book and the gateway. A rejected request never reaches matching. This exercise performs venue acknowledgments inline. A production client handles asynchronous fills and cancel acknowledgments by stable order ID.',
      ],
      [
        'Reproduce a bad session',
        'The second ask of 106 breaches the five-tick price band. Sequence 4 then arrives while 3 is expected, so the consumer suspends decisions pending a snapshot. Correlate packet sequence, order ID, fills and exposure in a replay log. Monitor ring high-water mark and time spent per handler to locate a slow consumer. The sample operates on local synthetic data.',
      ],
    ],
    frames: [
      ['The first tick reaches the consumer, which dispatches a quote at 103.', ['Received 1 ask 103']],
      [
        'Risk accepts. The venue fills two shares and the account records a position of two.',
        ['Received 1 ask 103', 'Risk accepted', 'Executed 2 of 2', 'Position 2 open buys 0 open sells 0'],
      ],
      [
        'Sequence 4 arrives with sequence 3 missing. The engine holds new orders pending a fresh snapshot.',
        ['Received 4 ask 104', 'Hold for snapshot'],
      ],
    ],
    note: 'Change the first packet size from 3 to 1. Check that only one share fills, the unused reservation is released, and the position is one.',
    question: 'Which component owns a fill, and how would you debug a missing update end to end?',
    answer:
      'The venue reports the execution. The gateway reconciles it with the outstanding quantity and account position. Trace feed sequence, queue handoff, strategy decision, order ID and acknowledgment. On a gap, suspend dependent decisions until a trusted snapshot and contiguous updates restore the book.',
    links: [
      ['Thread handoff', 'atomics/2'],
      ['Callbacks', 'lambdas/1'],
      ['Performance profiling', 'performance/4'],
    ],
  },
];
