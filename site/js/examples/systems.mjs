import { demo as d, original } from './format.mjs';

export default {
  threads: [
    original,
    d(
      'thread stop_token latch visualize.hpp',
      'The exporter finishes one tile, then checks its stop token. Two latches make the cancellation point reproducible. Remove request_stop to export all eight tiles.',
      `std::latch firstTile{1}, continueExport{1};
constexpr int totalTiles = 8;
int tiles = 0;
viz::watch("Total tiles", totalTiles);
std::jthread exporter([&](std::stop_token stop) {
    ++tiles;
    viz::watch("Tiles exported", tiles);
    firstTile.count_down();
    continueExport.wait();
    while (!stop.stop_requested() && tiles < totalTiles) {
        ++tiles;
        viz::watch("Tiles exported", tiles);
    }
});
firstTile.wait();
exporter.request_stop();
continueExport.count_down();
exporter.join();
std::cout << "Tiles exported: " << tiles;`,
      '',
      { threading: true, native: true },
    ),
    d(
      'thread functional visualize.hpp',
      'The worker receives a copy of each bound and borrows the original photo through std::ref. Change 1 and 3 in the thread call to give it a different part of the shared image.',
      `viz::Photo photo{10,20,30,40};
auto edit = [](viz::Photo& image, int first, int last) {
    auto job = image.worker("A", first, last);
    for (int i=first; i<last; ++i)
        job.change(i, [](int shade){ return shade + 30; });
};
std::thread worker(edit, std::ref(photo), 1, 3);
worker.join();
for (int pixel : photo.snapshot()) std::cout << pixel << ' ';`,
      '',
      { threading: true },
    ),
  ],
  'data-races': [
    d(
      'atomic',
      'Replay a possible interleaving with two explicit reads before either store. Each atomic access is valid, yet one logical increment is lost. Compare fetch_add.',
      `std::atomic<int> count{10};
int seenA = count.load();
int seenB = count.load();
count.store(seenA + 1); count.store(seenB + 1);
std::cout << "Split updates " << count.load() << std::endl;
count.store(10);
count.fetch_add(1); count.fetch_add(1);
std::cout << "Atomic increments " << count.load();`,
    ),
    original,
    d(
      'mutex chrono thread future',
      'While a worker holds the preview lock, the main thread can skip a timed attempt. A recursive mutex also lets its owner enter a nested operation.',
      `std::recursive_timed_mutex preview;
std::promise<void> locked, release;
auto finish = release.get_future();
std::thread worker([&] {
    std::lock_guard outer(preview);
    std::lock_guard nested(preview);
    locked.set_value();
    finish.wait();
});
locked.get_future().wait();
if (preview.try_lock_for(std::chrono::milliseconds(2))) preview.unlock();
else std::cout << "Preview busy; continue editing";
release.set_value();
worker.join();`,
      '',
      { threading: true },
    ),
    d(
      'mutex shared_mutex',
      'Read with shared ownership, then acquire an exclusive lock to update the catalogue. Release the read lock before writing.',
      `std::shared_mutex gate;
int stock = 3;
{ std::shared_lock reader(gate); std::cout << "Before " << stock << std::endl; }
{ std::unique_lock writer(gate); ++stock; }
{ std::shared_lock reader(gate); std::cout << "After " << stock; }`,
      '',
      { threading: true },
    ),
  ],
  locks: [
    d(
      'mutex',
      'The guard releases the booking lock when its scope ends, including on an early return.',
      `std::mutex gate;
int seats = 1;
auto book = [&] {
    std::lock_guard guard(gate);
    if (seats == 0) return false;
    --seats;
    return true;
};
std::cout << book() << ' ' << book();`,
      '',
      { threading: true },
    ),
    d(
      'mutex',
      'A unique_lock can release early. Copy the seat count while protected, then format the receipt after unlocking.',
      `std::mutex gate;
int seats = 5;
std::unique_lock booking(gate);
int receipt = --seats;
booking.unlock();
std::cout << "Remaining " << receipt << ", holding lock " << booking.owns_lock();`,
      '',
      { threading: true },
    ),
    original,
    d(
      'mutex thread',
      'Two workers ask for the fares. call_once runs initialization once, whichever thread arrives first.',
      `std::once_flag fares;
int loads = 0;
auto request = [&] { std::call_once(fares, [&]{ ++loads; }); };
std::thread a(request), b(request);
a.join(); b.join();
std::cout << "Fare table loaded " << loads << " time";`,
      '',
      { threading: true },
    ),
  ],
  communication: [
    original,
    d(
      'semaphore',
      'A one-slot decoder lets the first job acquire a permit. Releasing it makes another decode possible.',
      `std::binary_semaphore decoder{1};
decoder.acquire();
std::cout << "First image decoding" << std::endl;
decoder.release();
decoder.acquire();
std::cout << "Next image decoding";
decoder.release();`,
      '',
      { threading: true },
    ),
    d(
      'thread barrier latch array',
      'Both workers fill one tile before the barrier opens. The latch tells main that both workers have reached the final stage.',
      `std::array<int,2> tiles{};
std::barrier together{2};
std::latch finished{2};
auto fill = [&](int i) {
    tiles[i] = (i + 1) * 10;
    together.arrive_and_wait();
    finished.count_down();
};
std::thread a(fill,0), b(fill,1);
finished.wait();
a.join(); b.join();
std::cout << tiles[0] << ' ' << tiles[1];`,
      '',
      { threading: true },
    ),
  ],
  async: [
    d(
      'future chrono',
      'A deferred task starts when its result is requested. Change deferred to async and compare the reported status.',
      `auto cover = std::async(std::launch::deferred, []{ return 42; });
auto status = cover.wait_for(std::chrono::seconds(0));
std::cout << "Deferred " << (status == std::future_status::deferred) << std::endl;
std::cout << "Cover " << cover.get();`,
      '',
      { threading: true },
    ),
    d(
      'future',
      'A shared future lets a thumbnail and a full-screen preview retrieve the same result.',
      `std::promise<int> render;
auto thumbnail = render.get_future().share();
auto fullScreen = thumbnail;
render.set_value(42);
std::cout << thumbnail.get() << ' ' << fullScreen.get();`,
      '',
      { threading: true },
    ),
    d(
      'future',
      'Calling the packaged task fills its future. A separate promise can be fulfilled later by a callback.',
      `std::packaged_task<int(int)> task([](int pixels){ return pixels * 2; });
auto processed = task.get_future();
task(4);
std::promise<int> callback;
auto notification = callback.get_future();
callback.set_value(processed.get());
std::cout << "Callback delivered " << notification.get();`,
      '',
      { threading: true },
    ),
  ],
  atomics: [
    d(
      'atomic',
      'A failed comparison replaces expected with the current value. The loop retries using that observation.',
      `std::atomic<int> next{5};
int observed = 0;
while (!next.compare_exchange_weak(observed, observed + 1))
    std::cout << "Retry from " << observed << std::endl;
std::cout << "Reserved " << observed << ", next " << next.load();`,
    ),
    original,
    d(
      'atomic',
      'Simulate a slot changing from A to B and back. A value-only comparison succeeds. A generation counter can distinguish the two visits to A.',
      `std::atomic<int> slot{1};
int earlier = slot.load();
slot.store(2); slot.store(1);
std::cout << "Observed A again: " << slot.compare_exchange_strong(earlier,3) << std::endl;
std::atomic<unsigned> tagged{0x0101}; // generation 1, slot A
unsigned old = tagged.load();
tagged.store(0x0202); tagged.store(0x0301);
std::cout << "Same generation: " << tagged.compare_exchange_strong(old,0x0403);`,
    ),
    d(
      'atomic array cstdint',
      'Compare the spacing of adjacent counters. A 64-byte boundary models one common cache-line size. Performance needs a separate measurement on the target machine.',
      `std::array<std::atomic<int>,2> packed{};
std::array<Padded,2> apart{};
std::cout << "Packed stride " << sizeof(packed[0]) << " bytes" << std::endl;
std::cout << "Padded stride " << sizeof(apart[0]) << " bytes";`,
      `struct alignas(64) Padded { std::atomic<int> value{0}; };`,
    ),
  ],
  coroutines: [
    d(
      'coroutine',
      'Follow a generator through a yielded reading, an explicit suspension, a second reading and completion. Each resume advances the same saved frame.',
      `auto parser = readings();
while (!parser.h.done()) {
    parser.h.resume();
    if (parser.h.promise().fresh) {
        std::cout << parser.h.promise().value << std::endl;
        parser.h.promise().fresh = false;
    }
}`,
      `struct Readings {
    struct promise_type {
        int value = 0; bool fresh = false;
        Readings get_return_object() { return {std::coroutine_handle<promise_type>::from_promise(*this)}; }
        std::suspend_always initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        std::suspend_always yield_value(int n) { value = n; fresh = true; return {}; }
        void return_void() {} void unhandled_exception() { std::terminate(); }
    };
    std::coroutine_handle<promise_type> h;
    ~Readings() { h.destroy(); }
};
Readings readings() { co_yield 7; co_await std::suspend_always{}; co_yield 9; co_return; }`,
    ),
    d(
      'coroutine',
      'The promise receives the integer from co_return. The caller reads the stored result before destroying the completed frame.',
      `auto task = parse();
std::cout << "Parsed " << task.h.promise().value;`,
      `struct Task {
    struct promise_type {
        int value = 0;
        Task get_return_object() { return {std::coroutine_handle<promise_type>::from_promise(*this)}; }
        std::suspend_never initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        void return_value(int n) { value = n; }
        void unhandled_exception() { std::terminate(); }
    };
    std::coroutine_handle<promise_type> h;
    ~Task() { h.destroy(); }
};
Task parse() { co_return 42; }`,
    ),
    original,
  ],
  'build-systems': [
    d(
      '',
      'Run the application here. The companion CMakeLists.txt creates an executable target from precisely this main.cpp.',
      `std::cout << "Route planner ready";`,
      '',
      {
        files: {
          'CMakeLists.txt':
            'cmake_minimum_required(VERSION 3.20)\nproject(route LANGUAGES CXX)\nadd_executable(route main.cpp)\ntarget_compile_features(route PRIVATE cxx_std_20)',
        },
      },
    ),
    d(
      '',
      'Change the fare here and run again. In a local project, Make tracks which object file depends on main.cpp. Ninja tracks the same dependency with a build edge.',
      `int fare = 8;
std::cout << "Updated fare " << fare;`,
      '',
      {
        files: {
          Makefile:
            'route: main.o\n\tc++ main.o -o route\nmain.o: main.cpp\n\tc++ -std=c++20 -c main.cpp -o main.o',
          'build.ninja':
            'rule compile\n  command = c++ -std=c++20 -c $in -o $out\nrule link\n  command = c++ $in -o $out\nbuild main.o: compile main.cpp\nbuild route: link main.o',
        },
      },
    ),
    d(
      '',
      'Run the calculation in one file. The companion project splits the function into a library. Configure BUILD_SHARED_LIBS as ON or OFF to select shared or static delivery.',
      `std::cout << "Fare " << fare(3);`,
      `int fare(int zones) { return zones * 2; }`,
      {
        files: {
          'fare.cpp': 'int fare(int zones) { return zones * 2; }',
          'app.cpp': '#include <iostream>\nint fare(int);\nint main() { std::cout << fare(3); }',
          'CMakeLists.txt':
            'cmake_minimum_required(VERSION 3.20)\nproject(fares LANGUAGES CXX)\nadd_library(fares fare.cpp)\nadd_executable(app app.cpp)\ntarget_link_libraries(app PRIVATE fares)',
        },
      },
    ),
  ],
  debugging: [
    d(
      'array',
      'Change the wanted value. With a native debug build you can break in findItem and inspect i in GDB or LLDB on each loop iteration.',
      `std::array items{12,24,36};
std::cout << "Index " << findItem(items,24);`,
      `int findItem(const std::array<int,3>& items, int wanted) {
    for (int i = 0; i < 3; ++i) if (items[i] == wanted) return i;
    return -1;
}`,
      {
        files: {
          'Debugger commands':
            'c++ -g -O0 main.cpp -o lookup\ngdb ./lookup\n  break findItem\n  run\n  next\n  info locals\n\nlldb ./lookup\n  breakpoint set --name findItem\n  run\n  frame variable',
        },
      },
    ),
    d(
      'array optional',
      'Try indices 2 and 3. The guard keeps this example defined. A local instrumentation build adds checks for invalid memory access and certain undefined operations.',
      `std::array data{10,20,30};
int index = 3;
std::optional<int> item;
if (index >= 0 && index < int(data.size())) item = data[index];
if (item) std::cout << *item;
else std::cout << "Index rejected";`,
      '',
      { files: { 'Local diagnostics': 'clang++ -g -fsanitize=address,undefined main.cpp -o checked\n./checked' } },
    ),
    d(
      'thread mutex',
      'Both worker updates use the same mutex. Compile this example locally with ThreadSanitizer or run a debug build under Helgrind to inspect synchronization.',
      `std::mutex lock;
int jobs = 0;
auto save = [&]{ std::lock_guard guard(lock); ++jobs; };
std::thread a(save), b(save); a.join(); b.join();
std::cout << "Jobs " << jobs;`,
      '',
      {
        threading: true,
        files: {
          'Local diagnostics':
            'clang++ -g -fsanitize=thread -pthread main.cpp -o checked\n./checked\n\nc++ -g -pthread main.cpp -o jobs\nvalgrind --tool=helgrind ./jobs',
        },
      },
    ),
  ],
  performance: [
    original,
    d(
      'array',
      'Count how often the decision changes as readings arrive. Reorder the same values to see why data order can affect predictability. This count is a proxy, not a hardware measurement.',
      `std::array readings{1,1,1,0,0,0};
int changes = 0;
for (unsigned i = 1; i < readings.size(); ++i)
    changes += (readings[i] > 0) != (readings[i-1] > 0);
std::cout << "Branch direction changes " << changes;`,
    ),
    d(
      'numeric array',
      'Run a checksum with an observable result. The companion commands build two native versions of exactly the same program for comparison.',
      `std::array<int,5> samples{3,1,4,1,5};
std::cout << std::accumulate(samples.begin(),samples.end(),0);`,
      '',
      {
        files: {
          'Compare builds':
            'c++ -O0 -g main.cpp -o baseline\nc++ -O2 -g main.cpp -o optimized\n./baseline\n./optimized\n# Compare timings with a representative larger workload.',
        },
      },
    ),
    d(
      'vector numeric',
      'Profile the real call path locally with a larger workload. Each sampled stack attributes work to the active function and its callers.',
      `std::vector<int> values(10000,3);
std::cout << "Total " << render(values);`,
      `int sumPixels(const std::vector<int>& v) { return std::accumulate(v.begin(),v.end(),0); }
int render(const std::vector<int>& frame) { return sumPixels(frame); }`,
      {
        files: {
          'Profile locally':
            'c++ -O2 -g -fno-omit-frame-pointer main.cpp -o render\nperf record -g ./render\nperf report',
        },
      },
    ),
  ],
};
