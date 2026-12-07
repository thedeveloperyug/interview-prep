export default {
  "sequences": {
    programNote: "The loop deliberately fills all available slots, then push_back(48) forces growth. Compare size and capacity before and after. The last value must be 48, while the reported capacities depend on the standard library.",
    title: "Growing a playlist",
    setup: "A music player appends songs, plays the next one, and sometimes inserts a song near the beginning. The right container depends on which of these operations happens often.",
    scenes: [
      {
        title: "Growing a full vector",
        steps: [
          ["Full", "[A, B, C]", "In this example size and capacity are both three. There is no spare slot to construct another song."],
          ["Grow", "move or copy A, B, C", "push_back needs a larger allocation. The vector preserves the existing values while transferring them to new storage."],
          ["Append", "[A, B, C, D]", "The fourth song is now live. The allocation address changed and old references are invalid. The new capacity depends on the implementation."],
        ],
      },
      {
        title: "Adding to either end of a deque",
        steps: [
          ["Queue", "[B, C]", "The player keeps songs in play order."],
          ["Urgent song", "push_front(A)", "A deque can extend an end efficiently using its segmented layout."],
          ["Later song", "push_back(D)", "The resulting order is A, B, C, D. Indexing works even though consecutive elements need not all share one contiguous block."],
        ],
      },
      {
        title: "Inserting at a known node",
        steps: [
          ["Position", "A → C", "The playlist already holds an iterator to the insertion position."],
          ["Insert", "A → B → C", "A list links the new node into place. Iterators to existing nodes remain valid."],
          ["Traversal", "visit nodes in order", "Finding a position by numeric index still requires walking links. A forward_list can link after a known predecessor using insert_after."],
        ],
      },
      {
        title: "Fixing the equalizer bands",
        steps: [
          ["Definition", "array<int, 3>", "Bass, mid, and treble form a fixed three-band setting."],
          ["Update", "bands[1] = 5", "Updating the mid band changes the existing middle element."],
          ["Layout", "[bass, mid, treble]", "All three elements remain adjacent and the array keeps its original size."],
        ],
      },
    ],
  },
  "associative": {
    programNote: "The ordered map prints apple before pear because it iterates in key order. In the separate hash map, indexing the missing pear key first creates a zero-initialized count. Incrementing it produces 1.",
    title: "Looking up orders in a shop",
    setup: "The shop needs both an alphabetized catalogue and quick order lookups. Keys determine how records are found and whether equivalent entries are allowed.",
    scenes: [
      {
        title: "Listing products alphabetically",
        steps: [
          ["Insert", "pear, apple", "A map associates each key with a product count."],
          ["Traverse", "apple → pear", "The comparator determines ordered iteration. A set uses the same ordered-key idea without a separate mapped value."],
          ["Repeated key", "multimap keeps both", "A multimap can keep several entries with equivalent keys, such as multiple offers for one product."],
        ],
      },
      {
        title: "Finding an order by number",
        steps: [
          ["Key", "order 731", "The caller knows the order identifier and needs its details."],
          ["Hash", "choose bucket", "The hash and the table layout narrow the search to a bucket. Different keys can land in the same bucket."],
          ["Compare", "matching key → order", "Equality identifies the right entry among collisions. Average lookup can be constant time with a suitable distribution."],
        ],
      },
      {
        title: "Growing the table",
        steps: [
          ["Initial", "4 entries / 4 buckets", "The load factor is one entry per bucket on average."],
          ["Insert", "growth triggers rehash", "At the table’s threshold it may allocate more buckets and redistribute entries."],
          ["After", "iterators invalidated", "Look up a fresh iterator before iterating again. References to existing elements survive a rehash."],
        ],
      },
    ],
  },
  "adapters": {
    programNote: "The inputs arrive as 2, 7, then 4. The stack exposes 4 because it arrived last, the queue exposes 2 because it arrived first, and the default priority queue exposes the largest value, 7.",
    title: "Choosing the next job",
    setup: "A desktop application needs an undo history, a print queue, and an urgent-work queue. Each structure answers a different question about which item comes next.",
    scenes: [
      {
        title: "Undoing the latest edit",
        steps: [
          ["Push", "type A, then type B", "Record each edit on a stack when it happens."],
          ["Top", "type B", "The last edit is the one the user expects Undo to reverse."],
          ["Pop", "type A is next", "Remove B’s history entry after reversing it. Earlier edits remain below."],
        ],
      },
      {
        title: "Serving prints in arrival order",
        steps: [
          ["Arrivals", "report, then photo", "Push both jobs onto the queue as they arrive."],
          ["Front", "report", "The earliest unserved job is selected."],
          ["Pop", "photo moves to front", "Removing the report makes the photo the next job without changing arrival order."],
        ],
      },
      {
        title: "Scheduling by urgency",
        steps: [
          ["Ready", "priorities 2, 7, 4", "Three jobs become eligible for processing."],
          ["Top", "priority 7", "With the usual largest-first comparator the most urgent value is selected regardless of arrival."],
          ["Pop", "next priority 4", "Removing seven restores the heap ordering and exposes the next highest priority."],
        ],
      },
    ],
  },
  "iterators": {
    programNote: "After erasing 2, the next element 3 occupies the old index of 2. The loop uses the iterator returned by erase, and repeats the same logic for 4. The surviving values are 1, 3, and 5.",
    title: "Removing expired reminders",
    setup: "A calendar walks reminders in order, erasing ones that have expired. The iterator must always identify a position that still exists.",
    scenes: [
      {
        title: "Reading a stream of reminders",
        steps: [
          ["Input", "next record", "A single-pass input iterator can consume records from a stream. Previous positions may be unavailable."],
          ["Output", "write filtered record", "An output iterator can send kept reminders to a destination without providing a readable history."],
          ["Forward", "make a second pass", "A forward range supports independent passes, which matters when one pass counts records and a later pass processes them."],
        ],
      },
      {
        title: "Choosing navigation operations",
        steps: [
          ["Linked history", "++it or --it", "A bidirectional iterator can move one item in either direction."],
          ["Indexed list", "it + 20", "Random-access iterators can jump twenty positions in constant time."],
          ["Flat buffer", "adjacent addresses", "Contiguous iterators add a memory-layout guarantee useful when passing a block of reminders to a buffer API."],
        ],
      },
      {
        title: "Erasing the current reminder",
        steps: [
          ["Before", "[A, B, C], it → B", "B has expired. The iterator still points at a live vector element."],
          ["Erase", "C shifts left", "Removing B invalidates the old position and subsequent iterators, including the old end."],
          ["Continue", "it = erase(it) → C", "The returned iterator points at the next surviving element, so the loop checks C instead of skipping it."],
        ],
      },
    ],
  },
  "algorithms": {
    programNote: "Sorting orders the input, filtering retains 2, 4, and 6, and the transform view squares them as the final loop reads them. The printed sequence is 4, 16, 36.",
    title: "Preparing a sales report",
    setup: "A report filters and summarizes daily sales. Library algorithms express finding, ordering, and transforming records independently from the storage container.",
    scenes: [
      {
        title: "Preparing the totals",
        steps: [
          ["Order", "sort [6, 2, 4] → [2, 4, 6]", "Sorting arranges the records for the report. A separate find can locate an exact value."],
          ["Transform", "× 2 → [4, 8, 12]", "Mapping each input into an output range creates doubled values."],
          ["Accumulate", "0 + 4 + 8 + 12 = 24", "The initial zero selects the accumulator type. A floating-point total should start with a suitable floating-point value."],
        ],
      },
      {
        title: "Finding the first qualifying sale",
        steps: [
          ["Sorted values", "[2, 4, 4, 8]", "The range meets the ordering requirement for lower_bound."],
          ["Target", "at least 4", "The search repeatedly narrows the portion that can contain the first qualifying item."],
          ["Answer", "index 1", "The first four qualifies even though a later four also matches. A target above eight would give the end position."],
        ],
      },
      {
        title: "Splitting independent work",
        steps: [
          ["Batch", "four sales records", "Suppose each record’s tax calculation reads only that record."],
          ["Parallel policy", "possibly split work", "An implementation may schedule independent calculations on workers when its backend supports it."],
          ["Output", "one result per record", "Separate output positions avoid conflicting writes. Updating one ordinary shared total from all workers would require coordination."],
        ],
      },
      {
        title: "Building a lazy pipeline",
        steps: [
          ["Source", "[2, 3, 4]", "The report owns this sequence for the entire traversal."],
          ["Filter", "even → 2, 4", "A view describes which elements to keep. Creating the view alone need not compute them."],
          ["Transform", "squares → 4, 16", "As the consumer asks for the next value, the composed view filters and squares elements on demand."],
        ],
      },
    ],
  },
  "deduction": {
    programNote: "The first structured binding copies the pair, so changing x to 8 changes the local copy. The second binding refers to the original pair, so changing original_y to 9 changes position. Compare the output lines 8 4 and 3 9.",
    title: "Updating a map marker",
    setup: "A mapping app stores coordinates in pairs. Whether an edit changes the map depends on whether the local name is a copy or a reference.",
    scenes: [
      {
        title: "Copying or referring to a coordinate",
        steps: [
          ["Marker", "x = 3", "A selected marker owns its current horizontal position."],
          ["Copy", "auto x = marker.x", "Assigning 8 to this local changes the copy. The marker still has x equal to three."],
          ["Reference", "auto& x = marker.x", "Assigning through this reference changes the marker itself. const auto& is useful for a read-only inspector."],
        ],
      },
      {
        title: "Returning access to a coordinate",
        steps: [
          ["Field", "marker.x is int", "For an unparenthesized member access, decltype can produce the field’s declared type."],
          ["Expression", "(marker.x) is an lvalue", "With parentheses, decltype follows the expression category and yields int& for a mutable marker lvalue here."],
          ["Return", "decltype(auto)", "A helper that returns the parenthesized field can return a reference. The marker must outlive the caller’s use of that reference."],
        ],
      },
      {
        title: "Unpacking a pair",
        steps: [
          ["Position", "pair{3, 4}", "The map stores its current x and y together."],
          ["Copy bindings", "auto [x, y]", "Changing x on the copied pair moves only the local coordinates."],
          ["Reference bindings", "auto& [mx, my]", "Setting my to nine now updates the second member of the underlying map position."],
        ],
      },
    ],
  },
  "lambdas": {
    programNote: "The captured factor keeps its value 3 even after multiplier becomes 9. Passing 4 through the stored callable gives 12. Passing 1.5 directly to the generic lambda uses the same factor and gives 4.5.",
    title: "Saving a photo filter for later",
    setup: "A user selects a brightness factor and saves a filter. The saved callable must still behave correctly after the settings screen closes.",
    scenes: [
      {
        title: "Remembering a slider value",
        steps: [
          ["Settings", "factor = 3", "The slider has a current value when the filter is created."],
          ["Value capture", "[factor]", "The closure keeps its own copy of three. Moving the slider to nine leaves the saved factor at three."],
          ["Apply", "pixel 4 → 12", "A reference capture would consult the original variable and would need that variable to stay alive until application."],
        ],
      },
      {
        title: "Handing a filter its own settings",
        steps: [
          ["Owner", "unique filter table", "The settings screen initially owns a lookup table."],
          ["Init-capture", "table = std::move(table)", "The closure takes ownership so the screen can disappear while the filter still uses its table."],
          ["Generic input", "auto pixel", "A generic parameter lets the body work with supported pixel types while the captured table remains part of the callable."],
        ],
      },
      {
        title: "Storing different filters",
        steps: [
          ["Choices", "brightness / contrast", "Two different lambda expressions have different closure types."],
          ["Uniform slot", "function<int(int)>", "A copyable compatible callable can be stored behind one signature in the processing pipeline."],
          ["Call", "filter(4)", "The pipeline invokes the selected behavior through the slot. std::bind can also prebind arguments when creating a callable."],
        ],
      },
    ],
  },
  "vocabulary": {
    programNote: "half(7) cannot form two equal integer groups, so its expected result carries the error “odd input”. The second example stores 2.5 in the double alternative of a variant. The visitor receives that active value and prints it.",
    title: "Returning a result from a file importer",
    setup: "Importing a file can yield a measurement, a missing field, or a reason the file failed. Choose a result type that lets the caller handle each case.",
    scenes: [
      {
        title: "Representing a missing measurement",
        steps: [
          ["Record", "temperature field absent", "Zero degrees is a valid reading, so using zero for missing would lose information."],
          ["Parse", "optional<double> empty", "An empty optional directly represents absence."],
          ["Display", "show a blank field", "Only dereference an engaged optional. A screen can choose a separate fallback for missing data."],
        ],
      },
      {
        title: "Holding a count or a measurement",
        steps: [
          ["Input", "2.5 litres", "Some records store integer counts while others store decimal measurements."],
          ["Variant", "double alternative active", "A variant represents one selected type from a known list."],
          ["Visitor", "format 2.5", "visit invokes the formatter with the active value so it can use the correct operations."],
        ],
      },
      {
        title: "Choosing fixed fields or open-ended data",
        steps: [
          ["Fixed row", "tuple<int, string>", "The importer knows a row has an ID and a name in fixed positions."],
          ["Extension field", "any stores double", "A plugin field may hold a runtime-selected copyable type."],
          ["Read", "any_cast<double>(&field)", "The pointer form gives a pointer when the stored type matches and null otherwise. A tuple field can instead be selected at compile time."],
        ],
      },
      {
        title: "Explaining a rejected record",
        steps: [
          ["Input", "split count 7 in half", "The importer requires two equally sized integer batches."],
          ["Validation", "odd input", "expected<int, Error> can hold a specific error when the rule fails."],
          ["Caller", "show why import failed", "A valid even count would produce a value. An error alternative lets the UI explain what the user can fix."],
        ],
      },
    ],
  },
  "exceptions": {
    programNote: "The zero denominator triggers a domain_error before any division occurs. Control transfers to the handler, which prints “Handled: division by zero”. The code after the throw inside divide is skipped.",
    title: "Saving a document safely",
    setup: "A text editor must tell the user when a save fails and keep its document coherent. Think about the state left behind at each possible failure point.",
    scenes: [
      {
        title: "Propagating a save failure",
        steps: [
          ["Writer", "cannot write bytes", "The low-level writer detects an error it cannot recover from locally."],
          ["Throw", "unwind file owners", "The exception crosses intermediate functions. Fully constructed automatic owners release resources during unwinding."],
          ["Catch", "show save error", "A handler at the document boundary can explain the failure and keep the editor open."],
        ],
      },
      {
        title: "Preserving the last good version",
        steps: [
          ["Before", "document = version A", "The application promises edits are visible only after validation succeeds."],
          ["Prepare", "build version B privately", "If allocation or validation throws here, the live document is still A."],
          ["Commit", "nonthrowing swap", "A suitable nonthrowing commit gives this update the strong guarantee. The basic guarantee would permit a changed but valid document."],
        ],
      },
      {
        title: "Relocating an edit history",
        steps: [
          ["Buffer", "history must grow", "The vector needs to transfer its entries to larger storage."],
          ["Inspect type", "noexcept move", "A nonthrowing move can transfer ownership without introducing a midway move failure."],
          ["Relocate", "preserve guarantees", "When copying is possible and move may throw, an implementation can copy to preserve the strong guarantee. Breaking a noexcept promise calls terminate."],
        ],
      },
      {
        title: "Returning an expected failure",
        steps: [
          ["Request", "open missing file", "A missing recent file is an ordinary event the application can handle."],
          ["Result", "expected holds file error", "A value-based error makes success and failure explicit at the call site."],
          ["Recovery", "ask for another path", "The UI inspects the error and can offer a specific recovery while keeping the open document."],
        ],
      },
    ],
  },
  "utilities": {
    programNote: "subspan(1) borrows the last two samples. Doubling them in place changes the middle sample from 7 to 14. The separate duration conversion turns two seconds into 2000 milliseconds before printing.",
    title: "Producing a timed sensor report",
    setup: "A command-line tool reads a batch of sensor values and emits a report. Standard vocabulary helps it carry paths, time units, and views through the pipeline.",
    scenes: [
      {
        title: "Building a report path and deadline",
        steps: [
          ["Path", "reports / daily.txt", "A filesystem path composes components using the platform’s path rules."],
          ["Interval", "2 seconds", "A chrono duration carries its unit in its type."],
          ["Timer API", "2000 milliseconds", "duration_cast performs the unit conversion before passing the count to an endpoint that expects milliseconds."],
        ],
      },
      {
        title: "Building a report module",
        steps: [
          ["Interface", "export module report", "A module interface defines which declarations other code can import."],
          ["Export", "export format_row", "Export the formatter that the app needs while keeping implementation helpers internal."],
          ["Consumer", "import report", "The build must make the module interface available before compiling the importing translation unit."],
        ],
      },
      {
        title: "Formatting part of a batch",
        steps: [
          ["Storage", "[5, 7, 9]", "The owner keeps its samples alive through the formatting call."],
          ["Span", "subspan(1) → [7, 9]", "A span describes a contiguous part of the existing buffer. Doubling through a mutable view changes the owner’s values to 14 and 18."],
          ["Report", "format text → print", "Formatting can create a string, while print can send formatted output directly to a destination on supported libraries."],
        ],
      },
      {
        title: "Building across toolchains",
        steps: [
          ["Target", "device SDK vs desktop SDK", "Both compilers might accept a recent language mode while shipping different library versions."],
          ["Check", "feature-test macro", "Test the macro for the needed library feature and include its documented header."],
          ["Fallback", "explicit checked access", "If a deployment library lacks the desired newer checked accessor, validate the index before accessing the span."],
        ],
      },
    ],
  },
};
