// A row follows one object or value through the three labeled locations.
// The first two columns are destination and origin; null introduces a token in place.
function clip(kind, labels, frames) {
  return { kind, labels, frames: frames.map(([focus, from, token, ...values]) => ({ focus, from, token, values })) };
}

export default {
  'sequences/1': clip('shelves', ['Old seed shelf', 'Larger shelf', 'Borrowed pointer'], [
    [0,null,'Mint + Sage','2 of 2 occupied','Unallocated','Points to Mint'],
    [1,0,'Mint + Sage','Released','Mint, Sage, Basil','Old address invalid'],
    [2,1,'Fresh address','Released','Size 3','Points into new shelf'],
  ]),
  'sequences/2': clip('queue', ['Front door', 'Shuttle line', 'Back door'], [
    [1,null,'Bea and Chen','Open','Bea, Chen','Open'],
    [0,null,'Ada joins front','Ada','Ada, Bea, Chen, Dev','Dev joins back'],
    [1,null,'Index 2','Ada at index 0','Chen at index 2','Dev at index 3'],
  ]),
  'sequences/3': clip('map', ['Gallery', 'Cafe', 'Garden'], [
    [0,null,'Guide’s position','Next: Garden','New stop','After Gallery'],
    [1,0,'New tour link','Next: Cafe','Next: Garden','After Cafe'],
    [2,1,'Tour guide','Start here','Forward to Garden','Back only in list'],
  ]),
  'sequences/4': clip('signal', ['Red lamp', 'Amber lamp', 'Green lamp'], [
    [0,null,'Brightness 100','100','0','0'],
    [1,null,'Brightness 40','100','40','0'],
    [2,null,'Copy all lamps','100 in both arrays','40 in both arrays','0 in both arrays'],
  ]),
  'associative/1': clip('ledger', ['Shelf records', 'Ordered index', 'Borrowing slips'], [
    [0,null,'Shelf labels','Cedar 2, Aspen 4','Birch 7','Empty register'],
    [1,0,'Sorted keys','Three shelf keys','Aspen, Birch, Cedar','Empty register'],
    [2,null,'Nia’s slips','Three shelf keys','One row per shelf','Nia: Book A, Book B'],
  ]),
  'associative/2': clip('shelves', ['Locker request', 'Bucket 2', 'Owner card'], [
    [1,0,'Key 26','Find locker 26','Candidates 34, 26','Not yet read'],
    [1,null,'Compare 26','Looking for 26','34 differs; 26 matches','Card located'],
    [2,1,'Locker 26','Lookup complete','Matched key 26','Isha'],
  ]),
  'associative/3': clip('shelves', ['Ticket records', 'Coat-check bins', 'Traversal marker'], [
    [1,0,'6 records','6 tickets','3 bins; load 2','Current position'],
    [1,0,'Rehash tickets','6 tickets','6 bins','Old position invalid'],
    [2,1,'Fresh iterator','6 tickets','Load 6 / 6 = 1','New traversal'],
  ]),
  'adapters/1': clip('shelves', ['Tray pile', 'Top of pile', 'Diner'], [
    [0,null,'Tray 13','11, 12, 13','13','Waiting'],
    [1,0,'Observe 13','11, 12, 13','13 stays on top','Seen tray 13'],
    [2,1,'Remove tray 13','11, 12','12 now on top','Takes 13'],
  ]),
  'adapters/2': clip('queue', ['Check-in', 'Waiting line', 'Clinic room'], [
    [1,0,'Nia, Omar, Pia','Three arrivals','Nia, Omar, Pia','Vacant'],
    [1,null,'Front: Nia','Check-in complete','Nia first','Next: Nia'],
    [2,1,'Nia','Check-in complete','Omar, Pia','Nia served'],
  ]),
  'adapters/3': clip('queue', ['Ticket desk', 'Priority queue', 'Repair bench'], [
    [1,0,'Scores 3, 9, 5','3 arrived first','9 has highest score','Waiting'],
    [1,null,'Top ticket 9','All received','9 is next','Ready for 9'],
    [2,1,'Severity 9','All received','Next 5, then 3','Serves 9 first'],
  ]),
  'iterators/1': clip('desks', ['Live scanner', 'Receipt printer', 'Stored shelf'], [
    [0,null,'Barcode 401','401, then 402','Waiting','401 retained'],
    [1,0,'Barcode 401','Advance to 402','Print 401','401 retained'],
    [2,null,'Second pass','One-pass source','Write-only sink','Restart at 401'],
  ]),
  'iterators/2': clip('shelves', ['Linked seats', 'Indexed seats', 'Adjacent block'], [
    [0,null,'Seat marker','Step ++ or --','Offset available','Addressable range'],
    [1,null,'Offset +20','Repeated steps','Jump 20 positions','Addressable range'],
    [2,null,'Seat addresses','Links between nodes','Deque may have blocks','Vector slots adjacent'],
  ]),
  'iterators/3': clip('shelves', ['Coupon row', 'Iterator', 'Erase return'], [
    [1,0,'OLD coupon','SAVE, OLD, FREE','Points to OLD','Pending'],
    [0,null,'FREE shifts left','SAVE, FREE','Old position invalid','Points to FREE'],
    [1,2,'Valid iterator','SAVE, FREE','Points to FREE','Next live coupon'],
  ]),
  'algorithms/1': clip('workbench', ['Parcel scale', 'Double-order list', 'Weight report'], [
    [0,null,'5 kg parcel','Sort: 3, 5, 8 kg','Empty','5 kg found'],
    [1,0,'Double weights','3, 5, 8 kg','6, 10, 16 kg','Total pending'],
    [2,1,'Weight sum','3, 5, 8 kg','6 + 10 + 16','32 kg'],
  ]),
  'algorithms/2': clip('shelves', ['Suitcase shelf', 'Search interval', 'Rental tag'], [
    [1,0,'18 L request','12, 18, 18, 25 L','[0, 4)','Need first ≥ 18'],
    [1,null,'Index 2: 18','Duplicate at 1 and 2','[0, 2)','Keep left boundary'],
    [2,1,'Index 1','12 L is too small','First qualifying index','18 L suitcase'],
  ]),
  'algorithms/3': clip('workbench', ['Price labels', 'Discount workers', 'Timing sheet'], [
    [0,null,'Price tags','One price per label','Distinct writes','Baseline needed'],
    [1,0,'Independent tags','Many labels','May run concurrently','Worker count varies'],
    [2,1,'Finished labels','Same test prices','Check each new price','Measure whole run'],
  ]),
  'algorithms/4': clip('shelves', ['Cafe price row', 'Filter ≥ 12', 'Half-price lens'], [
    [1,0,'Price filter','9, 12, 15, 18','Selects 12, 15, 18','Not traversed'],
    [2,1,'Half-price rule','9, 12, 15, 18','Rule chained','Divide each by 2'],
    [2,0,'View iterator','9, 12, 15, 18','Skip 9','6.0, 7.5, 9.0'],
  ]),
  'deduction/1': clip('signal', ['Target setting', 'Local copy', 'Borrowed dial'], [
    [1,0,'Copy of 22','22','23 after edit','Not attached'],
    [0,2,'Set dial to 24','24','23','Refers to target'],
    [2,0,'Display reading','24','23','Reads 24'],
  ]),
  'deduction/2': clip('ledger', ['Score cell', 'Value return', 'Reference return'], [
    [1,0,'Copy of 8','score = 8','decltype(score): int','Not bound'],
    [2,0,'Cell reference','score = 8','Separate 8','(score) gives int&'],
    [2,0,'Live score cell','Must outlive borrower','Owns its 8','Borrows original 8'],
  ]),
  'deduction/3': clip('ledger', ['Delivery label', 'Copied fields', 'Bound fields'], [
    [1,0,'Route 7, count 4','{7, 4}','route 7, count 4','Not bound'],
    [1,null,'Local count','Still {7, 4}','Local count now 6','Not bound'],
    [0,2,'Set count to 6','{7, 6}','Separate copy','Count refers to label'],
  ]),
  'lambdas/1': clip('desks', ['Live postage rate', 'Copy rule', 'Reference rule'], [
    [1,0,'Rate 4','4','Saved 4','Not captured'],
    [2,0,'Rate reference','4','Saved 4','Uses live rate'],
    [2,0,'Two parcels','Rate now 6','2 × 4 = 8','2 × 6 = 12'],
  ]),
  'lambdas/2': clip('workbench', ['Robot setup', 'Calibration capture', 'Packing arm'], [
    [0,null,'Factor 3','config owns 3','Empty','Awaiting factor'],
    [1,0,'Unique owner','config empty','factor owns 3','Ready to multiply'],
    [2,1,'Factor 3','config empty','Still owns 3','4→12; 2.5→7.5'],
  ]),
  'lambdas/3': clip('desks', ['Ticket count', 'Rule holder', 'Kiosk price'], [
    [0,null,'Ticket count','One int argument','int(int)','One int price'],
    [1,null,'Weekday rule','Count may vary','Weekday target','Weekday calculation'],
    [2,1,'Fixed fee 5','Count still varies','Fee bound to 5','Rule includes fee 5'],
  ]),
  'vocabulary/1': clip('ledger', ['Parcel record', 'Optional day', 'Tracking page'], [
    [1,null,'No estimate','Awaiting schedule','nullopt','Estimate unavailable'],
    [1,0,'Day 12','Schedule received','Contains 12','Ready to display'],
    [2,1,'Day 12','Scheduled','has_value() true','Delivery day 12'],
  ]),
  'vocabulary/2': clip('signal', ['Notification', 'Active type', 'Dashboard'], [
    [1,0,'Message text','Text notification','string','Text handler'],
    [1,0,'Severity 3','Alarm replaces text','int = 3','Awaiting visit'],
    [2,1,'Alarm message','Severity 3','int handler','Alarm severity 3'],
  ]),
  'vocabulary/3': clip('shelves', ['Luggage label', 'Extras box', 'Plugin reader'], [
    [0,null,'Luggage fields','Tag, owner, weight','Empty','Awaiting extra'],
    [1,null,'Fragile sticker','Three fixed fields','string: fragile','Check type'],
    [2,1,'fragile','Three fixed fields','string: fragile','Wrong type → null'],
  ]),
  'vocabulary/4': clip('gate', ['Coupon', 'Expected result', 'Checkout'], [
    [0,null,'Coupon code','Validate expiry','Undecided','Waiting'],
    [1,0,'Expiry check','Valid or expired','20 or expired','Inspect branch'],
    [2,1,'Coupon outcome','Checked','Value or error','20 off or expiry notice'],
  ]),
  'exceptions/1': clip('signal', ['Scanner session', 'Stack unwind', 'Baggage desk'], [
    [0,null,'Session owner','Resource acquired','No exception','Starts guarded scan'],
    [1,0,'Device error','Read fails','Destroy session owner','Handler waiting'],
    [2,1,'Device error','Resource released','Handler found','Reports scan failure'],
  ]),
  'exceptions/2': clip('shelves', ['Visible basket', 'Private candidate', 'Commit point'], [
    [1,0,'Two mugs','Two mugs','Preparing new basket','No swap yet'],
    [1,null,'Failed allocation','Two mugs','Discard failed build','Original still visible'],
    [0,1,'Complete basket','Replacement visible','Build succeeded','Nonthrowing swap'],
  ]),
  'exceptions/3': clip('workbench', ['Old handle', 'New handle', 'Move contract'], [
    [1,0,'Resource pointer','Cleared after move','Now owns resource','Move transfers owner'],
    [2,1,'noexcept','Source cleared','Owns resource','No exception escapes'],
    [2,null,'Escaping throw','Promise breached','Transfer aborted','Program terminates'],
  ]),
  'exceptions/4': clip('gate', ['Reset request', 'Service reply', 'Support screen'], [
    [1,0,'Reset request','Identify user','Ticket R8 or error','Waiting'],
    [1,null,'Typed reply','Request handled','Inspect value or error','Choose response'],
    [2,1,'Ticket or error','Request handled','R8 or rate limited','Show R8 or retry info'],
  ]),
  'utilities/1': clip('clock', ['Photo archive', 'Typed duration', 'Elapsed timer'], [
    [0,null,'booth-17.jpg','archive / booth-17.jpg','Delay pending','Not started'],
    [1,null,'1,500 ms','Path assembled','1 integral second','Unit preserved'],
    [2,null,'Clock readings','Photo destination set','1,500 milliseconds','Steady-clock interval'],
  ]),
  'utilities/2': clip('workbench', ['Module interface', 'Build scheduler', 'Invoice code'], [
    [0,null,'format_currency','Export formatter','Needs interface','Cannot import yet'],
    [1,0,'Module interface','Rounding stays private','Build module first','Importer waits'],
    [2,1,'Public formatter','Private helper hidden','Dependency ready','Imports public API'],
  ]),
  'utilities/3': clip('shelves', ['Scanner buffer', 'Span window', 'Width report'], [
    [1,0,'Three widths','210, 216, 148 mm','3 borrowed elements','Waiting'],
    [1,0,'Last two pages','210, 216, 148 mm','216, 148 · size 2','Waiting'],
    [2,1,'Two widths','Backing buffer alive','No element copies','216 mm, 148 mm'],
  ]),
  'utilities/4': clip('gate', ['Kiosk feature', 'Compiler + SDK', 'Build path'], [
    [0,null,'Required API','Facility + macro level','Desktop / device SDK','Undecided'],
    [1,0,'Compile probe','Minimum documented','Test API expression','Support known'],
    [2,1,'Support result','Facility required','Check complete','Use API or fallback'],
  ]),
  'threads/1': clip('desks', ['East clerk', 'West clerk', 'Dispatch screen'], [
    [0,null,'Route manifests','East manifest','West manifest','Workers started'],
    [2,null,'Screen layout','Counting east','Counting west','Preparing display'],
    [2,1,'Joined totals','41 parcels','59 parcels','41 + 59 = 100'],
  ]),
  'threads/2': clip('signal', ['Print worker', 'Stop token', 'Label tray'], [
    [0,null,'Label 2','Printing label 2','No stop requested','Label 1 complete'],
    [1,null,'Stop request','Finishing label 2','stop_requested = true','Label 1 complete'],
    [2,0,'Finished label 2','Returns after check','Stop observed','Labels 1 and 2 only'],
  ]),
  'threads/3': clip('desks', ['Controller target', 'Garden worker', 'Caller’s result'], [
    [1,0,'12-litre plan','12 litres','Owns copy of 12','Awaiting update'],
    [1,2,'std::ref(result)','Can change locally','Borrows result cell','Owned by caller'],
    [2,1,'12 litres','Changed to 20 litres','Joined','Shows 12 litres'],
  ]),
  'data-races/1': clip('ledger', ['Cashier A', 'Shared balance', 'Cashier B'], [
    [0,1,'Read 30','Reads 30','30 points','Reads 30'],
    [2,null,'Add five','30 + 5 = 35','Still 30 points','30 + 5 = 35'],
    [1,2,'Store 35','Stores 35','35, wanted 40','Stores 35 too'],
  ]),
  'data-races/2': clip('gate', ['Receptionist A', 'Booking book', 'Receptionist B'], [
    [0,1,'Mutex key','Holds key','10:30 free','Waits for key'],
    [1,0,'10:30 booking','Checks and writes','10:30 booked','Still waiting'],
    [2,0,'Released key','Releases key','10:30 booked','Rechecks: taken'],
  ]),
  'data-races/3': clip('gate', ['Kiosk owner', 'Status screen', 'Cached status'], [
    [0,null,'Recursive key','Same thread relocks','Separate timed lock','Snapshot available'],
    [1,null,'Timed attempt','Pair each unlock','Wait up to timeout','Snapshot available'],
    [2,1,'Timeout branch','Matching unlocks','No lock acquired','Display cached value'],
  ]),
  'data-races/4': clip('signal', ['Screen A', 'Screen B', 'Timetable editor'], [
    [1,0,'Shared access','Reading schedule','Also reading','Cannot edit yet'],
    [2,null,'Write request','Release shared lock','Release shared lock','Waits for both'],
    [0,2,'New timetable','Can read update','May read later','Edit and unlock'],
  ]),
  'locks/1': clip('gate', ['Catalogue key', 'Named guard', 'Return desk'], [
    [1,0,'Catalogue key','Locked','Owns mutex','Checks returned book'],
    [2,null,'Early return','Still protected','Scope ending','Book already returned'],
    [0,1,'Released key','Next caller may lock','Guard destroyed','Function exited'],
  ]),
  'locks/2': clip('desks', ['Address book', 'Local copy', 'Label printer'], [
    [1,0,'17 Pine Road','Locked for snapshot','17 Pine Road','Waiting'],
    [0,null,'Unlock','Free for another clerk','Snapshot stays valid','Ready'],
    [2,1,'Address snapshot','Other work permitted','17 Pine Road','Prints 17 Pine Road'],
  ]),
  'locks/3': clip('ledger', ['Drawer A', 'Paired lock', 'Drawer B'], [
    [0,null,'20 tokens total','12 tokens','Two mutexes','8 tokens'],
    [1,null,'Both keys','A protected','scoped_lock owns both','B protected'],
    [2,0,'3 tokens','9 tokens','Scope exit unlocks','11 tokens'],
  ]),
  'locks/4': clip('gate', ['Three tax desks', 'Shared once flag', 'Tax table'], [
    [1,0,'Three calls','All call_once','One flag','Not loaded'],
    [1,2,'Loader throws','Other calls can try','Incomplete','Load failed'],
    [2,1,'Successful load','Can read table','Complete','Published once'],
  ]),
  'communication/1': clip('desks', ['Courier', 'Locked shelf', 'Sorter'], [
    [1,0,'Check shelf','Owns shelf key','Empty','Holds parcel P17'],
    [0,1,'Wait','Sleeping','Empty; key released','Can lock shelf'],
    [1,2,'Parcel P17','Waiting for notice','P17 present','Adds P17, notifies'],
    [0,1,'Recheck shelf','Relocks; sees P17','P17 present','Key released'],
    [0,1,'Parcel P17','Delivers outside lock','Empty; key released','Free to add more'],
  ]),
  'communication/2': clip('gate', ['Swimmers', 'Permit counter', 'Changing rooms'], [
    [2,0,'Three swimmers','3 enter','3 → 2 → 1 → 0','3 occupied'],
    [1,0,'Swimmer 4','Swimmer 4 waits','0 permits','3 occupied'],
    [2,1,'Returned permit','Swimmer 4 enters','0 → 1 → 0','One exits, one enters'],
  ]),
  'communication/3': clip('gate', ['Stage crews', 'Opening latch', 'Lighting barrier'], [
    [1,0,'Ready reports','Sound, lights, scenery','3 → 2 → 1 → 0','Cues not started'],
    [0,1,'Stage opens','Opening may proceed','Stays open','Prepare cue 1'],
    [2,0,'Cue boundary','Meet at each cue','Already complete','Cue 1 → 2 → 3'],
  ]),
  'async/1': clip('desks', ['Checkout form', 'Quote task', 'Quote future'], [
    [1,0,'Shipping request','Customer at checkout','async or deferred','Result pending'],
    [0,null,'Address entry','Fill address form','async may overlap','Deferred waits'],
    [2,1,'Shipping quote','Calls get()','Deferred starts on get','Returns quote'],
  ]),
  'async/2': clip('signal', ['Forecast state', 'Wall display', 'Phone display'], [
    [0,null,'Forecast future','Forecast pending','No handle yet','No handle yet'],
    [1,0,'Shared handle','share() consumes handle','Has shared_future','Can copy handle'],
    [2,0,'rain at 18:00','Ready: rain at 18:00','Reads rain at 18:00','Reads rain at 18:00'],
  ]),
  'async/3': clip('signal', ['Scale callback', 'Shared state', 'Postage desk'], [
    [1,null,'Promise / future','Weight pending','Future obtained','May wait for weight'],
    [1,0,'2,400 grams','set_value(2400)','Ready: 2400 g','Can fetch weight'],
    [2,1,'Postage task','Weight supplied','Task stores its result','Invoke packaged_task'],
  ]),
  'atomics/1': clip('ledger', ['Kiosk estimate', 'Bakery dispenser', 'Competing kiosk'], [
    [0,1,'Expected 24','Expect 24, desire 25','Next = 24','Also sees 24'],
    [1,2,'Winning CAS','Mismatch: expected 25','Next = 25','Claims 24'],
    [1,0,'Retry CAS','Expect 25, desire 26','Next = 26','Already claimed 24'],
  ]),
  'atomics/2': clip('signal', ['Timetable payload', 'Ready flag', 'Platform reader'], [
    [0,null,'Minute 47','Write minute 47','false','Waits'],
    [1,0,'Release store','Payload complete','true · release','Must observe flag'],
    [2,1,'Acquire load','Minute remains 47','true observed','Reads minute 47'],
  ]),
  'atomics/3': clip('shelves', ['Paused reader', 'Stack head', 'Generation tag'], [
    [0,1,'Address A','Remembers A','A · original node','Original generation'],
    [1,null,'Reused slot A','Still remembers A','A → B → A','Generation changed'],
    [2,1,'Pointer + tag','Same raw address','A · replacement','Tags distinguish uses'],
  ]),
  'atomics/4': clip('shelves', ['Scorekeeper A', 'Cache lines', 'Scorekeeper B'], [
    [1,null,'Two counters','Writes score A','A and B share one line','Writes score B'],
    [2,0,'Line ownership','Needs line for A','Ownership can bounce','Needs same line for B'],
    [1,null,'Aligned counters','Writes A on own line','Separated; measure','Writes B on own line'],
  ]),
  'coroutines/1': clip('clock', ['Brewing guide', 'Recipe frame', 'Tea timer'], [
    [0,1,'Leaves added','Shows progress','Remembers recipe step','Idle'],
    [2,1,'Timer wait','Caller free to work','Paused at co_await','Timing steep'],
    [1,2,'Timer ready','Serve tea','Resumes then completes','Wait complete'],
  ]),
  'coroutines/2': clip('workbench', ['Generator owner', 'Promise object', 'Sequence reader'], [
    [0,1,'Return object','Handle to frame','Starts protocol','Waiting for a number'],
    [2,1,'Parcel 51','Generator still alive','Holds yielded 51','Read 51, next 52'],
    [1,null,'Completion','Owns final cleanup','End or error protocol','No further numbers'],
  ]),
  'coroutines/3': clip('map', ['Tour owner', 'Saved frame', 'Tour route'], [
    [1,2,'Notebook','Owns handle','next_stop = 3','Paused after stop 2'],
    [2,1,'Resume tour','Resumes valid handle','Continues from 3','Visiting stop 3'],
    [0,1,'Destroy frame','Destroys once','Released','Old handle invalid'],
  ]),
  'build-systems/1': clip('workbench', ['Tax library', 'Receipt app', 'Build backend'], [
    [0,null,'tax target','Sources + public needs','Waiting for tax','Graph not generated'],
    [1,0,'tax dependency','Supplies public needs','Links target tax','Graph assembled'],
    [2,1,'Generated graph','Build library','Link receipt with tax','Runs build commands'],
  ]),
  'build-systems/2': clip('workbench', ['Rules source', 'Object files', 'Game program'], [
    [0,null,'Edit rules.cpp','rules.cpp changed','rules.o stale','Relink pending'],
    [1,0,'New rules.o','Compile rules.cpp','Reuse display.o','Waiting for rules.o'],
    [2,1,'Relink objects','Source unchanged','rules.o + display.o','Game has new rule'],
  ]),
  'build-systems/3': clip('workbench', ['Decoder library', 'Shipping app', 'Deployment kit'], [
    [0,null,'Barcode decoder','Static or shared form','App uses decoder','Choose binary form'],
    [1,0,'Decoder code','Provides definitions','Code or runtime link','Inspect dependencies'],
    [2,1,'App package','Shared needs right ABI','Check loader needs','Ship needed libraries'],
  ]),
  'debugging/1': clip('ledger', ['Checkout', 'Debugger', 'Discount formula'], [
    [0,null,'Price 15','Observed 300; wanted 3','Reproduce case','Wrong discount'],
    [1,0,'Breakpoint','Checkout paused','Price 15, percent 20','Inspect operands'],
    [2,1,'Fraction 0.20','Expects 3','Step multiplication','15 × 0.20 = 3'],
  ]),
  'debugging/2': clip('shelves', ['Digit buffer', 'Address check', 'Overflow check'], [
    [0,null,'Four digits','Indices 0, 1, 2, 3','Loop reaches 4','Separate calculation'],
    [1,0,'Index 4','No fifth element','ASan flags overrun','Different operation'],
    [2,null,'Signed overflow','Buffer bounds checked','Memory access report','UBSan integer check'],
  ]),
  'debugging/3': clip('workbench', ['Ticket workers', 'Allocation log', 'Repeat test'], [
    [0,null,'TSan report','Conflicting accesses','Separate memory issue','Keep workload'],
    [1,null,'Memcheck report','Race tracked','Inspect unreleased data','Repeat requests'],
    [2,1,'Original workload','Recheck synchronization','Recheck ownership','Compare reports'],
  ]),
  'performance/1': clip('shelves', ['Device records', 'Battery array', 'Dashboard scan'], [
    [0,null,'Device fields','ID, battery, status','Not grouped','Uses battery only'],
    [1,0,'Battery values','Other fields separate','80, 35, 60','Read adjacent values'],
    [2,1,'Measured scan','Also test full records','Dense battery scan','Time real workload'],
  ]),
  'performance/2': clip('gate', ['Parcel mix', 'Predicted route', 'Sorting belt'], [
    [1,0,'Standard parcels','Mostly standard','Guess standard','Inspect parcel'],
    [2,1,'Manual parcel','Occasional manual','Wrong guess discarded','Take manual route'],
    [0,2,'Actual counts','Compare real mixes','Check prediction cost','Time complete sort'],
  ]),
  'performance/3': clip('workbench', ['Test files', 'Compiler flags', 'Checksum bench'], [
    [0,null,'Same files','Fixed reference hash','Record compiler + CPU','Baseline ready'],
    [1,0,'Optimized build','Identical input','Compare -O2 settings','Check hash and timing'],
    [2,1,'Target binary','Same reference hash','Check CPU assumptions','Verify target + hash'],
  ]),
  'performance/4': clip('clock', ['Cafe workload', 'Stack samples', 'Formatting code'], [
    [1,0,'100 samples','Monthly report','100 weighted samples','Under investigation'],
    [2,1,'65 samples','25 sort; 10 elsewhere','65 in formatting','Wide frame: 65%'],
    [0,2,'Revised report','Run same workload','Collect fresh profile','Compare after change'],
  ]),
  'input-records/1': clip('gate', ['Shelf label', 'Number parser', 'Record checker'], [
    [0,null,'Label 27B','Characters 2, 7, B','Read entire range','Needs integer'],
    [1,0,'Prefix 27','Suffix B remains','Value 27; next at B','Full field required'],
    [2,1,'Unconsumed B','27B','Stopped before end','Reject shelf number'],
  ]),
  'input-records/2': clip('desks', ['Visitor kiosk', 'Name and badge', 'Record register'], [
    [0,null,'Mira Shah,17','Read complete line','Await delimiter','No record yet'],
    [1,0,'Comma split','Space in name kept','Mira Shah · 17','Validate badge'],
    [2,1,'Visitor record','Check stream state','Mira Shah · 17','Valid row or error'],
  ]),
  'input-records/3': clip('gate', ['Weather file', 'Version reader', 'Station record'], [
    [0,null,'Version field','Station + temperature','Check version first','Waiting'],
    [1,0,'Schema version','v2 also has humidity','Choose v1 or v2','Validate fields'],
    [2,1,'Weather record','Old and new files','Fill missing fields','Current station model'],
  ]),
  'inventory-service/1': clip('ledger', ['Helmet shelf', 'Request desk', 'Reservation'], [
    [0,null,'Four helmets','4 available','Positive requests only','No reservation'],
    [1,null,'Invalid requests','4 still available','Reject 5 and negative','No stock change'],
    [2,0,'Two helmets','2 left on shelf','Request 2 accepted','2 reserved'],
  ]),
  'inventory-service/2': clip('gate', ['First club', 'Telescope stock', 'Second club'], [
    [1,null,'One telescope','Could see 1','1 available','Could also see 1'],
    [0,1,'Telescope','First wins this run','Locked: 1 → 0','Waits to recheck'],
    [2,1,'No stock','1 reserved','0 remains','Unavailable'],
  ]),
  'inventory-service/3': clip('desks', ['Rental service', 'Equipment store', 'Test receipt'], [
    [1,0,'Helmet request','Asks to reserve helmet','Reservation contract','Waiting'],
    [0,1,'Unavailable','Receives refusal','Fake returns no stock','Check refusal'],
    [2,0,'Rental decision','Reports unavailable','No database needed','Expected rejection'],
  ]),
  'interview-algorithms/1': clip('shelves', ['Oven programs', 'Candidate interval', 'Recipe card'], [
    [1,0,'12-minute need','5, 9, 13, 17, 21','[0, 5)','Need at least 12'],
    [1,null,'Index 2: 13','13 qualifies','[0, 2)','Keep 2 as boundary'],
    [2,1,'Index 2: 13','Index 1 gives only 9','lo = hi = 2','13-minute program'],
  ]),
  'interview-algorithms/2': clip('map', ['Entrance', 'First doorways', 'Second doorways'], [
    [0,null,'Entrance','Queue Entrance · d0','Undiscovered','Undiscovered'],
    [1,0,'Frontier moves','Visited','Gallery, Cafe · d1','Undiscovered'],
    [2,1,'Next layer','Visited','Expand Gallery, Cafe','Studio, Garden · d2'],
  ]),
  'interview-algorithms/3': clip('shelves', ['Newest recipe', 'Oldest recipe', 'Lookup index'], [
    [1,0,'Soup card','Bread','Soup','Bread + Soup'],
    [0,1,'Reopen Soup','Soup','Bread','Both entries kept'],
    [0,null,'Add Curry','Curry','Soup','Bread evicted'],
  ]),
};
