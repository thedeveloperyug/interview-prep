import { demo as d, original } from './format.mjs';

export default {
  sequences: [
    original,
    d(
      'deque',
      'An urgent song goes to the front. A regular request joins the back. Remove the next song and inspect the queue.',
      `std::deque<char> songs{'B', 'C'};
songs.push_front('A');
songs.push_back('D');
std::cout << "Next " << songs.front() << std::endl;
songs.pop_front();
for (char song : songs) std::cout << song << ' ';`,
    ),
    d(
      'list forward_list iterator',
      'A list can insert before a known iterator. A forward list inserts after its predecessor.',
      `std::list<char> playlist{'A','C'};
playlist.insert(std::next(playlist.begin()), 'B');
std::forward_list<char> nextUp{'A','C'};
nextUp.insert_after(nextUp.begin(), 'B');
for (char c : playlist) std::cout << c;
std::cout << " / ";
for (char c : nextUp) std::cout << c;`,
    ),
    d(
      'array',
      'Changing the middle equalizer band updates its value while the three-slot capacity stays fixed.',
      `std::array<int,3> bands{2, 2, 2};
bands.at(1) = 5;
for (int level : bands) std::cout << level << ' ';`,
    ),
  ],
  associative: [
    d(
      'map set string',
      'Compare unique product names with a multiset of every scan. The ordered map visits quantities alphabetically.',
      `std::set<std::string> products;
std::multiset<std::string> scans;
std::map<std::string,int> stock;
std::multimap<std::string,int> positions;
for (auto name : {"pear","apple","pear"}) {
    products.insert(name); scans.insert(name); ++stock[name];
    positions.emplace(name, scans.size());
}
for (const auto& [name,count] : stock) std::cout << name << " " << count << std::endl;
std::cout << products.size() << " products, " << scans.size() << " scans, pear positions " << positions.count("pear");`,
    ),
    d(
      'unordered_map unordered_set string',
      'Find an order by number. A lookup with find leaves missing keys absent.',
      `std::unordered_map<int,std::string> orders{{42,"packed"},{19,"shipped"}};
std::unordered_set<int> priority{42};
int wanted = 42;
if (auto found = orders.find(wanted); found != orders.end())
    std::cout << found->second << ", priority " << priority.contains(wanted);
else std::cout << "Order missing";`,
    ),
    d(
      'unordered_map',
      'Reserve space and inspect real bucket counts before and after. Implementations can choose different bucket counts.',
      `std::unordered_map<int,int> orders{{42,1},{11,2}};
std::cout << "Before " << orders.bucket_count() << " buckets" << std::endl;
orders.reserve(100);
std::cout << "After " << orders.bucket_count() << ", load " << orders.load_factor()
          << ", order 42 in bucket " << orders.bucket(42);`,
    ),
  ],
  adapters: [
    d(
      'stack string',
      'Undo the last edit first. Add another action and see which one you undo next.',
      `std::stack<std::string> history;
history.push("crop"); history.push("brighten");
while (!history.empty()) {
    std::cout << "Undo " << history.top() << std::endl;
    history.pop();
}`,
    ),
    d(
      'queue string visualize.hpp',
      'Customers send documents to a printer. A queue always serves the oldest waiting job.',
      `std::queue<std::string> jobs;
for (auto name : {"Report", "Photo"}) jobs.push(name);
while (!jobs.empty()) {
    viz::watch("Printing", jobs.front());
    std::cout << "Printing " << jobs.front() << std::endl;
    jobs.pop();
}`,
    ),
    d(
      'queue visualize.hpp',
      'Add jobs with different priorities. The default priority queue returns the largest priority first.',
      `std::priority_queue<int> jobs;
for (int urgency : {2,7,4}) jobs.push(urgency);
while (!jobs.empty()) {
    viz::watch("Dispatch priority", jobs.top());
    std::cout << "Dispatch priority " << jobs.top() << std::endl;
    jobs.pop();
}`,
    ),
  ],
  iterators: [
    d(
      'sstream iterator algorithm vector',
      'Read a stream once with an input iterator, write through a back inserter, then traverse the stored measurements again.',
      `std::istringstream input{"4 8 12"};
std::vector<int> values;
std::copy(std::istream_iterator<int>(input), {}, std::back_inserter(values));
for (int value : values) std::cout << value << ' ';`,
    ),
    d(
      'list vector iterator',
      'A list iterator can move back one position. A vector iterator can also jump directly by an offset.',
      `std::list<int> reminders{3,6,9};
std::vector<int> indexed{3,6,9};
auto last = std::prev(reminders.end());
std::cout << *last << ' ' << *(indexed.begin() + 1);`,
    ),
    original,
  ],
  algorithms: [
    d(
      'algorithm vector numeric iterator',
      'Sort the sales, find a specific value, transform the values, then add the transformed results.',
      `std::vector<int> sales{6,2,4};
std::ranges::sort(sales);
auto found = std::ranges::find(sales,4);
if (found != sales.end()) std::cout << "Found " << *found << std::endl;
else std::cout << "Missing sale" << std::endl;
std::vector<int> doubled;
std::ranges::transform(sales,std::back_inserter(doubled),[](int x){ return x * 2; });
std::cout << "Total " << std::accumulate(doubled.begin(),doubled.end(),0);`,
    ),
    d(
      'algorithm vector',
      'Change the threshold. In sorted sales, lower_bound finds the first value at least as large as the target.',
      `std::vector<int> sales{2,4,4,6,10};
int target = 5;
auto it = std::lower_bound(sales.begin(),sales.end(),target);
if (it == sales.end()) std::cout << "No qualifying sale";
else std::cout << "Index " << it-sales.begin() << ", value " << *it;`,
    ),
    d(
      'algorithm execution vector',
      'Each element can be doubled independently. The parallel policy permits parallel execution. The result is valid even if the implementation runs serially.',
      `std::vector<int> sales{2,4,8};
std::for_each(std::execution::par,sales.begin(),sales.end(),[](int& n){ n *= 2; });
for (int n : sales) std::cout << n << ' ';`,
      '',
      { native: true },
    ),
    original,
  ],
  deduction: [
    d(
      '',
      'Compare the copied coordinate with the reference after modifying the original.',
      `int x = 3;
auto copy = x;
auto& alias = x;
alias = 8;
std::cout << "Copy " << copy << ", original " << x;`,
    ),
    d(
      'type_traits',
      'Parentheses make the returned expression an lvalue. decltype(auto) preserves its reference type so the caller can edit the original.',
      `int x = 3;
coordinate(x) = 9;
std::cout << x << ", reference " << std::is_reference_v<decltype(coordinate(x))>;`,
      `decltype(auto) coordinate(int& x) { return (x); }`,
    ),
    original,
  ],
  lambdas: [
    d(
      '',
      'Two filters capture the same slider differently. Move the slider after constructing them and compare their outputs.',
      `int factor = 3;
auto remembered = [factor](int pixel) { return pixel * factor; };
auto live = [&factor](int pixel) { return pixel * factor; };
factor = 5;
std::cout << remembered(4) << ' ' << live(4);`,
    ),
    d(
      'memory utility',
      'Move filter settings into the closure. Its generic parameter accepts both integer and fractional brightness values.',
      `auto gain = std::make_unique<int>(3);
auto filter = [setting = std::move(gain)](auto pixel) { return pixel * *setting; };
std::cout << filter(4) << ' ' << filter(1.5);`,
    ),
    d(
      'functional',
      'Use one callable slot for a bound function and a lambda. Both expose the same input and output types.',
      `std::function<int(int)> filter = std::bind(add, std::placeholders::_1, 10);
std::cout << filter(4) << std::endl;
filter = [](int pixel) { return pixel * 2; };
std::cout << filter(4);`,
      `int add(int pixel, int offset) { return pixel + offset; }`,
    ),
  ],
  vocabulary: [
    d(
      'optional',
      'Erase the reading with reset to represent a missing sample. A real zero still counts as a measurement.',
      `std::optional<int> temperature = 0;
if (temperature) std::cout << "Measured " << *temperature << std::endl;
temperature.reset();
std::cout << (temperature.has_value() ? "Available" : "Missing");`,
    ),
    d(
      'variant',
      'Visit whichever type of reading is currently stored. Assign a count after the fractional measurement.',
      `std::variant<int,double> reading = 2.5;
auto print = [](auto item){ std::cout << item << std::endl; };
std::visit(print,reading);
reading = 4;
std::visit(print,reading);`,
    ),
    d(
      'any tuple string',
      'A tuple fixes the field types. An any value carries one runtime type, which a pointer-form cast can check.',
      `std::tuple<int,std::string> sensor{7,"roof"};
std::any measurement = 21.5;
auto [id,location] = sensor;
if (auto p = std::any_cast<double>(&measurement))
    std::cout << location << ' ' << id << " reads " << *p;`,
    ),
    original,
  ],
  exceptions: [
    original,
    d(
      'vector stdexcept',
      'Prepare an updated copy before committing it. Try valid and invalid amounts and compare the original after failure.',
      `std::vector<int> saved{10};
try {
    auto draft = saved;
    int amount = -3;
    if (amount < 0) throw std::invalid_argument("negative amount");
    draft.push_back(amount);
    saved.swap(draft);
} catch (const std::exception& e) { std::cout << e.what() << std::endl; }
std::cout << saved.size() << " saved entries";`,
    ),
    d(
      'type_traits',
      'Query whether relocating an edit is declared non-throwing. Remove noexcept and observe the trait.',
      `std::cout << std::boolalpha << std::is_nothrow_move_constructible_v<Edit>;`,
      `struct Edit { Edit(Edit&&) noexcept {} };`,
    ),
    d(
      'expected string',
      'Return a reason when a quantity is negative. Change the input to take the success path.',
      `auto parsed = check(-1);
if (parsed) std::cout << *parsed;
else std::cout << parsed.error();`,
      `std::expected<int,std::string> check(int quantity) {
    if (quantity < 0) return std::unexpected("Negative quantity");
    return quantity;
}`,
    ),
  ],
  utilities: [
    d(
      'filesystem chrono',
      'Join path components and convert the timeout into milliseconds without hand-written unit factors.',
      `auto report = std::filesystem::path{"reports"} / "daily.txt";
auto timeout = std::chrono::seconds{3};
std::cout << report.generic_string() << ", "
          << std::chrono::duration_cast<std::chrono::milliseconds>(timeout).count() << " ms";`,
    ),
    d(
      '',
      'Run the report calculation in a single file. The companion files show the same interface as an actual named module for a module-aware build.',
      `std::cout << reportTotal(6, 4);`,
      `int reportTotal(int a, int b) { return a + b; }`,
      {
        files: {
          'report.cppm': 'export module report;\nexport int reportTotal(int a, int b) { return a + b; }',
          'consumer.cpp': 'import report;\n#include <iostream>\nint main() { std::cout << reportTotal(6, 4); }',
          'CMakeLists.txt':
            'cmake_minimum_required(VERSION 3.28)\nproject(report_demo LANGUAGES CXX)\nadd_executable(report consumer.cpp)\ntarget_compile_features(report PRIVATE cxx_std_20)\ntarget_sources(report PRIVATE FILE_SET CXX_MODULES FILES report.cppm)',
        },
      },
    ),
    d(
      'array span format',
      'Select a pair of values with span and format their reading. The result is printed through the standard stream.',
      `std::array readings{2,7,9};
auto tail = std::span{readings}.last(2);
std::cout << std::format("Latest readings: {} and {}", tail[0], tail[1]);`,
    ),
    d(
      'version',
      'A deployment can feature-test its standard library before choosing a newer interface. This example reports the actual compiler mode and one feature macro.',
      `std::cout << "__cplusplus = " << __cplusplus << std::endl;
#ifdef __cpp_lib_expected
std::cout << "std::expected feature level " << __cpp_lib_expected;
#else
std::cout << "Use the compatibility path";
#endif`,
    ),
  ],
};
