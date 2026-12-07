// Beginner explanations and worked examples; concept names match the curriculum.
export const libraryExplanations = {
  "sequences": [
    [
      "std::vector and reallocation",
      "A vector is a resizable sequence whose elements occupy contiguous storage. Its size counts live elements; capacity counts how many elements the current allocation can accommodate. When growth exceeds capacity, the vector allocates more storage and relocates elements.",
      "If a vector of three ints has capacity 3, pushing a fourth may reallocate, invalidating existing pointers, references and iterators. reserve(100) can reduce reallocations for known growth, but does not create 100 elements. Index access is O(1); push_back is amortized O(1)."
    ],
    [
      "std::deque",
      "A deque is a double-ended sequence optimized for adding and removing elements at either end. It typically stores elements in multiple blocks rather than one contiguous allocation. It still supports constant-time random access by index.",
      "A task scheduler can use push_front for urgent work and push_back for ordinary jobs, then pop_front to process the next job. Inserting in the middle is linear; check deque's iterator and reference invalidation rules before retaining positions."
    ],
    [
      "std::list and std::forward_list",
      "A list is typically a doubly linked sequence, while forward_list is singly linked. Nodes are separately linked, so insertion or removal at a known suitable position does not require shifting the remaining elements. Finding that position may still require linear traversal.",
      "A list can move a known node to another position using splice without moving its value. A forward_list uses insert_after and erase_after because it has forward links. Neither provides constant-time indexing; vectors often win on cache locality."
    ],
    [
      "std::array",
      "std::array is a fixed-size, contiguous standard container. The element count is part of its type and cannot grow at runtime. It provides iterators, size, and ordinary value semantics, unlike many uses of C-style arrays.",
      "std::array<int, 3> days{1,2,3}; supports days[0], days.size(), and standard algorithms. Copying the array copies its elements. Use vector instead when the number of elements must change."
    ]
  ],
  "associative": [
    [
      "std::set, std::map, std::multiset and std::multimap",
      "Ordered associative containers store keys according to a comparison, commonly using a balanced search tree. set stores unique keys; map associates unique keys with values. The multi variants allow duplicate equivalent keys.",
      "std::map<std::string,int> scores can store scores[\"Asha\"] = 80, and traversal visits keys in comparison order. A multiset can store several identical scores. Lookup and ordinary insertion are generally logarithmic; map operator[] inserts a default mapped value for a missing key."
    ],
    [
      "std::unordered_set and std::unordered_map",
      "Unordered associative containers use a hash function and key equality to locate entries, instead of maintaining sorted order. unordered_set stores unique keys, and unordered_map stores key-value pairs. A good hash distributes keys across buckets.",
      "std::unordered_map<std::string,int> count; ++count[\"apple\"]; builds a frequency table. Lookup is average O(1), but collisions can lead to worst-case O(n). Do not rely on iteration order being sorted or stable across rehashes."
    ],
    [
      "Buckets, load factor and rehash",
      "A hash table groups entries into buckets based on their hashes. Load factor is the number of entries divided by the bucket count. Rehashing changes the bucket organization as the table grows, which costs work but can keep average bucket occupancy manageable.",
      "If you expect 10,000 entries, reserve(10000) can reduce repeated rehashing. A rehash invalidates iterators, but references and pointers to existing elements remain valid. Equal keys must produce equal hash values."
    ]
  ],
  "adapters": [
    [
      "std::stack",
      "A stack restricts access to the most recently inserted element: last in, first out (LIFO). std::stack adapts an underlying container and exposes operations such as push, top and pop instead of general indexing.",
      "Push 10, then 20, and top() returns 20. After pop(), top() returns 10. This is useful for undo history or tracking matching parentheses; check empty() before accessing or popping an element."
    ],
    [
      "std::queue",
      "A queue provides first in, first out (FIFO) ordering. New elements enter at the back and existing elements leave from the front. The standard adapter hides operations that would violate this access pattern.",
      "If jobs A, B and C arrive in that order, front() returns A and pop() removes it. Breadth-first search uses a queue to process nodes in discovery order. pop() removes an element but does not return it."
    ],
    [
      "std::priority_queue",
      "A priority queue exposes the element that ranks highest under its comparator rather than the oldest element. It is commonly backed by a binary heap. By default std::priority_queue exposes the largest value.",
      "Push 4, 9 and 2 into std::priority_queue<int>; top() is 9. Use std::greater<int> with the appropriate underlying container for a min-heap. top is constant time, push and pop logarithmic; equal priorities need a tie-breaker if FIFO ordering matters."
    ]
  ],
  "iterators": [
    [
      "Input, output and forward",
      "An iterator represents a position in a sequence. Input iterators support reading and advancing, output iterators support writing and advancing, and forward iterators provide a multipass traversal. Algorithms require specific iterator capabilities.",
      "A stream input iterator consumes values in a single pass. A forward_list iterator can traverse the list more than once. std::back_inserter(vector) is an output iterator that appends when an algorithm writes through it."
    ],
    [
      "Bidirectional, random access and contiguous",
      "Bidirectional iterators can move backward as well as forward; random-access iterators support constant-time jumps and distance calculations. Contiguous iterators additionally represent elements laid out next to one another in memory.",
      "std::list provides bidirectional iterators, vector provides random-access and contiguous iterators for ordinary element types, and deque provides random access without guaranteed contiguous storage. std::sort requires random-access iterators, so list has its own sort member."
    ],
    [
      "Iterator invalidation",
      "Iterator invalidation occurs when a container operation makes a previously obtained position unusable. Rules depend on the container and operation. An invalid iterator is not a safe way to access the old element.",
      "If vector reallocation occurs, a saved begin() iterator becomes invalid. vector.erase(it) invalidates positions at and after the erased element; continue an erasure loop using the iterator returned by erase. List insertion usually preserves other element iterators."
    ]
  ],
  "algorithms": [
    [
      "sort, find, transform and accumulate",
      "Standard algorithms express common operations over iterator ranges. sort reorders values, find searches for a matching value, transform computes output values, and accumulate folds values into a single result. Most classic algorithms use half-open ranges [first,last).",
      "For vector {3,1,2}, std::sort(v.begin(),v.end()) yields {1,2,3}. std::accumulate(v.begin(),v.end(),0) yields 6; using 0.0 as the initial value instead selects a double accumulator. Check find's result against end() before dereferencing."
    ],
    [
      "lower_bound",
      "lower_bound finds the first position whose element is not less than the target under the supplied comparison. The range must be partitioned for that comparison; sorted ascending input is the usual case. It also identifies where a value could be inserted while keeping order.",
      "For {2,4,4,8}, lower_bound(...,4) points to the first 4, and lower_bound(...,5) points to 8. If all elements are less than the target, it returns end(). Binary search uses logarithmic comparisons; forward iterators may require linear movement."
    ],
    [
      "Execution policies",
      "Execution policies tell supported standard algorithms whether sequential, parallel, or unsequenced execution is permitted. A policy does not guarantee speedup; the workload, implementation and hardware determine the result. Operations must be safe under the chosen policy.",
      "std::sort(std::execution::par, first, last) permits parallel sorting. A comparator must not rely on call order or mutate unsynchronized shared state. For small inputs, coordination overhead may outweigh the benefit."
    ],
    [
      "C++20 ranges and views",
      "Ranges combine the beginning and end of a sequence into an object that algorithms can accept directly. Views are lightweight range adaptors that often evaluate lazily, so filtering or transforming need not allocate a new container. Their lifetime and reference behavior still matter.",
      "std::views::filter(v, isEven) can expose just the even numbers of v while leaving v unchanged. Iterating the view performs the filtering; do not assume it owns the original vector or caches every result."
    ]
  ],
  "deduction": [
    [
      "auto",
      "auto asks the compiler to deduce a variable's type from its initializer. Plain auto normally drops references and top-level const, so it often creates a new value. Add & or const& when borrowing is intended.",
      "With const int x = 5, auto a = x produces an int copy, while auto& b = x deduces const int&. In a loop over large objects, const auto& avoids unnecessary copying and prevents modification through the reference."
    ],
    [
      "decltype and decltype(auto)",
      "decltype determines a type from an expression using rules that preserve declared types or value categories, depending on the expression form. decltype(auto) uses those rules to deduce a declaration's type rather than ordinary auto deduction.",
      "For int x = 1, decltype(x) is int and decltype((x)) is int& because the parenthesized expression is an lvalue. A decltype(auto) function returning (local) can accidentally return a dangling reference; pay attention to the return expression."
    ],
    [
      "Structured bindings",
      "Structured bindings introduce named bindings for the components of an array, tuple-like value or suitable class. They make code easier to read than repeatedly accessing first, second or numbered fields. The binding declaration determines whether an underlying value is copied or borrowed.",
      "for (const auto& [name, score] : scores) reads map entries without copying them. With auto& [key, value] = entry, changing value modifies entry's mapped value, while a map key remains const."
    ]
  ],
  "lambdas": [
    [
      "Capture clauses",
      "A lambda defines a small unnamed callable object. Its capture list controls which surrounding variables are copied into the callable or accessed through references. Captures are important because a callable may execute after the surrounding function returns.",
      "With int total = 0, [&total](int x) { total += x; } modifies total, while [total](int x) { return total+x; } uses a captured copy. Reference captures require the referred object to remain alive."
    ],
    [
      "Init-captures and generic lambdas",
      "An init-capture creates a named captured value using an initializer, allowing a lambda to own a value moved from the surrounding scope. A generic lambda uses auto parameters so its call operator can accept different compatible types.",
      "[p = std::move(ptr)] { return *p; } transfers a unique_ptr into the callable. [](auto a, auto b) { return a+b; } can add ints or doubles. The resulting closure may be move-only if it owns move-only state."
    ],
    [
      "std::function and std::bind",
      "std::function wraps different copyable callable types behind one specified call signature, using type erasure. std::bind creates a callable by storing a target and some arguments or placeholders. Lambdas often express binding more clearly.",
      "std::function<int(int)> f = [](int x) { return x*2; }; f(3) yields 6. A bound argument is typically stored by value unless wrapped with std::ref. Calling an empty std::function throws std::bad_function_call."
    ]
  ],
  "vocabulary": [
    [
      "std::optional",
      "std::optional<T> represents either a contained T or no value. It is useful when absence is normal, avoiding special sentinel values that might also be valid data. It does not by itself record why a value is missing.",
      "A lookup function can return std::optional<int>; a missing ID returns std::nullopt and a stored value of 0 remains distinguishable from absence. Test if (result) before dereferencing, or use value_or(defaultValue)."
    ],
    [
      "std::variant and std::visit",
      "std::variant stores one alternative from a fixed list of possible types. It tracks which alternative is active. std::visit applies a callable to the active value, allowing the compiler to check supported alternatives.",
      "std::variant<int,std::string> v = \"ready\"; stores a string. A visitor can print either type without manual casting. std::get<int>(v) throws if int is not active; std::get_if<int>(&v) returns nullptr in that case."
    ],
    [
      "std::any and std::tuple",
      "std::any stores a value whose concrete type is not restricted to a predefined list, provided it meets the container's requirements. Retrieving it needs the correct type. std::tuple instead stores several values with known types at the same time.",
      "std::any value = 42; std::any_cast<int>(value) retrieves 42, while a wrong value cast throws. std::tuple<int,std::string> can store an ID and name together; use std::get<0> or structured bindings to access the fields."
    ],
    [
      "C++23 std::expected",
      "std::expected<T,E> represents either a successful value of type T or an error of type E. Unlike optional, it communicates the reason for a failure. It was added in C++23 and requires a compatible standard library.",
      "A parse function can return std::expected<int,ParseError>, with an int for valid input or std::unexpected(ParseError::InvalidInput) for bad input. Callers check the result and handle error() explicitly instead of treating every failure alike."
    ]
  ],
  "exceptions": [
    [
      "try, catch and throw",
      "Exceptions transfer control from a failing operation to a matching handler. A throw expression raises an exception, a try block establishes handlers, and catch handles a compatible exception type. During ordinary stack unwinding, completed automatic objects are destroyed.",
      "If a parser throws std::invalid_argument(\"bad number\"), catch (const std::exception& e) can report e.what(). Catching by const reference avoids unnecessary copying and slicing. Use RAII so resources are released even when the normal path is interrupted."
    ],
    [
      "Guarantees",
      "Exception-safety guarantees describe what remains true if an operation throws. The basic guarantee preserves valid invariants and prevents leaks; the strong guarantee leaves the observable state unchanged on failure; the no-throw guarantee promises no exception escapes.",
      "To replace a record safely, prepare a new record first, then commit with a suitable non-throwing operation. If preparation fails, the old record remains untouched. State the guarantee precisely instead of assuming every standard-library operation has the strong guarantee."
    ],
    [
      "noexcept",
      "noexcept is a promise that an exception will not escape a function under its declared specification. If an exception escapes a non-throwing function, std::terminate is called. noexcept can also affect which operations generic library code chooses.",
      "A vector may prefer copying elements during reallocation if a move could throw and copying can preserve a stronger guarantee. Mark a move constructor noexcept only when that promise is true; adding the keyword does not make throwing code safe."
    ],
    [
      "Value-based alternatives",
      "Value-based error handling returns an ordinary value that represents success, failure, or absence. It makes common expected failures explicit at the call site, while exceptions can suit failures that must propagate across several layers. Choose a consistent policy for the API.",
      "Use std::optional for a lookup that may have no match, or std::expected for a parser that must explain failure. An error code can be appropriate for low-level interfaces. Do not silently ignore a failure result just because it is not an exception."
    ]
  ],
  "utilities": [
    [
      "Filesystem and chrono",
      "std::filesystem provides path and filesystem operations, while std::chrono represents durations, time points and clocks with units in their types. These tools help avoid hand-written path concatenation and ambiguous timing calculations.",
      "Use std::filesystem::path to join a directory with a filename. Use std::chrono::steady_clock to measure elapsed time and duration_cast to convert durations when needed. A wall clock can jump after clock adjustments, so it is not ideal for elapsed timing."
    ],
    [
      "C++20 Modules",
      "Modules provide a language-level way to organize and import declarations without treating every dependency as repeated textual inclusion. A module interface exports selected names, and other translation units import them. Compiler and build-system support must be considered together.",
      "A module interface can start with export module math; and export int add(int a,int b). A consumer uses import math;. The build must compile the interface before dependent translation units; existing headers and modules can coexist."
    ],
    [
      "span, format and print",
      "std::span is a non-owning view of contiguous elements; it carries a length and lets APIs accept arrays and vectors without copying. std::format produces formatted strings, while std::print writes formatted output in supporting standard libraries.",
      "A function taking std::span<const int> can read a vector or array through the same interface, but the source must outlive the span. std::format(\"{} items\", 3) yields a formatted string. std::print was introduced in C++23."
    ],
    [
      "C++26 and compatibility",
      "C++ features arrive in language and library standard revisions, but individual compilers and standard libraries implement them at different times. Selecting a standard mode does not guarantee every feature is available. C++26 features need particular care when targeting older environments.",
      "Check feature-test macros and your compiler/library versions before using a new facility. For example, a compiler may accept C++23 syntax while its standard library lacks std::print. Provide a compatible fallback or set a documented minimum toolchain."
    ]
  ]
};
