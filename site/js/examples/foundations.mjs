import { demo as d, original } from './format.mjs';

export default {
  compilation: [
    original,
    d(
      '',
      'Change km and predict the arithmetic. A compiler translates the expression and the assembler encodes its instructions.',
      `int km = 7;
std::cout << km * 2 << " minutes";`,
    ),
    d(
      '',
      'The declaration lets the caller type-check a call. In a project, the definition can live in a separately compiled file. Change the body and run again.',
      `std::cout << routeMinutes(6) << " minutes";`,
      `int distanceInMinutes(int km);
int routeMinutes(int km) { return distanceInMinutes(km); }
int distanceInMinutes(int km) { return 2 * km; }`,
    ),
    d(
      '',
      'A declaration may repeat. An ordinary function needs one definition for the calls that use it. Uncomment the second definition to see the compiler diagnose it in this file.',
      `std::cout << distanceKm();`,
      `int distanceKm();
int distanceKm();
int distanceKm() { return 8; }
// int distanceKm() { return 9; }`,
    ),
  ],
  variables: [
    d(
      'string',
      'A thermostat keeps a fractional reading, an integer setting and a yes/no switch. Change one setting and inspect the result.',
      `double reading = 21.5;
unsigned setPoint = 22;
bool heating = reading < setPoint;
std::cout << reading << " C, heating " << std::boolalpha << heating;`,
    ),
    d(
      'cstdint',
      'Two small integers promote before addition. Compare the sum with the value after narrowing back to eight bits.',
      `std::uint8_t a = 200, b = 100;
auto sum = a + b;
std::cout << "Operand bytes " << sizeof(a) << ", sum bytes " << sizeof(sum)
          << ", total " << sum << ", stored " << int(std::uint8_t(sum));`,
    ),
    d(
      '',
      'Use static_cast to preserve the fractional average. The const view below points at an originally mutable object, so removing that view’s const qualification can legally update it.',
      `int total = 43;
std::cout << static_cast<double>(total) / 2 << std::endl;
const int& display = total;
int& calibration = const_cast<int&>(display);
++calibration;
std::cout << "Recalibrated total " << total;`,
    ),
    d(
      'cstddef',
      'Inspect an object’s byte representation and ask a base pointer whether it actually refers to a temperature sensor.',
      `Sensor sensor;
Device* device = &sensor;
auto bytes = reinterpret_cast<const unsigned char*>(&sensor.reading);
std::cout << "First representation byte " << unsigned(bytes[0]) << std::endl;
if (auto* known = dynamic_cast<Sensor*>(device)) std::cout << known->reading << " C";`,
      `struct Device { virtual ~Device() = default; };
struct Sensor : Device { int reading = 22; };`,
    ),
  ],
  operators: [
    d(
      '',
      'Change the delay until the time window expires.',
      `int seconds = 10, delay = 3;
int remaining = seconds - delay;
std::cout << remaining << " seconds, open " << std::boolalpha << (remaining > 0);`,
    ),
    d(
      '',
      'Set online to false. Short-circuit evaluation skips the badge lookup and the ternary chooses the display text.',
      `bool online = true;
auto checkBadge = [] { std::cout << "Checking badge" << std::endl; return true; };
std::cout << (online && checkBadge() ? "Welcome" : "Offline or denied");`,
    ),
    original,
    d(
      '',
      'Equality binds more tightly than bitwise AND. Compare the two groupings for a badge with bit 2 set.',
      `unsigned flags = 4, mask = 4;
std::cout << "Intended: " << ((flags & mask) != 0) << std::endl;
std::cout << "Different grouping: " << (flags & (mask != 0));`,
    ),
  ],
  'control-flow': [
    d(
      '',
      'Change the scanner event or the measured weight. Each event goes to one branch.',
      `char event = 'p';
int weight = 4;
switch (event) {
case 'p':
    if (weight > 0) std::cout << "Parcel accepted";
    else std::cout << "Weigh again";
    break;
case 'q': std::cout << "Close scanner"; break;
default: std::cout << "Unknown event";
}`,
    ),
    d(
      '',
      'Change parcels to zero. A while loop tests before work, a do loop enters once, and a for loop counts the labels.',
      `int parcels = 2, waiting = parcels;
while (waiting > 0) { std::cout << "Scan " << waiting << std::endl; --waiting; }
int prompts = 0;
do { ++prompts; } while (prompts < parcels);
for (int i = 0; i < parcels; ++i) std::cout << "Label " << i << std::endl;
std::cout << prompts << " prompts";`,
    ),
    d(
      'array visualize.hpp',
      'Add another parcel to the initializer. The range-based loop visits it without changing a bound.',
      `std::array weights{2, 4, 8};
int total = 0;
for (int kg : weights) {
    viz::watch("Weighed parcel", kg);
    total += kg;
    std::cout << "Scanned " << kg << ", total " << total << std::endl;
}`,
    ),
    original,
  ],
  functions: [
    d(
      '',
      'Read the declaration as a contract. Change the price per seat in the definition to change every call.',
      `std::cout << checkout(3) << " credits";`,
      `int price(int seats);
int checkout(int seats) { return price(seats); }
int price(int seats) { return seats * 20; }`,
    ),
    d(
      '',
      'The value parameter changes a copy. The reference parameter updates the original number of seats.',
      `int seats = 3;
addCopy(seats);
std::cout << "After copy " << seats << std::endl;
addSeat(seats);
std::cout << "After reference " << seats;`,
      `void addCopy(int seats) { ++seats; }
void addSeat(int& seats) { ++seats; }`,
    ),
    d(
      'string_view',
      'Try an integer seat count, a discount, or a named pass. The argument types select the overload.',
      `std::cout << fare(3) << ' ' << fare(3, 5) << ' ' << fare("day pass");`,
      `int fare(int seats, int discount = 0) { return seats * 20 - discount; }
int fare(std::string_view pass) { return pass == "day pass" ? 12 : 20; }`,
    ),
    original,
  ],
  arrays: [
    original,
    d(
      'string string_view',
      'A view borrows the station name. Editing a character in place is visible through the view while the owner is alive.',
      `std::string station = "Central Station";
std::string_view sign{station.data(), 7};
std::cout << sign << std::endl;
station[0] = 'V';
std::cout << sign;`,
    ),
    d(
      '',
      'Group the seat number and its typed status in one reservation. Change the status to see what appears on the ticket.',
      `Reservation seat{12, State::reserved};
std::cout << "Seat " << seat.number << (seat.state == State::reserved ? " reserved" : " free");`,
      `enum class State { free, reserved };
struct Reservation { int number; State state; };`,
    ),
    d(
      '',
      'The same short name can represent different codes in two services. Each qualifier selects its own value.',
      `std::cout << rail::code << " / " << billing::code;`,
      `namespace rail { constexpr int code = 12; }
namespace billing { constexpr int code = 470; }`,
    ),
  ],
  'memory-layout': [
    original,
    d(
      '',
      'Enter a resize call and return to its caller. Each invocation keeps its own width parameter.',
      `int width = 1600;
std::cout << resize(width) << " in preview; " << width << " in original";`,
      `int resize(int width) {
    width /= 2;
    return width;
}`,
    ),
    d(
      'memory vector',
      'A loading function returns an owning pointer. The heap buffer stays alive when the function returns.',
      `auto pixels = loadPhoto();
std::cout << pixels->size() << " pixels; first " << pixels->at(0);`,
      `auto loadPhoto() {
    return std::make_unique<std::vector<int>>(4, 80);
}`,
    ),
  ],
  pointers: [
    d(
      '',
      'An optional pointer can be empty. Point it at the measurement, then write through it.',
      `int reading = 19;
int* sensor = nullptr;
if (!sensor) std::cout << "No sensor" << std::endl;
sensor = &reading;
*sensor = 22;
std::cout << "Updated reading " << reading;`,
    ),
    original,
    d(
      'memory',
      'An observer can outlive its target. Use a weak handle to check for expiry before trying to read the object.',
      `auto owner = std::make_shared<int>(24);
std::weak_ptr<int> observer = owner;
if (auto value = observer.lock()) std::cout << *value << std::endl;
owner.reset();
std::cout << (observer.expired() ? "Sample expired" : "Sample available");`,
    ),
    d(
      '',
      'A reference binds to one required sensor. A pointer can be redirected to a different sensor.',
      `int left = 10, right = 20;
int& required = left;
int* selected = &left;
selected = &right;
required += 1;
*selected += 5;
std::cout << left << ' ' << right;`,
    ),
  ],
  allocation: [
    d(
      '',
      'Construct three tiles in a dynamic array and release the entire allocation with the matching array delete.',
      `int* tiles = new int[3]{4, 8, 12};
std::cout << "Last tile " << tiles[2];
delete[] tiles;`,
    ),
    d(
      'memory',
      'Move ownership of the resource once. When the new owner leaves scope, the destructor runs once. Change the scope to see when it closes.',
      `auto first = std::make_unique<Tile>();
auto second = std::move(first);
std::cout << "First owns tile: " << std::boolalpha << bool(first) << std::endl;`,
      `struct Tile { ~Tile() { std::cout << "Tile released"; } };`,
    ),
    d(
      'cstddef memory new',
      'Create an object in an aligned slot, destroy it, then reuse that same storage for another tile.',
      `alignas(Tile) std::byte slot[sizeof(Tile)];
auto* first = new (slot) Tile{12};
std::cout << first->id << std::endl;
std::destroy_at(first);
auto* next = new (slot) Tile{19};
std::cout << next->id;
std::destroy_at(next);`,
      `struct Tile { int id; };`,
    ),
  ],
  raii: [
    original,
    d(
      'stdexcept',
      'Watch the second resource close before the first when an exception unwinds their scopes.',
      `try {
    Guard microphone{"microphone"};
    Guard file{"file"};
    throw std::runtime_error("recording stopped");
} catch (const std::exception& e) { std::cout << e.what(); }`,
      `struct Guard {
    const char* name;
    ~Guard() { std::cout << "Close " << name << std::endl; }
};`,
    ),
    d(
      'memory vector',
      'The recording owns its samples through its members. Destroying the recording releases both owners automatically.',
      `Recording clip;
clip.samples.push_back(42);
std::cout << *clip.rate << " Hz, first sample " << clip.samples.front();`,
      `struct Recording {
    std::unique_ptr<int> rate = std::make_unique<int>(48000);
    std::vector<int> samples;
};`,
    ),
  ],
  'smart-pointers': [
    d(
      'memory',
      'Transfer the downloaded image to a preview. The moved-from unique pointer is empty.',
      `auto download = std::make_unique<int>(128);
auto preview = std::move(download);
std::cout << "Download owns " << bool(download) << ", preview brightness " << *preview;`,
    ),
    d(
      'memory',
      'Open another view of the same photo and watch the number of owners change at the scope boundary.',
      `auto thumbnail = std::make_shared<int>(80);
std::cout << thumbnail.use_count() << std::endl;
{
    auto fullScreen = thumbnail;
    std::cout << fullScreen.use_count() << std::endl;
}
std::cout << thumbnail.use_count();`,
    ),
    original,
  ],
  allocators: [
    original,
    d(
      'memory_resource vector array cstddef',
      'Route a vector to a fixed buffer. A null upstream resource makes exhaustion observable as a failed allocation.',
      `alignas(std::max_align_t) std::array<std::byte, 128> bytes{};
std::pmr::monotonic_buffer_resource pool(bytes.data(), bytes.size(), std::pmr::null_memory_resource());
std::pmr::vector<int> samples(&pool);
samples.reserve(8);
samples.push_back(42);
std::cout << samples.front();`,
    ),
    d(
      'memory_resource vector',
      'Allocate scratch values for one frame. Destroy all users before reclaiming the entire arena for the next frame.',
      `std::pmr::monotonic_buffer_resource arena;
for (int frame = 1; frame <= 2; ++frame) {
    {
        std::pmr::vector<int> scratch(&arena);
        scratch.assign(8, frame);
        std::cout << "Frame " << scratch.front() << std::endl;
    }
    arena.release();
}`,
    ),
  ],
};
