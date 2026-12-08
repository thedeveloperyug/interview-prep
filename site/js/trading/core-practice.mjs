export const corePractice = {
  lifetime: {
    scenario:
      'A quote screen owns a price snapshot of 104. An export job takes a copy of its shared pointer. When the job finishes, its local reader goes out of scope.',
    question: 'What should the screen’s snapshot report after the export job ends?',
    choices: [
      {
        text: 'Zero owners; the price was deleted',
        feedback:
          'The screen still holds the original snapshot. Deletion waits until the final shared owner releases it.',
        correct: false,
      },
      {
        text: 'One owner, still holding the price 104',
        feedback:
          'The copy raises the count to two. Leaving the inner scope releases the reader, taking the count back to one. Both owners referred to the same price.',
        correct: true,
      },
      {
        text: 'Two owners until the screen closes',
        feedback:
          'The inner braces determine the reader’s lifetime. Its destructor runs as soon as execution leaves that block.',
        correct: false,
      },
    ],
  },
  'dispatch-types': {
    scenario:
      'A pricing screen can read three sources. The venue quotes 103, a replay quotes 101, and a saved snapshot quotes 102. The variant called choice currently holds Snapshot{}.',
    question: 'Which price will std::visit display for choice?',
    choices: [
      {
        text: '101 from Replay',
        feedback:
          'Replay is one type the variant can hold. Constructing choice with Replay{} would select that feed.',
        correct: false,
      },
      {
        text: '103 from the live venue',
        feedback:
          'The venue supplies the separate virtual call through feed. The visit reads the object stored in choice.',
        correct: false,
      },
      {
        text: '102 from Snapshot',
        feedback:
          'visit gives the lambda a reference to the active alternative. Here that object is a Snapshot, whose price() returns 102.',
        correct: true,
      },
    ],
  },
  mpmc: {
    scenario:
      'Two writers put quantities 7, 11, 13 and 17 into the four-slot queue. After both finish, two readers race to take the items and add up their own totals.',
    question: 'What can you predict without knowing which reader runs first?',
    choices: [
      {
        text: 'The two reader totals add up to 48',
        feedback:
          'Each successful pop claims one item with an atomic compare-and-swap. The split between readers may change, but 7 + 11 + 13 + 17 always gives 48.',
        correct: true,
      },
      {
        text: 'Each reader receives exactly two items',
        feedback:
          'A reader keeps popping while items remain. The scheduler could give one reader time to drain all four.',
        correct: false,
      },
      {
        text: 'Both readers may claim the same last item',
        feedback:
          'If one reader changes the queue first, the other reader’s compare-and-swap fails. It checks the updated state before claiming an item.',
        correct: false,
      },
    ],
  },
  'move-feed': {
    scenario:
      'A router receives a named packet containing XYZ. The caller still needs it for a later delivery and first calls route(original).',
    question: 'What does this first delivery do?',
    choices: [
      {
        text: 'Move XYZ into a new owner',
        feedback:
          'The consuming overload takes an rvalue. The later call route(std::move(original)) selects that path.',
        correct: false,
      },
      {
        text: 'Borrow the packet and print “Borrow XYZ”',
        feedback:
          'A named object passed this way is an lvalue. std::forward preserves that category, so deliver takes a const reference and the caller keeps its packet.',
        correct: true,
      },
      {
        text: 'Make a separate copy of XYZ',
        feedback:
          'Both route and the selected deliver overload use references. No Packet copy is created by this delivery.',
        correct: false,
      },
    ],
  },
  'compile-dispatch': {
    scenario:
      'Two venues cap a quoted price at 100 major units. One uses one tick per unit, the other uses two. The incoming integer in the example is 180 ticks.',
    question: 'Which venue accepts 180 ticks?',
    choices: [
      {
        text: 'Both venues',
        feedback: 'The whole-tick specialization sets its limit at 100 ticks. A quote of 180 exceeds it.',
        correct: false,
      },
      {
        text: 'Only the whole-tick venue',
        feedback: 'On that venue 180 ticks means 180 major units. The configured maximum is 100.',
        correct: false,
      },
      {
        text: 'Only the half-tick venue',
        feedback:
          'Its scale gives a limit of 100 × 2 = 200 ticks, so 180 fits. The template fixes each limit at compile time, and the incoming price is checked against it.',
        correct: true,
      },
    ],
  },
  locality: {
    scenario:
      'A dashboard finds price 102 with six shares in a sorted vector. It saves the iterator named found, then reserves more than the vector’s current capacity.',
    question: 'How can the dashboard safely read the six shares again?',
    choices: [
      {
        text: 'Search the vector again and use the new iterator',
        feedback:
          'Increasing capacity here moves the elements to new storage. lower_bound on the current vector locates price 102 again. Check the result and key before reading the quantity.',
        correct: true,
      },
      {
        text: 'Dereference the saved iterator because the size stayed the same',
        feedback:
          'The size counts elements. The reserved capacity determines whether storage moves, and this call requests more than the old allocation can hold.',
        correct: false,
      },
      {
        text: 'Save a pointer from found before reserve and use that instead',
        feedback:
          'That pointer would still identify an element in the old storage. Reallocation invalidates pointers and iterators to those elements.',
        correct: false,
      },
    ],
  },
  'checked-wire': {
    scenario:
      'A quantity counter already holds the largest value its signed int can represent. The feed adds one more. The decoder calls add_size(maximum, 1).',
    question: 'What does the caller receive?',
    choices: [
      {
        text: 'A negative quantity produced by wrapping',
        feedback:
          'Signed overflow has undefined behavior in C++. This function checks the remaining room before evaluating the addition.',
        correct: false,
      },
      {
        text: 'An empty optional, so it prints “Quantity overflow rejected”',
        feedback:
          'With one more unit requested, maximum is larger than maximum minus one. The guard returns an empty optional before adding.',
        correct: true,
      },
      {
        text: 'The maximum value again',
        feedback:
          'Keeping the maximum would be a saturation policy. This decoder instead reports failure so its caller can choose what to do.',
        correct: false,
      },
    ],
  },
  'modern-packet': {
    scenario:
      'A receiver reads five bytes spelling ABC,4. Change the final byte to 2. The parser accepts positive quantities and the recorder’s minimum is three.',
    question: 'What happens when the recorder sees ABC,2?',
    choices: [
      {
        text: 'The parser rejects the packet as malformed',
        feedback:
          'The quantity field is a complete positive integer. The minimum of three belongs to the recorder, which runs after parsing succeeds.',
        correct: false,
      },
      {
        text: 'The running total increases to two',
        feedback:
          'The recorder compares the quantity with its captured minimum before adding. Two falls below that threshold.',
        correct: false,
      },
      {
        text: 'The packet parses, and the recorded total stays zero',
        feedback:
          'The symbol view borrows ABC from the packet. The recorder prints quantity 2 and skips the addition, giving “ABC quantity 2 recorded total 0”.',
        correct: true,
      },
    ],
  },
};
