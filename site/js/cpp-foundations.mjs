import { chapter, lesson, example } from './curriculum-format.mjs';

export const foundations = [
  chapter('foundations', 'Basics & Core Foundations', 'Learn how source becomes a program, then practice the building blocks you will use in every C++ interview.', 'Beginner', 'terminal', [
    lesson('compilation', 'Compilation Pipeline', 'A C++ executable is assembled from separately compiled pieces. Follow one source file through the build to see where an error comes from.', [
      ['Preprocessor', 'Expands macros and pulls in headers. Include guards using #ifndef or widely supported #pragma once prevent repeated inclusion within one translation unit.'],
      ['Compiler and assembler', 'The compiler checks and translates the preprocessed program. The assembler turns machine instructions into an object file with symbols and relocation information. Toolchains sometimes combine these stages.'],
      ['Translation units and linking', 'Each preprocessed source file is one translation unit. The linker resolves symbol references across object files and libraries, then emits the executable.'],
      ['One Definition Rule (ODR)', 'An odr-used non-inline function normally needs exactly one definition in the whole program. Inline functions and templates can appear in multiple translation units when they meet the ODR requirements.'],
    ], ['Source + headers', 'Preprocess', 'Compile & assemble', 'Link'], example(['iostream'], `#define GREETING "Hello from C++"

int main() {
    std::cout << GREETING << '\\n';
}`), 'A declaration is visible, but its definition is missing. Which stage usually reports the error?', 'The linker normally reports an undefined reference. The compiler could type-check the call using the declaration.'),
    lesson('variables', 'Variables & Data Types', 'A type tells the compiler how to interpret a value and which operations make sense. Integer sizes and representations deserve particular attention when code crosses platforms.', [
      ['Primitive types and modifiers', 'int stores integers, double stores floating-point values, char stores a character code unit, and bool stores true or false. signed, unsigned, short, and long change the range or rank of integer types.'],
      ['sizeof and promotions', 'sizeof measures storage in C++ bytes. Smaller integer types commonly promote to int in expressions, and mixing signed and unsigned arithmetic can change the comparison you intended.'],
      ['static_cast and const_cast', 'Use static_cast for explicit supported conversions such as int to double. const_cast changes cv-qualification. Modifying an object originally declared const is undefined behavior.'],
      ['reinterpret_cast and dynamic_cast', 'reinterpret_cast is for low-level representation-related conversions and does not make arbitrary dereferences valid. A checked downcast through a polymorphic base uses dynamic_cast, yielding nullptr for a failed pointer cast or throwing for a failed reference cast.'],
    ], ['Value', 'Type rules', 'Conversion', 'Result'], example(['visualize.hpp', 'iostream'], `int main() {
    int total = 7;
    int count = 2;
    viz::watch("Integer division", total / count);
    viz::watch("Decimal division", static_cast<double>(total) / count);
    std::cout << total / count << '\\n';
    std::cout << static_cast<double>(total) / count << '\\n';
}`), 'Why does assigning 7 / 2 to a double still give 3?', 'Both operands are int, so integer division happens first. Convert one operand before dividing.'),
    lesson('operators', 'Operators & Expressions', 'Operators combine values or test conditions. Parentheses communicate intent when a calculation mixes arithmetic, comparisons, logic, or bit operations.', [
      ['Arithmetic and comparisons', '+, -, *, /, and % manipulate numbers. Relational and equality operators such as < and == produce Boolean results.'],
      ['Logical operators and ternary', '&& and || short-circuit, so a guarded expression may never run. condition ? yes : no evaluates only the selected branch.'],
      ['Bitwise operators', '& masks bits, | sets them, ^ toggles them, and ~ flips them after promotion. Shifts << and >> move bit positions. Prefer unsigned masks and a shift count within the type width.'],
      ['Precedence', 'Precedence determines how expressions group. Equality binds more tightly than bitwise &, so write (flags & mask) != 0. Grouping and evaluation order are different concepts.'],
    ], ['Flags', 'Apply mask', 'Compare with zero', 'Boolean'], example(['visualize.hpp', 'iostream'], `int main() {
    constexpr unsigned read = 1u << 0;
    constexpr unsigned write = 1u << 1;
    unsigned permissions = read | write;
    viz::watch("Permissions", permissions);
    permissions ^= write;
    viz::watch("Permissions", permissions);
    std::cout << ((permissions & write) ? "write" : "read only") << '\\n';
}`), 'What is the difference between a && b and a & b?', '&& converts operands to Boolean and may skip b. & works bit by bit on integral operands and evaluates both.'),
    lesson('control-flow', 'Control Flow', 'Control flow lets a program branch based on a condition, repeat an operation, or stop when it finds the answer.', [
      ['if, else and switch', 'Use if/else for general conditions. switch selects among constant case labels on an integral or enumeration value. Use break to avoid unintended fallthrough.'],
      ['for, while and do-while', 'Use for when setup, condition, and update fit together. while checks before the body and do-while checks after it, so the latter always runs at least once.'],
      ['Range-based for', 'Use for (const auto& item : range) to read elements without copying. Use auto& when you need to modify each element in place.'],
      ['break and continue', 'break exits the innermost loop or switch. continue skips the remainder of the current loop iteration.'],
    ], ['Read element', 'Check filter', 'Update result', 'Repeat'], example(['visualize.hpp', 'array', 'iostream'], `int main() {
    std::array values{2, -1, 4, 0, 8};
    int sum = 0;
    viz::cells("Input values", values);
    for (int value : values) {
        if (value == 0) break;
        if (value < 0) continue;
        sum += value;
        viz::watch("Running total", sum);
    }
    std::cout << sum << '\\n';
}`), 'Which loop guarantees a first iteration?', 'do-while. The condition is checked after the body.'),
    lesson('functions', 'Functions', 'A function names a reusable operation. Its signature tells you how arguments enter the function and what result comes back.', [
      ['Declaration and definition', 'A declaration introduces the name and type. A definition supplies the body. Put shared declarations in a header and a non-inline definition in one source file.'],
      ['Passing arguments', 'Pass by value to give the function its own parameter object, by reference (&) to work with the original, or by const reference to read the original without a copy through that parameter.'],
      ['Default arguments and overloads', 'Default arguments supply omitted trailing arguments. Overload resolution selects a candidate based on argument types and conversions. A return type alone does not distinguish overloads.'],
      ['inline and recursion', 'inline applies ODR rules that permit matching definitions across translation units. The optimizer decides whether to inline calls. Recursive functions need a base case and progress toward it.'],
    ], ['Call', 'Bind arguments', 'Execute body', 'Return value'], example(['visualize.hpp', 'iostream'], `inline int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

void increment(int& value) { ++value; }

int main() {
    int n = 4;
    viz::watch("Before increment", n);
    increment(n);
    viz::watch("After increment", n);
    std::cout << factorial(n) << '\\n';
}`), 'When is const T& useful for a parameter?', 'It can avoid a copy of an expensive object when the function only needs to read it during the call. For small scalar types, value is usually simpler.'),
    lesson('arrays', 'Arrays, Strings & Structs', 'An array places elements in consecutive slots. Strings handle character sequences, and structs group named fields into a single object.', [
      ['C-style arrays and std::array', 'Both store a fixed number of adjacent elements. A raw array often decays to a pointer, losing its length. std::array retains its size and offers iterators and checked at().'],
      ['std::string and std::string_view', 'std::string owns its characters. std::string_view borrows a range and can dangle when the source dies or relocates. A view does not guarantee a trailing null terminator.'],
      ['struct and enum class', 'A struct groups fields with public access by default. An enum class gives scoped enumerators and prevents implicit conversion to an integer.'],
      ['Namespaces', 'Namespaces organize names and reduce collisions. Qualify a name such as std::array so the reader can see where it comes from.'],
    ], ['Index i', 'Base address', 'i × element size', 'Element address'], example(['visualize.hpp', 'array', 'iostream', 'string', 'string_view'], `namespace lab {
enum class Level { beginner, advanced };
struct Sample { std::string name; Level level; };
}

int main() {
    const std::array values{12, 24, 36, 48};
    lab::Sample sample{"Samples", lab::Level::beginner};
    std::string_view label = sample.name;
    viz::cells("Array elements", values);
    for (std::size_t i = 0; i < values.size(); ++i) {
        viz::visit("Array elements", i, values.at(i));
        std::cout << label << '[' << i << "] = " << values[i] << '\\n';
    }
}`), 'What happens if a function returns string_view into its local string?', 'The local string is destroyed when the function returns. The view dangles, so reading through it is invalid.', 'array'),
  ]),
  chapter('memory', 'Memory Management & Pointers', 'Follow addresses, storage duration, and ownership to explain where C++ objects live and who cleans them up.', 'Intermediate', 'layers', [
    lesson('memory-layout', 'Memory Layout', 'A program needs storage for instructions, long-lived data, function locals, and dynamically allocated objects. A typical process arranges those into regions.', [
      ['Text, data and BSS', 'On common platforms, machine instructions live in a text region. Initialized mutable static data commonly goes into data, and zero-initialized static storage into BSS. These regions are platform conventions.'],
      ['Stack frames', 'A function call can create a frame for return information and locals with automatic storage duration. The optimizer may use registers or eliminate objects entirely.'],
      ['Heap and free store', 'Objects created with new have dynamic storage duration and can outlive a function call. Containers and smart pointers manage such allocations through ownership.'],
    ], ['Program image', 'Static storage', 'Function frames', 'Dynamic allocation'], example(['visualize.hpp', 'iostream', 'memory'], `int global_count = 7;
int zero_initialized;

int main() {
    int local = 12;
    auto owner = std::make_unique<int>(42);
    viz::watch("Global counter", global_count);
    viz::watch("Local value", local);
    viz::watch("Owned allocation", *owner);
    std::cout << global_count << ' ' << zero_initialized << '\\n';
    std::cout << local << ' ' << *owner << '\\n';
}`), 'Does C++ require an automatic local variable to live on the hardware stack?', 'No. C++ specifies lifetime and observable behavior. A compiler can keep it in a register or optimize it away.', 'memory'),
    lesson('pointers', 'Raw Pointers & References', 'A pointer value can refer to an object. Dereferencing that pointer accesses the object, so validity depends on the object remaining alive.', [
      ['Addresses, dereference and nullptr', '&object gets an address and *pointer accesses the pointed-to object. Initialize optional pointers with nullptr and check before dereferencing.'],
      ['Pointer arithmetic', 'Adding one advances by one element. Arithmetic must stay within the same array or one past the end. Dereferencing one-past is undefined behavior.'],
      ['Dangling and wild pointers', 'A dangling pointer refers to expired storage, often after scope exit or reallocation. An uninitialized (wild) pointer does not have a usable value. A null check cannot detect all invalid pointers.'],
      ['References versus pointers', 'An lvalue reference binds to an object and cannot be reseated. A pointer can be null and can point to a different object. Both can outlive the object they refer to.'],
    ], ['Object', 'Take address', 'Store pointer', 'Dereference'], example(['visualize.hpp', 'iostream'], `int main() {
    int scores[]{12, 24, 36, 48};
    int* pointer = &scores[0];
    viz::cells("Scores", scores);
    int& second = *(pointer + 1);
    second = 25;
    viz::cells("Scores", scores);
    std::cout << *pointer << ' ' << scores[1] << '\\n';
}`), 'Does setting a pointer to nullptr after deletion fix all aliases?', 'It clears only that pointer. Any copies still dangle, which is why ownership and borrowing should be explicit.', 'array'),
    lesson('allocation', 'Dynamic Allocation', 'Dynamic allocation gives an object a lifetime chosen by the program. Raw ownership makes the programmer responsible for pairing every allocation with the correct cleanup.', [
      ['new and delete', 'new obtains storage and constructs an object. delete destroys that object and deallocates its storage. Match new[] with delete[] to destroy and release an array.'],
      ['Leaks and double frees', 'A leak occurs when an allocation is no longer reachable for cleanup. Releasing the same allocation twice is undefined behavior. RAII ties cleanup to an owner.'],
      ['Placement new', 'Placement new constructs an object in storage you already own. The storage must have sufficient size and alignment. Destroy the object explicitly and let the storage owner decide how to release the memory.'],
    ], ['Acquire storage', 'Construct', 'Use object', 'Destroy & release'], example(['visualize.hpp', 'iostream', 'memory', 'new', 'string'], `int main() {
    int* numbers = new int[3]{2, 4, 8};
    viz::watch("Third allocation slot", numbers[2]);
    std::cout << numbers[2] << '\\n';
    delete[] numbers;

    alignas(std::string) unsigned char storage[sizeof(std::string)];
    auto* label = new (storage) std::string("in-place");
    viz::watch("Object in reserved storage", *label);
    std::cout << *label << '\\n';
    std::destroy_at(label);
}`), 'Why is delete ptr wrong for a pointer obtained with new[]?', 'Array allocation and destruction follow the array form. Only delete[] matches the original allocation.', 'memory'),
    lesson('raii', 'RAII and Resource Lifetimes', 'Give ownership to an object whose destructor releases the resource. The scope of the owner then determines when cleanup happens.', [
      ['Acquire and release', 'Constructors establish ownership, and destructors release what is owned. Resources can include memory, files, locks, sockets, or device handles.'],
      ['Deterministic destruction', 'Automatic objects are normally destroyed in reverse order of construction when their scope ends. That also applies to fully constructed automatic objects during exception unwinding.'],
      ['Composing owners', 'Use RAII members for each resource so each completed member gets cleaned up if a later initialization fails. Let these member types carry cleanup policy.'],
    ], ['Enter scope', 'Acquire', 'Use resource', 'Destructor'], example(['iostream'], `struct Session {
    Session() { std::cout << "acquire\\n"; }
    ~Session() { std::cout << "release\\n"; }
};

int main() {
    {
        Session session;
        std::cout << "work\\n";
    }
    std::cout << "after scope\\n";
}`), 'How does RAII help when an exception bypasses a normal return?', 'Stack unwinding destroys fully constructed owners. Each owner releases its resource through its destructor.', 'memory'),
    lesson('smart-pointers', 'Smart Pointers', 'Choose a smart pointer by asking who owns the object and whether the lifetime needs to be shared.', [
      ['std::unique_ptr', 'Exclusive movable ownership. Prefer std::make_unique for ordinary allocation. A custom deleter can close a resource that does not use delete.'],
      ['std::shared_ptr', 'Copies share ownership and a control block with reference counts. std::make_shared commonly combines object and control-block allocation. Ownership bookkeeping adds overhead and does not synchronize the object itself.'],
      ['std::weak_ptr', 'A weak pointer observes a shared ownership group without extending its lifetime. lock() obtains a shared_ptr if the object is still alive or an empty one otherwise. Use weak back-references to break ownership cycles.'],
    ], ['Owner created', 'Observer borrows', 'Last owner resets', 'Observer expires'], example(['visualize.hpp', 'iostream', 'memory'], `int main() {
    auto unique = std::make_unique<int>(12);
    auto shared = std::make_shared<int>(*unique);
    std::weak_ptr<int> observer = shared;
    viz::watch("Observer expired", observer.expired());
    if (auto read = observer.lock()) std::cout << *read << '\\n';
    shared.reset();
    viz::watch("Observer expired", observer.expired());
    std::cout << (observer.expired() ? "expired" : "alive") << '\\n';
}`), 'Why can two objects holding shared_ptrs to each other leak?', 'Each object keeps the other object’s strong count above zero. Make one direction non-owning with weak_ptr.', 'memory'),
    lesson('allocators', 'Alignment & Custom Allocators', 'Alignment describes where an object may start in memory. An allocation strategy decides where storage comes from and when it gets reused.', [
      ['alignof, alignas and padding', 'alignof reports the required alignment. alignas can request stricter alignment. Layout can insert padding between members or at the end so each element in an array is correctly aligned.'],
      ['Custom allocators', 'Allocator-aware containers ask their allocator for raw storage. Memory resources such as std::pmr::memory_resource can change the allocation policy while the container interface stays familiar.'],
      ['Arena and pool allocation', 'An arena often allocates sequentially and releases a whole group at once. A pool reuses blocks, often of a particular size. Design the lifetime and alignment of both before optimizing.'],
    ], ['Request bytes', 'Honor alignment', 'Allocate block', 'Reuse or release'], example(['visualize.hpp', 'array', 'cstddef', 'iostream', 'memory_resource', 'vector'], `struct alignas(16) Sample { char tag; int value; };

int main() {
    alignas(std::max_align_t) std::array<std::byte, 256> storage{};
    std::pmr::monotonic_buffer_resource arena(storage.data(), storage.size());
    std::pmr::vector<int> values{&arena};
    values.push_back(7);
    viz::cells("Arena-backed vector", values);
    std::cout << alignof(Sample) << '\\n';
    std::cout << values.front() << '\\n';
}`), 'Why must the arena outlive a vector that uses it?', 'The vector may access allocated storage and its allocator during destruction. Declare the arena before the vector to give it the longer lifetime.'),
  ]),
];
