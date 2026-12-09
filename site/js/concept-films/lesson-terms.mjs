// Short definitions for the first time a learner meets a lesson's vocabulary.
export default {
  compilation: [
    ['Source file', 'The C++ text you write. A compiler translates it into instructions for a particular machine.'],
    ['Linker', 'The build tool that connects a call in one compiled file to the function body supplied by another.'],
  ],
  variables: [
    ['Type', 'The rules for a value. A helmet count uses whole numbers, while a rental duration can include a fraction.'],
    ['Byte', 'A unit of storage. A type’s size tells you how many bytes an object of that type occupies.'],
  ],
  operators: [
    ['Expression', 'A calculation such as price × quantity. Its inputs are called operands.'],
    ['Bit', 'A single 0 or 1. Several independent on/off settings can share one integer by using different bits.'],
  ],
  'control-flow': [
    ['Condition', 'A yes-or-no check that decides whether a path runs, such as whether a delivery address is known.'],
    ['Iteration', 'One trip around a loop. Scanning four parcel labels takes four iterations if each trip scans one.'],
  ],
  functions: [
    ['Parameter', 'A named input slot in a function. An argument is the value supplied when you call it.'],
    ['Return', 'Pass a result back and resume the caller. A function that returns void provides no result value.'],
  ],
  arrays: [
    ['Element', 'One item in a collection. An array keeps its elements next to one another in memory.'],
    ['Index', 'The distance in elements from the beginning. Index 0 selects the first item.'],
  ],
  'memory-layout': [
    ['Address', 'A number that identifies a location in the program’s view of memory.'],
    ['Lifetime', 'The interval during which an object exists. A local variable in a function usually lives until its block ends.'],
  ],
  pointers: [
    ['Pointer', 'A value that can hold an object’s address. Two pointers can lead to the same object.'],
    ['Dereference', 'Use the address to reach the object, as in *p. This requires a pointer that can validly access that object.'],
  ],
  allocation: [
    ['Storage', 'Room in memory. Allocating storage reserves the room, and constructing an object begins its lifetime there.'],
    ['Owner', 'The part of a program responsible for releasing a resource when it is finished with it.'],
  ],
  raii: [
    ['Resource', 'Something that must be returned after use, such as a file handle, a lock or allocated memory.'],
    ['Destructor', 'Code that runs when an object’s lifetime ends. An owner can use it to release the resource even during exception unwinding.'],
  ],
  'smart-pointers': [
    ['Ownership', 'Responsibility for keeping an object alive and cleaning it up. Reading an object need not make you its owner.'],
    ['Strong count', 'How many shared owners remain. When the last one leaves, the managed object is destroyed.'],
  ],
  allocators: [
    ['Alignment', 'A restriction on where an object may begin. For example, an 8-byte alignment requires an address divisible by eight.'],
    ['Pool', 'A reserve of reusable storage slots. Returning a slot lets a later request use it again.'],
  ],
  encapsulation: [
    ['Object', 'One instance of a type, holding the state for a particular customer, counter or other modeled thing.'],
    ['Member', 'A value or function declared inside a class. Access rules control which code can name it.'],
  ],
  lifecycle: [
    ['Constructor', 'The function that prepares a new object for use, including initializing its members.'],
    ['Initialization', 'Giving an object its starting state. Assignment changes an object that already exists.'],
  ],
  'copy-move': [
    ['Copy', 'Build or update another object from the source. A copied string can be changed independently of the original.'],
    ['Move', 'Let the destination take resources from a source. Writing std::move makes a move possible; the selected operation does the work.'],
  ],
  'operator-overloading': [
    ['Operator', 'A familiar symbol such as + or ==. A type can define how that operation works on its own values.'],
    ['Operand', 'A value the operation acts on. In left + right, both left and right are operands.'],
  ],
  inheritance: [
    ['Base class', 'A class whose features are shared by another class. A derived class includes a base-class part inside it.'],
    ['Override', 'A derived class supplies its own implementation of a virtual operation already declared by a base class.'],
  ],
  polymorphism: [
    ['Dispatch', 'Selecting which implementation a call uses. A virtual call can use the actual object’s type at runtime.'],
    ['Interface', 'The operations a caller can request. Different objects can implement those operations differently.'],
  ],
  'template-basics': [
    ['Template', 'A recipe for creating related types or functions, such as a container for integers or the same container for strings.'],
    ['Template argument', 'The type or constant supplied to the recipe. In std::array<int, 4>, these are int and 4.'],
  ],
  specialization: [
    ['Instantiation', 'The compiler forms a specific version of a template using the arguments supplied.'],
    ['Specialization', 'A version written for a given argument or pattern, such as different handling for pointer types.'],
  ],
  variadic: [
    ['Pack', 'A template parameter that can represent zero or more arguments.'],
    ['Fold', 'Combining a pack with one operator. A sum fold over 2, 3 and 4 produces 9.'],
  ],
  'compile-time': [
    ['Compile time', 'When the compiler checks and translates your code, before the resulting program is run.'],
    ['Type trait', 'A question about a type that can be answered during compilation, such as whether a type is an integer.'],
  ],
  concepts: [
    ['Constraint', 'A requirement on a template argument. For example, a printing function may require that its input can be written to a stream.'],
    ['Concept', 'A named, compile-time test for a set of requirements. Different types can satisfy the same concept.'],
  ],
  sequences: [
    ['Size', 'The number of live elements in the container. A playlist with three songs has size three.'],
    ['Capacity', 'For a vector, the number of elements its current storage can hold before it must allocate another buffer.'],
  ],
  associative: [
    ['Key', 'A value used to find an entry, such as a parcel tracking number. A map associates a key with a value.'],
    ['Bucket', 'A group of entries in a hash table. Several keys can land in the same bucket.'],
  ],
  adapters: [
    ['Queue', 'A line in arrival order. The first job added is the first job removed.'],
    ['Stack', 'A pile with one open end. The last item added is the first one removed. A priority queue instead selects by priority.'],
  ],
  iterators: [
    ['Iterator', 'A position in a sequence. What you can do with that position depends on the container and iterator type.'],
    ['End', 'A position one past the last item. It lets the loop know when to stop; there is no item there to read.'],
  ],
  algorithms: [
    ['Range', 'The elements an operation will inspect. An iterator pair commonly includes the first position and excludes the end.'],
    ['Predicate', 'A function that answers a yes-or-no question about its input, such as whether a parcel is overdue.'],
  ],
  deduction: [
    ['Deduction', 'The compiler uses the expression or arguments you supplied to work out a type.'],
    ['Reference', 'Another name for an existing object. Preserving a reference lets changes reach that same object.'],
  ],
  lambdas: [
    ['Lambda', 'A function you write where it is used. It can carry information from the surrounding scope.'],
    ['Capture', 'How a lambda gains access to that surrounding information. A copy and a reference behave differently when the original changes.'],
  ],
  vocabulary: [
    ['Optional', 'A slot that holds either one value or no value. An empty slot can represent a failed lookup.'],
    ['Alternative', 'One of several possible types a value may currently hold. A visitor chooses an operation for the active type.'],
  ],
  exceptions: [
    ['Throw', 'Report a failure and transfer control toward a matching handler.'],
    ['Unwinding', 'Leaving the active scopes while seeking a handler and destroying the appropriate local objects along the way.'],
  ],
  utilities: [
    ['Library', 'Reusable operations and types that programs can call. C++ supplies a standard library for tasks such as time measurement.'],
    ['View', 'An object that describes data held elsewhere. A span can refer to the first few items of a larger array.'],
  ],
  threads: [
    ['Process', 'A running program with its own address space. Workers in that program can reach the same image or list.'],
    ['Thread', 'One sequence of instructions in the process, with its own active calls. Joining a worker waits for it to finish.'],
  ],
  'data-races': [
    ['Shared state', 'A value several threads can reach. Updating it can take multiple steps, including reading the old value.'],
    ['Mutex', 'A lock with one owner at a time. Threads following the same locking rule can take turns changing shared data.'],
  ],
  locks: [
    ['Critical section', 'A group of operations on shared state that must be protected together.'],
    ['Guard', 'An object that owns a lock and releases it when the guard is destroyed, including on an early return.'],
  ],
  communication: [
    ['Wait', 'Suspend a worker until it may proceed. A condition-variable wait releases its mutex while sleeping and reacquires it before returning.'],
    ['Permit', 'Permission for one unit of work, such as one free parking space. Acquiring a semaphore takes a permit.'],
  ],
  async: [
    ['Task', 'A piece of work whose result may become available later.'],
    ['Future', 'A handle through which the caller can wait for the result or receive an exception from the task.'],
  ],
  atomics: [
    ['Atomic operation', 'An operation on one object that other threads observe as indivisible. A compare-and-swap checks and updates in one such operation.'],
    ['Publish', 'Make prepared data available to another thread. A release operation paired with a matching acquire can order the surrounding work.'],
  ],
  coroutines: [
    ['Suspend', 'Pause a function while keeping the state it needs to continue later. The thread can do other work in the meantime.'],
    ['Resume', 'Continue from a suspension point. A coroutine handle identifies the saved execution state.'],
  ],
  'build-systems': [
    ['Target', 'Something the build should produce, such as a library or the program you launch.'],
    ['Dependency', 'An input another build step needs. Changing a header can require recompiling files that include it.'],
  ],
  debugging: [
    ['Breakpoint', 'A place where a debugger pauses a program so you can inspect its state.'],
    ['Sanitizer', 'Instrumentation that checks for particular classes of mistakes while chosen test cases run.'],
  ],
  performance: [
    ['Cache', 'A small, fast store near the CPU that keeps copies of recently needed memory. Nearby data often comes in together.'],
    ['Sample', 'An observation of what a running program is doing. Many samples can show where it spends most of its time.'],
  ],
  'input-records': [
    ['Parse', 'Read text or bytes according to a rule and produce a usable value, such as turning the text “24” into an integer.'],
    ['Format version', 'A marker that tells readers which record layout to expect when stored data changes over time.'],
  ],
  'inventory-service': [
    ['Invariant', 'A rule every successful update must preserve, such as available stock always being zero or greater.'],
    ['Reservation', 'A claim that sets units aside for one order so another customer cannot claim the same units.'],
  ],
  'interview-algorithms': [
    ['Interval', 'A part of a sequence identified by two boundaries. In [first, last), the item at last is outside the interval.'],
    ['Frontier', 'The items discovered but still waiting to be explored. Breadth-first search keeps this waiting list in a queue.'],
  ],
  'os-introduction': [
    ['Operating system', 'The software that shares the computer’s memory, processors and devices among running programs.'],
    ['Kernel', 'The privileged core of the operating system. A program can request a service from it through a system call.'],
  ],
  'os-architecture': [
    ['Boot', 'The sequence that starts a computer, loads the kernel and brings up the first system services.'],
    ['Interrupt', 'A signal that needs the processor’s attention, such as a device reporting that data has arrived.'],
  ],
  'os-process-life': [
    ['Program', 'The stored instructions. Launching the same program twice can create two processes with different state.'],
    ['Context', 'The information needed to continue execution later, including the instruction position and register values.'],
  ],
  'os-threads': [
    ['Thread', 'One independently schedulable path through a program. Threads in one process share an address space.'],
    ['Core', 'A processor execution resource. A scheduler can interleave many runnable threads on one core.'],
  ],
  'os-process-api': [
    ['Child process', 'A new process created by another process. On Unix, fork starts the child from a copy of the parent’s process state.'],
    ['Exit status', 'A small result left by a finished process. Its parent can collect it using a wait operation.'],
  ],
  'os-scheduling-basics': [
    ['Runnable', 'Ready to use the CPU. A task waiting for disk input becomes runnable again when the input is ready.'],
    ['Scheduler', 'The operating-system component that chooses which runnable task gets to execute next.'],
  ],
  'os-scheduling-algorithms': [
    ['CPU burst', 'A stretch of computation before a task blocks or finishes. Scheduling examples often give each task a known burst length.'],
    ['Time quantum', 'The turn length in round robin. An unfinished task can go back to the queue for another turn.'],
  ],
  'os-priorities': [
    ['Priority', 'The importance assigned to a task by a scheduling policy. Higher-priority runnable work may run first.'],
    ['Affinity', 'Which CPUs a task may use. Keeping a task on the same core can help it reuse cached data.'],
  ],
  'os-critical': [
    ['Race', 'When the order in which tasks run affects the outcome. Two shoppers can both see the last seat before either reservation completes.'],
    ['Mutual exclusion', 'A rule allowing only one participant at a time inside a protected part of the program.'],
  ],
  'os-coordination': [
    ['Producer and consumer', 'One side creates items and the other uses them. A queue temporarily holds items between the two.'],
    ['Condition', 'A fact that must become true before a task can proceed, such as a queue containing at least one item.'],
  ],
  'os-deadlocks': [
    ['Resource', 'Something a task needs, such as a file lock. A task can hold one resource while waiting for another.'],
    ['Deadlock', 'A set of tasks cannot progress because each is waiting for something only another blocked task can provide.'],
  ],
  'os-memory-basics': [
    ['Virtual address', 'The location a program uses in its own view of memory. Different processes can use the same address for different data.'],
    ['Physical memory', 'The machine’s RAM. The operating system and hardware arrange which physical locations a process may access.'],
  ],
  'os-paging': [
    ['Page and frame', 'A page is a fixed-size piece of virtual memory. A frame is a space of the same size in physical memory.'],
    ['Offset', 'The distance from the start of a page. Translation changes the page number to a frame number and keeps this distance.'],
  ],
  'os-virtual-memory': [
    ['Page fault', 'An access the current address translation cannot satisfy. The kernel decides whether it can supply the mapping or must report an error.'],
    ['Working set', 'The pages a program is actively using over a chosen time interval. Keeping them in RAM avoids repeated trips to storage.'],
  ],
  'os-ipc-mechanisms': [
    ['IPC', 'Interprocess communication. Two processes use an agreed channel to exchange data.'],
    ['Pipe', 'A channel with a reading end and a writing end. Bytes written at one end can be read in order at the other.'],
  ],
  'os-ipc-signals': [
    ['Signal', 'A notification delivered to a process or thread, such as a request to terminate.'],
    ['Ready', 'An I/O operation can make progress now. A readiness notification tells the program when it should attempt the operation.'],
  ],
  'os-files': [
    ['Directory entry', 'A name that points to a file-system object. Multiple names can refer to the same object through hard links.'],
    ['File descriptor', 'A small number a process uses to refer to an open file, pipe, socket or other open object.'],
  ],
  'os-storage-io': [
    ['Buffer', 'Temporary storage that lets the producer and consumer exchange data at different times or speeds.'],
    ['DMA', 'Direct memory access. A device transfers data to or from RAM after setup, freeing the CPU from copying each byte itself.'],
  ],
  'os-linux-tools': [
    ['PID', 'Process identifier. Inspection tools use it to select the particular running program you want to observe.'],
    ['Memory pressure', 'Demand for memory that forces the system to spend time reclaiming it. Look at activity over time to interpret a snapshot.'],
  ],
  'os-protection': [
    ['Permission', 'An allowed operation on an object, such as reading a file or traversing a directory.'],
    ['Isolation', 'Limiting what one workload can see or affect. For example, namespaces give a group of processes a particular view of system resources.'],
  ],
  'os-rtos': [
    ['Deadline', 'The latest time a result is required. Being fast on average can still leave important individual deadlines unmet.'],
    ['Priority inversion', 'A high-priority task waits for a lock held by a lower-priority task. Intermediate work can delay the owner’s chance to release it.'],
  ],
  'os-rtos-design': [
    ['Latency', 'The time between an event and the response being considered. Always identify where the measurement starts and ends.'],
    ['Jitter', 'Variation in timing between events or across repeated executions. It matters when a device must react at predictable times.'],
  ],
};
