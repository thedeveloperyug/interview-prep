export default {
  "encapsulation": [
    [
      "A bank ATM protects the account balance",
      "Customer|Account interface|Private balance",
      "Request|deposit 20|Call a public operation instead of editing internal data.|20|deposit(20)|100",
      "Validate|amount > 0|The class checks its invariant before updating.|Valid|Check|100",
      "Commit|balance 120|Only the approved member operation changes private state.|Receipt|Success|120"
    ],
    [
      "A museum ticket has a read-only information desk",
      "Object|Member function|Caller",
      "Inspect|ticket.price() const|A const member reads an existing object without changing ordinary members.|price 10|this points to ticket|Reads 10",
      "Modify|setPrice(20)|Nonconst member needs a modifiable object.|price 10|Nonconst this|Allowed on mutable ticket",
      "Reject|const Ticket|A const object cannot call the ordinary nonconst setter.|Read-only access|setPrice|Rejected"
    ],
    [
      "A museum shares a visitor counter but each exhibit has its own details",
      "Object A|Class-wide state|Object B",
      "Create|two objects|Each object has its own ordinary members.|A|static count 2|B",
      "Inspect|const query|A mutable cache can be updated by a const member.|Cache updated|Count 2|Unchanged",
      "Static call|Class::count()|A static member function has no implicit this pointer.|A|2|B"
    ]
  ],
  "lifecycle": [
    [
      "Build a toy from default parts or chosen parts",
      "Arguments|Constructor|Object",
      "Default|Point{}|A default constructor can initialize an origin.||Default|x=0;y=0",
      "Custom|Point(3,4)|A parameterized constructor initializes chosen values.|3;4|Parameterized|x=3;y=4",
      "Copy|Point q=p|Copy construction creates a new object from an existing one.|p|Copy constructor|q:3,4"
    ],
    [
      "A hotel room key must be created before opening the door",
      "Argument|Initialization|Object",
      "Construct|explicit Room(7)|Explicit construction avoids unintended implicit conversion.|7|Initializer list|id=7",
      "Initialize|const id|Members are initialized before the body runs.|7|Initialize id|id=7",
      "Use|Room r = 7 rejected|An explicit constructor is not used for this copy initialization.|7|Implicit conversion rejected|No object"
    ],
    [
      "A chef sets up equipment in dependency order",
      "Resource member|Borrowing member|Object lifetime",
      "Construct first|oven|Declaration order controls initialization.|Oven ready||Constructing",
      "Construct second|timer|Borrower uses an already-constructed resource.|Oven ready|Timer ready|Alive",
      "Destroy|reverse order|Timer is destroyed before oven, regardless of initializer list order.|Destroyed last|Destroyed first|Ended"
    ]
  ],
  "copy-move": [
    [
      "Photocopy a notebook and change only the copy",
      "Original|Copy operation|New object",
      "Start|A = [1,2]|Original owns its data.|1;2||",
      "Copy|B = A|Copy creates a distinct vector with equivalent contents.|1;2|Copy construction|1;2",
      "Edit|B[0] = 9|Independent copy changes without affecting A.|1;2||9;2"
    ],
    [
      "A label distinguishes reusable luggage from luggage being handed over",
      "Named object|Cast / forwarding|Receiver",
      "Name|s is an lvalue|A named object has an identity.|s|Lvalue|",
      "Cast|std::move(s)|The cast permits move-aware overload selection; it does not move by itself.|s|Xvalue|",
      "Forward|std::forward<T>|A forwarding wrapper preserves the incoming category.|Argument|Forward category|Matching overload"
    ],
    [
      "Transfer a suitcase instead of copying every item",
      "Source|Move operation|Destination",
      "Own|A holds allocation|The source owns data.|Buffer A||Empty",
      "Transfer|B = std::move(A)|A move can transfer ownership of the allocation.|Valid moved-from|Move|Buffer A",
      "Reuse|assign new A|A can be assigned a valid new value; do not assume its old contents.|New buffer||Buffer A"
    ],
    [
      "Use a ready-made storage case rather than handcrafting cleanup",
      "Class|Member owner|Compiler-generated behavior",
      "Compose|vector member|The member already handles ownership.|Widget|vector|",
      "Copy/move|default operations|The generated special members delegate to vector.|Widget|Owns data|Copy/move",
      "Return|return Widget{}|C++17 prvalue construction can avoid intermediate copy/move.|Factory|Direct result|New Widget"
    ]
  ],
  "operator-overloading": [
    [
      "Combine two shopping baskets using familiar plus notation",
      "Basket A|Operator|Basket B / result",
      "Inputs|2 + 3 items|A custom type defines a meaningful addition operation.|2|operator+|3",
      "Compute|return new basket|The sum need not change either operand.|2|Add counts|3",
      "Result|5 items|Preserve conventional operator meaning.|2;3|No surprise|5"
    ],
    [
      "Print a custom train ticket like an ordinary value",
      "Object|operator<<|Stream",
      "Call|cout << ticket|The stream and ticket are passed to a suitable overload.|Ticket 7|Format fields|cout",
      "Write|ticket text|Insert fields into the same stream.|Ticket|Ticket 7|Output",
      "Chain|<< newline|Returning ostream& supports further output.| |Same stream|Ticket 7 + newline"
    ],
    [
      "Give a trusted inspector access to a locked cabinet",
      "Class|Friend function|Other code",
      "Hide|private serial|Only members and granted friends have direct access.|Serial 123||Denied",
      "Grant|friend inspect|A specific external function receives access.|Serial 123|Allowed|Denied",
      "Inspect|read private field|Friendship does not automatically extend to other functions.|Serial 123|Reads 123|Denied"
    ]
  ],
  "inheritance": [
    [
      "A family of vehicles shares a common interface",
      "Base vehicle|Derived types|Use",
      "Define|Vehicle|A base expresses common operations.|start()||",
      "Derive|Car and Bus|Derived types can specialize behavior.|Vehicle|Car;Bus|",
      "Substitute|Vehicle&|Public inheritance supports using a valid derived object as a base.|Interface|Car or Bus|Call start"
    ],
    [
      "One person has two roles but only one identity",
      "Student role|Person base|Employee role",
      "Diamond|two paths to Person|Without virtual inheritance a diamond can contain duplicate base subobjects.|Student|Person A;Person B|Employee",
      "Share|virtual base|Both paths refer to one virtual Person base.|Student|One Person|Employee",
      "Construct|TeachingAssistant|The most-derived object initializes the virtual base.|Role|Shared identity|Role"
    ],
    [
      "A building grants different levels of access",
      "Base|Derived|Outside caller",
      "Public|public inheritance|Public base interface remains public.|Public start|Public start|Allowed",
      "Protected|protected inheritance|Inherited public/protected members become protected.|Public start|Protected start|Restricted",
      "Private|private inheritance|Base public/protected access becomes private in derived; base private stays inaccessible directly.|Private data|Private base interface|Denied"
    ]
  ],
  "polymorphism": [
    [
      "A calculator chooses the right operation from input types",
      "Arguments|Compiler selection|Function",
      "Call|print(5)|Compiler selects an integer overload.|int 5|Match int|print(int)",
      "Call|print(2.5)|A different overload matches double.|double 2.5|Match double|print(double)",
      "Generic|template|Type-specific instantiations provide compile-time polymorphism.|Known types|Instantiate|Selected code"
    ],
    [
      "A remote has one button but different devices respond differently",
      "Base interface|Actual object|Runtime result",
      "Connect|Device&|A reference refers to a real derived object.|turnOn()|TV|",
      "Call|virtual turnOn()|Dispatch chooses the actual object's override.|Base reference|TV override|TV on",
      "Swap|Radio object|The same interface can dispatch to a different override.|Base reference|Radio override|Radio on"
    ],
    [
      "A building cleanup must include the specialized room",
      "Base owner|Derived resources|Destruction",
      "Own|unique_ptr<Base>|The owner refers to a Derived object.|Base*|Derived resource|Alive",
      "Delete|virtual destructor|Dynamic destruction invokes the derived destructor first.|Delete|Release derived resource|Derived ended",
      "Finish|base destructor|Base cleanup follows; ordinary polymorphic deletion needs a virtual destructor.|Owner gone|Released|Base ended"
    ],
    [
      "A service directory points to the right specialist",
      "Base pointer|Dispatch table (typical)|Implementation",
      "Create|Derived object|A common implementation associates a virtual table with the object.|Base*|Derived table|",
      "Call|virtual f()|Dispatch finds the appropriate override.|Base*|f slot|Derived::f",
      "Check|dynamic_cast|RTTI can check a supported downcast; table layout is not mandated.|Base*|Runtime type|Derived* or null"
    ]
  ],
  "template-basics": [
    [
      "A reusable cookie cutter works with different dough",
      "Template|Type argument|Instance",
      "Define|Box<T>|T is a placeholder for a type.|Box<T>||",
      "Instantiate|Box<int>|Compiler substitutes int.|Box<T>|int|Box<int>",
      "Instantiate|Box<double>|A different concrete type uses the same template.|Box<T>|double|Box<double>"
    ],
    [
      "Egg cartons with fixed capacity",
      "Template|Value argument|Type",
      "Define|array<T,N>|N is part of the template type.|array|T,N|",
      "Choose|array<int,3>|Three slots fixed at compile time.|array|3|int[3]",
      "Choose|array<int,5>|A different N creates a distinct type.|array|5|int[5]"
    ],
    [
      "A takeaway order defaults to a normal sauce",
      "Template|Policy argument|Instance",
      "Default|Sorter<int>|Default comparator supplies ordering.|Sorter|less<int>|Ascending",
      "Override|Sorter<int,Greater>|Caller chooses a custom policy.|Sorter|Greater|Descending",
      "Reuse|same template|Only the template policy changes.|Sorter|Selected policy|Concrete type"
    ]
  ],
  "specialization": [
    [
      "A print shop prepares a design for known paper sizes",
      "Template|Instantiation|Object code",
      "Define|Box<T>|Definition is available when needed.|Box<T>||",
      "Implicit|Box<int>|Use triggers necessary instantiation.|Box<T>|int|Box<int>",
      "Explicit|template class Box<double>|A known specialization may be instantiated in one translation unit.|Box<T>|double|Box<double>"
    ],
    [
      "A restaurant makes a special menu for one exact diet",
      "Primary template|Exact match|Formatter",
      "Generic|Formatter<int>|Use the primary template for ordinary types.|Formatter<T>|int|Generic",
      "Special|Formatter<bool>|Full specialization matches bool exactly.|Primary|bool|true/false formatter",
      "Other type|Formatter<double>|Types not specialized use the primary template.|Primary|double|Generic"
    ],
    [
      "A parcel service applies a rule to all fragile packages",
      "Primary|Matching family|Selected type",
      "Generic|Traits<int>|Nonpointer uses primary template.|Traits<T>|int|Primary",
      "Partial|Traits<int*>|Pointer family selects partial specialization.|Traits<T*>|int*|Pointer",
      "Reuse|Traits<double*>|Same partial specialization applies to different pointer types.|Traits<T*>|double*|Pointer"
    ]
  ],
  "variadic": [
    [
      "A receipt accepts any number of purchases",
      "Arguments|Parameter pack|Expansion",
      "Call|log(1,\"ok\",3)|A pack can hold zero or more heterogeneous arguments.|1;ok;3|Ts...|",
      "Expand|process(args)...|Expansion repeats the pattern for each element.| |Three elements|process(1);process(ok);process(3)",
      "Count|sizeof...(Ts)|Pack size is known at compile time.| |3|Three"
    ],
    [
      "Combine several checks into one approval",
      "Pack|Fold|Result",
      "Input|true,true,false|Three conditions form a pack.|true;true;false||",
      "Fold|(... && checks)|Apply conjunction to the pack.| |true && true && false|false",
      "Empty|&& identity|An empty unary && fold yields true; not all operators have an identity.|Empty|&&|true"
    ],
    [
      "Start a shopping total with zero",
      "Initial value|Pack|Fold result",
      "Start|0|Initial value provides a base case.|0|2;3;5|",
      "Combine|(0 + ... + values)|Left fold combines each element in order.|0|2;3;5|10",
      "Empty|no purchases|Binary fold returns initial value.|0|Empty|0"
    ]
  ],
  "compile-time": [
    [
      "Prepare a fixed menu price early or calculate an order later",
      "Inputs|Function kind|Evaluation",
      "Constant|square(4)|A constexpr function may be evaluated at compile time.|4|constexpr|16",
      "Runtime|square(input)|constexpr also supports runtime arguments when allowed.|Input|constexpr|Runtime result",
      "Immediate|consteval square|Immediate invocation requires a constant expression; constinit controls initialization, not immutability.|Constant|consteval|Compile-time result"
    ],
    [
      "Choose the correct repair instructions for a device type",
      "Type|Trait|Branch",
      "Inspect|is_integral_v<T>|Type trait describes a compile-time property.|int|true|",
      "Select|if constexpr|Only the selected dependent branch is instantiated in this template use.|int|true|Integer branch",
      "Other|double|The alternative branch is selected for another type.|double|false|Other branch"
    ],
    [
      "A ticket desk removes ineligible service counters from the choices",
      "Candidate|Substitution|Overload result",
      "Try|integral overload|Substitute the argument type into immediate context.|Candidate|T=int|Viable",
      "Try|T=double|enable_if false makes that candidate unavailable.|Candidate|Substitution failure|Removed",
      "Resolve|alternative overload|Compiler considers remaining viable candidates; body errors are not SFINAE.|Other candidate|Match|Selected"
    ]
  ],
  "concepts": [
    [
      "A recipe requires ingredients supporting a particular operation",
      "Type|Concept requirement|Result",
      "Define|Addable|A requires-expression checks whether a+b is well-formed.|T|a + b|",
      "Check|int|The expression is valid for int.|int|Satisfied|Accept",
      "Reject|unsupported type|The constraint rejects an incompatible type before using it.|Type without +|Not satisfied|Reject"
    ],
    [
      "A rental counter accepts only valid license types",
      "Argument|requires clause|Function",
      "Call|twice(4)|The integral constraint accepts int.|int|integral true|Viable",
      "Call|twice(2.5)|The constraint excludes double.|double|integral false|Not viable",
      "Resolve|choose viable overload|Requirements appear directly in declaration.|Arguments|Constraints|Selected"
    ],
    [
      "A sign at a counter states the required ticket category",
      "Parameter|Named constraint|Selection",
      "Declare|template<integral T>|Constrained parameter is shorthand for a requirement.|T|integral|",
      "Call|T=int|Integral argument satisfies it.|int|Satisfied|Accept",
      "Call|T=string|Nonintegral argument is rejected; semantic promises may need other checks.|string|Not satisfied|Reject"
    ]
  ]
};
