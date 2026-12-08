// Descriptions and component names also provide a text reading of each diagram.
export const architectureNotes = {
  'order-book': {
    title: 'Inside the matching engine',
    description:
      'Follow order #4, a request to buy five shares at a limit of 103. The book uses a price index to find available sellers, then uses arrival order to choose between sellers asking the same price.',
    components: [
      [
        'OrderBook::add',
        'Validates the ID, price and quantity, then asks match() to spend as much of the incoming order as eligible sellers can supply.',
      ],
      [
        'occupied and ladder',
        'A bit marks each nonempty price level. The matching loop finds the best eligible price and reads the first order ID at that level.',
      ],
      [
        'orders and unlink',
        'Each order stores its own remaining quantity and its neighbours’ IDs. A completed or canceled order leaves the line. A size reduction at the same price keeps its place.',
      ],
    ],
    takeaway:
      'A buyer offering 103 can reach the queue at 103. With a limit of 102, the loop stops before either seller gives up a share and the buyer waits on the bid side.',
  },
  'tick-ring': {
    title: 'The handoff between two threads',
    description:
      'Imagine workers putting numbered delivery slips into trays. One worker produces slips, the other collects them in order. In C++, the tray holds a Tick by value, and the two cursors tell each worker when a slot is safe to touch.',
    components: [
      [
        'parse and the network thread',
        'The producer reads the packet’s sequence, price and size. A bad packet such as “oops” increments the malformed count before it reaches the ring.',
      ],
      [
        'Ring::push',
        'Only the producer changes write. It stores the entire tick before publishing the new cursor. The next slot reaching read means all three usable places are taken.',
      ],
      [
        'Ring::pop and the strategy thread',
        'The consumer observes publication, copies the tick, then advances read so the producer can reuse the slot. A private expected sequence lets the strategy spot a missing update.',
      ],
    ],
    takeaway:
      'In this run the reader pauses while ticks #1–3 fill the ring. Tick #4 gets dropped. After those trays are emptied, tick #5 arrives and tells the reader that #4 is missing.',
  },
  'event-dispatch': {
    title: 'One broadcast, two independent listeners',
    description:
      'An information board and an alarm need different answers from the same quote. Here the caller owns two listener objects. The dispatcher remembers references to them and calls both before the next quote enters.',
    components: [
      [
        'main and Quote',
        'main rejects an invalid quote before broadcasting. A bid of 100 and an ask of 106 pass its checks, so both listeners see this pair.',
      ],
      [
        'Dispatcher::publish',
        'The tuple borrows the concrete listeners. std::apply expands it, and the comma fold calls Midpoint first and SpreadAlarm second on the caller’s thread.',
      ],
      [
        'Midpoint and SpreadAlarm',
        'Midpoint stores the sum 206 so dividing by two yields 103. SpreadAlarm compares the gap of six to its limit of three and increments its own wide-quote counter.',
      ],
    ],
    takeaway:
      'The dispatcher holds references for its entire lifetime. Keeping both subscribers alive makes those references valid, while keeping callbacks short lets the next listener receive the quote promptly.',
  },
  'risk-gate': {
    title: 'The account ledger before and after a fill',
    description:
      'A share already promised to an open order can still turn into a purchase. The gateway tracks those promises separately from completed trades so a second order cannot accidentally push the account past its limit.',
    components: [
      [
        'Gateway::submit',
        'Checks the timestamp, order identity, allowed price, worst-case position and recent acceptance rate. The three acceptance timestamps are kept in a fixed-size ring.',
      ],
      [
        'orders, buys, sells and position',
        'orders[id] records the unfilled amount. buys and sells total the open commitments on each side. position records only quantities that have actually filled.',
      ],
      [
        'Gateway::fill and cancel',
        'Filling two of a seven-share buy moves two from the reservation into position. Canceling that order then releases its five unfilled shares.',
      ],
    ],
    takeaway:
      'A second buy of four when seven buys are already open would reach eleven, above the limit of ten. Rejecting that order leaves the original reservation at seven.',
  },
  'latency-budget': {
    title: 'How an assumed delay reaches the percentile report',
    description:
      'Each dot represents one modeled price update. Most take the short path, while three wait for the scheduler. Following the numbers through the program shows why a fast median can coexist with a much slower p99.',
    components: [
      [
        'Costs and local()',
        'The input gives 600 ns of receive work, ten cache reads at 1 ns each and two dependent memory reads at 80 ns each. local() adds 4,000 ns when slept is true.',
      ],
      [
        'local_samples and percentile()',
        'main fills 100 durations. percentile() sorts a copy and returns the nearest-rank sample. Positions 1–97 are 770 ns. Positions 98–100 are 4,770 ns.',
      ],
      [
        'External round trip',
        'The model holds the assumed 20,000 ns trip outside the local samples. Adding it after local p99 gives a total scenario of 24,770 ns.',
      ],
    ],
    takeaway:
      'These are editable assumptions. A conclusion about a particular machine requires timestamps from that machine, with local processing and external travel measured at distinct boundaries.',
  },
  'trading-session': {
    title: 'Which thread owns each decision?',
    description:
      'Follow the record “1,103,3”, an offer of three shares at 103. One worker reads a short list of packets. The consumer runs the strategy, account checks and exchange simulation in the same process.',
    components: [
      [
        'Feed worker and Ring',
        'The worker parses the packets and waits for ring capacity. An end marker with sequence zero enters after the real ticks, letting the consumer drain before shutdown.',
      ],
      [
        'Consumer and Dispatcher',
        'The consumer checks continuity, loads the offer into its local venue book, then broadcasts a bid of 102 and ask of 103. Sequence 4 arriving while 3 is expected suspends further decisions.',
      ],
      [
        'Router, Gateway and venue book',
        'Router reserves two shares through Gateway before submitting to the simulated book. It reports the actual fill back to Gateway and cancels any unfilled remainder in both places.',
      ],
    ],
    takeaway:
      'If only one share is offered, the two-share buy fills one. The gateway finishes with position one and zero open buys. A live exchange would send execution reports across a network boundary.',
  },
};
