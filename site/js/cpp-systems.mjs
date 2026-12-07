import { chapter, lesson, example } from './curriculum-format.mjs';

export const systems = [
  chapter('concurrency', 'Concurrency & Multithreading', 'Reason about thread lifetime, synchronization, task results, and the C++ memory model.', 'Advanced', 'branch', [
    lesson('threads', 'Thread Management', 'A thread runs its own sequence of instructions. Decide who waits for it and how its inputs stay alive before starting the work.', [
      ['std::thread, join and detach', 'A std::thread starts execution on construction. join waits for completion and synchronizes with the completed thread. detach removes the join obligation, so the work must manage its own lifetime. Destroying a joinable std::thread terminates the program.'],
      ['std::jthread and stop_token', 'A joinable jthread requests stop and joins during destruction. The worker cooperates by testing its stop_token or using stop-aware operations.'],
      ['Passing arguments', 'A thread usually stores decayed copies of its arguments. Use std::ref deliberately for a reference and make sure its target outlives every access.'],
    ], ['Start worker', 'Run alongside caller', 'Request stop or finish', 'Join'], example(['iostream', 'thread', 'visualize.hpp'], `int main() {
    viz::Photo photo{10, 20, 30, 40};
    auto brighten = [&](const char* name, int first, int last) {
        auto job = photo.worker(name, first, last);
        for (int i = first; i < last; ++i) {
            job.change(i, [](int shade) { return shade + 10; });
        }
    };

    // The last index is excluded. Try splitting at 1 instead of 2.
    std::thread left(brighten, "A", 0, 2);
    std::thread right(brighten, "B", 2, 4);
    std::cout << "Toolbar available while edits run\\n";
    left.join();
    viz::watch("Main thread", "left.join() returned");
    right.join();
    viz::watch("Main thread", "right.join() returned");

    std::cout << "Brightened pixels:";
    for (int value : photo.snapshot()) std::cout << ' ' << value;
    std::cout << '\\n';
}`), 'What happens if the two workers visit the same pixel, and when can the editor show the finished image?', 'With the starter ranges each pixel changes once. The Photo helper locks each change, so an overlapping pixel receives both edits in the recorded order. With an ordinary vector, simultaneous conflicting writes would need synchronization. The two joins let main wait for both workers before displaying the final image.', 'threads', true),
    lesson('data-races', 'Data Races & Synchronization', 'Threads can interfere when they access the same object. Identify what is shared and make every conflicting access follow the same synchronization rule.', [
      ['Data race and race condition', 'A data race involves conflicting accesses from different threads, at least one non-atomic, without a happens-before relationship. It is undefined behavior. A race condition is a broader timing-dependent correctness problem.'],
      ['std::mutex', 'The mutex grants one thread access to a critical section at a time. Use the same mutex for all accesses needed to preserve the shared invariant.'],
      ['recursive_mutex and timed_mutex', 'A recursive_mutex allows repeated acquisition by the owning thread, with matching unlocks. timed_mutex supports bounded attempts. Prefer simple ownership boundaries when possible.'],
      ['std::shared_mutex', 'A shared_mutex permits multiple shared readers or one exclusive writer. Choose it based on read/write behavior and measure contention.'],
    ], ['Request lock', 'Enter critical section', 'Update shared value', 'Unlock'], example(['visualize.hpp', 'iostream', 'mutex', 'thread'], `int main() {
    std::mutex gate;
    int total = 0;
    viz::watch("Protected counter", total);
    auto add = [&] {
        for (int i = 0; i < 1000; ++i) {
            std::lock_guard lock(gate);
            ++total;
        }
    };
    std::thread first(add), second(add);
    first.join();
    second.join();
    viz::watch("Protected counter", total);
    std::cout << "Protected total: " << total << '\\n';
}`), 'Does volatile int protect a shared counter?', 'Use an atomic operation or a mutex. volatile does not establish inter-thread synchronization.', 'mutex', true),
    lesson('locks', 'RAII Lock Wrappers', 'Let a wrapper own the lock for a scope. That makes the unlock happen when the scope ends, including after exceptions.', [
      ['std::lock_guard', 'A small wrapper locks on construction and unlocks on destruction. Use it when a critical section maps to one scope.'],
      ['std::unique_lock', 'A movable lock wrapper supports deferred locking and explicit unlock/relock. It is the wrapper used with std::condition_variable.'],
      ['std::scoped_lock', 'Can acquire multiple mutexes together using a deadlock avoidance algorithm. Make sure every other code path also respects the locking design.'],
      ['std::call_once and std::once_flag', 'Concurrent callers share a flag. The initialization completes successfully at most once. If an attempt throws, another call may retry.'],
    ], ['Create guard', 'Acquire lock(s)', 'Work', 'Scope releases'], example(['visualize.hpp', 'iostream', 'mutex'], `int main() {
    std::mutex left_lock, right_lock;
    int left = 5, right = 0;
    viz::watch("Left balance", left);
    viz::watch("Right balance", right);
    {
        std::scoped_lock transfer(left_lock, right_lock);
        --left;
        ++right;
        viz::watch("Left balance", left);
        viz::watch("Right balance", right);
    }
    std::cout << "Balances: " << left << ' ' << right << '\\n';
}`), 'What can go wrong if one thread locks A then B while another locks B then A?', 'Each can hold one lock and wait forever for the other. Use consistent ordering or a suitable multi-lock operation.', 'mutex'),
    lesson('communication', 'Thread Communication', 'Use synchronization primitives to express when another thread may proceed, rather than repeatedly polling a value.', [
      ['std::condition_variable', 'A wait releases a unique_lock and reacquires it before returning. Pass a predicate so notification races and spurious wakeups do not let a thread proceed when the condition is false.'],
      ['Counting and binary semaphores', 'A counting_semaphore limits or signals access using permits. A binary_semaphore is commonly used for a zero-or-one-permit handoff without mutex ownership semantics.'],
      ['std::latch and std::barrier', 'A latch counts down once to release waiters. A barrier allows a group to rendezvous through multiple phases.'],
    ], ['Consumer waits', 'Producer updates state', 'Notify', 'Consumer checks predicate'], example(['visualize.hpp', 'condition_variable', 'iostream', 'mutex', 'thread'], `int main() {
    std::mutex gate;
    std::condition_variable ready_event;
    bool ready = false;
    viz::watch("Ready", ready);
    std::thread producer([&] {
        {
            std::lock_guard lock(gate);
            ready = true;
            viz::watch("Ready", ready);
        }
        ready_event.notify_one();
    });
    std::unique_lock lock(gate);
    ready_event.wait(lock, [&] { return ready; });
    lock.unlock();
    producer.join();
    std::cout << "Data is ready\\n";
}`), 'Why does a condition-variable wait recheck a predicate?', 'It may wake without the desired state change, or another thread may consume the state first. The predicate tests the condition while holding the mutex.', 'threads', true),
    lesson('async', 'Asynchronous Tasks', 'A future represents a result that may arrive later. Separate where the computation runs from how a caller obtains its value or exception.', [
      ['std::async and launch policy', 'launch::async requests asynchronous execution. launch::deferred delays work until an eligible wait or get. The default permits the implementation to select between the policies.'],
      ['future and shared_future', 'future usually transfers or accesses its stored result once through get(). shared_future allows multiple consumers of shared state. An async result’s last future can wait for completion during destruction.'],
      ['promise and packaged_task', 'A promise supplies a value or exception manually. A packaged_task stores a callable and sends its result to a future when invoked. Neither starts a thread on its own.'],
    ], ['Submit', 'Compute value', 'Set shared state', 'Future get()'], example(['future', 'iostream'], `int main() {
    auto result = std::async(std::launch::async, [] { return 6 * 7; });
    std::promise<int> source;
    auto shared = source.get_future().share();
    source.set_value(8);
    std::cout << "Task result: " << result.get() << '\\n';
    std::cout << "Shared result: " << shared.get() << '\\n';
}`), 'When does a deferred task run?', 'It is invoked by the first eligible non-timed wait on its shared state, such as get(), on the waiting thread.', 'threads', true),
    lesson('atomics', 'Atomics & the Memory Model', 'An atomic operation prevents tearing and races on that atomic object. Memory ordering controls how threads may observe other operations around it.', [
      ['std::atomic and compare-and-swap', 'An atomic object offers load, store, and read-modify-write operations. compare_exchange updates a value when it matches expected, otherwise updating expected. The weak form can fail spuriously and suits loops. Check is_lock_free when that property matters.'],
      ['Memory ordering', 'relaxed gives atomicity and per-object modification order. An acquire load reading from a release operation or its release sequence can synchronize threads. acq_rel combines both roles for read-modify-write. seq_cst also imposes a single total order on sequentially consistent operations.'],
      ['ABA and lock-free algorithms', 'CAS can see A again after another thread changes A to B and back. Version tags or a safe reclamation scheme can help where equality alone does not prove identity is unchanged.'],
      ['Cache coherence and false sharing', 'Independent hot values on the same coherence line can force costly transfers. std::hardware_destructive_interference_size can guide separation when the implementation supplies it. Measure on the target hardware.'],
    ], ['Write payload', 'Release publication', 'Acquire observation', 'Read payload'], example(['visualize.hpp', 'atomic', 'iostream', 'thread'], `int main() {
    int result = 0;
    std::atomic<bool> ready{false};
    std::thread producer([&] {
        result = 42;
        viz::watch("Producer value", result);
        ready.store(true, std::memory_order_release);
    });
    while (!ready.load(std::memory_order_acquire))
        std::this_thread::yield();
        viz::watch("Consumer value", result);
    std::cout << "Published: " << result << '\\n';
    producer.join();
}`), 'Why is relaxed ordering insufficient for this separate non-atomic result?', 'It protects the flag alone. Release and acquire on the flag establish the happens-before path for the payload.', 'threads', true),
    lesson('coroutines', 'C++20 Coroutines', 'A coroutine can pause and later resume by saving state in a coroutine frame. Suspension gives a scheduler or caller a chance to run other work.', [
      ['co_await, co_yield and co_return', 'co_await can suspend based on an awaiter. co_yield supplies a value through the promise’s yield_value. co_return finishes through the promise’s return_value or return_void.'],
      ['Promise type', 'The return type determines a promise_type through coroutine_traits. The promise controls creation, initial and final suspension, result handling, and exception handling.'],
      ['Coroutine handles and lifetime', 'A coroutine_handle can resume or destroy a suspended frame when the ownership contract allows it. A handle alone does not automatically destroy its frame. Live references still need valid targets on resume.'],
    ], ['Create frame', 'Suspend', 'Resume via handle', 'Finish and destroy'], example(['coroutine', 'exception', 'iostream'], `struct Routine {
    struct promise_type;
    using Handle = std::coroutine_handle<promise_type>;
    Handle handle;
    explicit Routine(Handle h) : handle(h) {}
    Routine(const Routine&) = delete;
    ~Routine() { handle.destroy(); }

    struct promise_type {
        Routine get_return_object() { return Routine(Handle::from_promise(*this)); }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        void return_void() {}
        void unhandled_exception() { std::terminate(); }
    };
};

Routine pulse() {
    std::cout << "before suspension\\n";
    co_await std::suspend_always{};
    std::cout << "after resumption\\n";
}

int main() {
    auto routine = pulse();
    routine.handle.resume();
    routine.handle.resume();
}`), 'Does co_await start a new thread?', 'The awaiter determines suspension and resumption. A coroutine can run entirely on one thread.'),
  ]),
  chapter('tooling', 'Tooling, Debugging & Systems', 'Build reproducibly, debug with evidence, and measure before choosing a performance optimization.', 'Intermediate', 'wrench', [
    lesson('build-systems', 'Build Systems & Linking', 'A build system turns source files and dependencies into repeatable outputs. Express dependencies once so the tool can rebuild the right pieces.', [
      ['CMake targets and CMakeLists.txt', 'Declare an executable or library target and express include directories, requirements, and dependencies through target properties. PRIVATE, PUBLIC, and INTERFACE determine which requirements propagate.'],
      ['Make and Ninja', 'These tools execute a dependency graph. CMake can generate Makefiles or Ninja files that compile changed inputs and relink affected targets.'],
      ['Static and shared linking', 'Static libraries (.a or suitable .lib) contribute object code to a link. Shared libraries (.so or .dll) are loaded and resolved with platform mechanisms. Windows can also use .lib import libraries.'],
    ], ['CMakeLists.txt', 'Generate build graph', 'Compile targets', 'Link output'], example(['iostream'], `// Example CMakeLists.txt for this source:
// cmake_minimum_required(VERSION 3.20)
// project(sample LANGUAGES CXX)
// add_executable(sample main.cpp)
// target_compile_features(sample PRIVATE cxx_std_20)

int main() { std::cout << "A target became an executable.\\n"; }`), 'What belongs in target_link_libraries rather than global compiler flags?', 'Declare the target’s actual link dependencies there. CMake can then propagate usage requirements and order the build.'),
    lesson('debugging', 'Debugging & Sanitizers', 'A debugger helps inspect a particular execution. Sanitizers instrument a program to give a precise report when tested code triggers certain bugs.', [
      ['GDB and LLDB', 'Build with debug information, set a breakpoint, inspect local variables, and get a backtrace. Optimized builds can alter visible stepping and variable locations.'],
      ['ASan and UBSan', 'AddressSanitizer checks errors such as many out-of-bounds accesses and use-after-free. UndefinedBehaviorSanitizer checks selected undefined operations, such as signed overflow.'],
      ['TSan and Valgrind', 'ThreadSanitizer reports data races on supported platforms. Valgrind Memcheck analyzes native memory use without recompiling with a sanitizer. Coverage depends on the paths your tests actually execute.'],
    ], ['Reproduce', 'Instrument or break', 'Inspect evidence', 'Fix and rerun'], example(['visualize.hpp', 'array', 'iostream', 'stdexcept'], `// Native diagnostic build:
// g++ -std=c++20 -g -fsanitize=address,undefined main.cpp
int main() {
    std::array samples{10, 20, 30};
    viz::cells("Valid slots", samples);
    try {
        std::cout << samples.at(3) << '\\n';
    } catch (const std::out_of_range&) {
        std::cout << "Index 3 is outside a three-element array.\\n";
    }
}`), 'Can ASan reliably diagnose a data race?', 'Use ThreadSanitizer for races. ASan checks memory access errors such as use-after-free and out-of-bounds access.'),
    lesson('performance', 'Performance & Low-Level Optimization', 'Measure time and hardware behavior before changing a data layout or compiler switch. A good optimization improves the real workload without sacrificing required behavior.', [
      ['Locality and SoA versus AoS', 'An array of structs keeps fields of each object together. A struct of arrays groups each field contiguously. Choose the layout that fits the fields your hot loop actually touches.'],
      ['Branch prediction', 'Processors predict control flow to keep work in flight. Unpredictable branches can stall the pipeline. Benchmarks should use realistic distributions.'],
      ['Optimization flags', '-O2 and -O3 select compiler optimization levels. -march=native can use the local CPU’s instructions, so distribution targets may require a more portable baseline.'],
      ['perf and flamegraphs', 'Sample a representative build and workload with perf on Linux where available. Flamegraph frame width represents sampled activity, which helps locate expensive call paths.'],
    ], ['Set baseline', 'Profile', 'Change one factor', 'Measure again'], example(['visualize.hpp', 'array', 'iostream', 'numeric'], `struct Points {
    std::array<int, 4> x;
    std::array<int, 4> y;
};

int main() {
    const Points points{{2, 4, 8, 16}, {10, 20, 30, 40}};
    auto sum = std::accumulate(points.x.begin(), points.x.end(), 0);
    viz::cells("X coordinates", points.x);
    viz::watch("Sum", sum);
    std::cout << "Sum of contiguous x values: " << sum << '\\n';
}`), 'When could a struct of arrays help?', 'When a hot loop repeatedly processes one or a few fields, keeping those fields together can reduce cache traffic and aid vectorization.'),
  ]),
];
