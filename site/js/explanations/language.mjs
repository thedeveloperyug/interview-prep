// Beginner explanations and worked examples; concept names match the curriculum.
export const languageExplanations = {
  "encapsulation": [
    [
      "Access specifiers",
      "Access specifiers control which code can use a class's members. Public members form the interface, private members hide implementation details, and protected members are available to the class and certain derived-class code. Encapsulation lets a class enforce rules rather than asking every caller to remember them.",
      "A BankAccount can keep balance private and expose deposit(amount) and withdraw(amount). These functions reject invalid amounts and prevent callers from directly assigning an impossible balance."
    ],
    [
      "this and const member functions",
      "Every non-static member function has an implicit object that it operates on, available through this. A const member function promises not to modify ordinary non-mutable members through that object and can be called on a const instance.",
      "In a Rectangle, int width() const returns a measurement without changing the object. A setWidth(int) member cannot normally be called through a const Rectangle. Use this->width_ when you need to distinguish a member from a local name."
    ],
    [
      "mutable and static",
      "mutable allows a specific member to be modified even through a const object, often for internal bookkeeping that does not change its logical value. A static data member belongs to the class rather than to each object; a static member function has no this pointer.",
      "A const lookup function might update a mutable cache, with synchronization if accessed by multiple threads. A static instance counter can track all objects rather than storing a separate counter inside each instance."
    ]
  ],
  "lifecycle": [
    [
      "Constructor forms",
      "A constructor establishes a new object's initial state. A default constructor can be called without arguments, a parameterized constructor accepts initialization data, and copy or move constructors create an object from an existing one. A class can provide several overloads.",
      "A Point might support Point() for the origin and Point(int x, int y) for a specified coordinate. Point p2 = p1 invokes copying during initialization, whereas p2 = p1 after both exist invokes assignment."
    ],
    [
      "explicit and initializer lists",
      "A member initializer list initializes base classes and members before the constructor body executes. This differs from assigning values after they have already been initialized. explicit prevents constructors from being used for unintended implicit conversions in the relevant contexts.",
      "For class Length, explicit Length(int meters) : meters_(meters) {} allows Length l(5) but disallows Length l = 5. A reference or const data member normally needs initialization rather than assignment in the constructor body."
    ],
    [
      "Initialization order and destruction",
      "Construction follows a defined order: virtual bases where applicable, direct bases, then non-static members in their declaration order, then the constructor body. Destruction reverses the completed construction order. The order of entries in an initializer list does not change member construction order.",
      "If a class declares a file owner before a parser that borrows the file, the owner is initialized first and destroyed last. If the parser constructor throws, the fully constructed file owner is still cleaned up."
    ]
  ],
  "copy-move": [
    [
      "Copy constructor and assignment",
      "Copy construction creates a new object using an existing object as its source. Copy assignment replaces the state of an object that is already alive. For an owning class, copying usually needs a clear decision about whether to duplicate resources or share ownership.",
      "std::vector<int> a{1,2}; std::vector<int> b = a; creates an independent vector. Changing b[0] does not modify a. A class owning a raw pointer must not accidentally shallow-copy exclusive ownership and delete the same allocation twice."
    ],
    [
      "Value categories, std::move and std::forward",
      "An expression's value category helps determine whether it refers to an existing object or can be treated as an expiring value. std::move is a cast that enables move-aware overloads, not an operation that itself transfers data. std::forward conditionally preserves the category of an argument in a forwarding template.",
      "A named std::string s is an lvalue, but std::move(s) is an xvalue. A wrapper taking T&& can call target(std::forward<T>(arg)) so lvalue arguments remain lvalues and rvalue arguments remain rvalues."
    ],
    [
      "Move constructor and assignment",
      "A move constructor initializes an object from an expiring source, often by transferring owned storage instead of copying all elements. Move assignment does the same for an existing destination and must handle the destination's previous resources. A moved-from standard-library object is usually valid with an unspecified value unless specified otherwise.",
      "std::vector<int> b = std::move(a) often transfers a's allocation to b. You can assign a new value to a afterward; do not assume its previous elements remain or that it is empty unless the type guarantees it."
    ],
    [
      "Rule of 0 / 3 / 5 and elision",
      "The Rule of Three says that a class managing a resource may need a destructor, copy constructor and copy assignment. The Rule of Five adds move construction and move assignment. The Rule of Zero avoids custom special members by composing existing owners. Copy elision can eliminate certain intermediate objects entirely.",
      "A class with a std::vector member normally needs no custom destructor or copy/move code. Returning a prvalue such as return Widget{}; constructs the result directly under C++17 rules; named return value optimization is not guaranteed."
    ]
  ],
  "operator-overloading": [
    [
      "Arithmetic and comparisons",
      "Operator overloading gives built-in operator syntax a meaning for user-defined types. It makes objects such as vectors, fractions and complex numbers easier to use when the operator has a natural mathematical or logical meaning. It cannot change an operator's precedence or operand count.",
      "A Money type can define operator+ to return a sum and operator== to compare compatible amounts. Make + behave like addition rather than unexpectedly modifying an operand; users rely on conventional semantics."
    ],
    [
      "Streams and access",
      "Stream operators such as operator<< let user-defined objects participate in output expressions. A typical insertion overload is a non-member function taking std::ostream& and a const reference to the value, and returning the same stream reference.",
      "std::cout << point << '\\n' can print a Point using an overloaded insertion operator. Returning the stream supports chaining and preserves its state. Use public getters or a narrowly scoped friend if private members are required."
    ],
    [
      "friend functions and classes",
      "A friend declaration grants a particular external function or class access to private and protected members. The friend does not automatically become a member, and friendship is not inherited, transitive or automatically reciprocal.",
      "A non-member operator<< can be declared a friend of Point so it can print private x and y. This is useful for a tightly coupled operation, but making every external helper a friend weakens the class's interface boundaries."
    ]
  ],
  "inheritance": [
    [
      "Single, multilevel and hierarchical",
      "Inheritance creates a derived class from a base class. Single inheritance uses one direct base, multilevel inheritance forms a chain, and hierarchical inheritance has several classes derived from the same base. Public inheritance should express a relationship where the derived object can satisfy the base interface.",
      "Vehicle can provide a common interface, Car can derive from Vehicle, and ElectricCar can derive from Car. Truck could also derive directly from Vehicle. Prefer a member object for a has-a relationship, such as Car having an Engine."
    ],
    [
      "Multiple and virtual inheritance",
      "Multiple inheritance lets a class inherit from more than one base. A diamond occurs when two bases share another ancestor. Virtual inheritance can make the most-derived object contain one shared virtual-base subobject rather than separate copies.",
      "If TeachingAssistant derives from Student and Employee, both of which derive from Person, virtual inheritance of Person gives TeachingAssistant one Person base. The most-derived constructor initializes the virtual base; ambiguity can still arise from other members."
    ],
    [
      "Access control in inheritance",
      "The inheritance access mode changes how inherited public and protected members are exposed. Public inheritance preserves their access levels; protected and private inheritance restrict them further. Private members of a base are not directly accessible from derived code.",
      "class Car : public Vehicle lets a Car be used through a Vehicle reference by ordinary callers. With private inheritance, the base conversion is generally not publicly accessible. Base private data must be accessed through its provided interface."
    ]
  ],
  "polymorphism": [
    [
      "Static polymorphism",
      "Static polymorphism means the compiler selects the applicable behavior at compile time, without requiring virtual dispatch. Function overloads and templates are common ways to provide the same operation for different types.",
      "A function template area(shape) can call shape.area() for both Square and Circle when their types are known. Overloaded print(int) and print(double) are selected based on the argument types. Each valid template instantiation can have different generated code."
    ],
    [
      "Virtual functions and abstract interfaces",
      "A virtual function permits a call through a base reference or pointer to dispatch to the final override for the actual derived object. A pure virtual function declares an abstract interface; a class with an unimplemented pure virtual function is abstract and cannot be instantiated directly.",
      "Shape can declare virtual double area() const = 0; Circle and Rectangle override it. Calling shape.area() through a Shape& uses the actual object's implementation. Use override to catch signature mismatches and avoid slicing by passing a polymorphic base by value."
    ],
    [
      "Virtual destructors",
      "A virtual destructor makes deletion through a base pointer invoke destruction appropriate to the actual derived object. It is important when a class is intended to serve as a polymorphic ownership interface. Without the appropriate virtual destructor, ordinary deletion through a base pointer can have undefined behavior.",
      "If std::unique_ptr<Shape> owns a Circle, its default deleter deletes through Shape*. Declaring virtual ~Shape() = default; lets Circle's destructor run before the Shape destructor and release derived resources."
    ],
    [
      "vtable, vptr and RTTI",
      "Many C++ implementations use a virtual table of function addresses and a hidden pointer in polymorphic objects to implement virtual calls. These structures are implementation techniques rather than required C++ layouts. Runtime type information supports certain dynamic_cast and typeid operations.",
      "A Shape* pointing to a Circle can call the Circle override through virtual dispatch. dynamic_cast<Circle*>(shape) checks the object's runtime type; it returns nullptr if that pointer conversion cannot be performed."
    ]
  ],
  "template-basics": [
    [
      "Type parameters",
      "A type template parameter is a placeholder for a type. The compiler substitutes a concrete type when the template is used or explicitly instantiated, allowing the same source algorithm or class design to work for several types.",
      "template<class T> T maxValue(T a, T b) { return a < b ? b : a; } can be instantiated with int or double. The selected type must support the operations used in the template."
    ],
    [
      "Non-type parameters",
      "A non-type template parameter represents a compile-time value rather than a type. Its permitted kinds depend on the C++ standard; sizes, integral constants and certain other structural values are common examples.",
      "std::array<int, 5> uses int as a type parameter and 5 as a value parameter. std::array<int, 5> and std::array<int, 10> are different types, and their sizes are available at compile time."
    ],
    [
      "Default template arguments",
      "Default template arguments let callers omit parameters when the default is suitable. They are useful when a type or policy has a common choice but advanced callers need a different one.",
      "template<class T, class Compare = std::less<T>> class Sorted; uses std::less<T> by default. A caller can supply a custom comparison type to change ordering without changing the class implementation."
    ]
  ],
  "specialization": [
    [
      "Implicit and explicit instantiation",
      "Instantiation is the compiler's process of producing a concrete entity from a template. It often happens implicitly when a use requires it. Explicit instantiation requests or declares an instantiation for particular template arguments, which can help organize code generation across source files.",
      "Using Box<int> can cause the needed definition to be instantiated. A library may explicitly instantiate template class Box<int>; in one source file and use an extern template declaration elsewhere, provided the matching definition is linked."
    ],
    [
      "Full specialization",
      "Full specialization provides a custom template definition for an exact set of template arguments. The primary template still handles other types. A specialization should be declared before uses that would implicitly instantiate the corresponding primary template.",
      "A generic Formatter<T> can stream most values, while template<> struct Formatter<bool> provides a dedicated true/false format. Formatter<int> still uses the primary template."
    ],
    [
      "Partial specialization",
      "Partial specialization describes a family of matching template arguments instead of one exact type. Class and variable templates support partial specialization; function templates do not. Function overloads or constraints can often express the equivalent selection.",
      "A template<class T> struct Traits<T*> can describe all pointer types while the primary Traits<T> handles other types. Traits<int*> and Traits<double*> both use the pointer specialization."
    ]
  ],
  "variadic": [
    [
      "Parameter packs and expansion",
      "A parameter pack represents zero or more template parameters or function arguments. Pack expansion repeats a pattern once for each element in a pack. This allows a single template to handle different argument counts and types without writing many overloads.",
      "template<class... Ts> void log(Ts... values) accepts log(1, 2.5, \"ok\"). sizeof...(Ts) gives the number of types, and an expansion can pass each value to another operation."
    ],
    [
      "Unary folds",
      "A unary fold expression combines a pack using one operator with no separate initial value. The fold direction determines how operations are grouped. C++17 provides identity results for empty unary folds only for &&, || and comma.",
      "(args + ...) combines a nonempty pack by addition with right-fold grouping. An empty sum using that form is ill-formed. (... && checks) can combine boolean tests and yields true for an empty pack."
    ],
    [
      "Binary folds",
      "A binary fold expression adds an initial operand to a pack reduction. That initial value also supplies the result for an empty pack. Its type and the fold direction affect the operations that are performed.",
      "(0 + ... + values) computes an integer-oriented left-fold sum and gives 0 for no values. With subtraction, grouping changes the result, so distinguish left folds from right folds rather than assuming all operators are associative."
    ]
  ],
  "compile-time": [
    [
      "constexpr, consteval and constinit",
      "constexpr permits a suitable function or variable to participate in constant evaluation; a constexpr function can also run at runtime. consteval requires immediate function calls to produce constant expressions where applicable. constinit requires static or thread storage initialization to be constant, without making the object immutable.",
      "constexpr int square(int x) { return x*x; } can compute square(4) at compile time and square(input) at runtime. A consteval square cannot normally be called with runtime input. constinit int counter = 0; can still be changed later."
    ],
    [
      "if constexpr and type traits",
      "Type traits expose information about types at compile time, such as whether a type is integral. if constexpr selects a branch based on a constant condition; in a templated context, the discarded dependent branch need not be instantiated.",
      "A template can use if constexpr (std::is_integral_v<T>) to perform integer-specific work, with an else branch for other types. Unlike an ordinary if, invalid type-dependent code in the unselected branch need not compile for that instantiation."
    ],
    [
      "SFINAE and std::enable_if",
      "SFINAE means substitution failure is not an error in certain immediate contexts during template argument substitution. Instead of rejecting the whole program, the compiler can discard a candidate and consider other overloads. std::enable_if was a common way to express such conditions before concepts.",
      "An overload with std::enable_if_t<std::is_integral_v<T>, int> can participate only for integral types. For a double, substitution removes that candidate. Errors inside a selected function body are not automatically SFINAE."
    ]
  ],
  "concepts": [
    [
      "concept definitions",
      "A C++20 concept names a compile-time requirement on template arguments. It can combine traits and requires-expressions so the intended interface of generic code is easier to read. It is a condition checked by the compiler, not a runtime base class.",
      "template<class T> concept Number = std::is_arithmetic_v<T>; names a requirement that can be reused. A stronger concept can require expressions such as a + b to be well-formed, without executing those expressions."
    ],
    [
      "requires clauses",
      "A requires clause constrains a template so it participates only when the specified requirement is satisfied. This helps reject incompatible arguments during overload resolution and often gives clearer diagnostics than errors deep inside a template body.",
      "template<class T> requires std::integral<T> T twice(T x) { return x + x; } accepts an int but not a double. The constraint states the allowed type family directly in the declaration."
    ],
    [
      "Constrained parameters",
      "A constrained template parameter is a concise spelling for a template with a concept requirement. An abbreviated function template using constrained auto also introduces a template parameter. Constraints can help the compiler choose a more constrained viable overload.",
      "template<std::integral T> T twice(T x) is a compact alternative to a requires clause. A function void show(std::integral auto value) likewise accepts integral arguments; constraints do not themselves verify every semantic promise such as ordering laws."
    ]
  ]
};
