// Each needle identifies one line in the starter file, including the assembled session download.
export const fieldNotes = {
  'order-book': {
    scenario: {
      title: 'Who sells the next concert ticket?',
      story:
        'At a ticket exchange, Maya lists five seats for 103 each. Ravi lists four at the same price a minute later. Maya keeps two seats for friends and reduces her listing to three. A customer walks up wanting five seats and will pay at most 103 each. Whose tickets should the clerk use?',
      bridge:
        'The clerk’s ledger is the order book. Maya is seller #1 and Ravi is #2. The customer’s maximum is a limit price. The clerk looks for the cheapest acceptable seller, then serves the oldest listing at that price. The C++ program uses shares and whole price ticks in place of tickets and money.',
    },
    steps: [
      {
        title: 'Give each price its own waiting line',
        needle: 'orders[id] = {side, price, size, level.last, 0};',
        lines: 6,
        explain:
          'The order ID selects a permanent slot in an array. This assignment records the previous last seller as the new order’s neighbor. The next lines connect the two tickets so the book can find either by ID or walk the queue in arrival order.',
        example:
          'At 103, #1 offers five shares and #2 offers four. The queue reads #1 → #2. The separate buy order at 101 waits because neither seller accepts 101.',
      },
      {
        title: 'Reduce a listing in place',
        needle: 'if (o.price == price && size <= o.remaining)',
        lines: 4,
        explain:
          'The seller already has a place in line. When the price stays the same and the quantity shrinks, modify changes the remaining count in that same slot. Increasing the quantity or changing the price removes the ticket and submits it again.',
        example: 'Changing #1 from five to three at 103 keeps the queue in the order #1 → #2.',
      },
      {
        title: 'Take shares from the front',
        needle: 'int filled = std::min(size, orders[maker].remaining);',
        lines: 4,
        explain:
          'The maker is the seller already waiting at the best eligible price. A fill is the amount actually exchanged. Taking the smaller of the buyer’s remaining demand and the seller’s remaining supply keeps both counts from going below zero.',
        example:
          'The buyer wants five. Against #1 the smaller of five and three is three. Two are still needed, so the next pass takes two from #2 at the same price.',
      },
      {
        title: 'Remove a withdrawn order',
        needle: 'book.cancel(3);',
        explain:
          'The customer who bid 101 withdraws. cancel finds that ticket by its ID and reconnects its neighbors. If the price level is now empty, the book clears the bit that marked that price as occupied.',
        example:
          'The final display has an empty Bids row. The Asks row contains [103 x 2 #2], the two shares Ravi still has for sale.',
      },
    ],
    experiment: {
      from: 'book.modify(1, 103, 3);',
      to: 'book.modify(1, 103, 6);',
      task: 'In main, change book.modify(1, 103, 3) to book.modify(1, 103, 6). Keep the incoming buy at five shares.',
      prediction:
        'Maya has increased her listing. Does she keep the front spot, and which seller will still have shares after the trade?',
      result:
        'Seller #2 now leads. The buyer takes four from #2 and one from #1. The final ask is [103 x 5 #1].',
    },
  },
  'tick-ring': {
    scenario: {
      title: 'Two people sharing a pickup counter',
      story:
        'At a takeaway counter, a cook places numbered orders on a circular rack while a server collects them. A full rack needs a rule. Overwriting an occupied tray would silently give someone the wrong meal. The server can also spot a missing order when the labels jump from 3 to 5.',
      bridge:
        'Here the cook is a network thread, the server is a strategy thread, and a tray holds a price update. SPSC means one producer and one consumer. They share the trays and use two small markers to say which slot is ready to read or safe to write.',
    },
    steps: [
      {
        title: 'Turn the message into three numbers',
        needle: 'auto [next, error] = std::from_chars(word.data(), end, *field);',
        lines: 3,
        explain:
          'A packet arrives as characters. The parser takes one comma-separated field at a time and converts it into the matching unsigned number. The checks around this line reject malformed input before it can reach a tray.',
        example:
          '“1,101,4” becomes sequence 1, price 101 and size 4. “oops” has no three-field record, so it increments the malformed count.',
      },
      {
        title: 'Detect a full rack before writing',
        needle: 'if (next == read.load(std::memory_order_acquire))',
        lines: 2,
        explain:
          'The writer looks one slot ahead. If advancing there would catch the reader, push returns false. The producer leaves the occupied slots intact and counts the dropped message. Reserving one slot makes equal cursors mean empty.',
        example:
          'Read starts at slot 0. After three writes, the next write would move from slot 3 back to 0. With four physical slots, tick 4 therefore gets dropped.',
      },
      {
        title: 'Publish only after filling the slot',
        needle: 'write.store(next, std::memory_order_release);',
        explain:
          'The producer first copies the tick into its slot. The release store publishes that work. When the consumer’s acquire load observes the new cursor, it can read the finished tick. One thread owns each cursor, so neither needs a lock to advance its own marker.',
        example: 'For the first update, slot 0 gets all three values before the write cursor moves to 1.',
      },
      {
        title: 'Return the tray and catch a missing update',
        needle: 'read.store((r + 1) % slots, std::memory_order_release);',
        lines: 2,
        explain:
          'The reader copies a complete Tick out before returning the slot. The producer can then safely reuse it. In main, the consumer checks the sequence number on each copy against the next number it expected.',
        example:
          'After consuming 1, 2 and 3, the strategy expects 4 but receives 5. “Gap: expected 4” explains which update is missing. A real feed handler can use that signal to request recovery.',
      },
    ],
    experiment: {
      from: 'static constexpr unsigned slots = 4;',
      to: 'static constexpr unsigned slots = 5;',
      task: 'Change the Ring constant from slots = 4 to slots = 5. Leave the messages and the slow reader unchanged.',
      prediction:
        'A ring keeps one slot spare. How many messages now fit in the first burst, and what should happen to “oops”?',
      result:
        'Four valid ticks fit. Tick 5 follows tick 4 in sequence. The final counts are “Malformed 1, dropped 0”. Adding capacity solved this burst while the parser still rejected the malformed record.',
    },
  },
  'event-dispatch': {
    scenario: {
      title: 'One platform change, two station services',
      story:
        'A station controller publishes a platform change once. The departure board redraws the train’s row and a speaker announces the change. Each service has its own job. Sending both the same event keeps their information consistent.',
      bridge:
        'The sample broadcasts a quote, the pair of prices at which someone is willing to buy and sell. One listener computes the halfway price. Another counts quotes whose gap, called the spread, exceeds a threshold. Neither listener needs to know how the other works.',
    },
    steps: [
      {
        title: 'Connect the listeners during setup',
        needle: 'Dispatcher bus(mid, alarm);',
        explain:
          'main creates two objects and gives the dispatcher references to them. A reference points back to the original object, so a change made by a callback stays visible in main. Both listeners live longer than the bus.',
        example:
          'Midpoint starts with zero and SpreadAlarm starts with a limit of three ticks. One bus connects both listeners for every quote in the loop.',
      },
      {
        title: 'Deliver the same quote to each listener',
        needle: 'std::apply([&](auto &...subscriber)',
        explain:
          'The tuple holds a fixed list of listeners. std::apply opens that list, and the comma fold calls on_quote for each listener in order. The compiler knows both concrete types. This broadcast creates no heap objects, and a slow first listener would delay the second.',
        example:
          'For the 100/106 quote, the program calls mid.on_quote(q) and then alarm.on_quote(q) with those same two prices.',
      },
      {
        title: 'Keep a half tick exactly',
        needle: 'twice_mid = q.bid + q.ask;',
        explain:
          'Midpoint stores the sum of the bid and the ask as an integer. That sum is twice their average. main divides by 2.0 when printing, retaining half ticks even when the sum is odd.',
        example: 'The last quote gives 103 + 104 = 207. Dividing 207 by 2.0 displays 103.5.',
      },
      {
        title: 'Count only wide spreads',
        needle: 'if (q.ask - q.bid > limit)',
        lines: 2,
        explain:
          'SpreadAlarm compares the gap against its own limit. The greater-than sign makes the boundary strict. The counter accumulates across quotes while the midpoint is replaced after each quote.',
        example:
          'The three spreads are 2, 6 and 1. With a limit of 3, the printed alert counts are 0, 1 and 1.',
      },
    ],
    experiment: {
      from: 'Quote{103, 104}',
      to: 'Quote{103, 107}',
      task: 'In the last quote in main, change Quote{103, 104} to Quote{103, 107}. Keep the alarm limit at 3.',
      prediction:
        'What halfway price will the two numbers produce? Will the final quote trigger another alert?',
      result:
        'The midpoint becomes 105. The four-tick spread exceeds three, so the final printed line ends with “midpoint 105 wide alerts 2”.',
    },
  },
  'risk-gate': {
    scenario: {
      title: 'Seven seats on hold in a ten-seat minibus',
      story:
        'A booking clerk can promise ten seats. A family puts seven on hold but has yet to board. A second family asks for four. Looking only at passengers already aboard would let the clerk promise eleven seats. The clerk needs separate counts for seats held and seats used.',
      bridge:
        'The risk gateway is the clerk. An accepted buy reserves shares, a completed purchase changes the position, and cancellation releases the outstanding reservation. A second safeguard checks the submitted price, and a third limits how rapidly this desk can send accepted orders.',
    },
    steps: [
      {
        title: 'Reject an implausible price',
        needle: 'if (price < reference - band || price > reference + band)',
        lines: 2,
        explain:
          'The gateway expresses prices in whole ticks. With a reference of 100 and a band of 5, values from 95 through 105 pass this check. An out-of-band order returns immediately, before it can reserve any quantity.',
        example:
          'Order #3 offers to sell at 150. It returns “price band” even though the size is only one.',
      },
      {
        title: 'Count promises before accepting more',
        needle: 'position + buys + size > limit',
        lines: 2,
        explain:
          'For a buy, add what the account already holds, its open buy orders and the new request. That is the largest position it could reach if all those buys fill. The sell calculation checks the lowest possible position separately.',
        example:
          'Order #1 reserves seven while the position stays zero. Order #2 would make 0 + 7 + 4 = 11 against a cap of ten, so the gateway returns “position limit”.',
      },
      {
        title: 'Move a fill from the hold to the account',
        needle: 'position += order.side == Side::buy ? quantity : -quantity;',
        explain:
          'fill first subtracts the executed amount from the order and its reservation. This line then adds purchased shares to the filled position or subtracts sold shares. cancel can release whatever portion is still outstanding.',
        example:
          'Two of the seven reserved buys fill. The position becomes two and five remain on hold. Canceling order #1 releases those five. The next display reads “Position 2 open buys 0 open sells 0”.',
      },
      {
        title: 'Check a rolling one-second window',
        needle: 'ms - accepted[next] < 1000',
        lines: 2,
        explain:
          'Three timestamp slots keep the times of the last three accepted submissions. Once those slots are full, the earliest acceptance must be at least 1,000 milliseconds old for another order to pass.',
        example:
          'Acceptances at 0, 30 and 40 ms fill the history. Order #6 at 50 ms is too early. Its retry at 1,000 ms can replace the acceptance at time zero.',
      },
    ],
    experiment: {
      from: 'send(1000, 6, Side::buy, 100, 1);',
      to: 'send(999, 6, Side::buy, 100, 1);',
      task: 'Change the last send(1000, 6, Side::buy, 100, 1) in the first scenario to use time 999.',
      prediction:
        'Will the earliest accepted order still count inside the one-second window? Does a rejected request change the open buy quantity?',
      result:
        'Both attempts for order #6 now print “order rate”. The position stays two with one open buy and two open sells. The separate 10,000-arrival replay still accepts 30.',
    },
  },
  'latency-budget': {
    scenario: {
      title: 'Why does a parcel scanner occasionally feel slow?',
      story:
        'A warehouse scanner typically confirms a barcode immediately. A few scans wait for a sleeping worker to wake up. A customer reports a long pause, yet the median looks excellent. To understand that experience, the warehouse needs to study the slow end of its timings as well.',
      bridge:
        'The trading example follows the same question for 100 price updates. It adds illustrative costs for receiving data, reading memory and occasionally waking a thread. One microsecond is 1,000 nanoseconds. The program calculates a budget from inputs you can change.',
    },
    steps: [
      {
        title: 'Separate the costs you can change',
        needle: 'Costs assumed{1, 80, 600, 4000, 20000};',
        explain:
          'These five numbers are assumed nanoseconds for a nearby cache read, a main-memory read, receiving a message, waking the thread and an external round trip. Keeping each cost separate lets you ask which change affects local response.',
        example:
          'The input assigns 80 ns to a main-memory read and 20,000 ns to the external round trip. Both are model inputs you can replace with measurements for another machine.',
      },
      {
        title: 'Compute one local processing time',
        needle: 'return c.receive + c.cache * cached_reads',
        explain:
          'local adds the costs along a path where each step waits for the last. The conditional expression adds the wake-up cost only when slept is true.',
        example:
          'The ordinary cost is 600 + 10 × 1 + 2 × 80 = 770 ns. A sleeping worker adds 4,000 ns and brings the same path to 4,770 ns.',
      },
      {
        title: 'Build a batch with three slow messages',
        needle: 'bool slept = message >= 97;',
        lines: 2,
        explain:
          'The loop numbers messages from 0 through 99. This comparison makes the last three wait for scheduling. Each array element records the modeled local time for one message.',
        example: 'The finished batch contains 97 values of 770 and three values of 4,770.',
      },
      {
        title: 'Read the median and the slow tail',
        needle: 'return samples[(percent * N + 99) / 100 - 1];',
        explain:
          'After sorting the samples, this nearest-rank formula picks a position. With 100 observations, p50 is the 50th value and p99 is the 99th. The final calculation adds the separately modeled external trip to the local p99.',
        example:
          'The 50th value is 770 ns, the 99th is 4,770 ns, and adding 20,000 ns gives a complete modeled p99 of 24,770 ns.',
      },
    ],
    experiment: {
      from: 'message >= 97',
      to: 'message >= 99',
      task: 'Change message >= 97 to message >= 99. This leaves exactly one slow message out of 100.',
      prediction:
        'Will the 99th sorted result still include the wake-up? What time would the slowest individual message take?',
      result:
        'Local p99 falls to 770 ns and the total at p99 becomes 20,770 ns. The 100th message still takes 4,770 ns locally. The reported percentile can hide that one slow event.',
    },
  },
  'trading-session': {
    scenario: {
      title: 'Follow one purchase through a ticket desk',
      story:
        'A seller phones a ticket desk with three seats at 103 each. A buyer asks for two. One clerk records the offer, another checks the buying limit, and the venue confirms how many seats changed hands. If a numbered update is missing, the desk needs a fresh inventory before promising more seats.',
      bridge:
        'This program connects the parser, ring, dispatcher, gateway and order book from the other labs. The offer becomes a synthetic quote. A small Router requests two shares for each usable quote. The venue runs on the same machine so you can follow the request and its reply in one C++ file.',
    },
    steps: [
      {
        title: 'Hand an offer from the feed to the consumer',
        needle: 'if (auto tick = feed::parse(packet))',
        lines: 2,
        explain:
          'The network thread converts the packet into a Tick and publishes it through the shared ring. The consumer copies it out. Only the consumer then changes the book, the strategy and the account, so those three components share a single owner thread.',
        example:
          'Packet “1,103,3” crosses the ring as sequence 1 with three shares offered at 103. The separate zero-sequence marker ends the stream after all real packets.',
      },
      {
        title: 'Check the sequence before making a decision',
        needle: 'if (stale || tick->sequence != expected)',
        lines: 5,
        explain:
          'The receiver expects consecutive sequence numbers. If an update is missing, it marks its view stale and skips the handling that creates an order. This demo stops using that feed for decisions once it needs a snapshot.',
        example:
          'Sequences 1 and 2 pass. When sequence 4 arrives, the receiver is waiting for 3. “Hold for snapshot” appears and the router receives no quote from that packet.',
      },
      {
        title: 'Send a quote to the strategy',
        needle: 'bus.publish({ask - 1, ask});',
        explain:
          'The consumer has placed the offered shares in the simulated venue. It now constructs a quote with a one-tick gap and sends the same values to the midpoint listener and to the Router callback.',
        example:
          'An offer at 103 gives a bid of 102 and an ask of 103. The router prepares a request for two shares at that ask.',
      },
      {
        title: 'Reserve shares before sending an order',
        needle: 'auto decision = gateway.submit',
        lines: 4,
        explain:
          'The gateway checks and reserves the request. Only an accepted result reaches book.add, where the venue attempts to match the order. A rejection ends this callback before execution.',
        example:
          'The first request at 103 is inside the 95–105 band. The next quote has ask 106, so the gateway replies “price band” and the account gains no shares from it.',
      },
      {
        title: 'Record what actually filled',
        needle: 'int filled = wanted - remaining;',
        lines: 7,
        explain:
          'The venue reports how much of the buyer’s order is still waiting. Subtract that from the requested size to get the completed amount. The router updates the account for the fill and cancels any unmatched remainder in both the book and the gateway.',
        example:
          'Three shares were available for a two-share request. The buyer has zero left waiting, so the account gains two. The output reads “Executed 2 of 2”, followed by a position of two.',
      },
    ],
    experiment: {
      from: '"4,104,2"',
      to: '"3,104,2"',
      task: 'In the packet list in main, replace “4,104,2” with “3,104,2”. Leave its price and size alone.',
      prediction:
        'The third offer now arrives in sequence at an acceptable price. What should the account hold after the rejected middle request and this last purchase?',
      result:
        'The last packet now reaches the router and fills two at 104. The account moves from two shares to four with no open buys. The “Hold for snapshot” line disappears.',
    },
  },
};
