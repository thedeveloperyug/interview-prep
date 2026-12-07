import { osBoards } from '../os-curriculum.mjs';
import { handbookBoards } from '../handbook-labs.mjs';
// Each row names the regions in a worked example. The following snapshots show
// their contents at each narrated step. Semicolons separate items in one region.
const board = (regions, ...frames) => ({
  regions: regions.split('|'),
  frames: frames.map(frame => frame.split('|').map(region => region ? region.split(';') : [])),
});

export const boards = {
  ...handbookBoards,
  ...osBoards,
  compilation: [
    board('screen.cpp|Headers|Translation unit', 'include map.hpp|map.hpp|', 'include map.hpp|guard: defined|map declaration', 'screen body|guard: defined|map declaration;screen body'),
    board('Source|Compiler|Assembler', 'km × 2||', '|load km;double value;store minutes|', '||route.o'),
    board('screen.o|route.o|Executable', 'distance: needed||', 'distance: needed|distance: defined|', 'screen.o|route.o|call → distance'),
    board('screen.cpp|route.cpp|Linker', 'declaration|declaration|', 'declaration|function body|', 'declaration|function body|one distance symbol'),
  ],
  variables: [
    board('Measurement|Set point|Switch', 'reading: 21.5 °C||', 'reading: 21.5 °C|degrees: 21|', 'reading: 21.5 °C|degrees: 21|powered: true'),
    board('Samples|Arithmetic|Storage', '200;100||', '200;100|int: 300|', '200;100|int: 300|byte: 44'),
    board('Operands|Division|Display', '43;2|int: 21|', '43.0;2|double: 21.5|', '43.0;2|double: 21.5|21.5 °C'),
    board('Base handle|Type check|Reader', 'Sensor*||', 'Sensor*|is Temp?|', 'Sensor*|Temp ✓|temperature available'),
  ],
  operators: [
    board('Countdown|Condition|Door', '10 seconds;−3 seconds||', '7 seconds|7 > 0|', '7 seconds|true|window open'),
    board('Reader|Badge check|Display', 'offline||', 'offline|skipped|', 'offline|skipped|offline message'),
    board('Status|Mask|Result', '0;1;0;1||', '0;1;0;1|0;1;0;0|', '0;1;0;1|0;1;0;0|0;1;0;0'),
    board('Source|Grouping|Badge accepted?', 'flags = 4;mask = 4||', 'flags = 4;mask = 4|4 & 1|false', 'flags = 4;mask = 4|(4 & 4) ≠ 0|true'),
  ],
  'control-flow': [
    board('Scanner|Dispatch|Cart', 'item event||', '|item case|', '|weight > 0|parcel added'),
    board('Loop|Condition|Action', 'while|has item?|read when true', 'do-while|test after prompt|prompt once', 'for|index < 3|print 3 labels'),
    board('Manifest|Current parcel|Total', '2;4;8||0 kg', '8|4|6 kg', '||14 kg'),
    board('Unread|Event|Total', '4;0;8|−1 → skip|2 kg', '8|0 → stop|6 kg', '8|batch closed|6 kg'),
  ],
  functions: [
    board('Header|Checkout|Pricing module', 'price(int)||', 'price(int)|price(3)|', 'price(int)|receipt: 60|3 × 20'),
    board('Cart|Parameter|Receipt', 'seats: 3|copy: 3 → 4|', 'seats: 4|reference → cart|', 'seats: 4|const reference|4 seats'),
    board('Call|Parameter choice|Selected operation', 'price(3)|discount: default 0|regular price', 'price(3,5)|discount: 5|regular price', 'price(pass)|GroupPass|pass overload'),
    board('Parent frame|Child frame|Result', '2 + child||', '2 + child|leaf: 3|', '2 + 3||5 seats'),
  ],
  arrays: [
    board('Array base|Byte offset|Selected slot', 'base: 0x1000||', 'base: 0x1000|2 × 4 = 8|', 'base: 0x1000|+8|0x1008 → 36'),
    board('Character owner|Borrowed view|Validity', 'Central Station||alive', 'Central Station|Central|valid', 'owner destroyed|view remains|dangling'),
    board('Seat|Scoped state|Reservation', '12;window||', '12;window|SeatState::reserved|', '12;window|reserved|window 12 reserved'),
    board('Rail service|Billing service|Caller', 'rail::Code||', 'rail::Code|billing::Code|', 'rail::Code|billing::Code|rail::Code'),
  ],
  'memory-layout': [
    board('Text|Data|BSS', 'openPhoto code||', 'openPhoto code|quality: 90|', 'openPhoto code|quality: 90|openCount: 0'),
    board('Caller stack|Callee stack|Execution', 'openPhoto frame||call', 'openPhoto frame|width: 800;return location|resize', 'openPhoto frame||resume openPhoto'),
    board('Loader|Document|Dynamic storage', 'vector owns pixels||pixel buffer', '|vector owns pixels|pixel buffer', '|closed|released'),
  ],
  pointers: [
    board('Buffer|Pointer|Observed value', 'volume: 24||24', 'volume: 24|p → volume|24', 'volume: 25|p → volume|25'),
    board('Samples|Pointer|Position', '12;24;36|p|index 0', '12;24;36|p + 1|index 1', '12;24;36|p + 3|one past end'),
    board('Original allocation|Cursor|New allocation', 'samples|→ old[1]|', 'released|dangling|samples', 'released|→ new[1]|samples'),
    board('Sample A|Selection|Sample B', '24|reference → A|36', '24|pointer → B|36', '24|pointer → B|37'),
  ],
  allocation: [
    board('Raw owner|Array storage|Alive', 'tiles → block|tile 0;tile 1;tile 2|3 objects', 'tiles[1]|tile 0;tile 1;tile 2|3 objects', 'pointer now stale|released|0 objects'),
    board('Owner|Texture A|Texture B', '→ A|allocated|', '→ B|unreachable|allocated', 'RAII replacement|released on replacement|owned'),
    board('Pool slot|Object lifetime|Pool owner', 'aligned bytes|empty|owns storage', 'Tile|live|owns storage', 'aligned bytes|ended|owns storage'),
  ],
  raii: [
    board('Recording scope|Stream|File', 'enter|construct|open', 'write|owner active|samples', 'exit|destroy|closed'),
    board('Outer scope|Inner scope|Resources', 'file owner||file open', 'file owner|lock guard|file open;mutex held', 'unwound|unwound|mutex released;file closed'),
    board('File member|Buffer member|Recorder', 'constructed||building', 'constructed|throws|incomplete', 'destroyed|never constructed|construction failed'),
  ],
  'smart-pointers': [
    board('Downloader|Gallery card|Image', 'unique owner||alive', '|unique owner|alive', '|closed|destroyed'),
    board('First card|Second card|Strong owners', 'image handle||count: 1', 'image handle|image handle|count: 2', 'closed|closed|count: 0'),
    board('Cache|Cards|Thumbnail', 'weak handle|strong owner|alive', 'weak handle|strong owner;temporary lock|alive', 'weak handle|none|expired'),
  ],
  allocators: [
    board('Byte 0|Bytes 1–3|Bytes 4–7', 'tag||', 'tag|padding|', 'tag|padding|aligned int'),
    board('Vector|Allocator|Frame arena', 'push particle||available', 'needs storage|request bytes|available', 'particle placed|block supplied|cursor advanced'),
    board('Arena|Frame objects|Lifetime', 'cursor advances|p1;p2|frame active', 'storage retained|destroyed|frame ending', 'cursor reset||next frame'),
  ],
  encapsulation: [
    board('Caller|Fare check|Private balance', 'gate||50', 'charge 60|60 > 50|50', 'rejected|no debit|50'),
    board('Card A|Reader|Receipt', 'balance: 50||', 'balance: 50|this → card A|', 'balance: 50|const accessor|50'),
    board('Card A|Card B|Class data', 'cached label A||', 'cached label A|cached label B|issuer code', 'reuse A|cached label B|issuer code'),
  ],
  lifecycle: [
    board('Caller|Constructor|File owner', 'Log()||', '|Log(app.log)|', '||app.log'),
    board('Path|Constructor|Member', 'audit.log||', 'audit.log|explicit Log(path)|', 'audit.log||path_: audit.log'),
    board('Path member|Stream member|Lifetime', 'declared first|declared second|', 'constructed|opens path|ready', 'destroyed last|closed first|finished'),
  ],
  'copy-move': [
    board('Original buffer|Operation|Duplicate buffer', '4;8||', '4;8|copy|4;8', '4;8|edit duplicate|9;8'),
    board('Argument|Expression|Selected operation', 'named layer|lvalue|copy candidate', 'named layer|std::move(layer)|move candidate', 'forwarded arg|std::forward<T>|preserve category'),
    board('Source owner|Destination owner|Allocation', 'pixel handle||pixels', '|pixel handle|pixels', 'empty|pixel handle|pixels'),
    board('Members|Return expression|Caller', 'vector owns pixels||', 'vector owns pixels|Layer{…}|construct directly', 'vector owns pixels|named local|NRVO permitted'),
  ],
  'operator-overloading': [
    board('Position|Offset|New position', 'x: 2||', 'x: 2|+3|', 'x: 2|+3|x: 5'),
    board('Stream|Point|Output', 'cout|x: 5|', 'cout << point|x: 5|5', 'same stream|x: 5|5 + newline'),
    board('Private state|Friend|Public output', 'x: 5||', 'x: 5|read x|', 'x: 5|operator<<|5'),
  ],
  inheritance: [
    board('Base|Direct child|Further derived', 'Device||', 'Device|Sensor|Thermometer', 'Device|Sensor;Logger|Thermometer'),
    board('Sensor path|Board identity|Logger path', 'Sensor||Logger', 'Sensor →|Device #7|← Logger', 'ID: 7|one Device|ID: 7'),
    board('Derived object|Base relationship|Caller', 'Thermometer|public Sensor|conversion allowed', 'Implementation|private Helper|conversion restricted', 'Thermometer|public Sensor|use sensor API'),
  ],
  polymorphism: [
    board('Static argument|Compiler|Implementation', 'GridLines||', 'GridLines|select overload|', 'GridLines|draw(GridLines)|render grid'),
    board('Base reference|Actual shape|Result', 'Shape&||', 'Shape&|Square|', 'Shape&|Square::area|16'),
    board('Document|Derived part|Base part', 'owns Shape*|image data|Shape', 'release owner|derived destructor|Shape', 'closed|cleaned up|base destructor'),
    board('Object|Typical dispatch table|Runtime inspection', 'Square||', 'Square|area → Square::area|', 'Square|area → Square::area|typeid → Square'),
  ],
  'template-basics': [
    board('Template|Type argument|Buffer', 'Buffer<T>|int|counts', 'Buffer<T>|double|temperatures', 'Buffer<T>|double|21.5 °C'),
    board('Element type|Bound|Specialization', 'int|4|Buffer<int,4>', 'int|8|Buffer<int,8>', 'int|requires 4|reject size 8'),
    board('Declaration|Arguments|Result', 'T = int;N = 4||', 'T = int;N = 4|<>|Buffer<int,4>', 'T = int;N = 4|double;8|Buffer<double,8>'),
  ],
  specialization: [
    board('Template|Translation unit|Specialization', 'Metric<T>||', 'Metric<T>|use Metric<int>|Metric<int>', 'Metric<T>|explicit request|Metric<int>'),
    board('Input|Selected definition|Output', 'bool||', 'bool|Metric<bool>|', 'bool|full specialization|boolean'),
    board('Input|Pattern|Label', 'int*||', 'int*|T* with T = int|', 'double*|T* with T = double|pointer'),
  ],
  variadic: [
    board('Call|Parameter pack|Log', '2;4;8||', '|2;4;8|', '||2;4;8'),
    board('Inputs|Grouping|Result', '10;3;2||', '10;3;2|(10 − 3) − 2|5', '10;3;2|10 − (3 − 2)|9'),
    board('Seed|Pack|Sum', '0||0', '0|2;4;8|14', '0|empty|0'),
  ],
  'compile-time': [
    board('Constant input|Build time|Static storage', '4 channels||', '4 channels|square(4) = 16|', '4 channels|16|slots: 16'),
    board('Template type|Compile-time check|Selected path', 'int||', 'int|is_integral: true|', 'int|true|count branch'),
    board('Argument|Candidate|Overload set', 'std::string|encode(T)|', 'std::string|enable_if fails|', 'std::string|removed|other candidates'),
  ],
  concepts: [
    board('Operands|Requires-expression|Concept', 'left;right|left + right|', 'left;right|convertible to T?|', 'left;right|valid|Addable<T>'),
    board('Candidate|Requirement|Selection', 'AudioFrame||', 'AudioFrame|frame + frame|', 'AudioFrame|valid expression|viable candidate'),
    board('Call|Constraint|Body', 'twice(21)||', 'T = int|Addable<int> ✓|', 'T = int|satisfied|42'),
  ],
  sequences: [
    board('Old buffer|New buffer|Pending item', 'A;B;C||D', '|A;B;C|D', 'released|A;B;C;D|'),
    board('Front block|Middle block|Back block', '|B;C|', 'A|B;C|', 'A|B;C|D'),
    board('First node|Middle node|Last node', 'A → C||C', 'A → B|B → C|C', 'visited A|visited B|visited C'),
    board('Bass|Mid|Treble', '0|0|0', '0|5|0', '0|5|0'),
  ],
  associative: [
    board('Input keys|Ordered traversal|Equivalent offers', 'pear;apple||', '|apple;pear|', '|apple;pear|pear offer 1;pear offer 2'),
    board('Search key|Candidate bucket|Order', '731||', '731|731;918|', '731|equal key: 731|order found'),
    board('Table|Growth|Iterator', '4 entries;4 buckets||valid', '5 entries|rehash|old iterator', 'new buckets|redistributed|reacquire'),
  ],
  adapters: [
    board('History, oldest first|Top|Undo action', 'A;B||', 'A;B|B|', 'A|A|undo B'),
    board('Waiting jobs|Front|Printer', 'report;photo||', 'report;photo|report|', 'photo|photo|report'),
    board('Ready jobs|Highest|Running', '2;7;4||', '2;7;4|7|', '2;4|4|7'),
  ],
  iterators: [
    board('Source|Iterator|Destination', 'record 1;record 2|read next|', 'record 2|write kept record|record 1', 'forward range|independent second pass|count then process'),
    board('Range|Allowed movement|Position', 'linked history|increment / decrement|neighbor', 'indexed list|jump +20|20 away', 'flat buffer|adjacent addresses|physical neighbor'),
    board('Vector|Cursor|Action', 'A;B;C|index 1 → B|inspect', 'A;C|old cursor invalid|erase B', 'A;C|index 1 → C|continue'),
  ],
  algorithms: [
    board('Input|Operation|Result', '6;2;4|sort|2;4;6', '2;4;6|double each|4;8;12', '4;8;12|sum from 0|24'),
    board('Sorted range|Search|Boundary', '2;4;4;8||', '2;4;4;8|target ≥ 4|', '2;4;4;8|first match|index 1'),
    board('Batch|Worker A|Worker B', 'S1;S2;S3;S4||', '|S1;S2|S3;S4', '|tax1;tax2|tax3;tax4'),
    board('Source|Filter|Consumer', '2;3;4||', '2;3;4|even values|', '2;3;4|2;4|4;16'),
  ],
  deduction: [
    board('Marker|Local binding|Visible x', 'x: 3||3', 'x: 3|copy: 8|3', 'x: 8|reference → marker|8'),
    board('Expression|Deduced type|Caller', 'marker.x|int|', '(marker.x)|int&|', '(marker.x)|int&|borrows coordinate'),
    board('Position|Copy bindings|Reference bindings', '3;4||', '3;4|x: 8;y: 4|', '3;9|x: 8;y: 4|my → 9'),
  ],
  lambdas: [
    board('Slider|Saved closure|Pixel output', 'factor: 3||', 'factor: 9|factor: 3|', 'factor: 9|3 × 4|12'),
    board('Settings screen|Closure|Input', 'lookup table||', '|lookup table|', '|lookup table|auto pixel'),
    board('Available filters|Callable slot|Pipeline', 'brightness;contrast||', 'contrast|brightness|', 'contrast|brightness|filter(4)'),
  ],
  vocabulary: [
    board('Input|Optional|Display', 'field missing||', 'field missing|empty|', 'field missing|empty|blank cell'),
    board('Measurement|Variant|Visitor', '2.5 litres||', '|double: 2.5|', '|double: 2.5|format 2.5'),
    board('Known fields|Extension|Read', 'ID;name||', 'ID;name|double|', 'ID;name|double|any_cast pointer'),
    board('Request|Validation|Result', '7 items||', '7 items|odd|', '7 items|rejected|error: odd input'),
  ],
  exceptions: [
    board('Writer|Stack|Editor', 'I/O error|file owner|', 'throw|unwind → close|', '|released|catch and report'),
    board('Live document|Candidate|Commit', 'version A||', 'version A|version B|validate', 'version B|old version A|swap'),
    board('Old history|Transfer policy|New history', 'edit 1;edit 2|grow|', 'edit 1;edit 2|move is noexcept|', 'released|move succeeds|edit 1;edit 2'),
    board('User request|API result|UI', 'open recent file||', 'open recent file|missing file|', '|missing file|choose new path'),
  ],
  utilities: [
    board('Report path|Duration|Timer argument', 'reports/daily.txt||', 'reports/daily.txt|2 seconds|', 'reports/daily.txt|2 seconds|2000 ms'),
    board('Interface|Export|Consumer', 'module report||', 'module report|format_row|', 'module report|format_row|import report'),
    board('Owner|Span|Report', '5;7;9||', '5;7;9|7;9|', '5;14;18|14;18|format and print'),
    board('Toolchain|Library check|Access', 'device SDK||', 'device SDK|feature available?|', 'device SDK|absent|check index explicitly'),
  ],
  threads: [
    null, // The process and memory player has a dedicated seven-frame model.
    board('Editor|Stop state|Export worker', 'launch export|false|decode tile', 'cancel clicked|true|finish current tile', 'join returns|true|exited'),
    board('Main stack|Worker stack|Pixel buffer', 'bounds: 0, 2||10;20;30;40', 'vector owner|first: 0;last: 2|10;20;30;40', 'join returned|frame ended|20;30;30;40'),
  ],
  'data-races': [
    board('Uploader A|Atomic count|Uploader B', '|10|', 'loaded 10|10|loaded 10', 'stored 11|11|stored 11'),
    board('Uploader A|Protected count|Uploader B', 'owns mutex|10|request mutex', 'writes 11|11|waiting', 'released|12|owns mutex'),
    board('Uploader|Mutex|Preview', 'updating|held|needs snapshot', 'updating|still held|timeout → skip', 'nested calls|recursive depth 2|cannot enter'),
    board('Read holders|Catalogue|Writer', 'view A;view B|readable|', 'view A;view B|unchanged|waiting', '|updated and released|finished'),
  ],
  locks: [
    board('Booking|Seat map|Mutex', 'guard constructed|seat 7 booked|held', 'early return|seat 7 booked|held', 'guard destroyed|seat 7 booked|free'),
    board('Booking|Mutex|Printer', 'update seat|held|', 'unlock|free|receipt ready', 'other booking|available|printing'),
    board('Request|Train A|Train B', 'A → B;B → A|needed|needed', 'first request|locked|locked', 'first transfer done|seat released|seat reserved'),
    board('Caller A|Shared flag|Caller B', 'start load|running|', 'read fares|running|wait', 'ready|complete|use fares'),
  ],
  communication: [
    board('Worker|Queue|Producer', 'waiting|empty|', 'waking|photo A|notify', 'take photo A|empty|'),
    board('Waiting|Permits|Decoding', '|2|', 'C|0|A;B', '|0|B;C'),
    board('Setup latch|Processing barrier|Team', '3 → 0||setup complete', '0|pass 1 arrivals|waiting', '0|phase advances|pass 2'),
  ],
  async: [
    board('Player|Policy|Fetch task', 'requests cover|default|pending', 'draw UI|async|fetching', 'get waits|deferred alternative|runs in caller'),
    board('Shared state|Consumer A|Consumer B', 'cover or exception||', 'result|future gets once|', 'result via shared_future|view A|view B'),
    board('Producer|Shared state|Consumer', 'promise|pending|future', 'set_value(cover)|ready|future', '|cover|get → cover'),
  ],
  atomics: [
    board('Expected|Atomic counter|Desired', '8|8|9', '9 after failure|9|stale attempt', '9|10 after success|10'),
    board('Producer|Atomic flag|Consumer', 'payload: 42|false|waiting', 'store release|true|', '|true|acquire → read 42'),
    board('Snapshot|Free-list head|Comparison', 'A|A|', 'A|B → A|', 'A + version 1|A + version 3|different version'),
    board('Core 1|Coherence line|Core 2', 'counter A|A and B|counter B', 'writes A|ownership moves|writes B', 'line for A|layout separated|line for B'),
  ],
  coroutines: [
    board('Parser|Saved frame|Caller', 'read header|offset: 4|', 'suspended|offset: 4|handle other work', 'resume at 4|next field|more bytes ready'),
    board('Coroutine|Promise|Owner', 'create|constructed|return object', 'initial suspend|hook|can resume', 'final suspend|result stored|can inspect'),
    board('Stream owner|Handle|Frame', 'wrapper|valid|suspended', 'resume|valid|executing', 'destroy once|discard|released'),
  ],
  'build-systems': [
    board('Sources|CMake graph|Consumer', 'route.cpp||', 'route.cpp|app → route|app', 'route.cpp|public include path|app compiles'),
    board('Changed file|Build executor|Products', 'route.cpp||', 'route.cpp|compile route.o|other objects reused', '|link app|updated executable'),
    board('Library|Delivery|Runtime', 'route.a|code in executable|', 'route.so|shared dependency|load library', 'compatible route.so|installed|calls resolved'),
  ],
  debugging: [
    board('Fixture|Debugger|Finding', '3 stations||', '3 stations|break at updateStation|', '3 stations|index: 3;size: 3|past the end'),
    board('Failure|Instrument|Evidence', 'stale pointer|ASan|access report', 'signed overflow|UBSan|operation report', 'fixed path|repeat test|verify reading'),
    board('Workload|Tool|Diagnosis', 'parallel writers|TSan|conflicting accesses', 'uninitialized reading|Memcheck|origin tracking', 'original inputs|rerun|correct station output'),
  ],
  performance: [
    board('Layout|Loaded fields|Work', 'array of structs|x0;y0;x1;y1|use x only', 'struct of arrays|x0;x1;x2;x3|use all x', 'compare both|same coordinates|measure scan time'),
    board('Visibility|Prediction|CPU work', 'mostly visible|likely taken|draw', 'mixed|some misses|discard speculative work', 'representative inputs|measure|compare times'),
    board('Compiler|Target|Result', '-O2|test CPU|baseline', '-O3|same CPU|measure again', '-march=native|local CPU|check distribution baseline'),
    board('Capture|Profile|Experiment', 'slow map pan||', 'samples|wide drawPoints frame|', 'repeat pan|new samples|compare frame time'),
  ],
};
