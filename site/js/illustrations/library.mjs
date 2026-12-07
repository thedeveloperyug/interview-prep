export default {
  "sequences": [
    [
      "A cinema row grows when more seats are needed",
      "Old allocation|Vector size / capacity|New allocation",
      "Fill|3 of 3 seats|The vector has three live elements and no spare capacity.|A;B;C|size 3;cap 3|",
      "Grow|push_back(D)|When capacity is insufficient, allocate a larger buffer and relocate elements.|Old buffer|Growing|A;B;C",
      "Finish|4 live elements|Insert D; pointers into the old buffer are invalid after reallocation.|Released|size 4;cap ≥4|A;B;C;D"
    ],
    [
      "A supermarket line accepts customers at both ends",
      "Front|Deque blocks|Back",
      "Start|B, C|The sequence supports indexing and efficient end operations.|B|B;C|C",
      "Push front|A|Add an urgent item at the beginning without shifting a contiguous vector.|A|A;B;C|C",
      "Push back|D|Append at the other end; storage need not be contiguous.|A|A;B;C;D|D"
    ],
    [
      "A chain of train carriages",
      "Previous node|Current node|Next node",
      "Connect|A ↔ B ↔ C|A doubly linked list links nodes in both directions.|A|B|C",
      "Insert|new node X after B|Relink adjacent nodes at a known position.|B|X|C",
      "Traverse|forward_list has one link|Finding a position still requires traversal; singly linked lists link forward.|A|B → X|C"
    ],
    [
      "A weekly pill organizer has seven permanent compartments",
      "Type|Fixed storage|Access",
      "Declare|array<int,3>|Size is part of the array type.|N=3|10;20;30|",
      "Read|a.at(1)|The second element is 20.|N=3|10;20;30|20",
      "Copy|b = a|The copy contains its own three elements; neither array can grow.|a:3|b:10;20;30|Fixed"
    ]
  ],
  "associative": [
    [
      "A phone directory keeps names in alphabetical order",
      "Keys|Ordered container|Lookup",
      "Insert|Mia, Ben, Ava|An ordered map stores entries by comparator order.|Mia;Ben;Ava|Ava;Ben;Mia|",
      "Find|Ben|Search by key; typical balanced-tree lookup is logarithmic.|Ben|Ben → 2|2",
      "Duplicates|multimap or multiset|Unique containers accept one equivalent key; multi variants permit duplicates.|Ben twice|Multi: Ben;Ben|Two entries"
    ],
    [
      "A coat-check desk assigns tickets to numbered bins",
      "Key|Hash buckets|Result",
      "Hash|apple|A hash selects a bucket according to the table's scheme.|apple|Bucket 2|",
      "Insert|apple → 3|Store a key-value entry in its bucket.|apple|2: apple=3|3",
      "Collision|pear also bucket 2|Equality distinguishes colliding keys; average fast lookup, worst-case linear.|pear|2: apple;pear|Separate keys"
    ],
    [
      "A coat-check desk adds more bins as it gets crowded",
      "Items|Buckets|Load factor",
      "Start|4 entries / 2 bins|Load factor is entries divided by bucket count.|4 entries|2|2.0",
      "Rehash|increase buckets|Redistribute entries to a larger bucket array.|4 entries|4|1.0",
      "Continue|iterator rules|Rehash invalidates iterators but not references to existing elements.|Same entries|New buckets|Iterators invalid"
    ]
  ],
  "adapters": [
    [
      "A stack of plates: take the top plate first",
      "Incoming|Stack bottom → top|Removed",
      "Push|A then B|New plates are placed on top.|A;B|A;B|",
      "Pop|B|Last in is first out; top accesses B before pop.| |A|B",
      "Pop|A|Remove remaining plate; check empty before top/pop.| |Empty|A"
    ],
    [
      "A coffee-shop line serves the earliest customer",
      "Arrivals|Queue front → back|Served",
      "Arrive|A, B, C|Enqueue in arrival order.|A;B;C|A;B;C|",
      "Serve|front = A|Read front, then pop removes it.| |B;C|A",
      "Serve next|B|FIFO preserves arrival order.| |C|A;B"
    ],
    [
      "Hospital reception handles higher-urgency tickets first",
      "Incoming jobs|Priority heap|Next",
      "Insert|2, 9, 4|Default priority_queue exposes the largest value.|2;9;4|9;2;4|9",
      "Pop|remove 9|Heap restores ordering among remaining elements.| |4;2|4",
      "Next|4|Equal priorities are not automatically FIFO; use a tie-breaker if needed.| |2|4"
    ]
  ],
  "iterators": [
    [
      "Read a live news feed or walk a reusable route",
      "Iterator type|Position|Operation",
      "Input|stream reader|A single-pass input iterator reads and advances.|Input|Item 1|Read",
      "Output|back inserter|Writes through the iterator append values.|Output|End|Append",
      "Forward|linked list|Multipass traversal can revisit a sequence from a saved valid iterator.|Forward|Node A|Traverse again"
    ],
    [
      "Navigate a book, a numbered shelf or a continuous strip",
      "Category|Movement|Storage",
      "Bidirectional|previous / next|A list iterator can move in both directions.|List|++ / --|Linked nodes",
      "Random access|jump +5|Vector and deque support constant-time index jumps.|Vector / deque|+5|Position 5",
      "Contiguous|adjacent addresses|Ordinary vector elements are contiguous; deque need not be.|Vector|Address arithmetic|Adjacent"
    ],
    [
      "A bookmark becomes invalid after pages are moved",
      "Saved iterator|Container|Validity",
      "Save|it = begin()|The iterator points into current vector storage.|it|A;B;C|Valid",
      "Grow|reallocation|Moving storage invalidates old positions.|Old it|New buffer A;B;C;D|Invalid",
      "Erase|use returned iterator|After erasing, continue from the returned valid position.|New it|Remaining elements|Valid"
    ]
  ],
  "algorithms": [
    [
      "Organize shopping prices and add up the bill",
      "Input|Algorithm|Result",
      "Sort|3,1,2|Sort arranges the values in ascending order.|3;1;2|sort|1;2;3",
      "Find and transform|find 2; double each|Search a value or compute transformed output.|1;2;3|find / transform|2;4;6",
      "Accumulate|sum|Fold the values into an initial accumulator.|1;2;3|accumulate(0)|6"
    ],
    [
      "Find the first train departure not earlier than your request",
      "Sorted times|Search bounds|Result",
      "Start|8,10,14,18; target 12|Sorted input enables a binary search.|8;10;14;18|[0,4)|",
      "Compare|14 ≥ 12|Keep 14 as a candidate and search its left side.|8;10;14;18|Left half|14 candidate",
      "Resolve|index 2|10 is too early; 14 is the first qualifying value.|8;10;14;18|[2,2)|14"
    ],
    [
      "Several workers sort piles only when splitting helps",
      "Data|Execution policy|Work",
      "Sequential|seq|A single execution path processes the operation.|Input|seq|One path",
      "Parallel|par|An implementation may distribute independent work.|Input|par|Worker A;Worker B",
      "Measure|compare results|Policy does not guarantee speedup; callbacks must obey safety requirements.|Same input|Measure|Same sorted result"
    ],
    [
      "Use a sieve that filters items only when you pick them",
      "Source|Lazy view|Consumer",
      "Create|1,2,3,4|The vector owns the data.|1;2;3;4||",
      "Filter|views::filter(even)|The view describes selection without eagerly making a new vector.|Same vector|Even predicate|",
      "Iterate|2 then 4|Traversal evaluates the filter; source lifetime matters.|Same vector|Lazy evaluation|2;4"
    ]
  ],
  "deduction": [
    [
      "Choose a label by looking at the object in the box",
      "Initializer|Deduction|Variable",
      "Value|const int x=5|Plain auto normally drops top-level const and reference.|const int 5|auto|int copy",
      "Borrow|auto&|Reference deduction retains constness of x.|const int 5|auto&|const int&",
      "Read|const auto&|Borrow a large value without copying or permitting mutation through it.|Large object|const auto&|Read-only borrow"
    ],
    [
      "A name tag versus a label describing how you access the object",
      "Expression|decltype rule|Type",
      "Name|decltype(x)|An unparenthesized variable name yields its declared type.|int x|Declared type|int",
      "Expression|decltype((x))|The parenthesized expression is an lvalue.|(x)|Value category|int&",
      "Return|decltype(auto)|Deduces using decltype rules; a reference to a dead local can dangle.|return (local)|Reference|Lifetime risk"
    ],
    [
      "Unpack a labeled parcel into two named fields",
      "Record|Binding|Effect",
      "Record|{id:7, score:90}|The pair has two elements.|7;90||",
      "Copy|auto [id,score]|The binding's underlying object is a copy here.|7;90|Copy|Independent values",
      "Borrow|auto& [id,score]|Reference binding lets an allowed field be modified in the original.|7;95|Alias|score = 95"
    ]
  ],
  "lambdas": [
    [
      "A reminder keeps a photo or points to the original note",
      "Outside value|Capture|Callable",
      "Copy|[total]|Store the value inside the closure.|total=10|Copy 10|Owns copy",
      "Reference|[&total]|Closure accesses the existing object.|total=10|Reference|Can update original",
      "Lifetime|scope ends|A reference capture can dangle if the referred object dies.|Destroyed|Reference|Unsafe"
    ],
    [
      "Pack a move-only key into a small action",
      "Owner|Lambda capture|Invocation",
      "Own|unique_ptr<int>|A move-only owner holds data.|ptr → 7||",
      "Move capture|[p=std::move(ptr)]|Closure takes ownership.|Empty|p → 7|",
      "Generic call|[](auto x){...}|Generic parameters allow several compatible types; move-capture closure may be move-only.| |Owns p|Call"
    ],
    [
      "A universal remote stores a replaceable action",
      "Callable|Wrapper|Invocation",
      "Wrap|std::function<int(int)>|Store a compatible copyable callable behind one signature.|Lambda|function|",
      "Call|f(3)|Wrapper invokes the stored callable.|double value|f|6",
      "Bind|fix an argument|bind stores arguments, while a lambda often makes the binding clearer.|Target|Bound argument|Call"
    ]
  ],
  "vocabulary": [
    [
      "A mailbox may contain a letter or be empty",
      "Lookup|Optional|Caller",
      "Find|id 7 exists|The lookup returns a contained value.|7|Value 0|0 is valid",
      "Missing|id 8 absent|Return nullopt rather than using zero as a sentinel.|8|Empty|No value",
      "Check|if(result)|Inspect engagement before reading.| |Engaged?|Value or fallback"
    ],
    [
      "A luggage compartment holds exactly one permitted kind of item",
      "Alternatives|Variant|Visitor",
      "Set|int 42|One alternative is active.|int or string|int:42|",
      "Replace|string ready|The active alternative changes.|int or string|string:ready|",
      "Visit|std::visit|A compatible visitor handles the selected type without unsafe casting.|Alternatives|Active string|Print ready"
    ],
    [
      "A mystery box versus a fixed multi-compartment box",
      "std::any|std::tuple|Access",
      "Store|any = 42|Any erases the concrete supported type.|int 42||",
      "Pack|tuple<int,string>|Tuple stores both fields at once.|int 42|7;Ada|",
      "Retrieve|any_cast / get|Any requires the matching runtime type; tuple fields have compile-time types.|Cast int|get<1>|42;Ada"
    ],
    [
      "A parcel delivery returns either a receipt or the reason it failed",
      "Request|Expected result|Caller",
      "Success|parse 42|Expected contains the successful T value.|42|Value 42|Use value",
      "Failure|parse abc|Expected contains an error E instead.|abc|Invalid input|Handle error",
      "Check|has_value|Caller can distinguish reason from absence; C++23 support required.|Input|Value or error|Branch"
    ]
  ],
  "exceptions": [
    [
      "A failed hotel booking travels back to the reception desk",
      "Operation|Unwinding|Handler",
      "Try|reserve room|Start protected work.|Booking|Normal|",
      "Throw|invalid request|Control moves to a matching handler; local owners unwind.|Failure|Cleanup|",
      "Catch|report error|Catch suitable exceptions by reference and handle them.| |Resources released|Error message"
    ],
    [
      "Replace a recipe only after the new one is ready",
      "Old state|Preparation|Commit",
      "Start|old record valid|Existing observable state is valid.|Old||",
      "Prepare|build new record|If preparation throws, preserve the old state for the strong guarantee.|Old|New candidate|",
      "Commit|nonthrowing swap|Suitable commit publishes new state; basic guarantee is weaker.|New|Complete|Committed"
    ],
    [
      "A service promises not to let errors escape its boundary",
      "Function|Exception contract|Caller",
      "Declare|noexcept|The specification promises exceptions do not escape.|move()|noexcept|",
      "Normal|returns|The operation completes normally.|move|No exception|Success",
      "Violation|exception escapes|std::terminate is called; noexcept does not swallow errors.|throw|Contract violated|Terminate"
    ],
    [
      "A ticket machine returns a receipt or a status code",
      "Request|Return value|Caller",
      "Normal|valid ticket|Return a successful value.|Request|Ticket|Use it",
      "Expected failure|sold out|Return explicit absence or an error value.|Request|Error / nullopt|Handle",
      "Decide|check result|Select optional, expected or another consistent API policy.| |Result|Branch"
    ]
  ],
  "utilities": [
    [
      "Find a file and time a kitchen timer",
      "Path|Operation|Clock",
      "Join|folder / name|filesystem::path handles path composition.|folder;name|Join|",
      "Measure|steady_clock|Use a monotonic clock for elapsed time.|File operation|Start / end|Duration",
      "Convert|milliseconds|chrono encodes time units in types.|Duration|duration_cast|ms"
    ],
    [
      "Import a library's published menu rather than copying every recipe",
      "Module interface|Build order|Consumer",
      "Export|export module math|Interface explicitly exports selected declarations.|math;add||",
      "Compile|module before importer|Build system orders module dependencies.|Interface|Compiled interface|",
      "Import|import math|Consumer accesses exported names; support varies by toolchain.|Exports|Available|Call add"
    ],
    [
      "A serving tray view and a formatted order receipt",
      "Contiguous data|Utility|Result",
      "Borrow|span<const int>|Span carries pointer and length without owning data.|1;2;3|span|Read elements",
      "Format|format(\"{} items\",3)|Construct a formatted string when supported.|3|format|3 items",
      "Print|std::print|C++23 output utility writes formatted text; data owner must outlive span.| |print|Output"
    ],
    [
      "Choose tools that actually exist in a workshop",
      "Language mode|Library features|Build",
      "Select|-std=c++23|Compiler mode requests a standard revision.|C++23||",
      "Check|feature-test macros|Language and library support can differ.|C++23|Feature available?|",
      "Fallback|compatible implementation|Use fallback or documented minimum versions; C++26 support varies.|Toolchain|Check|Supported code"
    ]
  ]
};
