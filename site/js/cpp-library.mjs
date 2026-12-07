import { chapter, lesson, example } from './curriculum-format.mjs';

export const library = [
  chapter('stl', 'Standard Template Library', 'Pick containers by access pattern and learn how iterators, algorithms, and lazy views work together.', 'Intermediate', 'grid', [
    lesson('sequences', 'Sequence Containers', 'A sequence container preserves a linear order. Choose one based on how you index, insert, and remove elements.', [
      ['std::vector and reallocation', 'size() counts live elements. capacity() counts how many elements fit in current storage. Growing past capacity reallocates storage and invalidates all references, pointers, and iterators into it. Growth factors are implementation choices.'],
      ['std::deque', 'A deque supports random access and efficient insertion at both ends through segmented storage. Its elements are not necessarily adjacent in memory.'],
      ['std::list and std::forward_list', 'List nodes support stable iterators outside erased elements. std::list is doubly linked and bidirectional. std::forward_list is singly linked and uses operations such as insert_after.'],
      ['std::array', 'std::array has fixed size and contiguous storage. Prefer it when element count is part of the type and dynamic growth is unnecessary.'],
    ], ['Capacity full', 'Allocate buffer', 'Transfer elements', 'Release old buffer'], example(['visualize.hpp', 'iostream', 'vector'], `int main() {
    std::vector<int> values{12, 24, 36};
    const auto old_capacity = values.capacity();
    while (values.size() < old_capacity) values.push_back(0);
    viz::cells("Vector elements", values);
    viz::watch("Capacity", values.capacity());
    std::cout << "Before: " << values.size() << '/' << values.capacity() << '\\n';
    values.push_back(48);
    viz::cells("Vector elements", values);
    viz::watch("Capacity", values.capacity());
    std::cout << "After:  " << values.size() << '/' << values.capacity() << '\\n';
    std::cout << "New last value: " << values.back() << '\\n';
}`), 'Will reserve(100) add elements you can use with operator[]?', 'It may allocate storage, but size is unchanged. Use push_back or resize to create elements before indexing.', 'vector'),
    lesson('associative', 'Associative & Unordered Containers', 'Keyed containers help answer lookup questions. The main choice is whether the order of keys matters.', [
      ['std::set, std::map, std::multiset and std::multimap', 'Ordered containers provide logarithmic lookup, often using balanced red-black trees. set stores keys and map associates values. The multi variants permit equivalent keys.'],
      ['std::unordered_set and std::unordered_map', 'Hashing computes a bucket from a key. Lookup is average constant time with a suitable hash and worst-case linear. Iteration is not sorted.'],
      ['Buckets, load factor and rehash', 'Load factor is element count divided by bucket count. Rehashing changes bucket layout and invalidates iterators, but references and pointers to existing elements remain valid.'],
    ], ['Input key', 'Compare or hash', 'Locate matching key', 'Read value'], example(['visualize.hpp', 'iostream', 'map', 'string', 'unordered_map'], `int main() {
    std::map<std::string, int> ordered{{"pear", 2}, {"apple", 4}};
    for (const auto& [name, count] : ordered)
        std::cout << name << ' ' << count << '\\n';
    std::unordered_map<std::string, int> counts;
    ++counts["pear"];
    viz::watch("Pear count", counts.at("pear"));
    std::cout << counts.at("pear") << '\\n';
}`), 'Which container would you pick for a range of sorted keys?', 'Use an ordered map or set. lower_bound can locate the start of a key interval efficiently, and iteration follows key order.'),
    lesson('adapters', 'Container Adapters', 'An adapter exposes a smaller interface over another container. That interface makes the intended access order explicit.', [
      ['std::stack', 'Last in, first out. push adds to the top, top reads it, and pop removes it. This fits tasks like matching brackets.'],
      ['std::queue', 'First in, first out. push inserts at the back and pop removes from the front. This fits breadth-first search.'],
      ['std::priority_queue', 'top shows the element with highest priority under the comparator. The default exposes the largest element. A heap typically supplies logarithmic push and pop.'],
    ], ['Insert items', 'Apply ordering policy', 'Read next', 'Pop'], example(['visualize.hpp', 'iostream', 'queue', 'stack'], `int main() {
    std::stack<int> recent;
    std::queue<int> arrival;
    std::priority_queue<int> priority;
    for (int n : {2, 7, 4}) {
        recent.push(n);
        arrival.push(n);
        priority.push(n);
        viz::watch("Stack top", recent.top());
        viz::watch("Queue front", arrival.front());
        viz::watch("Highest priority", priority.top());
    }
    std::cout << recent.top() << ' ' << arrival.front()
              << ' ' << priority.top() << '\\n';
}`), 'Why do these pop() operations return void?', 'Reading and removal are separate operations. Call top() or front() before pop() when you need the value.'),
    lesson('iterators', 'Iterators', 'An iterator identifies a position in a range. Algorithms rely on different iterator capabilities depending on how they need to traverse it.', [
      ['Input, output and forward', 'Input iterators allow reading in a single pass. Output iterators support writing. Forward iterators support multi-pass traversal.'],
      ['Bidirectional, random access and contiguous', 'Bidirectional iterators move backward. Random-access iterators also jump by offsets in constant time. Contiguous iterators represent consecutive physical elements.'],
      ['Iterator invalidation', 'An iterator can expire after an erase, insertion, or allocation change. Rules vary by container and operation. When erasing in a loop, use the returned iterator where the operation supplies one.'],
    ], ['begin()', 'Visit current', 'Advance iterator', 'Stop at end()'], example(['visualize.hpp', 'iostream', 'vector'], `int main() {
    std::vector values{1, 2, 3, 4, 5};
    viz::cells("Values", values);
    for (auto it = values.begin(); it != values.end();) {
        if (*it % 2 == 0) it = values.erase(it);
        else ++it;
        viz::cells("Values", values);
    }
    for (int n : values) std::cout << n << ' ';
    std::cout << '\\n';
}`), 'Why is end() safe to compare but unsafe to dereference?', 'It is the sentinel position one past the final element. It represents the range boundary.'),
    lesson('algorithms', 'Algorithms & Ranges', 'Use library algorithms to make the operation clear. Compose ranges and views when a pipeline is easier to read than a loop.', [
      ['sort, find, transform and accumulate', 'sort reorders elements, find returns the first matching position, and transform maps values to output. accumulate (from <numeric>) folds values from a starting value. Its accumulator type follows that initial value.'],
      ['lower_bound', 'On a range sorted by the same ordering, lower_bound finds the first element not less than the target. For tree containers, prefer the member function for logarithmic traversal.'],
      ['Execution policies', 'std::execution::par may parallelize supported algorithms. Avoid unsynchronized shared writes and check the implementation to see which backend your toolchain uses.'],
      ['C++20 ranges and views', 'Range algorithms accept an entire range. std::views::filter keeps values matching a predicate and std::views::transform computes values lazily when traversed. The referenced data must remain usable.'],
    ], ['Input range', 'Filter', 'Transform', 'Consume'], example(['visualize.hpp', 'algorithm', 'iostream', 'ranges', 'vector'], `int main() {
    std::vector numbers{6, 3, 2, 5, 4};
    viz::cells("Numbers", numbers);
    std::ranges::sort(numbers);
    viz::cells("Numbers", numbers);
    auto squares = numbers
      | std::views::filter([](int n) { return n % 2 == 0; })
      | std::views::transform([](int n) { return n * n; });
    for (int square : squares) std::cout << square << ' ';
    std::cout << '\\n';
}`), 'When does a transform view calculate a transformed value?', 'When the consumer dereferences the view’s iterator. The values do not have to be materialized in a separate container.'),
  ]),
  chapter('modern', 'Modern C++', 'Use features from C++11 through C++23 and understand where C++26 and toolchain support fit into your choices.', 'Intermediate', 'spark', [
    lesson('deduction', 'Type Deduction & Bindings', 'Type deduction removes repeated typing when context already makes the type clear. Know when deduction copies a value or keeps a reference.', [
      ['auto', 'Plain auto normally drops top-level const and references. Use const auto&, auto&, or auto&& when the reference category matters.'],
      ['decltype and decltype(auto)', 'decltype(name) can yield the declared type. For other expressions it reflects value category, so decltype((name)) is a reference for a named lvalue. decltype(auto) applies those rules to an initializer or return expression.'],
      ['Structured bindings', 'auto [a, b] decomposes an array, tuple-like object, or suitable aggregate. Use auto& [a, b] to bind through a reference when you want changes applied to the original.'],
    ], ['Initializer', 'Deduce type', 'Apply qualifiers', 'Bind names'], example(['visualize.hpp', 'iostream', 'utility'], `int main() {
    std::pair position{3, 4};
    auto [x, y] = position;
    auto& [original_x, original_y] = position;
    x = 8;
    original_y = 9;
    viz::watch("Copied x", x);
    viz::watch("Original x", original_x);
    viz::watch("Original y", original_y);
    std::cout << x << ' ' << y << '\\n';
    std::cout << original_x << ' ' << original_y << '\\n';
}`), 'Why can decltype((x)) differ from decltype(x)?', 'The parenthesized form is treated as an expression and can yield an lvalue reference. The unparenthesized name follows the declared-type rule.'),
    lesson('lambdas', 'Lambdas & Callables', 'A lambda is a small function object. A capture records which surrounding state it needs and how that state is accessed.', [
      ['Capture clauses', '[=] captures applicable variables by value and [&] by reference. [this] captures a pointer to the current object. A reference or pointer capture can expire if the callable outlives the target.'],
      ['Init-captures and generic lambdas', 'An init-capture such as [state = std::move(state)] can own state. An auto parameter creates a generic call operator.'],
      ['std::function and std::bind', 'std::function type-erases a copyable callable behind a signature. std::bind binds positional arguments using placeholders. A lambda often states capture and argument intent more plainly.'],
    ], ['Choose captures', 'Build closure', 'Supply arguments', 'Invoke'], example(['visualize.hpp', 'functional', 'iostream'], `int main() {
    int multiplier = 3;
    auto times = [factor = multiplier](auto value) { return value * factor; };
    multiplier = 9;
    viz::watch("Outer multiplier", multiplier);
    viz::watch("Captured factor applied to one", times(1));
    std::function<int(int)> transform = times;
    std::cout << transform(4) << '\\n';
    std::cout << times(1.5) << '\\n';
}`), 'What happens when a returned lambda captures a local by reference?', 'The local’s lifetime ends on return. Using the reference in a later call can access expired storage.'),
    lesson('vocabulary', 'Vocabulary Types', 'Use vocabulary types to make the shape of an API visible in its signature. A caller can see whether a result might be missing, have alternatives, or carry an error.', [
      ['std::optional', 'Represents a value or its absence. Check the optional before dereferencing or use value_or to provide a fallback.'],
      ['std::variant and std::visit', 'A variant holds one of a fixed set of alternative types in its normal state. std::visit invokes a callable for the active alternative. Certain throwing operations can leave a variant valueless_by_exception.'],
      ['std::any and std::tuple', 'any can hold different copyable types with runtime checked any_cast. tuple groups a fixed list of potentially different types.'],
      ['C++23 std::expected', 'expected<T, E> returns either a success value or an error with details. It works well when errors are normal return values the caller should consider.'],
    ], ['Call API', 'Construct result', 'Inspect alternative', 'Handle it'], example(['visualize.hpp', 'expected', 'iostream', 'string_view', 'variant'], `std::expected<int, std::string_view> half(int n) {
    if (n % 2) return std::unexpected("odd input");
    return n / 2;
}

int main() {
    auto result = half(7);
    viz::watch("Has a value", result.has_value());
    if (result) std::cout << *result << '\\n';
    else std::cout << result.error() << '\\n';
    std::variant<int, double> measurement = 2.5;
    std::visit([](auto value) { std::cout << value << '\\n'; }, measurement);
}`), 'When is expected preferable to optional?', 'Use expected when the caller needs to distinguish why a value is unavailable. optional represents absence alone.'),
    lesson('exceptions', 'Error Handling', 'Choose error handling based on what callers can recover from. Keep your objects consistent if any intermediate step throws.', [
      ['try, catch and throw', 'throw starts exception propagation. Catch a suitable exception by const reference to preserve its dynamic type. During unwinding, RAII cleans up fully constructed automatic objects.'],
      ['Guarantees', 'The basic guarantee preserves invariants and prevents leaks. The strong guarantee acts like rollback on failure. The no-throw guarantee promises an operation does not throw.'],
      ['noexcept', 'A violation of a non-throwing specification calls std::terminate. Containers may prefer non-throwing move operations when relocating elements to preserve guarantees.'],
      ['Value-based alternatives', 'Status codes, optional and expected give callers explicit control flow. Measure overhead on the target platform before assuming that one mechanism is always cheaper.'],
    ], ['Try operation', 'Detect error', 'Unwind owners', 'Handle error'], example(['iostream', 'stdexcept'], `int divide(int a, int b) {
    if (b == 0) throw std::domain_error("division by zero");
    return a / b;
}

int main() {
    try {
        std::cout << divide(12, 0) << '\\n';
    } catch (const std::exception& error) {
        std::cout << "Handled: " << error.what() << '\\n';
    }
}`), 'What does the strong exception guarantee promise?', 'If an operation throws, the relevant observable state is unchanged. Prepare new state before committing changes.'),
    lesson('utilities', 'Modern Utilities & Modules', 'Modern libraries give names to common problems such as paths, durations, buffers, formatting, and build boundaries.', [
      ['Filesystem and chrono', 'std::filesystem::path handles path components and filesystem operations. std::chrono uses typed durations and clocks, helping prevent unit mix-ups.'],
      ['C++20 Modules', 'A module interface exports selected declarations. import makes them available to another translation unit. The build system must account for module dependencies and compiler artifacts.'],
      ['span, format and print', 'std::span is a non-owning view over contiguous elements. std::format produces formatted text, and C++23 std::print writes formatted output. The source storage must outlive a span that references it.'],
      ['C++26 and compatibility', 'Check feature-test macros and compiler library support when choosing newer features, including C++26 additions such as std::span::at. Select a language mode and library versions that match your deployment targets.'],
    ], ['Input storage', 'Create view', 'Apply typed operation', 'Format result'], example(['visualize.hpp', 'array', 'chrono', 'iostream', 'span'], `int main() {
    std::array samples{5, 7, 9};
    std::span<int> view(samples);
    viz::cells("Samples", samples);
    for (int& value : view.subspan(1)) value *= 2;
    viz::cells("Samples", samples);

    using namespace std::chrono_literals;
    auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(2s);
    std::cout << samples[1] << '\\n';
    std::cout << ms.count() << " ms\\n";
}`), 'Does passing span by value copy the elements?', 'It copies the view. Both spans can refer to the same underlying elements.'),
  ]),
];
