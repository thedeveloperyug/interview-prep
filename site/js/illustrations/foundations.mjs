export default {
  "compilation": [
    [
      "A cookbook with a reusable ingredient list",
      "Recipe|Shared ingredients|Prepared recipe",
      "Request list|Include common.hpp|Recipe asks for shared declarations.|Recipe|Common header|",
      "Expand once|Include guard|The preprocessor copies permitted header text only once in this unit.|Recipe|Guard set|Declarations",
      "Hand to compiler|Expanded source|The translation unit is ready for compilation.|Source|Header expanded|Complete unit"
    ],
    [
      "A vending machine translates an order into motor instructions",
      "C++ source|Compiler|Machine code",
      "Write rule|price = coins * 2|Write the formula in source.|Formula||",
      "Translate|Check and lower|Compiler checks types and translates the operation.|Formula|Load;Multiply;Store|",
      "Encode|object file|Assembler produces instructions in an object file.| |Assembly|machine bytes"
    ],
    [
      "Two puzzle pieces form a complete picture",
      "main.o|Linker|math.o",
      "Missing piece|main calls add|Caller contains a reference to add.|Needs add||",
      "Match|find definition|Linker finds add in the math object.|Needs add|Resolve add|Defines add",
      "Join|executable|The reference is resolved in the executable.|Connected|Executable|Connected"
    ],
    [
      "One official recipe for every branch of a bakery",
      "Shop A|Shared declaration|Shop B",
      "Agree|int cost(int)|Both source files see a declaration.|Caller A|Declaration|Caller B",
      "Define once|cost.cpp|One source file supplies the ordinary function body.|Uses cost|One definition|Uses cost",
      "Link|single implementation|The program links to the same definition; incompatible duplicates violate ODR.|Linked|cost body|Linked"
    ]
  ],
  "variables": [
    [
      "Choose the right labeled jar for each ingredient",
      "Whole numbers|Fractional values|True / false",
      "Select|count 6|A whole-number type holds an item count.|int: 6||",
      "Store|weight 2.5|Floating point represents fractional measurements.|int: 6|double: 2.5|",
      "Decide|oven on|Boolean records a two-state condition.|6|2.5|bool: true"
    ],
    [
      "A small measuring cup is not the mixing bowl",
      "Small inputs|Arithmetic|Destination",
      "Read|200 + 100|Assume eight-bit unsigned char inputs.|200;100||",
      "Promote|int 300|On a typical int-wide system, operands promote before addition.|200;100|300|",
      "Narrow|44 or 300|An eight-bit unsigned destination stores 44; a wide destination can store 300.| |300|byte:44;int:300"
    ],
    [
      "Splitting a pizza exactly rather than rounding down",
      "Whole inputs|Conversion|Result",
      "Divide|7 / 2|Integer division truncates the fractional portion.|7;2|int division|3",
      "Cast|static_cast<double>(7)|Convert before division to preserve fractions.|7.0;2|double division|",
      "Finish|3.5|The quotient retains the half slice.| | |3.5"
    ],
    [
      "A ticket inspector checks which kind of passenger card is present",
      "Base pointer|Runtime check|Derived pointer",
      "Receive|Base*|The pointer refers to a polymorphic object.|Base*||",
      "Check|dynamic_cast<BusPass*>|The runtime checks whether this conversion is valid.|Base*|Type check|",
      "Result|pointer or nullptr|Use the successful pointer; a mismatch returns null. A reinterpret cast does not check.| |Checked|BusPass* or null"
    ]
  ],
  "operators": [
    [
      "Share sweets between two children",
      "Sweets|Operation|Each child",
      "Count|7 sweets|Both operands are integers.|7;2||",
      "Divide|7 / 2|Integer quotient gives three each.| |/|3",
      "Remainder|7 % 2|One sweet remains. Compare remainder with zero to check divisibility.|1 leftover|%|3 each"
    ],
    [
      "A door opens only when both checks pass",
      "Badge|Condition|Door",
      "Test|badge present?|Check that the badge exists first.|Missing|false|Closed",
      "Short circuit|&& skips next test|Do not read data from a missing badge.|Missing|Second test skipped|Closed",
      "Valid badge|true && authorized|Both true conditions allow the door to open.|Present|true|Open"
    ],
    [
      "Switches on a remote control",
      "Bit flags|Mask|Result",
      "Initial|0101|Each bit represents a separate switch.|0101||",
      "Set|OR 0010|OR turns on bit 1 without clearing the others.|0101|0010|0111",
      "Clear|AND with complement|Clear bit 1 using AND with the inverted mask.|0111|1101|0101"
    ],
    [
      "A bill uses multiplication before addition",
      "Expression|Grouping|Total",
      "Write|2 + 3 * 4|Multiplication binds more tightly than addition.|2 + 3 * 4||",
      "Group|2 + (3 * 4)|Compute product before sum.| |12|14",
      "Override|(2 + 3) * 4|Parentheses change the grouping, not general evaluation-order rules.| |5 × 4|20"
    ]
  ],
  "control-flow": [
    [
      "Choose a ticket counter based on ticket type",
      "Ticket|Decision|Counter",
      "Read|type = child|A branch tests the ticket type.|Child||",
      "Choose|if / switch|Only the matching branch is selected.|Child|Child case|",
      "Serve|discount counter|Use break in switch when fallthrough is not intended.| |Matched|Child fare"
    ],
    [
      "A washing machine repeats a cycle",
      "Loop counter|Condition|Action",
      "Initialize|i = 0|Start with a known counter.|0|i < 3|",
      "Repeat|i = 1, 2|Each successful test executes the body then advances.|1;2|true|Wash",
      "Stop|i = 3|A for or while stops when false; do-while tests after the body.|3|false|Done"
    ],
    [
      "Double every score on a scoreboard",
      "Scores|Loop variable|Updated scores",
      "Start|{1, 2, 3}|The range contains three elements.|1;2;3||",
      "Borrow|int& score|A reference changes the actual element, not a copy.|1;2;3|score refers to element|2;4;6",
      "Finish|range visited|Each element has been changed once.| |End|2;4;6"
    ],
    [
      "Sorting mail, skipping damaged envelopes",
      "Incoming|Decision|Accepted",
      "Read|letter A|A valid item is processed.|A;bad;B;STOP|Accept|A",
      "Skip|continue|Damaged mail is skipped without stopping the loop.|bad;B;STOP|Skip|A",
      "Stop|break|B is accepted, then the sentinel ends the loop.|STOP|Break|A;B"
    ]
  ],
  "functions": [
    [
      "A restaurant menu announces a dish before the cook prepares it",
      "Menu|Kitchen|Customer",
      "Declare|int total(int)|The menu tells callers what can be ordered.|Signature||",
      "Define|return n * 10|The kitchen supplies the implementation.|Signature|Function body|",
      "Call|total(3)|The function receives an argument and returns a value.| |3 × 10|30"
    ],
    [
      "Give a friend a photocopy or the original form",
      "Caller value|Parameter|After call",
      "Copy|int x|Changing a value parameter changes only its copy.|10|Copy:10|",
      "Modify|x = 20|The original is unchanged.|10|20|10",
      "Reference|int& x|A reference allows changing the caller's object.|10|Alias|20"
    ],
    [
      "A coffee shop offers a default size and two order forms",
      "Call|Matching signature|Result",
      "Default|order()|An omitted argument receives the declared default.|No args|size=small|Small",
      "Overload|order(3)|Compiler selects the integer parameter version.|3|int|3 cups",
      "Overload|order(\"large\")|A compatible string overload handles the size.|large|string|Large"
    ],
    [
      "Open nested boxes until the smallest box",
      "Outer call|Inner call|Return",
      "Enter|count(3)|Each recursive call solves a smaller case.|3||",
      "Base case|count(0)|Recursion stops at a terminating condition.|3;2;1|0|0",
      "Unwind|1 + 2 + 3|Return results to the caller. Inline is unrelated to recursion depth.|3;2;1|Returns|6"
    ]
  ],
  "arrays": [
    [
      "Numbered lockers in one row",
      "Index|Contiguous slots|Selected value",
      "Store|3 lockers|Each array element has a fixed position.|0;1;2|10;20;30|",
      "Access|a[1]|Index 1 selects the second element.|1|10;20;30|20",
      "Bounds|a[3] invalid|std::array::at can report out-of-range access.|3|3 slots|Out of range"
    ],
    [
      "A book owner and a bookmark pointing at a phrase",
      "Owned string|String view|Lifetime",
      "Create|\"hello world\"|The string owns the characters.|hello world||Alive",
      "Borrow|view of hello|A view points to part of the existing characters.|hello world|hello|Alive",
      "Destroy|owner leaves scope|The view must not be used after its data expires.|Destroyed|Dangling|Invalid"
    ],
    [
      "A luggage tag with fields and a named status",
      "Struct|Fields|Enum status",
      "Create|Bag record|Group ID and weight into a named type.|Bag|id:7;kg:15|",
      "Name state|Status::Ready|Use a scoped enumerator instead of a magic number.|Bag|id:7;kg:15|Ready",
      "Update|Status::Loaded|Change the explicit status when luggage moves.|Bag|id:7;kg:15|Loaded"
    ],
    [
      "Two shops both sell an item called print",
      "Audio namespace|Name lookup|Photo namespace",
      "Declare|audio::print|Separate scope names avoid collision.|print||",
      "Declare|photo::print|Another namespace can use the same name.|print|Qualified names|print",
      "Call|photo::print()|Scope resolution selects the intended function.|Not called|photo::|Called"
    ]
  ],
  "memory-layout": [
    [
      "A theatre separates scripts, permanent props and empty cabinets",
      "Text|Initialized data|BSS",
      "Load|program image|The executable contains instructions and initial data.|Instructions|global = 5|",
      "Initialize|zero globals|Uninitialized static integers are zero-initialized; commonly BSS.|Code|5|global = 0",
      "Run|execute and access|The OS maps regions; exact layout is implementation-specific.|Execute|Read/write data|Read/write zero data"
    ],
    [
      "Stack of order slips at a cafe",
      "Caller frame|Callee frame|Return",
      "Call|main → add|A call commonly creates a frame for active state.|main|add: x=3|",
      "Execute|x + 2|Local state is used during the call.|Waiting|x=3|5",
      "Return|frame ends|Callee's automatic locals end their lifetime; caller resumes.|main resumes|Removed|5"
    ],
    [
      "Rent a storage locker until its owner returns the key",
      "Owner|Dynamic object|Lifetime",
      "Allocate|make_unique<int>(7)|Dynamic storage holds the object.|Owner A|7|Alive",
      "Transfer|std::move|Ownership moves, not necessarily the stored integer.|Owner B|7|Alive",
      "Release|owner destroyed|The object's lifetime ends and storage is released.|None|Released|Ended"
    ]
  ],
  "pointers": [
    [
      "A postal address points to a house",
      "Pointer|Object|Value",
      "Create|x = 10|An object holds a value.| |x|10",
      "Point|p = &x|The pointer stores the object's address.|p → x|x|10",
      "Dereference|*p = 20|Access through the valid pointer changes x.|p → x|x|20"
    ],
    [
      "Walk between neighboring parking spots",
      "Pointer|Array|Target",
      "Start|p = a|Pointer identifies the first element.|index 0|4;5;6|4",
      "Advance|p + 1|Advances by one element, not one byte.|index 1|4;5;6|5",
      "End|p + 3|One-past marks end and must not be dereferenced.|index 3|4;5;6|End marker"
    ],
    [
      "A key that still refers to a demolished locker",
      "Pointer|Storage|Safety",
      "Allocate|p points to object|The object is alive.|Valid p|Object 42|Safe",
      "Delete|object gone|The old address no longer identifies a live object.|Dangling p|Released|Unsafe",
      "Reset|p = nullptr|Clears this pointer; other aliases still need care.|nullptr|Released|No object"
    ],
    [
      "Nickname versus a changeable address book entry",
      "Reference|Objects|Pointer",
      "Bind|r = alias of x|Reference is bound to x.|r → x|x=1;y=2|p → x",
      "Assign|r = 9|Assignment through reference changes x.|r → x|x=9;y=2|p → x",
      "Reseat|p = &y|Pointer can refer elsewhere; r still aliases x.|r → x|x=9;y=2|p → y"
    ]
  ],
  "allocation": [
    [
      "Reserve and return a hotel room",
      "Owner|Storage|Object",
      "Allocate|new int(5)|Allocate storage and initialize the int.|p|Allocated|5",
      "Use|*p|Access while the object is alive.|p|Allocated|5",
      "Release|delete p|Destroy object and release matching allocation.|No live owner|Released|Ended"
    ],
    [
      "Lose a rental receipt or return the same key twice",
      "Owner|Rental storage|Problem",
      "Allocate|two objects|An owning pointer must track what it owns.|p → A|A alive|",
      "Overwrite|p → B|The original allocation A has no owner.|p → B|A;B alive|Leak A",
      "Release twice|delete B twice|Second delete is invalid; use a unique owner instead.|Dangling|B released|Double free"
    ],
    [
      "Build an object in a pre-reserved parking bay",
      "Aligned storage|Object|Cleanup",
      "Prepare|suitable buffer|Provide sufficient size and alignment.|Reserved|None|",
      "Construct|placement new|Begin the object's lifetime in the existing storage.|Same buffer|Live object|",
      "Destroy|explicit destructor|End lifetime; release backing storage according to its origin.|Buffer remains|Destroyed|No ordinary delete"
    ]
  ],
  "raii": [
    [
      "A library card automatically returns a borrowed key at the desk",
      "Owner|Resource|Scope",
      "Enter|construct guard|A guard acquires a resource.|Guard|Mutex locked|Inside",
      "Use|critical section|Work uses the protected resource.|Guard|Locked|Working",
      "Leave|destructor|Scope exit releases the mutex, including early return.|Destroyed|Unlocked|Outside"
    ],
    [
      "A rental locker is returned even if the trip is interrupted",
      "Scope|Owner|Resource",
      "Enter|construct owner|Resource is acquired.|Active|Owner|Open",
      "Throw|exception unwinds|Completed automatic objects are destroyed during unwinding.|Unwinding|Destructor|Closing",
      "Catch|resource released|Handler runs after relevant cleanup.|Handler|Gone|Closed"
    ],
    [
      "A toolbox owns several smaller tool cases",
      "Connection|Socket owner|Buffer owner",
      "Construct|members|Each member establishes its own ownership.|Connection|Socket open|Buffer allocated",
      "Failure|later construction throws|Fully constructed members are destroyed in reverse order.|Incomplete|Releases|Releases",
      "Normal exit|same cleanup|Composed owners remove the need for manual repeated cleanup.|Destroyed|Closed|Freed"
    ]
  ],
  "smart-pointers": [
    [
      "One person owns a single house key",
      "Owner A|Object|Owner B",
      "Create|make_unique|Only A owns the object.|Owns|42|None",
      "Move|std::move(a)|Ownership transfers to B.|Empty|42|Owns",
      "Reset|B releases|Object is destroyed when the unique owner releases it.|Empty|Destroyed|Empty"
    ],
    [
      "Several roommates share ownership of one appliance",
      "Owner A|Control block|Owner B",
      "Create|make_shared|One owner keeps the object alive.|Owns|Strong 1|",
      "Copy|b = a|Two owners share one object.|Owns|Strong 2|Owns",
      "Release|last owner resets|Object dies when strong count becomes zero.|Empty|Strong 0;Destroyed|Empty"
    ],
    [
      "A contact card observes a club without paying membership",
      "Strong owners|Object|Weak observer",
      "Observe|weak_ptr|Weak observer does not extend the object's lifetime.|Strong 1|Alive|Weak",
      "Lock|temporary owner|Successful lock temporarily increases strong ownership.|Strong 2|Alive|Temporary shared_ptr",
      "Expire|all strong owners gone|Later lock returns empty, breaking ownership cycles.|Strong 0|Destroyed|Expired"
    ]
  ],
  "allocators": [
    [
      "Pack books into shelves with required spacing",
      "Members|Alignment|Layout",
      "Place|char then int|The int may need a suitably aligned address.|char;int|Example align 4|",
      "Pad|skip bytes|Padding can appear between members.|char|3 padding bytes|int aligned",
      "Measure|sizeof / alignof|Layout depends on target and type; padding may also occur at the end.|Members|Alignment|Example size 8"
    ],
    [
      "A workshop borrows storage from a private supply cabinet",
      "Container|Allocator|Storage",
      "Request|need 4 elements|Container requests appropriately sized storage.|vector|allocate|",
      "Supply|memory block|Allocator provides storage; elements are constructed separately.|vector|Pool allocator|Block",
      "Release|destroy and deallocate|Container destroys elements and returns storage via allocator.|Destroyed|deallocate|Reusable"
    ],
    [
      "Use a tray for a whole craft project, or reuse identical bins",
      "Requests|Arena / pool|Release",
      "Reserve|large block|Arena acquires a region; pool creates reusable slots.|Many objects|Storage block|",
      "Allocate|small pieces|Arena advances through storage; pool reuses matching blocks.|A;B;C|Occupied|",
      "Reclaim|bulk or individual|Destroy live objects correctly before reclaiming appropriate storage.|Finished|Arena reset or pool slots|Available"
    ]
  ]
};
