export default {
  "compilation": {
    programNote: "Follow GREETING from its definition to the output line. The preprocessor substitutes the quoted text before compilation. The executable therefore prints “Hello from C++”. The small program uses one source file, while the route planner walkthrough shows how several compiled files fit together.",
    title: "Shipping a route planner",
    setup: "A navigation app has one file for the map screen and another for calculating distance. You change one formula and press Build. How does the screen end up calling the new version?",
    scenes: [
      {
        title: "Expanding the map header",
        steps: [
          ["Source", "#include \"map.hpp\"", "The screen asks for the map declarations so the compiler can check calls made below this line."],
          ["Include guard", "MAP_HPP defined", "Two headers include map.hpp. The first inclusion sets the guard and supplies the declarations. The second sees the guard and skips the body."],
          ["Translation unit", "screen.cpp + declarations", "The compiler receives the expanded source as one unit. The distance implementation can still live in another file."],
        ],
      },
      {
        title: "Turning a formula into instructions",
        steps: [
          ["Expression", "minutes = km * 2", "The compiler checks that the operands and result have compatible types."],
          ["Instructions", "load → multiply → store", "One possible translation loads the distance, doubles it, and stores a result. An optimizer may combine these operations."],
          ["Object file", "route.o", "The assembler encodes the instructions. References to functions elsewhere can still need a linker."],
        ],
      },
      {
        title: "Connecting two source files",
        steps: [
          ["Caller", "screen.o needs distance", "The screen knows how to call distance because it saw a declaration in the header."],
          ["Provider", "route.o defines distance", "A second translation unit supplies the compiled body. Each source can be rebuilt independently."],
          ["Executable", "call → distance", "The linker resolves the reference. Leaving route.o out of the build usually produces an undefined-reference error."],
        ],
      },
      {
        title: "Defining the distance function once",
        steps: [
          ["Header", "int distance(Point, Point)", "Both files may include the same declaration. Neither has defined the ordinary function yet."],
          ["Implementation", "route.cpp owns body", "Put the non-inline definition in this one file so the program supplies one implementation."],
          ["Link", "one definition", "Copying that body into a second source file violates the one-definition rule. Include guards only operate inside each translation unit."],
        ],
      },
    ],
  },
  "variables": {
    programNote: "The same seven items are divided between two groups twice. Integer division discards the remainder and prints 3. Converting the total to double before dividing preserves the half and prints 3.5. The timing of the conversion makes the difference.",
    title: "Measuring a room",
    setup: "A thermostat records half-degree changes and sends a small status packet. Choosing a type affects which readings it can represent and how its calculations behave.",
    scenes: [
      {
        title: "Choosing a representation",
        steps: [
          ["Reading", "21.5 °C", "A floating-point variable can represent this half-degree measurement."],
          ["Set point", "int → 21", "Converting this value to int drops the fractional part. The stored set point loses half a degree."],
          ["Power state", "bool → true", "The on/off switch needs two states. Keeping it separate from the numeric reading makes the meaning clear."],
        ],
      },
      {
        title: "Adding two small readings",
        steps: [
          ["Samples", "byte values 200, 100", "Assume eight-bit unsigned character storage for these two readings."],
          ["Expression", "int 300", "On a system where int can hold every unsigned char value, arithmetic first promotes both samples to int."],
          ["Store", "byte → 44", "If the sum is assigned back to an eight-bit unsigned object, 300 wraps modulo 256. Choose wider storage for the total."],
        ],
      },
      {
        title: "Computing the average",
        steps: [
          ["Input", "43 / 2", "Two integer operands would give the integer result 21."],
          ["Convert", "static_cast<double>(43)", "Converting one operand before division moves the division into floating-point arithmetic."],
          ["Display", "21.5 °C", "A cast after integer division cannot restore the fraction. const_cast addresses qualification and does not perform this numeric conversion."],
        ],
      },
      {
        title: "Recognizing a sensor type",
        steps: [
          ["Device list", "Sensor*", "A polymorphic base pointer can refer to a temperature sensor or a humidity sensor."],
          ["Type check", "dynamic_cast<Temp*>", "The runtime checks whether the object supports the requested derived type."],
          ["Decision", "valid pointer or nullptr", "Read temperature only after a successful check. Reinterpreting the address would skip that type check."],
        ],
      },
    ],
  },
  "operators": {
    programNote: "Start with both read and write bits set. XOR with the write mask toggles that one bit off. The final AND checks the write bit, so the printed permission is “read only”.",
    title: "Reading a door controller",
    setup: "A smart door receives a status byte containing separate bits for the badge reader and the lock. The program must decide whether to admit the badge holder.",
    scenes: [
      {
        title: "Comparing available time",
        steps: [
          ["Countdown", "10 − 3 = 7", "Three seconds of a ten-second entry window have elapsed."],
          ["Test", "7 > 0", "The relational operator converts the remaining duration into a yes-or-no decision."],
          ["Door state", "window open", "The door can now combine that Boolean result with the badge check."],
        ],
      },
      {
        title: "Short-circuiting the badge check",
        steps: [
          ["Reader", "online = false", "The device is unplugged. Reading a badge would be meaningless here."],
          ["Condition", "online && readBadge()", "The false left operand settles the result, so the call on the right is skipped."],
          ["Display", "offline", "A conditional expression can select a status message using the Boolean result."],
        ],
      },
      {
        title: "Extracting a permission bit",
        steps: [
          ["Status", "0101", "Imagine bit 2 means badge accepted and bit 0 means the door sensor is active."],
          ["Mask", "0101 & 0100", "AND keeps a bit only where both operands contain one."],
          ["Result", "0100", "The nonzero result tells the controller that the badge is accepted without disturbing the other flags."],
        ],
      },
      {
        title: "Grouping the mask correctly",
        steps: [
          ["Expression", "flags & mask != 0", "With flags = 4 and mask = 4, equality comparison binds before bitwise AND."],
          ["Accidental test", "4 & (4 != 0) → 0", "The right side becomes true, which becomes 1 for the bitwise operation. This tests the wrong bit."],
          ["Intended test", "(4 & 4) != 0 → true", "Parentheses make the mask operation happen first. The badge passes."],
        ],
      },
    ],
  },
  "control-flow": {
    programNote: "Trace the weights with a running total. Add 2, skip −1, then add 4. The zero stops the loop before 8 is visited. The output is 6.",
    title: "Scanning a delivery manifest",
    setup: "A warehouse scanner receives package weights, invalid readings, and a marker that closes the batch. Each control-flow decision has a visible effect on the total.",
    scenes: [
      {
        title: "Routing a scan",
        steps: [
          ["Event", "scan accepted", "The terminal receives an event with a known category such as item, cancel, or finish."],
          ["Dispatch", "switch(event)", "The item case adds an item. The cancel case rolls it back. A break ends the selected case."],
          ["Validation", "if weight > 0", "A condition inside the item case decides whether the reading should count."],
        ],
      },
      {
        title: "Choosing when to test",
        steps: [
          ["Before scan", "no items yet", "A while loop can test whether a batch contains another reading before taking it."],
          ["Prompt", "do → read → test", "A do-while loop fits a prompt that must appear once, even if the first reply closes the batch."],
          ["Known count", "for 3 labels", "For a known number of labels, a for loop puts the index, limit, and increment together."],
        ],
      },
      {
        title: "Walking a shelf",
        steps: [
          ["Manifest", "[2, 4, 8]", "The range contains three parcel weights."],
          ["Iteration", "weight = 2 → 4 → 8", "A range-based for visits each element. Taking a const reference also works for larger parcel records without copying them."],
          ["Total", "14 kg", "Each iteration adds its current parcel. The loop stops at the end of the range."],
        ],
      },
      {
        title: "Skipping and stopping",
        steps: [
          ["Read 2, −1", "total = 2", "The negative reading triggers continue. It skips only this reading."],
          ["Read 4, 0", "total = 6", "Four contributes to the sum. The zero marks the end and triggers break."],
          ["Unread", "8", "The final item belongs after the marker. The total stays six."],
        ],
      },
    ],
  },
  "functions": {
    programNote: "Look at n in main after increment(n). The reference parameter changes it from 4 to 5. factorial then multiplies 5 × 4 × 3 × 2 × 1 as the recursive calls return, so the result is 120.",
    title: "Building a ticket checkout",
    setup: "A ticket app calculates prices, applies discounts, and updates a cart. Function boundaries say what callers must supply and which values the checkout can change.",
    scenes: [
      {
        title: "Publishing a price function",
        steps: [
          ["Header", "int price(int seats)", "The checkout screen learns the argument and result types from the declaration."],
          ["Call", "price(3)", "The compiler checks that the screen supplies a suitable seat count."],
          ["Body", "return seats * 20", "The definition in the pricing module supplies the work and returns 60 for three seats."],
        ],
      },
      {
        title: "Changing the actual cart",
        steps: [
          ["Value", "seats = 3", "A by-value parameter receives its own copy. Incrementing that parameter leaves the cart at three."],
          ["Reference", "int& seats", "Bind this parameter to the cart’s seat count. Incrementing it now changes the same object."],
          ["Receipt", "4 seats", "A read-only receipt function can take the cart by const reference and see the updated count."],
        ],
      },
      {
        title: "Choosing a pricing overload",
        steps: [
          ["Short call", "price(3)", "A price function with a default discount of zero can handle the ordinary booking."],
          ["Explicit call", "price(3, 5)", "Passing the discount supplies a different argument value to that same function."],
          ["Different type", "price(GroupPass)", "An overload can handle a pass object. Argument types guide the choice during compilation."],
        ],
      },
      {
        title: "Summing nested bookings",
        steps: [
          ["Group", "2 + subtotal(child)", "The parent booking contains two seats plus a child booking. Each recursive call handles a smaller subtree."],
          ["Leaf", "subtotal = 3", "A booking with no children returns its own three seats. This is the base case."],
          ["Return", "parent total = 5", "The caller combines its two seats with the returned three. inline does not replace the need for a terminating base case."],
        ],
      },
    ],
  },
  "arrays": {
    programNote: "Watch the index increase from 0 to 3. The values printed are 12, 24, 36, and 48 in storage order. The label borrows sample.name through string_view, and sample stays alive for the entire loop.",
    title: "Tracking seats on a train",
    setup: "A carriage has a fixed row of seats. The reservation system needs to find a seat by index, label it, and record whether it is available.",
    scenes: [
      {
        title: "Locating the third seat",
        steps: [
          ["Base", "0x1000", "Imagine a fixed array of four-byte seat numbers beginning at this illustrative address."],
          ["Offset", "index 2 × 4 = 8", "Indexing starts at zero. Two elements come before seatNumbers[2]."],
          ["Address", "0x1008 → seat 36", "Adding eight bytes reaches the third slot. std::array also carries its element count."],
        ],
      },
      {
        title: "Borrowing a station label",
        steps: [
          ["Owner", "\"Central Station\"", "A string owns a character sequence used by the departure board."],
          ["View", "\"Central\"", "A string_view can point at the first seven characters without constructing a second string."],
          ["Lifetime", "board closes", "Once the owner dies or invalidates its buffer the view can dangle. Give a long-lived booking record its own string."],
        ],
      },
      {
        title: "Grouping a reservation",
        steps: [
          ["Fields", "seat 12 + window", "Keeping related fields in a struct makes them travel together through the booking system."],
          ["State", "SeatState::reserved", "A scoped enumeration gives valid states names the compiler can check."],
          ["Record", "seat 12 reserved", "The record can be passed to the ticket printer as one value."],
        ],
      },
      {
        title: "Separating station and seat codes",
        steps: [
          ["Seat service", "rail::Code", "The seat service defines names in its own namespace."],
          ["Payment service", "billing::Code", "The payment service can use the same short type name for a different purpose."],
          ["Caller", "rail::Code selected", "Qualification makes the intended meaning visible and avoids a name collision."],
        ],
      },
    ],
  },
  "memory-layout": {
    programNote: "Compare when each number gets its value. The initialized global is 7 and the zero-initialized global is 0. The ordinary local is 12 and the dynamically allocated int holds 42. The output shows values, so the diagram separately illustrates the typical storage regions.",
    title: "Opening a photo in an editor",
    setup: "Opening a photo creates a short-lived function call and a pixel buffer that may stay open for an hour. Those two lifetimes explain why a program needs different kinds of storage.",
    scenes: [
      {
        title: "Loading the editor",
        steps: [
          ["Code", "instructions for openPhoto", "On a typical desktop system, executable instructions occupy a code region in the process image."],
          ["Initialized data", "quality = 90", "A mutable global with a nonzero initializer commonly occupies initialized data."],
          ["Zero storage", "openCount = 0", "The loader supplies zero-initialized static storage. Many formats describe this region without storing a full block of zero bytes in the executable."],
        ],
      },
      {
        title: "Calling a resize function",
        steps: [
          ["Caller", "openPhoto()", "The editor needs to remember where execution resumes after the resize operation."],
          ["Callee", "resize(width = 800)", "A typical call frame tracks return information and locals. Some values may instead live in registers after optimization."],
          ["Return", "resize frame ends", "The temporary local width expires on return. Keeping a pointer to that local would leave a dangling pointer."],
        ],
      },
      {
        title: "Keeping pixels after a call",
        steps: [
          ["Allocate", "vector of pixels", "A vector obtains a dynamic buffer sized to the photo it loads."],
          ["Return", "move vector to document", "The pixel buffer can survive the loader call because the document now owns the vector."],
          ["Close", "buffer released", "Destruction of the owning vector releases the buffer when the photo is closed."],
        ],
      },
    ],
  },
  "pointers": {
    programNote: "pointer starts at scores[0]. Adding one reaches scores[1], and second is a reference to that slot. Writing 25 through second changes the array itself, so the program prints 12 and 25.",
    title: "Editing a waveform sample",
    setup: "An audio editor stores samples next to each other. A pointer lets an editing operation visit or change one original sample without copying the recording.",
    scenes: [
      {
        title: "Changing the original sample",
        steps: [
          ["Sample", "volume = 24", "This sample is a live object in the audio buffer."],
          ["Pointer", "p = &volume", "The address operator records where the sample lives. A missing sample could instead be represented by nullptr."],
          ["Write", "*p = 25", "Dereferencing writes to the same object. A later read through volume now returns 25."],
        ],
      },
      {
        title: "Advancing through samples",
        steps: [
          ["Cursor", "p → sample[0]", "The pointer starts at the first element in a contiguous buffer."],
          ["Advance", "p + 1 → sample[1]", "The compiler scales the offset by the element size. Adjacent four-byte samples are four bytes apart."],
          ["Boundary", "end = p + count", "The one-past pointer marks where iteration stops. It is valid to compare it and invalid to read a sample through it."],
        ],
      },
      {
        title: "Invalidating a borrowed address",
        steps: [
          ["Borrow", "cursor → old buffer", "A cursor points into a vector owned by the audio editor."],
          ["Grow", "vector reallocates", "The editor inserts enough samples to require a new allocation. The old allocation ends."],
          ["Recover", "reacquire by index", "The old pointer is stale even when its bits are nonzero. Rebuild the cursor using a still-valid index and the new buffer."],
        ],
      },
      {
        title: "Choosing a handle to a sample",
        steps: [
          ["Required input", "int& sample", "A function operating on a required live sample can accept a reference."],
          ["Optional input", "int* selected", "The selection tool can point at another sample or represent no selection with nullptr."],
          ["Edit", "selected sample changes", "Both handles can refer to the same live object. The editor must keep that object alive through the edit."],
        ],
      },
    ],
  },
  "allocation": {
    programNote: "The first allocation constructs three ints and prints the final value, 8. The string is then constructed inside the aligned byte buffer, prints “in-place”, and is explicitly destroyed before the buffer leaves scope.",
    title: "Loading a game level",
    setup: "A level loader needs storage when the player enters a level and should return it when the player leaves. Construction, destruction, and storage release are separate events.",
    scenes: [
      {
        title: "Constructing a tile array",
        steps: [
          ["Request", "new Tile[3]", "The runtime obtains storage and constructs three tile objects in it."],
          ["Use", "tiles[1]", "The level accesses the middle live tile by index."],
          ["Release", "delete[] tiles", "The matching array form destroys the elements and releases the allocation."],
        ],
      },
      {
        title: "Losing an owner",
        steps: [
          ["Allocate", "owner → texture A", "A raw pointer is the only recorded way to release this dynamically allocated texture."],
          ["Overwrite", "owner → texture B", "Overwriting it without cleanup loses the address of A. Repeating that operation grows memory use."],
          ["Repair", "unique_ptr owns each texture", "Replacing the smart owner cleans up the old texture automatically. Borrowers must also stop using the old object."],
        ],
      },
      {
        title: "Reusing a level slot",
        steps: [
          ["Storage", "aligned empty slot", "The pool reserves bytes large enough and suitably aligned for one tile."],
          ["Construct", "new (slot) Tile", "Placement new begins a Tile lifetime in those bytes. It returns a pointer to the constructed object."],
          ["Destroy", "destroy_at(tile)", "The slot remains in the pool after destruction. The pool can construct another tile there later."],
        ],
      },
    ],
  },
  "raii": {
    programNote: "Read the output in order. Construction prints “acquire”, then the body prints “work”. The closing brace triggers “release” before main reaches “after scope”. That ordering is what makes a scoped resource owner useful.",
    title: "Closing a recording session",
    setup: "A recorder opens an output file, writes samples, and may exit early when a microphone disconnects. Tying cleanup to an owner gives every normal exit path a way to close the file.",
    scenes: [
      {
        title: "Opening a recording",
        steps: [
          ["Acquire", "construct output stream", "The stream owns the opened file resource when opening succeeds."],
          ["Use", "write samples", "The recording function works through that owner while its scope is active."],
          ["Release", "stream destructor", "A return or exception unwinds the scope and destroys the stream. Check write and close errors explicitly when delivery matters."],
        ],
      },
      {
        title: "Unwinding nested work",
        steps: [
          ["Outer scope", "open file", "The recorder first constructs its file owner."],
          ["Inner scope", "acquire lock", "A nested guard owns a mutex while a shared queue is accessed."],
          ["Early exit", "unlock → close", "An exception propagating out of both scopes destroys the nested guard first, then the file owner."],
        ],
      },
      {
        title: "Building a recording object",
        steps: [
          ["Member 1", "file opened", "The file member finishes construction before the buffer member starts."],
          ["Member 2", "buffer allocation throws", "The complete Recorder never finishes construction. Its own destructor will not run."],
          ["Unwind", "file member closes", "Already-constructed members are destroyed automatically, protecting the resource acquired first."],
        ],
      },
    ],
  },
  "smart-pointers": {
    programNote: "The weak observer first locks a still-owned value and reads 12. The temporary read owner expires at the end of the if statement. Resetting shared then removes the last strong owner of that allocation, so the observer reports “expired”.",
    title: "Sharing a thumbnail in a gallery",
    setup: "A single download job fetches a thumbnail. Several visible cards may display it, and a cache wants to look it up without forcing it to stay alive.",
    scenes: [
      {
        title: "Handing off a download",
        steps: [
          ["Create", "downloader owns image", "make_unique gives one owner responsibility for releasing the decoded image."],
          ["Move", "card ← downloader", "Moving the unique_ptr transfers that responsibility and leaves the source empty."],
          ["Close card", "image destroyed", "Dropping the last and only owner destroys the image. A custom deleter can release a library-specific handle."],
        ],
      },
      {
        title: "Displaying one image twice",
        steps: [
          ["First card", "strong count 1", "A shared_ptr keeps the thumbnail alive through a control block."],
          ["Second card", "strong count 2", "Copy the shared_ptr into another card. Both refer to the same object and do not duplicate its pixels."],
          ["Close cards", "2 → 1 → 0", "Closing the first card leaves the image alive. Closing the last destroys it, even if weak observers remain."],
        ],
      },
      {
        title: "Looking up a cached image",
        steps: [
          ["Cache", "weak observer", "The cache remembers the shared ownership group while letting visible cards determine the thumbnail lifetime."],
          ["Lookup", "lock() succeeds", "While a card owns the image, lock creates a temporary strong owner so drawing can finish safely."],
          ["Later lookup", "lock() is empty", "After the last strong owner disappears, the cache can arrange a fresh download."],
        ],
      },
    ],
  },
  "allocators": {
    programNote: "The requested alignment makes Sample suitable for 16-byte alignment on this target. The program separately gives a vector a small memory arena and pushes 7. Reading the front prints 7 through the same vector interface you would use with its ordinary allocator.",
    title: "Storing particles for one frame",
    setup: "A renderer creates thousands of tiny particles while drawing a frame. A suitable layout and allocation policy can reduce bookkeeping and make cleanup predictable.",
    scenes: [
      {
        title: "Lining up positions",
        steps: [
          ["Record", "char tag + int x", "Assume a one-byte char and a four-byte int requiring four-byte alignment."],
          ["Padding", "3 bytes after tag", "With this common layout the compiler leaves a gap so x starts at a suitable address."],
          ["Array stride", "8 bytes here", "The next record must also be aligned. Inspect sizeof and alignof on the actual target before budgeting memory."],
        ],
      },
      {
        title: "Choosing a memory resource",
        steps: [
          ["Caller", "pmr::vector<Particle>", "Rendering code still calls push_back to add particles."],
          ["Allocator", "asks its resource for bytes", "The container requests space through its allocator when capacity is exhausted."],
          ["Resource", "frame buffer supplies block", "Choosing a frame resource changes where storage comes from without changing how a particle is added."],
        ],
      },
      {
        title: "Recycling the frame",
        steps: [
          ["Arena", "cursor advances", "A monotonic arena can satisfy several requests by advancing through one backing buffer."],
          ["Frame ends", "destroy live objects", "End the lifetimes of containers and objects that still use the arena before releasing its storage."],
          ["Next frame", "reuse whole arena", "The next frame can reuse the region. A pool with reusable individual blocks fits a different pattern of lifetimes."],
        ],
      },
    ],
  },
};
