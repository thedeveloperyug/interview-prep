import { chapter, lesson, example } from './curriculum-format.mjs';

export const language = [
  chapter('objects', 'Object-Oriented Programming', 'Design types that protect their invariants and understand what happens when objects are created, copied, moved, or used polymorphically.', 'Intermediate', 'boxes', [
    lesson('encapsulation', 'Classes & Encapsulation', 'A class defines how callers may use an object and which state the object keeps private. Keep operations that could break its invariants behind a clear interface.', [
      ['Access specifiers', 'public members form the interface. private members are for the class and its friends. protected also allows relevant derived-class access.'],
      ['this and const member functions', 'this points to the current object in a non-static member function. A const member function can inspect the object and works on const instances.'],
      ['mutable and static', 'mutable lets a member change even through a const object, for example an internal cache. A static data member is associated with the class, and a static function has no this pointer.'],
    ], ['Caller', 'Public interface', 'Validate', 'Private state'], example(['visualize.hpp', 'iostream'], `class Counter {
    int count_ = 0;
public:
    void add(int n) { if (n > 0) count_ += n; }
    int value() const { return this->count_; }
};

int main() {
    Counter counter;
    counter.add(3);
    viz::watch("Counter", counter.value());
    counter.add(-4);
    viz::watch("Counter", counter.value());
    std::cout << counter.value() << '\\n';
}`), 'Why make value() const?', 'It promises that the function updates no ordinary members of the object and permits calls through const references.'),
    lesson('lifecycle', 'Object Lifecycle', 'Constructors establish valid state. Destructors finish the object’s lifetime and let its members release their responsibilities.', [
      ['Constructor forms', 'A default constructor can be called without arguments. Parameterized constructors accept initial state. A delegating constructor calls another constructor of the same class.'],
      ['explicit and initializer lists', 'explicit prevents implicit conversions through a constructor in common initialization contexts. Member initializer lists construct members directly, including references and const members.'],
      ['Initialization order and destruction', 'Base classes initialize before members. Members initialize in declaration order, regardless of initializer-list order. Destruction runs in reverse order after the destructor body for members and bases.'],
    ], ['Initialize bases', 'Construct members', 'Run body', 'Destroy in reverse'], example(['iostream', 'string', 'utility'], `struct Job {
    std::string name;
    Job() : Job("untitled") {}
    explicit Job(std::string text) : name(std::move(text)) {
        std::cout << "start " << name << '\\n';
    }
    ~Job() { std::cout << "finish " << name << '\\n'; }
};

int main() {
    Job first;
    Job second("render");
}`), 'In what order are members initialized?', 'In the order of their declarations in the class. Match that order in the initializer list and avoid referring to a member that has not been initialized.'),
    lesson('copy-move', 'Copy & Move Semantics', 'Copying creates an independent value when the type promises value semantics. Moving lets a type transfer resources from an object that may no longer need them.', [
      ['Copy constructor and assignment', 'Copy construction creates a new object. Copy assignment replaces an existing value. A shallow copy of an owning pointer aliases the allocation. A deep copy duplicates the owned state.'],
      ['Value categories, std::move and std::forward', 'An lvalue expression refers to an object with identity in common use. Rvalues include temporary values and expiring glvalues. T&& can bind rvalues, std::move casts to an xvalue, and std::forward preserves the deduced category when forwarding.'],
      ['Move constructor and assignment', 'Move operations can transfer handles or buffers. Many moved-from standard library objects are valid but have unspecified values. Reassign or destroy them safely.'],
      ['Rule of 0 / 3 / 5 and elision', 'Prefer owning members that supply behavior for you. With manual ownership, reason about the destructor, copy operations, and move operations together. C++17 prvalue construction can be guaranteed elision, while omitting a named local copy with NRVO is optional.'],
    ], ['Source object', 'Select copy or move', 'Initialize destination', 'Maintain valid state'], example(['visualize.hpp', 'iostream', 'memory', 'utility'], `int main() {
    auto first = std::make_unique<int>(42);
    viz::watch("First owns data", bool(first));
    auto second = std::move(first);
    viz::watch("First owns data", bool(first));
    viz::watch("Second owns data", bool(second));
    std::cout << *second << '\\n';
    std::cout << (first ? "still owns" : "empty owner") << '\\n';
}`), 'Does calling std::move transfer ownership by itself?', 'It casts the expression so a move operation may be selected. The selected constructor or assignment is responsible for any transfer.'),
    lesson('operator-overloading', 'Operator Overloading & Friends', 'Give user-defined types natural expressions when the operator matches the meaning readers already expect.', [
      ['Arithmetic and comparisons', 'operator+ can add values and operator<=> can express three-way ordering. A defaulted comparison can compare the relevant bases and members in order.'],
      ['Streams and access', 'Stream insertion and extraction use << and >> and usually return the stream for chaining. operator[] expresses indexed access, and operator() makes an object callable.'],
      ['friend functions and classes', 'A friend can access private and protected members. A non-member friend can be convenient for symmetric arithmetic or a stream operator whose left operand is a stream.'],
    ], ['Expression', 'Resolve overload', 'Apply type behavior', 'Return result'], example(['compare', 'iostream'], `class Point {
    int x_;
public:
    explicit Point(int x) : x_(x) {}
    auto operator<=>(const Point&) const = default;
    friend Point operator+(Point a, Point b) { return Point(a.x_ + b.x_); }
    friend std::ostream& operator<<(std::ostream& out, Point p) {
        return out << p.x_;
    }
};

int main() { std::cout << Point(2) + Point(3) << '\\n'; }`), 'Why is stream insertion commonly a non-member function?', 'Its left operand is the stream. A non-member overload accepts the stream first and can be a friend if it needs private state.'),
    lesson('inheritance', 'Inheritance', 'A derived class can reuse or specialize base-class behavior. Public inheritance is appropriate when the derived class can be used wherever the base contract is expected.', [
      ['Single, multilevel and hierarchical', 'Single inheritance has one direct base. Multilevel inheritance builds a chain. Hierarchical inheritance has several derived types sharing one base.'],
      ['Multiple and virtual inheritance', 'A class can inherit multiple bases. With virtual inheritance on both arms of a diamond, the most-derived object has one shared virtual base subobject.'],
      ['Access control in inheritance', 'Public inheritance preserves the public and protected interface. Protected and private inheritance restrict how inherited members and base conversions are accessible. Private base members remain inaccessible directly to the derived class.'],
    ], ['Base contract', 'Derive type', 'Extend behavior', 'Use through base'], example(['visualize.hpp', 'iostream'], `struct Device { int id = 7; };
struct Sensor : virtual Device {};
struct Logger : virtual Device {};
struct Board : Sensor, Logger {};

int main() {
    Board board;
    auto* through_sensor = static_cast<Device*>(static_cast<Sensor*>(&board));
    auto* through_logger = static_cast<Device*>(static_cast<Logger*>(&board));
    viz::watch("Both paths reach one device", through_sensor == through_logger);
    std::cout << board.id << '\\n';
    std::cout << std::boolalpha << (through_sensor == through_logger) << '\\n';
}`), 'Who initializes a virtual base?', 'The most-derived constructor initializes virtual base classes.'),
    lesson('polymorphism', 'Polymorphism', 'Polymorphism lets different types respond to a shared operation. C++ can choose the implementation during compilation or at runtime.', [
      ['Static polymorphism', 'Overloading functions and operators picks a matching implementation at compile time. Templates can also select behavior using compile-time types.'],
      ['Virtual functions and abstract interfaces', 'A virtual call through a base reference or pointer can dispatch to the final overrider. Use override to verify the signature and final to prohibit further overriding. A pure virtual function (= 0) can make a class abstract.'],
      ['Virtual destructors', 'A public virtual base destructor lets ordinary delete through a base pointer destroy a derived object correctly. If deletion through the interface is disallowed, a protected non-virtual destructor can express that.'],
      ['vtable, vptr and RTTI', 'Many implementations use a virtual table and a pointer to it for dispatch. The standard specifies behavior rather than that layout. typeid can report dynamic type for a glvalue of polymorphic type.'],
    ], ['Base reference', 'Virtual call', 'Dynamic type', 'Final overrider'], example(['visualize.hpp', 'iostream'], `struct Shape {
    virtual int area() const = 0;
    virtual ~Shape() = default;
};

struct Square final : Shape {
    int area() const override { return 16; }
};

int main() {
    Square square;
    const Shape& shape = square;
    viz::watch("Area through base reference", shape.area());
    std::cout << shape.area() << '\\n';
}`), 'Why use override if virtual dispatch already works?', 'A signature mismatch becomes a compile error instead of silently declaring a different function.'),
  ]),
  chapter('templates', 'Templates & Generic Programming', 'Write reusable algorithms and types, understand instantiation, and express type requirements at compile time.', 'Advanced', 'braces', [
    lesson('template-basics', 'Function & Class Templates', 'A template describes a family of functions or types. The compiler fills in the template parameters when a concrete version is needed.', [
      ['Type parameters', 'typename and class are equivalent when introducing a type template parameter. Function templates often deduce T from call arguments.'],
      ['Non-type parameters', 'A constant template parameter such as std::size_t N makes a compile-time value part of the type. Buffer<int, 4> and Buffer<int, 8> are different types.'],
      ['Default template arguments', 'A template can provide a default such as T = int or N = 4. Callers can choose an explicit argument when the default does not fit.'],
    ], ['Template', 'Deduce arguments', 'Substitute types', 'Concrete specialization'], example(['visualize.hpp', 'array', 'cstddef', 'iostream'], `template<class T = int, std::size_t N = 4>
struct Buffer { std::array<T, N> values{}; };

template<class T>
T twice(T value) { return value + value; }

int main() {
    Buffer<> buffer;
    buffer.values[0] = twice(6);
    viz::watch("First buffer slot", buffer.values[0]);
    std::cout << buffer.values[0] << '\\n';
}`), 'Why are Buffer<int, 4> and Buffer<int, 8> different types?', 'N is a template parameter. Different argument values name different specializations.'),
    lesson('specialization', 'Instantiation & Specialization', 'Instantiation produces code from a template. Specialization chooses a different definition when a particular type or pattern needs custom behavior.', [
      ['Implicit and explicit instantiation', 'A use can implicitly instantiate a needed definition. An explicit instantiation definition requests a particular specialization. An extern template declaration can suppress implicit instantiation in other translation units.'],
      ['Full specialization', 'Give a definition for an exact set of arguments, such as Metric<bool>. Declare the specialization before a use that would implicitly instantiate the primary template in a translation unit.'],
      ['Partial specialization', 'Class and variable templates can be partially specialized for a pattern such as Metric<T*>. Function templates cannot be partially specialized. Overloads can handle those patterns.'],
    ], ['Use template', 'Match arguments', 'Select definition', 'Instantiate'], example(['iostream'], `template<class T> struct Metric {
    static constexpr const char* category = "value";
};
template<class T> struct Metric<T*> {
    static constexpr const char* category = "pointer";
};
template<> struct Metric<bool> {
    static constexpr const char* category = "boolean";
};

int main() {
    std::cout << Metric<int*>::category << '\\n';
    std::cout << Metric<bool>::category << '\\n';
}`), 'Can a function template be partially specialized for all pointer types?', 'Use an overload that accepts T*. Partial specialization is available for class and variable templates.'),
    lesson('variadic', 'Variadic Templates', 'A parameter pack lets one template accept any number of types or arguments, while the compiler generates the fixed sequence for each call.', [
      ['Parameter packs and expansion', 'class... Args declares a pack. Args... expands its types. A pattern such as action(args)... applies the pattern to every argument in a valid expansion context.'],
      ['Unary folds', '(... + args) groups from the left and (args + ...) from the right. The grouping can change the result with operators such as subtraction.'],
      ['Binary folds', '(initial + ... + args) is a binary left fold. (args + ... + initial) is a binary right fold. An initial value makes this sum example work for empty packs.'],
    ], ['Arguments', 'Bind pack', 'Expand or fold', 'Return result'], example(['iostream'], `template<class... Values>
constexpr auto sum(Values... values) {
    return (0 + ... + values);
}

int main() {
    std::cout << sum(2, 4, 8) << '\\n';
    std::cout << sum() << '\\n';
}`), 'Why does sum() work with no arguments here?', 'The binary fold has an initial value of zero. An empty pack reduces to that value.'),
    lesson('compile-time', 'Compile-Time Programming', 'Compile-time computation can reject invalid inputs early, select type-dependent code, or produce constants before runtime.', [
      ['constexpr, consteval and constinit', 'A constexpr function can run during constant evaluation when inputs and context permit. consteval requires immediate evaluation for ordinary calls. constinit enforces static initialization for a static or thread-storage variable without making it immutable.'],
      ['if constexpr and type traits', 'Type traits such as std::is_integral_v ask questions about types. When a templated if constexpr chooses a branch, the discarded branch is not instantiated for that specialization.'],
      ['SFINAE and std::enable_if', 'Substitution failure in the immediate context removes a candidate instead of causing an error. std::enable_if supports this pattern. Concepts often make the same requirement clearer.'],
    ], ['Type or value', 'Evaluate condition', 'Select branch', 'Check at build time'], example(['visualize.hpp', 'iostream', 'type_traits'], `consteval int square(int x) { return x * x; }
constinit int base = square(4);

template<class T>
constexpr int category(T) {
    if constexpr (std::is_integral_v<T>) return 1;
    else return 2;
}

int main() {
    static_assert(category(7) == 1);
    viz::watch("Compile-time base", base);
    std::cout << base << ' ' << category(2.5) << '\\n';
}`), 'Can you later assign to a constinit int?', 'Yes, when it is not also const. constinit constrains initialization, while const constrains modification.'),
    lesson('concepts', 'C++20 Concepts & Constraints', 'A concept names a requirement for template arguments. Constraints keep an overload out of consideration when the requirements are unsatisfied.', [
      ['concept definitions', 'A concept is a named compile-time predicate. It can compose existing concepts such as std::integral or check expressions in a requires-expression.'],
      ['requires clauses', 'A requires clause constrains a declaration. A requires-expression checks whether operations are valid and can also specify return-type and noexcept requirements.'],
      ['Constrained parameters', 'template<std::integral T> is a concise way to require an integral type. Express what an algorithm actually needs to keep it broadly usable.'],
    ], ['Candidate', 'Check constraint', 'Select overload', 'Instantiate body'], example(['concepts', 'iostream'], `template<class T>
concept Addable = requires(T left, T right) {
    { left + right } -> std::convertible_to<T>;
};

template<Addable T>
T twice(T value) { return value + value; }

int main() {
    std::cout << twice(21) << '\\n';
}`), 'How does a constraint differ from a static_assert inside the body?', 'An unsatisfied constraint can remove a candidate during overload resolution. A failing static_assert in an instantiated function body produces a compilation error.'),
  ]),
];
