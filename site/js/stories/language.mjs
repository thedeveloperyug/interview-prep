export default {
  "encapsulation": {
    programNote: "Counter accepts the positive increment 3. Its private count can change only through its interface, and add rejects −4. Reading value() therefore prints 3.",
    title: "Protecting a transit card balance",
    setup: "A gate should be able to charge a fare and read the balance. Letting every caller write the balance would make it easy for a failed charge to leave a negative amount.",
    scenes: [
      {
        title: "Checking a fare",
        steps: [
          ["Card", "balance = 50", "Keep the balance private so ordinary callers must use the card interface to change it."],
          ["Request", "charge(60)", "The public operation checks the amount before changing the balance."],
          ["Result", "rejected, still 50", "A rejected charge leaves the card valid. A protected helper could be exposed selectively to derived types."],
        ],
      },
      {
        title: "Reading the right card",
        steps: [
          ["Card A", "balance = 50", "The same member function can be called on many different cards."],
          ["Call", "cardA.balance()", "Inside the function, this identifies card A. A const-qualified accessor can be called through a const reference."],
          ["Receipt", "50", "The receipt reads the current amount without changing the card’s financial state."],
        ],
      },
      {
        title: "Separating per-card and shared state",
        steps: [
          ["Per card", "cached label", "Formatting a card label can be expensive, so an implementation may cache it in a mutable member."],
          ["All cards", "static issuer code", "The issuer code belongs to the class. Every object can consult the same value."],
          ["Read again", "reuse formatted text", "A const accessor may update its mutable cache. Concurrent access to that cache still needs synchronization."],
        ],
      },
    ],
  },
  "lifecycle": {
    programNote: "The first job delegates to the constructor for “untitled”. The second is named “render”. On leaving main, the names print in reverse destruction order because render was constructed last.",
    title: "Opening and closing a log file",
    setup: "A logging object needs a valid destination from the moment it is created. Its construction order matters when one member depends on another.",
    scenes: [
      {
        title: "Choosing a constructor",
        steps: [
          ["Ordinary log", "Log()", "The application can provide an ordinary destination through a default constructor."],
          ["Delegate", "Log(\"app.log\")", "The default constructor can delegate to the named-file constructor so both paths run the same setup."],
          ["Ready", "destination established", "The constructor body now works with initialized members for the selected path."],
        ],
      },
      {
        title: "Making conversion deliberate",
        steps: [
          ["Input", "\"audit.log\"", "A path can be a plain value elsewhere in the application."],
          ["Construction", "explicit Log(path)", "Requiring direct construction makes the resource acquisition visible when someone asks for a Log."],
          ["Initialize", "path_(path)", "Initializing a member directly also works for const and reference members that need a value immediately."],
        ],
      },
      {
        title: "Opening in dependency order",
        steps: [
          ["Declare", "path before stream", "The stream needs a path, so the class declares the path member first."],
          ["Construct", "path → stream", "Members initialize in declaration order even if someone writes the initializer list in the opposite order."],
          ["Destroy", "stream → path", "After the destructor body, members are destroyed in reverse order. The stream closes while its dependencies still exist."],
        ],
      },
    ],
  },
  "copy-move": {
    programNote: "Both names are owners at different points in time. Moving the unique_ptr makes second responsible for the same int containing 42. The final check prints “empty owner” for first, whose ownership was transferred.",
    title: "Transferring an image between editing tools",
    setup: "A photo editor can duplicate a layer so edits are independent or hand an existing pixel buffer to another tool. Those operations have different costs and ownership rules.",
    scenes: [
      {
        title: "Duplicating a layer",
        steps: [
          ["Source", "pixels [4, 8]", "The original layer owns a small pixel buffer."],
          ["Deep copy", "second buffer [4, 8]", "A value-like layer makes an independent copy during copy construction or assignment."],
          ["Edit copy", "original 4, copy 9", "Modifying the duplicate leaves the original untouched. Copying only a raw owning pointer would give both objects the same buffer."],
        ],
      },
      {
        title: "Selecting the transfer operation",
        steps: [
          ["Named layer", "layer is an lvalue", "A named layer can be used again, so a normal call passing it to an owning overload may select copying."],
          ["Handoff", "std::move(layer)", "The cast permits selection of an rvalue overload. The actual ownership change takes place inside that operation."],
          ["Forwarding", "std::forward<T>(arg)", "A generic wrapper can preserve the caller’s original category so a copy request and a move request still choose appropriately."],
        ],
      },
      {
        title: "Moving a buffer",
        steps: [
          ["Before", "source → pixels", "A unique owner currently manages the allocation."],
          ["Move", "destination takes handle", "A move constructor initializes a new owner. Move assignment also deals with the destination’s previous resource."],
          ["After", "source empty", "A moved-from unique_ptr is empty. Use the destination to access the image now."],
        ],
      },
      {
        title: "Returning an edited layer",
        steps: [
          ["Design", "vector owns pixels", "Standard owning members already implement the necessary copy, move, and destruction behavior."],
          ["Factory", "return Layer{...}", "Returning a same-type prvalue in modern C++ constructs the result directly in the caller’s destination."],
          ["Named local", "return finished", "The compiler may also elide a named local with NRVO. The class should still have correct ownership semantics when optional elision does not apply."],
        ],
      },
    ],
  },
  "operator-overloading": {
    programNote: "Read the expression as adding two positions before writing the result to the stream. Point(2) + Point(3) constructs a Point holding 5. The stream overload then prints that coordinate.",
    title: "Moving a drawing on a canvas",
    setup: "The editor adds an offset to a position and prints the new coordinates. Natural operators can make those two operations easy to read.",
    scenes: [
      {
        title: "Adding an offset",
        steps: [
          ["Point", "x = 2", "A point type represents a position along one axis in this small example."],
          ["Offset", "Point(2) + Point(3)", "Overload addition to produce a new point whose coordinate is the sum."],
          ["New point", "x = 5", "The originals remain usable. A comparison operator can order points when that ordering is part of the type’s contract."],
        ],
      },
      {
        title: "Printing the selection",
        steps: [
          ["Stream", "cout << point", "The stream is the left operand and the selected point is the right operand."],
          ["Format", "write x", "The overload reads the coordinate and sends its text representation to the stream."],
          ["Chain", "stream << newline", "Returning the same stream allows another insertion. Similarly, [] can express indexed access and () can express invoking an object."],
        ],
      },
      {
        title: "Granting a printer access",
        steps: [
          ["Point", "private x", "Keeping x private lets the class decide how coordinates may be changed."],
          ["Friend", "operator<<(out, p)", "The class declares one non-member printer as a friend so it can read x directly."],
          ["Output", "coordinate only", "The printer can produce the public representation without adding a general public write operation."],
        ],
      },
    ],
  },
  "inheritance": {
    programNote: "The program reaches Device once through Sensor and once through Logger. Both paths use virtual inheritance, so the ID is 7 and comparing the two Device pointers prints true.",
    title: "Combining capabilities on a sensor board",
    setup: "A board can sense temperature and log readings. Model the parts that really share an identity before exposing them through a common device interface.",
    scenes: [
      {
        title: "Building a device family",
        steps: [
          ["Base", "Device", "The common base supplies an identifier and a device contract."],
          ["Derived", "Sensor → Thermometer", "A thermometer can refine a sensor through multiple levels of inheritance."],
          ["Sibling", "Logger → Device base", "Several derived types can share a common base interface and still specialize different behavior."],
        ],
      },
      {
        title: "Sharing one device identity",
        steps: [
          ["Two paths", "Board → Sensor / Logger", "Both capabilities need to refer to the board’s device identifier."],
          ["Virtual base", "one Device subobject", "Both inheritance paths use virtual inheritance so the complete board contains one shared Device base."],
          ["Read ID", "same address via either path", "Converting through either arm reaches the same Device. The most-derived constructor initializes this virtual base."],
        ],
      },
      {
        title: "Choosing the public contract",
        steps: [
          ["Public base", "Thermometer as Sensor", "Public inheritance lets callers use a thermometer where the sensor contract is expected."],
          ["Private base", "implementation helper", "Private inheritance restricts the base conversion from ordinary calling code."],
          ["Caller", "public sensor API", "Callers can rely on the exposed interface. A base’s private data still needs its own accessors."],
        ],
      },
    ],
  },
  "polymorphism": {
    programNote: "shape is a base reference bound to a Square. Calling area() on it dispatches to Square::area(), whose body returns 16. The caller uses the Shape interface throughout.",
    title: "Drawing a mixed list of shapes",
    setup: "A canvas stores circles and squares and asks each shape to draw itself. Their exact types may be known only when a document is loaded.",
    scenes: [
      {
        title: "Choosing from known argument types",
        steps: [
          ["Call", "draw(GridLines)", "The compiler knows the static type of the argument here."],
          ["Select", "draw(GridLines) overload", "Overload resolution chooses the applicable function from the declarations in scope."],
          ["Render", "grid lines", "A different overload can handle guides. No runtime virtual dispatch is needed for this selection."],
        ],
      },
      {
        title: "Asking a shape for its area",
        steps: [
          ["Interface", "Shape&", "The inspector holds a reference to the abstract Shape contract."],
          ["Object", "Square", "The actual object implements area() with override. A missing pure virtual implementation would leave the type abstract."],
          ["Dispatch", "Square::area() → 16", "A virtual call reaches the final overrider for this object and the inspector displays the answer."],
        ],
      },
      {
        title: "Closing a drawing",
        steps: [
          ["Owner", "unique_ptr<Shape>", "The document owns a derived image shape through a base pointer."],
          ["Destroy", "virtual base destructor", "Destruction through this ordinary polymorphic interface must reach the derived destructor."],
          ["Cleanup", "derived → base", "The image subobject can release its resources before base-class destruction completes."],
        ],
      },
      {
        title: "Finding a runtime implementation",
        steps: [
          ["Object", "polymorphic Square", "A common implementation gives an object a pointer to a table associated with its dynamic type."],
          ["Lookup", "area slot → Square::area", "A virtual call can use the table entry when the compiler cannot resolve the target earlier."],
          ["Inspect", "typeid(shape)", "RTTI can also identify the dynamic type through a polymorphic glvalue. The standard permits implementations other than this table layout."],
        ],
      },
    ],
  },
  "template-basics": {
    programNote: "Buffer<> uses the default element type int and length four. twice(6) deduces int, adds six to itself, and places 12 in the first slot.",
    title: "Reusing a sensor buffer design",
    setup: "One instrument records integer counts, another records decimal temperatures. A template can express their shared buffer structure and still type-check each instrument.",
    scenes: [
      {
        title: "Choosing element type",
        steps: [
          ["Counts", "Buffer<int>", "Each element in this specialization stores an integer reading."],
          ["Temperature", "Buffer<double>", "The same template definition describes another specialization with floating-point elements."],
          ["Append", "21.5 preserved", "Choosing double preserves the fractional temperature that integer storage would lose on conversion."],
        ],
      },
      {
        title: "Choosing sample count",
        steps: [
          ["Short record", "Buffer<int, 4>", "The bound of four is a template argument known at compile time."],
          ["Long record", "Buffer<int, 8>", "Changing the bound creates a different type with space for eight elements."],
          ["Interface", "check size at build", "A function that specifically requires four readings can reject the eight-element specialization during compilation."],
        ],
      },
      {
        title: "Using ordinary settings",
        steps: [
          ["Template", "T = int, N = 4", "The library author supplies defaults for the common instrument."],
          ["Call site", "Buffer<>", "The empty argument list accepts both defaults."],
          ["Override", "Buffer<double, 8>", "A temperature instrument changes both arguments while keeping the same buffer implementation."],
        ],
      },
    ],
  },
  "specialization": {
    programNote: "Metric<int*> matches the pointer pattern, while Metric<bool> matches an exact specialization. The two output labels, “pointer” and “boolean”, show which definition the compiler selected.",
    title: "Printing diagnostic values",
    setup: "A diagnostics panel labels ordinary values, addresses, and Boolean switches differently. The template machinery decides which rule to use before the program runs.",
    scenes: [
      {
        title: "Requesting a concrete formatter",
        steps: [
          ["Definition", "Metric<T>", "The template describes a family. The source alone need not generate a separate object for every possible type."],
          ["Use", "Metric<int>::category", "A concrete use can trigger implicit instantiation where a definition is needed."],
          ["Build choice", "explicit instantiation", "A library can explicitly instantiate a type in one translation unit and arrange matching extern declarations in others."],
        ],
      },
      {
        title: "Treating a switch specially",
        steps: [
          ["Input", "bool", "The diagnostics panel wants the category name boolean for this exact type."],
          ["Match", "Metric<bool>", "A full specialization supplies a definition for the particular argument bool."],
          ["Label", "boolean", "Other ordinary values can continue using the primary template."],
        ],
      },
      {
        title: "Recognizing pointer patterns",
        steps: [
          ["Input", "int*", "The type has a pointer-shaped pattern even though the pointed-to type could vary."],
          ["Match", "Metric<T*>", "Partial specialization matches this family and deduces T as int in this case."],
          ["Label", "pointer", "A pointer to double also matches the same pattern with T = double."],
        ],
      },
    ],
  },
  "variadic": {
    programNote: "The first call folds 2, 4, and 8 into the initial zero and prints 14. The second call supplies no values, leaving the same initial zero as its result.",
    title: "Combining the readings from several sensors",
    setup: "A logger sometimes receives two measurements and sometimes five. A variadic template accepts that changing argument count while keeping each argument’s type.",
    scenes: [
      {
        title: "Collecting arguments",
        steps: [
          ["Call", "log(2, 4, 8)", "Three supplied arguments create a pack with three entries."],
          ["Expand", "write(2), write(4), write(8)", "A suitable comma fold applies write to each entry in order."],
          ["Record", "2 4 8", "The logger accepts another pack length without requiring a separate overload for every count."],
        ],
      },
      {
        title: "Watching grouping change an answer",
        steps: [
          ["Inputs", "10, 3, 2", "Subtraction is a helpful example because grouping changes its answer."],
          ["Left fold", "(10 − 3) − 2 = 5", "A unary left fold groups from the left."],
          ["Right fold", "10 − (3 − 2) = 9", "A unary right fold groups from the right, even with the same values and operator."],
        ],
      },
      {
        title: "Handling an empty batch",
        steps: [
          ["Initial value", "0", "The logger gives its sum a starting value independent of the pack."],
          ["Nonempty pack", "0 + 2 + 4 + 8 = 14", "A binary left fold combines values into the initial zero."],
          ["Empty pack", "result = 0", "With no arguments the fold yields its initial value. The caller can still record a meaningful empty batch."],
        ],
      },
    ],
  },
  "compile-time": {
    programNote: "square(4) supplies 16 during translation. The static_assert checks the integral branch for 7. The separate call with 2.5 selects the other branch and returns 2, so the output is 16 followed by 2.",
    title: "Preparing device settings before startup",
    setup: "Firmware can compute fixed settings while it builds and reject unsupported types before the device starts. This saves runtime work and moves some failures to the developer’s desk.",
    scenes: [
      {
        title: "Computing a fixed table size",
        steps: [
          ["Input", "4 channels", "The channel count is known to the compiler."],
          ["Consteval", "square(4) → 16", "An immediate function call computes the value during translation in this ordinary call context."],
          ["Storage", "constinit int slots = 16", "The variable is statically initialized. It can still be changed later because the variable itself is mutable."],
        ],
      },
      {
        title: "Choosing an integer path",
        steps: [
          ["Input type", "T = int", "A template receives a count from an encoder."],
          ["Trait", "is_integral_v<T> = true", "if constexpr selects the count-handling branch during instantiation."],
          ["Result", "integer instructions", "A floating-point reading selects a different branch. The discarded dependent branch need not be instantiated here."],
        ],
      },
      {
        title: "Removing an unsupported overload",
        steps: [
          ["Candidate", "encode(T)", "An older library offers a specialized encoder only for unsigned integers."],
          ["Substitute", "enable_if on std::string", "The type requirement in the immediate context fails when T is a string."],
          ["Overload set", "try next candidate", "That candidate drops out. If no valid overload remains the compiler reports a failed call."],
        ],
      },
    ],
  },
  "concepts": {
    programNote: "The arguments to the addition inside twice are both int and their sum is convertible to int. The constraint passes and the call prints 42. Without a valid addition expression the constrained overload would be ineligible.",
    title: "Requiring a usable mixer input",
    setup: "An audio utility doubles a value by adding it to itself. Its interface should say which sample types support that operation before anyone calls it.",
    scenes: [
      {
        title: "Naming an operation",
        steps: [
          ["Requirement", "left + right", "The algorithm needs the addition expression to be well formed."],
          ["Check", "result convertible to T", "A custom type might define + but return an unrelated type, so the return requirement also matters."],
          ["Name", "Addable<T>", "The named concept can be reused on other mixer functions with the same needs."],
        ],
      },
      {
        title: "Checking a candidate",
        steps: [
          ["Type", "AudioFrame", "The compiler tests the requires-expression for the proposed argument type."],
          ["Expression", "frame + frame", "This validity check does not mix any audio at runtime."],
          ["Constraint", "satisfied or unsatisfied", "A requires clause can use that result to determine which overloads participate."],
        ],
      },
      {
        title: "Calling the constrained function",
        steps: [
          ["Call", "twice(21)", "Deduction proposes T = int for the constrained parameter."],
          ["Check", "Addable<int> passes", "Integer addition exists and produces a suitable result."],
          ["Body", "21 + 21 → 42", "Only the selected specialization executes. A type missing addition fails the constraint earlier."],
        ],
      },
    ],
  },
};
