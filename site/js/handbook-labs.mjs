import { chapter, lesson } from './curriculum-format.mjs';
import { demo } from './examples/format.mjs';

// Worked applications adapted from chapters 25, 32 and 33 of CPP-Notes.
const labs = [
  {
    id: 'input-records',
    title: 'Reading and Validating Records',
    scenario: 'Importing a station timetable',
    setup:
      'A station receives a timetable as text. A misspelled platform number should produce a useful error while leaving the previous timetable intact.',
    question: 'Why check both the conversion error and the end pointer when reading a platform number?',
    answer:
      'A conversion may successfully read only a prefix. Checking the error, full consumption and the allowed range rejects incomplete or invalid platform numbers.',
    items: [
      [
        'Parsing with from_chars',
        'Read a number directly from a character range. Check the error code and the first unconsumed character before accepting a field.',
        'Reject a mistyped platform before publishing the timetable.',
        [
          ['Read field', '12x', 'The input is three characters long.'],
          ['Convert prefix', '12', 'Conversion succeeds for the first two digits.'],
          [
            'Check remainder',
            'x → rejected',
            'Requiring the end pointer to reach the end of the input catches the trailing letter.',
          ],
        ],
        demo(
          'charconv string_view',
          'Change 12x to 12, an empty string or a very large number. Full consumption and range checks protect the import.',
          `std::string_view field = "12x";
int platform = 0;
auto end = field.data() + field.size();
auto [next, error] = std::from_chars(field.data(), end, platform);
if (error == std::errc{} && next == end && platform > 0) std::cout << "Platform " << platform;
else std::cout << "Invalid platform field";`,
        ),
      ],
      [
        'Stream state and line input',
        'Read a full record, split it into fields, and handle a missing delimiter before updating the timetable.',
        'Preserve spaces in station names and report malformed rows.',
        [
          ['Read row', 'Central Park,6', 'Line input preserves the space in Central Park.'],
          ['Find delimiter', 'comma', 'The comma separates the station and its platform.'],
          ['Use fields', 'Central Park · 6', 'The importer can now validate the platform separately.'],
        ],
        demo(
          'sstream string',
          'Remove the comma from the first row. The importer reports an invalid row and continues with the next one.',
          `std::istringstream file{"Central Park,6\\nNorth Gate,2"};
std::string row;
while (std::getline(file,row)) {
    auto comma = row.find(',');
    if (comma == std::string::npos) { std::cout << "Missing comma" << std::endl; continue; }
    std::cout << row.substr(0,comma) << " / " << row.substr(comma+1) << std::endl;
}`,
        ),
      ],
      [
        'Versioned serialization',
        'Write a defined field order and version so an updated reader can recognize the format. Object padding and pointers are unsuitable file formats.',
        'Read a saved timetable after the application is upgraded.',
        [
          ['Write record', '1 42 6', 'The first field is a format version, followed by a route and platform.'],
          ['Read version', 'version 1', 'The reader checks the format before interpreting the remaining fields.'],
          [
            'Restore',
            'route 42, platform 6',
            'The reader reconstructs values independent of the in-memory object layout.',
          ],
        ],
        demo(
          'sstream',
          'Change the version from 1 to 2. The reader rejects a format it does not understand.',
          `std::istringstream record{"1 42 6"};
int version = 0, route = 0, platform = 0;
if (record >> version && version == 1 && record >> route >> platform)
    std::cout << "Route " << route << ", platform " << platform;
else std::cout << "Unknown or incomplete record";`,
        ),
      ],
    ],
  },
  {
    id: 'inventory-service',
    title: 'Inventory Service Design',
    scenario: 'Reserving the last seat',
    setup:
      'Two customers want the last seat. A reservation service has to reject invalid requests, protect the remaining stock, and explain a failed booking to its caller.',
    question: 'Can a safe read followed by a safe write prevent two callers from selling the same last seat?',
    answer:
      'Both callers could read the same available count. Protect the check and decrement as one operation using a shared lock or a conditional database update.',
    items: [
      [
        'Domain invariants',
        'An invariant describes a condition that every public operation preserves. A booking must keep stock nonnegative, including on error.',
        'Reject a request without changing seats already promised to another customer.',
        [
          ['Start', '2 seats', 'The seat bucket starts with two seats available.'],
          ['Request', 'reserve 3', 'The request exceeds available stock.'],
          ['Reject', '2 remain', 'Validate first so a rejected request leaves the bucket unchanged.'],
        ],
        demo(
          '',
          'Change 3 to 1. The same operation then accepts the booking and subtracts one seat.',
          `Stock train{2};
std::cout << "Accepted " << train.reserve(3) << ", seats left " << train.remaining();`,
          `class Stock {
    int seats;
public:
    explicit Stock(int initial) : seats(initial > 0 ? initial : 0) {}
    bool reserve(int n) { if (n <= 0 || n > seats) return false; seats -= n; return true; }
    int remaining() const { return seats; }
};`,
        ),
      ],
      [
        'Atomic reservation',
        'A check and decrement form one transaction from the customer’s point of view. Use the same mutex across both operations in this in-memory example.',
        'Ensure only one customer receives the last available seat.',
        [
          ['Arrive', 'A and B', 'Both customers request the same remaining seat.'],
          ['Reserve', '1 → 0', 'One caller enters the protected operation first.'],
          ['Check again', 'sold out', 'The next caller checks the updated count while holding the same lock.'],
        ],
        demo(
          'mutex thread atomic',
          'Change seats from one to two and rerun. Both callers may then succeed.',
          `std::mutex gate;
int seats = 1;
std::atomic<int> sold{0};
auto reserve = [&] {
    std::lock_guard guard(gate);
    if (seats > 0) { --seats; ++sold; }
};
std::thread a(reserve), b(reserve);
a.join(); b.join();
std::cout << "Bookings " << sold.load() << ", remaining " << seats;`,
          '',
          { threading: true },
        ),
      ],
      [
        'Repository boundary and test doubles',
        'A service can receive a storage implementation as a dependency. A fake can produce a predictable failure while exercising the same service code.',
        'Check the customer-facing response to sold-out inventory without running a database.',
        [
          ['Inject', 'fake repository', 'The service borrows a repository whose lifetime spans the call.'],
          ['Reserve', 'returns false', 'The test double simulates an unavailable seat.'],
          ['Respond', 'Sold out', 'The same booking service translates the result for the customer.'],
        ],
        demo(
          'string_view',
          'Make the fake return true. The service will show the success response through the same interface.',
          `FakeStock fake;
std::cout << book(fake);`,
          `struct Inventory { virtual bool takeSeat() = 0; virtual ~Inventory() = default; };
struct FakeStock : Inventory { bool takeSeat() override { return false; } };
std::string_view book(Inventory& inventory) { return inventory.takeSeat() ? "Booked" : "Sold out"; }`,
        ),
      ],
    ],
  },
  {
    id: 'interview-algorithms',
    title: 'Algorithm Interview Drills',
    scenario: 'Finding routes and keeping recent maps ready',
    setup:
      'A route planner searches sorted departures, counts transfers, and caches recently opened maps. Each task calls for a different data structure and a different correctness argument.',
    question: 'Why does breadth-first search find the fewest stops on an unweighted route map?',
    answer:
      'A FIFO queue processes vertices in nondecreasing distance from the start. Each neighbor first discovered from distance d receives distance d + 1. Mark it discovered when enqueuing so duplicates cannot overwrite that first distance.',
    items: [
      [
        'Binary search on a half-open interval',
        'Maintain a sorted search range [first,last). A comparison discards at least half of the remaining candidates until the interval is empty.',
        'Find the first departure at or after a requested time.',
        [
          ['Open timetable', '8, 10, 14, 18', 'A passenger wants a departure at or after 12.'],
          ['Compare midpoint', '14 ≥ 12', 'Keep index 2 as a possible answer and search its left half.'],
          [
            'Narrow to result',
            '14',
            'The departure at 10 is too early. The first qualifying departure is at index 2.',
          ],
        ],
        demo(
          'array',
          'Change target to 7, 12 or 20. The final bound can point one past the last departure.',
          `std::array departures{8,10,14,18};
int target = 12, first = 0, last = departures.size();
while (first < last) {
    int mid = first + (last-first)/2;
    std::cout << "Check " << departures[mid] << std::endl;
    if (departures[mid] < target) first = mid + 1; else last = mid;
}
if (first < int(departures.size())) std::cout << "Depart at " << departures[first];
else std::cout << "No later departure";`,
        ),
      ],
      [
        'Breadth-first search',
        'A FIFO frontier explores an unweighted network one distance layer at a time. Mark each stop when enqueuing it. With adjacency lists the work is O(V + E).',
        'Find the fewest hops to each reachable station, including when two routes reach the same stop.',
        [
          ['Start', 'A · 0 stops', 'Start at A with all other distances unknown.'],
          ['Expand A', 'B, C · 1 stop', 'Both neighbors enter the queue and acquire distance one.'],
          ['Reach D', 'D · 2 stops', 'B discovers D. When C sees D again, its distance is already set.'],
        ],
        demo(
          'vector queue',
          'Add an edge from A directly to D and run again. Its shortest distance falls from two to one.',
          `std::vector<std::vector<int>> routes{{1,2},{3},{3},{}};
std::vector<int> distance(routes.size(),-1);
std::queue<int> frontier;
distance[0] = 0; frontier.push(0);
while (!frontier.empty()) {
    int stop = frontier.front(); frontier.pop();
    std::cout << char('A'+stop) << " at " << distance[stop] << std::endl;
    for (int next : routes.at(stop)) if (distance.at(next) == -1) {
        distance[next] = distance[stop] + 1;
        frontier.push(next);
    }
}`,
        ),
      ],
      [
        'Least recently used cache',
        'A list records recency. A hash map indexes the list nodes. Hits move a node to the front and full-cache inserts evict the back.',
        'Keep frequently reopened maps handy without storing every route forever.',
        [
          ['Fill cache', 'A, B', 'The cache holds only two maps. B was opened most recently.'],
          ['Open A again', 'A becomes newest', 'The existing A node moves to the front.'],
          ['Load C', 'evict B', 'B is now the least recently used. C enters, leaving C and A.'],
        ],
        demo(
          'list unordered_map string',
          'Change the request sequence or capacity. The list prints most-recent first after each request.',
          `using Map = std::string;
std::list<Map> recent;
std::unordered_map<Map,std::list<Map>::iterator> index;
std::size_t capacity = 2;
for (Map map : {"A","B","A","C"}) {
    auto found = index.find(map);
    if (found != index.end()) recent.splice(recent.begin(), recent, found->second);
    else {
        recent.push_front(map); index[map] = recent.begin();
        if (recent.size() > capacity) { index.erase(recent.back()); recent.pop_back(); }
    }
    std::cout << "Open " << map << ": ";
    for (const auto& item : recent) std::cout << item << ' ';
    std::cout << std::endl;
}`,
        ),
      ],
    ],
  },
];

export const handbookExamples = {};
export const handbookStories = {};
export const handbookPurposes = {};
export const handbookBoards = {};
const lessons = labs.map((lab) => {
  const { id, items } = lab;
  handbookExamples[id] = items.map((item, i) => (i ? item[4] : null));
  handbookStories[id] = {
    title: lab.scenario,
    setup: lab.setup,
    programNote: items[0][4].note,
    scenes: items.map(([title, , , steps]) => ({ title, steps })),
  };
  handbookPurposes[id] = items.map((item) => item[2]);
  handbookBoards[id] = items.map(([, , , steps]) => ({
    regions: steps.map(([name]) => name),
    frames: steps.map((_, i) => steps.map(([, value], n) => (n <= i ? [value] : []))),
  }));
  return lesson(
    id,
    lab.title,
    lab.setup,
    items.map(([title, why]) => [title, why]),
    items[0][3].map(([name]) => name),
    items[0][4].code,
    lab.question,
    lab.answer,
  );
});
export const handbookChapter = chapter(
  'applied-cpp',
  'Applied C++ from CPP-Notes',
  'Import records, protect an inventory invariant and solve three classic interview problems.',
  'Intermediate',
  'book',
  lessons,
);
