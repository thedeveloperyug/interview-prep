// Beginner explanations and worked examples; concept names match the curriculum.
export const foundationsExplanations = {
  "compilation": [
    [
      "Preprocessor",
      "Before C++ is compiled, the preprocessor handles instructions that begin with #. It prepares the source text for the compiler: it can include another file, replace macros, or remove sections based on conditions.",
      "If main.cpp contains #include <iostream>, the declarations needed for std::cout become available to that translation unit. With #ifdef DEBUG you can include extra logging only in a debug build."
    ],
    [
      "Compiler and assembler",
      "The compiler reads the prepared C++ source, checks its syntax and types, and translates valid code into lower-level instructions. An assembler converts assembly instructions into machine-code object files; these steps may be integrated by the compiler toolchain.",
      "For int add(int a, int b) { return a + b; }, the compiler checks that addition is valid and emits instructions for it. A missing semicolon is a compile-time error, before a runnable executable exists."
    ],
    [
      "Translation units and linking",
      "Each source file and its included headers form a translation unit. These can be compiled separately into object files. The linker then resolves references between object files and libraries, producing an executable or library.",
      "main.cpp can call add() declared in math.hpp while math.cpp defines add(). Both files must be compiled and their object files linked together; omitting math.cpp usually produces an undefined-reference error."
    ],
    [
      "One Definition Rule (ODR)",
      "The One Definition Rule controls how entities such as functions, variables, and classes may be defined across a program. It prevents different translation units from silently using incompatible definitions of the same entity. A declaration tells the compiler something exists; a definition supplies its implementation or complete definition.",
      "Putting an ordinary non-inline function definition in a header included by two source files can cause a multiple-definition linker error. Put its definition in one source file, or make it inline when appropriate; inline and template definitions have specific ODR requirements."
    ]
  ],
  "variables": [
    [
      "Primitive types and modifiers",
      "A type describes what values a variable can hold and which operations make sense. Integral types store whole numbers, floating-point types approximate real numbers, bool represents true or false, and char represents a character code unit. Modifiers such as unsigned, short and long affect the range or representation.",
      "Use int count = 5 for a small count and double price = 12.50 for a fractional measurement. For exact-width integer data such as a binary protocol, consider std::uint32_t when available; int is not guaranteed to be 32 bits."
    ],
    [
      "sizeof and promotions",
      "sizeof reports the number of C++ bytes occupied by an object or type, not the number of values it can hold. Before certain arithmetic operations, small integer types are promoted to int or unsigned int; the usual arithmetic conversions then choose a common type.",
      "For short a = 200, b = 300, a + b is normally computed as int. sizeof(char) is always 1, but a C++ byte need not be eight bits. Do not assume sizeof(long) is identical on every platform."
    ],
    [
      "static_cast and const_cast",
      "A cast requests a conversion from one type to another. static_cast expresses ordinary conversions the compiler can check, while const_cast changes const or volatile qualification. A cast does not make an invalid value or object safe.",
      "static_cast<double>(5) / 2 gives 2.5 rather than integer division's 2. Removing const from a reference to an originally const object and then writing through it is undefined behavior."
    ],
    [
      "reinterpret_cast and dynamic_cast",
      "reinterpret_cast is for certain low-level reinterpretations of values, such as pointer conversions, and does not validate whether accessing the result is safe. dynamic_cast checks supported runtime conversions in a polymorphic class hierarchy and is usually the safer choice for downcasts.",
      "If Base has virtual functions and points to a Derived object, dynamic_cast<Derived*>(base) can succeed; if it points to another derived type, the result is nullptr. An incompatible reference cast throws std::bad_cast. A reinterpret_cast cannot provide that check."
    ]
  ],
  "operators": [
    [
      "Arithmetic and comparisons",
      "Arithmetic operators calculate values; comparison operators ask questions and return a bool. The operand types determine how the calculation is performed, so integer and floating-point calculations can produce different results.",
      "5 / 2 gives 2 because both operands are integers, whereas 5.0 / 2 gives 2.5. The remainder 5 % 2 is 1; use comparisons such as age >= 18 to form a decision."
    ],
    [
      "Logical operators and ternary",
      "Logical operators combine boolean conditions. Built-in && stops evaluating when the left side is false, and || stops when the left side is true. The conditional operator chooses one of two expressions based on a condition.",
      "if (p != nullptr && *p > 0) checks the pointer before dereferencing it. A ternary such as score >= 50 ? \"Pass\" : \"Fail\" evaluates only the selected result expression."
    ],
    [
      "Bitwise operators",
      "Bitwise operators work on individual bits of integral values. AND keeps bits set in both operands, OR sets bits present in either, XOR toggles differing bits, and shifts move bit positions within the promoted type's rules.",
      "With unsigned flags = 0, flags |= 1u << 2 sets bit 2; flags & (1u << 2) tests it; flags &= ~(1u << 2) clears it. This is common in device registers and permission masks."
    ],
    [
      "Precedence",
      "Operator precedence determines which operations bind together; associativity resolves certain ties. Neither necessarily specifies the runtime evaluation order of operands. Parentheses can make the intended grouping explicit.",
      "2 + 3 * 4 is 14, but (2 + 3) * 4 is 20. Write (flags & mask) != 0 explicitly: without parentheses, != binds more tightly than bitwise AND."
    ]
  ],
  "control-flow": [
    [
      "if, else and switch",
      "An if statement chooses whether to execute a block using a condition; else handles the alternative. A switch selects a case based on an integral or enumeration expression and is useful when a value has several discrete choices.",
      "A grade check can use if (marks >= 50) and else. A menu with choices 1, 2 and 3 can use switch; break normally prevents execution falling through into the next case."
    ],
    [
      "for, while and do-while",
      "Loops repeat a block of work. A for loop commonly groups initialization, condition and update; a while loop checks its condition before each iteration; do-while checks afterward, so its body executes at least once.",
      "for (int i = 0; i < 3; ++i) visits 0, 1, 2. A while loop can read until input ends. A do-while can display a menu once before asking whether to repeat it."
    ],
    [
      "Range-based for",
      "A range-based for loop visits each element of a range without writing an index or iterator explicitly. The loop variable controls whether the element is copied, borrowed, or changed.",
      "For std::vector<int> v{1,2,3}, for (int& x : v) x *= 2 changes the vector to 2,4,6. Using int x instead changes only a copy; const int& prevents modification through x."
    ],
    [
      "break and continue",
      "break exits the nearest loop or switch. continue skips the rest of the current loop iteration and moves on to its next iteration. They solve different control-flow problems.",
      "When scanning input, break when you reach a sentinel such as -1. Use continue to ignore an invalid negative value while still processing later valid records."
    ]
  ],
  "functions": [
    [
      "Declaration and definition",
      "A function declaration introduces its name, return type and parameter types so callers can be type-checked. A definition also contains the body that performs the work. Separating the two is useful when several source files call the same function.",
      "int add(int, int); is a declaration. int add(int a, int b) { return a + b; } defines it. The header may declare add while one source file provides its definition."
    ],
    [
      "Passing arguments",
      "Passing by value creates a parameter object from the argument. A reference parameter instead refers to an existing object; a const reference permits reading without copying, and a pointer can represent an optional object.",
      "void update(int x) changes only its local int. void update(int& x) can change the caller's int. For a large string that is only read, const std::string& avoids a copy while expressing that intent."
    ],
    [
      "Default arguments and overloads",
      "Default arguments supply a value when a caller omits an argument. Overloading lets functions share a name but accept different parameter types or counts; the compiler selects a viable best match.",
      "void log(int level = 1) supports log() and log(3). An overload print(int) and print(double) selects different implementations for print(2) and print(2.5). Return type alone cannot distinguish overloads."
    ],
    [
      "inline and recursion",
      "An inline function may have matching definitions in multiple translation units under ODR rules; it does not force the compiler to substitute the body at the call site. Recursion occurs when a function calls itself to solve a smaller subproblem.",
      "A factorial function returns 1 for n == 0 and otherwise computes n * factorial(n - 1) for suitable nonnegative n. Without a terminating base case it can recurse until resources are exhausted."
    ]
  ],
  "arrays": [
    [
      "C-style arrays and std::array",
      "An array stores a fixed number of elements of the same type contiguously. C-style arrays have limited value semantics and often decay to pointers. std::array is a standard-library wrapper with size information and ordinary copying behavior.",
      "int a[3]{10,20,30} and std::array<int,3> b{10,20,30} both support index 1 for 20. b.size() returns 3, and b.at(3) throws; unchecked out-of-range access is invalid."
    ],
    [
      "std::string and std::string_view",
      "std::string owns its character sequence and manages storage. std::string_view borrows a pointer and length without copying or owning those characters. A view is cheap but its underlying data must remain valid throughout use.",
      "A function can accept std::string_view to inspect part of an existing string. Returning a view into a local std::string leaves it dangling after the function returns; return an owning string if the data must survive."
    ],
    [
      "struct and enum class",
      "A struct groups related fields and behavior into a named type; its members are public by default. An enum class defines a scoped set of named integral values, preventing accidental implicit conversion to an integer.",
      "struct Point { int x; int y; }; represents a coordinate. enum class Status { Ready, Busy }; lets code compare with Status::Ready rather than relying on unexplained numeric constants."
    ],
    [
      "Namespaces",
      "A namespace groups names and prevents unrelated functions or types from colliding. The scope-resolution operator :: identifies a name within a namespace. Namespaces organize code without creating runtime objects.",
      "Two libraries can both define print(), accessed as audio::print() and graphics::print(). std::vector belongs to namespace std; avoid broad using namespace directives in public headers."
    ]
  ],
  "memory-layout": [
    [
      "Text, data and BSS",
      "Native programs are commonly organized into regions with different purposes. Machine instructions occupy a text region, initialized static objects typically use a data region, and zero-initialized static objects often use BSS. Actual layout is determined by the platform and toolchain.",
      "A global int counter = 5 is commonly in initialized data; a global int total; is zero-initialized and often in BSS. A function's executable instructions usually reside in text. These are common implementation conventions, not C++ language guarantees."
    ],
    [
      "Stack frames",
      "A function call typically uses a stack frame to track local storage, return information and other execution state. Automatic local objects are destroyed when their scope ends. Optimizers may keep some locals in registers or eliminate them altogether.",
      "When a function declares int x = 7, its lifetime ends when the block exits. Returning &x produces a dangling pointer, even if the old bytes happen to remain readable on a particular run."
    ],
    [
      "Heap and free store",
      "Dynamic allocation lets storage live beyond the scope that requested it until it is explicitly or automatically released by its owner. The C++ free store is commonly backed by heap allocation, but the standard does not prescribe a particular memory region.",
      "std::make_unique<int>(42) creates a dynamically allocated int owned by a smart pointer. Moving the owner to another function can extend the object's lifetime without copying the int or manually calling delete."
    ]
  ],
  "pointers": [
    [
      "Addresses, dereference and nullptr",
      "A pointer stores a value that can identify an object or function. The address-of operator & obtains an object's address, and dereferencing with * accesses the object through a valid pointer. nullptr represents no object.",
      "int x = 10; int* p = &x; *p = 20; changes x to 20. If p is nullptr, dereferencing it is invalid; check that it points to a live object before accessing it."
    ],
    [
      "Pointer arithmetic",
      "Adding an integer to a pointer advances by elements, not raw bytes. Pointer arithmetic is defined within the same array object (including its one-past position); the one-past pointer is useful as an end marker but cannot be dereferenced.",
      "For int a[3]{4,5,6}, a + 1 points to 5 and a + 3 marks the end. Subtracting two pointers into that array gives the element distance. Advancing beyond the one-past position is not valid."
    ],
    [
      "Dangling and wild pointers",
      "A dangling pointer used to refer to an object that no longer exists. An uninitialized pointer can have an indeterminate value and does not establish a valid target. Both are dangerous because dereferencing them can produce undefined behavior.",
      "After delete p, the object no longer exists even if p still holds its address. Setting p = nullptr prevents accidental reuse through p, but other aliases can still dangle; prefer an owning smart pointer."
    ],
    [
      "References versus pointers",
      "A reference is an alias bound to an object when initialized and is not reseated by ordinary assignment. A pointer is a separate object that can be reassigned or set to nullptr. Neither automatically extends the lifetime of a borrowed object in general.",
      "int& r = x; r = 8 changes x. int* p = &x; p = &y changes which object p points to. Use a reference for a required borrow and a pointer when absence or reseating is meaningful."
    ]
  ],
  "allocation": [
    [
      "new and delete",
      "A new-expression allocates storage and constructs an object; delete destroys the object and releases its storage. Array allocation uses new[] and must be matched with delete[]. Prefer library owners that handle the pairing automatically.",
      "int* p = new int(42); creates an int and delete p releases it. int* a = new int[5]{}; requires delete[] a, not delete a. std::vector<int> is usually a better dynamic array owner."
    ],
    [
      "Leaks and double frees",
      "A memory leak happens when allocated storage is no longer reachable by a responsible owner but has not been released. A double free attempts to release storage more than once. Both usually come from unclear ownership.",
      "If a function overwrites its only owning pointer with a second allocation, the first allocation is leaked. Deleting the same allocation through two aliases is undefined behavior; std::unique_ptr makes a single owner explicit."
    ],
    [
      "Placement new",
      "Placement new constructs an object in storage that has already been obtained. The caller is responsible for providing sufficient, correctly aligned storage and for managing the object's lifetime. It is a low-level technique used by allocators and containers.",
      "A suitably aligned byte buffer can hold an object constructed with placement new. Destroy that object explicitly when appropriate and release the original storage according to how it was obtained; do not call ordinary delete on a stack buffer."
    ]
  ],
  "raii": [
    [
      "Acquire and release",
      "Resource Acquisition Is Initialization ties ownership of a resource to the lifetime of a C++ object. The owner acquires or adopts the resource and its destructor releases it. Resources include memory, files and locks, not just heap allocations.",
      "std::lock_guard acquires a mutex when constructed and releases it at scope exit. std::unique_ptr similarly owns a dynamically allocated object. There is no need to remember a separate cleanup on every return path."
    ],
    [
      "Deterministic destruction",
      "Automatic objects are destroyed in a predictable order when execution leaves their scope, including normal returns and stack unwinding after exceptions. This makes resource cleanup part of the type's behavior instead of scattered manual calls.",
      "If a function creates a file owner and then throws while processing data, its destructor runs during normal exception unwinding. Destructors should generally not allow exceptions to escape; abnormal process termination may bypass cleanup."
    ],
    [
      "Composing owners",
      "An owner can contain other owners as members, so the compiler automatically destroys each member in reverse construction order. This allows larger components to inherit safe cleanup from smaller resource-managing types.",
      "A connection object can own a socket wrapper and a std::vector buffer. If constructing a later member throws, already constructed members are destroyed. Prefer ordinary member owners rather than duplicating raw cleanup logic."
    ]
  ],
  "smart-pointers": [
    [
      "std::unique_ptr",
      "std::unique_ptr represents exclusive ownership of an object. It is move-only, so transferring it makes the ownership change explicit. When the owning pointer is destroyed or reset, its deleter releases the object.",
      "auto p = std::make_unique<int>(10); auto q = std::move(p); transfers ownership to q. p is empty afterward. Passing q.get() can borrow the object without transferring ownership."
    ],
    [
      "std::shared_ptr",
      "std::shared_ptr allows multiple owners to keep an object alive. Copies share a control block that tracks strong ownership. The managed object is destroyed when the last strong owner releases it.",
      "auto a = std::make_shared<int>(10); auto b = a; gives two owners of one int, not two ints. Resetting a leaves the object alive through b. Shared ownership does not make concurrent writes to the int safe."
    ],
    [
      "std::weak_ptr",
      "std::weak_ptr observes an object managed by shared_ptr without extending its lifetime. Calling lock() attempts to obtain a temporary shared owner and returns an empty shared_ptr if the object is already gone.",
      "A child can hold a weak_ptr to its parent while the parent owns its children. That avoids a strong-reference cycle. Check auto owner = parent.lock() before accessing the parent."
    ]
  ],
  "allocators": [
    [
      "alignof, alignas and padding",
      "Alignment describes which addresses are suitable for a type. Compilers may insert unused padding between members or at the end of a structure to meet alignment requirements. alignof queries alignment and alignas requests a supported alignment.",
      "A struct containing char followed by int can be larger than the sum of member sizes because the int may need alignment padding. Reordering fields sometimes reduces size, but measure with sizeof and alignof on the target platform."
    ],
    [
      "Custom allocators",
      "An allocator supplies storage to containers or other allocation-aware code. Container operations may allocate storage and construct objects separately. A custom allocator can control where storage comes from while following the allocator contract.",
      "A std::vector can use an allocator backed by a memory pool instead of the default allocator. This can reduce allocation overhead in workloads that repeatedly create similarly sized objects. Measure before introducing a custom allocator."
    ],
    [
      "Arena and pool allocation",
      "An arena obtains a larger block and serves many smaller allocations from it, often releasing the block as a group. A pool commonly reuses fixed-size or size-class blocks. Both trade flexible individual releases for different speed and memory behavior.",
      "A parser may allocate temporary syntax nodes from an arena and reclaim the storage after parsing. A fixed-size object pool may reuse message buffers. Destroy nontrivial objects appropriately before reclaiming their storage."
    ]
  ]
};
