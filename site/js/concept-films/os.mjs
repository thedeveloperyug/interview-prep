// The three station values form a snapshot at the end of each narrated step.
function clip(kind, labels, frames) {
  return { kind, labels, frames: frames.map(([focus, from, token, ...values]) => ({ focus, from, values, token })) };
}

export default {
  'os-introduction/1': clip('workbench', ['Food stall', 'Coordinator', 'Festival equipment'], [
    [1, 0, 'smoothie request','Needs CPU + RAM','Request received','Stage / prep tables'],
    [2, 1, 'table assignment','Stall A scheduled','A owns its table','Protected workspace'],
    [2, 0, 'supply request','Needs ingredients','Checks request','Warehouse + terminal'],
    [1, 2, 'returned slot','Stall A finished','Schedules stall B','Table available'],
  ]),
  'os-introduction/2': clip('gate', ['Teller', 'Guarded entry', 'Vault officer'], [
    [0, null, 'withdrawal slip','Amount and account','Door guarded','Awaiting request'],
    [2, 0, 'withdrawal slip','Waits for result','Kernel entry','Arguments received'],
    [2, 1, 'account check','Caller waiting','Permission checked','Approve or reject'],
    [0, 2, 'return status','Same teller resumes','Return to user mode','Operation complete'],
  ]),
  'os-introduction/3': clip('desks', ['Receipt kiosk', 'Library', 'Output device'], [
    [0, 1, 'TEA','3 characters','Count local bytes','Idle'],
    [2, 1, 'TEA bytes','Request output','Submit I/O','Transfer requested'],
    [0, 2, 'write result','Check bytes or error','Return result','Transfer reported'],
  ]),
  'os-architecture/1': clip('workbench', ['Intake desk', 'Repair service', 'Trusted workshop'], [
    [2, 0, 'repair request','Send job inside','Privileged service','Shared address space'],
    [1, 0, 'IPC request','Send IPC message','Separate service room','Kernel mediates'],
    [1, 2, 'service reply','Waits for result','Fault isolation','IPC crossings'],
  ]),
  'os-architecture/2': clip('desks', ['Museum caretaker', 'Control desk', 'Public entrance'], [
    [0, null, 'boot checklist','Select boot target','Not yet running','Closed'],
    [1, 0, 'kernel image','Load kernel','Kernel starts','Closed'],
    [1, null, 'root filesystem','Firmware handed off','Core services ready','Closed'],
    [2, 1, 'opening signal','Startup complete','Launch user services','Visitors admitted'],
  ]),
  'os-architecture/3': clip('signal', ['Theatre stage', 'Kernel entry', 'Handler'], [
    [2, 0, 'doorbell','External bell','Interrupt','Service device'],
    [2, 0, 'broken prop','Cannot finish step','Fault','Repair or report'],
    [2, 0, 'service call','Deliberate request','System call','Handle request'],
  ]),
  'os-process-life/1': clip('shelves', ['Score shelf', 'Rehearsal A', 'Rehearsal B'], [
    [0, null, 'music score','One stored program','Not started','Not started'],
    [2, 0, 'score copy','Same program','Process A','Process B'],
    [1, null, 'bar marker','Score unchanged','Paused at bar 12','Playing bar 28'],
  ]),
  'os-process-life/2': clip('queue', ['Ready baskets', 'Workbench', 'Dryer'], [
    [0, null, 'laundry basket','READY','Bench occupied','Idle'],
    [1, 0, 'laundry basket','Basket dispatched','RUNNING · sorting','Idle'],
    [2, 1, 'wet clothes','No runnable basket','Bench available','BLOCKED · drying'],
    [0, 2, 'dry clothes','READY to fold','Awaiting dispatch','Cycle complete'],
  ]),
  'os-process-life/3': clip('desks', ['Board A', 'Referee', 'Board B'], [
    [1, 0, 'move 17','Paused at move 17','Save A’s context','Ready'],
    [1, 2, 'B’s record','Context preserved','Choose board B','Selected'],
    [2, 1, 'saved position','Waiting','Restore B’s turn','Game B resumes'],
  ]),
  'os-threads/1': clip('desks', ['Reporter', 'Story board', 'Copy editor'], [
    [1, 0, 'draft story','Shares newsroom','Common address space','Shares newsroom'],
    [2, null, 'editor notepad','Private notepad','Shared story','Own current line'],
    [1, 2, 'edit permission','Waits to edit','One protected update','Editor makes change'],
  ]),
  'os-threads/2': clip('clock', ['Toast job', 'Kitchen timer', 'Grill job'], [
    [1, 0, 'one cook','4 min work','Alternating turns','4 min work'],
    [2, 1, 'second cook','Cook A, 0–4','Both done at 4','Cook B, 0–4'],
    [1, null, 'equipment check','Needs toaster','Compare total time','Needs separate grill'],
  ]),
  'os-threads/3': clip('queue', ['Tour groups', 'Driver A', 'Driver B'], [
    [0, null, 'group tickets','6 groups ready','1 carrier','1 carrier'],
    [1, 0, 'tour group','6 groups / 2 drivers','Runtime assigns work','Runtime assigns work'],
    [1, null, 'blocked driver','Some groups wait','Cannot run a group','Other driver can run'],
  ]),
  'os-process-api/1': clip('shelves', ['Parent sheet', 'Physical pages', 'Child sheet'], [
    [2, 0, 'worksheet 18','Reads 18','Initial contents 18','Reads 18'],
    [1, 2, 'page reference','Shared backing','One read-only copy','Shared backing'],
    [2, 1, 'private copy','Still reads 18','Split on write','Writes 21'],
  ]),
  'os-process-api/2': clip('desks', ['Stage coordinator', 'Worker 640', 'Completion desk'], [
    [1, 0, 'child process','Creates child','Lighting rehearsal','Awaiting status'],
    [1, null, 'sound-check image','Same child PID','exec → sound check','Awaiting status'],
    [0, 2, 'exit status','wait collects status','Worker exited','Record reaped'],
  ]),
  'os-process-api/3': clip('ledger', ['Supervisor', 'Worker', 'Status ledger'], [
    [2, 1, 'completion slip','Has yet to wait','Exited','Zombie record'],
    [1, 0, 'new parent','Original parent exits','Orphan still running','No exit to collect'],
    [0, 2, 'collected status','wait reaps child','Finished job','Zombie entry removed'],
  ]),
  'os-scheduling-basics/1': clip('clock', ['Banner', 'Embroidery machine', 'Badge'], [
    [1, 0, 'banner','5 minutes left','Time 1','Urgent badge arrives'],
    [2, 1, 'badge','Finishes at 6','Badge starts at 6','Waits 5 min'],
    [2, 1, 'urgent badge','Resumes 3, ends 8','Badge runs 1–3','Waits 0 min'],
  ]),
  'os-scheduling-basics/2': clip('clock', ['Photo queue', 'Printer', 'Order P'], [
    [1, 0, 'order P','Arrives at 1','First starts at 4','Response 3 min'],
    [0, 1, 'order P','Waits 1–4 and 6–8','Other order at 6–8','Total wait 5 min'],
    [2, 1, 'finished photo','Arrived at 1','Finishes at 11','Turnaround 10 min'],
    [2, null, 'time receipt','5 min waiting','5 min running','10 min elapsed'],
  ]),
  'os-scheduling-basics/3': clip('clock', ['Parcel station', 'Observation window', 'Customer line'], [
    [1, 0, 'busy intervals','A 0–4, B 5–8, C 9–11','9 busy min / 12','3 idle min'],
    [0, 1, '9 ÷ 12','75% utilization','12 min measured','Waits vary'],
    [2, 0, 'three parcels','3 completed','3 / 12 minutes','0.25 parcels/min'],
    [2, null, 'customer ticket','75% busy','Totals unchanged','Check individual waits'],
  ]),
  'os-scheduling-algorithms/1': clip('queue', ['Ready parcels', 'Packing desk', 'Wait record'], [
    [1, 0, 'parcel A','B then C','A runs 0–6','A waits 0 min'],
    [1, 0, 'parcel B','C waiting','B runs 6–7','B waits 6 min'],
    [1, 0, 'parcel C','Queue empty','C runs 7–10','C waits 7 min'],
    [2, 1, 'wait times','A, B, C served','Done at 10','Mean 13/3 ≈ 4.33 min'],
  ]),
  'os-scheduling-algorithms/2': clip('queue', ['Drink orders', 'Machine', 'Completed drinks'], [
    [1, 0, 'drink A','Only A at time 0','A needs 8 s','None'],
    [2, 1, 'SJF schedule','C before B at 8','A 0–8; C 8–9; B 9–12','A, C, B'],
    [1, 0, 'shorter drink','SRTF rechecks arrivals','A 0–1; B 1–2; C 2–3','C at 3'],
    [2, 1, 'remaining drinks','No more arrivals','B 3–5; A 5–12','C, B, A'],
  ]),
  'os-scheduling-algorithms/3': clip('queue', ['Ready edits', 'Photo booth', 'Completed edits'], [
    [0, 1, 'edit A','B, C, A','A used 0–2','A needs 1 more'],
    [2, 1, 'edit C','A, B','B 2–4; C 4–6','C at 6'],
    [2, 1, 'edit A','Only B remains','A runs 6–7','A at 7'],
    [2, 1, 'edit B','Empty','B 7–9; B 9–10','B at 10'],
  ]),
  'os-priorities/1': clip('queue', ['Routine ticket', 'Urgent tickets', 'Help desk'], [
    [1, 0, 'new urgent ticket','Priority 1','Priority 3','Choose urgent'],
    [0, null, 'aging credit','2 at 4 min; 3 at 8','New ticket at 3','Tie at minute 8'],
    [2, 0, 'oldest ticket','Priority 3','Newer ticket waits','Serve routine ticket'],
  ]),
  'os-priorities/2': clip('queue', ['Q0 · 1 minute', 'Q1 · 2 minutes', 'Q2 · 4 minutes'], [
    [1, 0, 'polishing job','1 min consumed','5 min remaining','Waiting'],
    [2, 1, 'polishing job','Trial used','2 min consumed','3 min remaining'],
    [2, null, 'finished part','1 min used','2 min used','3 min used; complete'],
    [0, 2, 'priority boost','Can boost waiting jobs','Reconsider old work','Avoid neglect'],
  ]),
  'os-priorities/3': clip('workbench', ['Oven 0', 'Dispatcher', 'Oven 1'], [
    [0, null, 'baking orders','A, B, C queued','Sees imbalance','Idle'],
    [1, 0, 'order C','A pinned here','C eligible to move','C allowed here'],
    [2, 1, 'order C','Keeps A and B','C migrated','Runs C; warms cache'],
  ]),
  'os-critical/1': clip('ledger', ['Cashier A', 'Stock record', 'Cashier B'], [
    [2, 1, 'stock count 20','Reads 20, sells 2','20 notebooks','Reads 20, sells 3'],
    [1, 2, 'write 17','Wrote 18','17 recorded','Overwrites with 17'],
    [1, 2, 'locked sale','20 − 2 = 18','15 recorded','18 − 3 = 15'],
  ]),
  'os-critical/2': clip('ledger', ['Donor volunteer', 'Ledger key', 'Expense volunteer'], [
    [0, 1, 'ledger key','Reads 120','Held by donor','Waits for key'],
    [1, 0, 'returned key','Adds 20','Balance 140; unlocked','May acquire key'],
    [2, 1, 'ledger key','Finished','Balance 125','Reads 140; pays 15'],
  ]),
  'os-critical/3': clip('gate', ['Fitting room', 'Waiting customer', 'CPU'], [
    [1, 0, 'door handle','Occupied','Checks repeatedly','Runs waiter'],
    [1, 0, 'pager','Occupied','Sleeps until wakeup','Can run other work'],
    [2, 1, 'wait estimate','Owner must run','Compare wait length','Assess contention'],
  ]),
  'os-coordination/1': clip('gate', ['Cars at gate', 'Available permits', 'Garage'], [
    [2, 1, 'permit A','B, C, D waiting','3 → 2','A parked'],
    [0, 1, 'car D','D waiting','0 permits','A, B, C parked'],
    [2, 1, 'returned permit','D admitted','1 returned, 1 taken','Full again'],
  ]),
  'os-coordination/2': clip('signal', ['Courier', 'Return tray', 'Attendant'], [
    [2, 1, 'empty tray','Ready to deliver','Empty; unlocked','Sleeps in wait'],
    [1, 0, 'book B17','Releases mutex','B17 present','Waiting'],
    [2, 0, 'bell signal','Notifies waiter','B17 still present','Eligible to wake'],
    [2, 1, 'tray mutex','Delivery complete','Protected check','Checks for B17'],
    [2, 1, 'book B17','Available','Empty; unlocked','Sorts outside lock'],
  ]),
  'os-coordination/3': clip('shelves', ['Baker', 'Warming rack', 'Customer'], [
    [0, 1, 'roll D','Waits for space','A, B, C · full','Waiting to take A'],
    [2, 1, 'roll A','Can check again','B, C · 2 of 3','Removes A'],
    [1, 0, 'roll D','Rechecks and adds D','B, C, D · full','Has A'],
    [2, 1, 'empty rack','Can add bread','Size bounded 0–3','Waits when empty'],
  ]),
  'os-deadlocks/1': clip('workbench', ['Costume maker A', 'Shared tools', 'Costume maker B'], [
    [0, 1, 'needle kit','Holds needle kit','Each tool exclusive','Holds scissors'],
    [1, 2, 'scissors','Still holds kit','No forced return','Still holds scissors'],
    [2, 0, 'kit request','Wants scissors','Circular wait','Wants needle kit'],
  ]),
  'os-deadlocks/2': clip('ledger', ['Job A', 'Kit manager', 'Job B'], [
    [1, null, 'acquisition rule','Holds 2; needs 1','4 kits; 1 free','Holds 1; needs 2'],
    [0, 1, 'last free kit','Gets 3rd; can finish','A returns 3 kits','Then B can finish'],
    [2, 1, 'alternative grant','2 held; needs 1','No free kits','2 held; needs 1'],
    [1, null, 'dependency check','Inspect A’s waits','Detect and recover','Inspect B’s waits'],
  ]),
  'os-deadlocks/3': clip('queue', ['Customer line', 'Corridor', 'Service desk'], [
    [2, 0, 'newer customer','Old customer waits','Clear','Others served'],
    [1, null, 'courier parcel','Customer skipped','Both step same way','No parcel delivered'],
    [0, 2, 'fair turn','Old customer served','Couriers take turns','Both can progress'],
  ]),
  'os-memory-basics/1': clip('map', ['Game', 'Page tables', 'Audio editor'], [
    [1, 0, 'read 0x3000','Requests 0x3000','Use game mapping','Separate context'],
    [1, 2, 'read 0x3000','Maps to 0x9000','Two physical pages','Maps to 0xE000'],
    [0, 1, 'score bytes','Reads game score','Mappings protected','Reads audio state'],
  ]),
  'os-memory-basics/2': clip('shelves', ['Boat shed gaps', 'Canoe', 'Reserved bay'], [
    [1, 0, '7 m canoe','5 m + 5 m free','Needs one 7 m gap','Separate bay'],
    [0, 1, 'fit check','Largest gap 5 m','Cannot fit','10 m free overall'],
    [2, null, '5 m kayak','Gaps still separate','7 m request pending','8 m bay; 3 m unused'],
  ]),
  'os-memory-basics/3': clip('gate', ['Exhibit request', 'Access guard', 'Museum zone'], [
    [1, 0, 'offset request','250 or 320','250 fits; 320 fails','Length 300'],
    [1, 0, 'access card','Write request','Write denied','Read-only zone'],
    [2, 1, 'read at 250','Read allowed','5000 + 250','Address 5250'],
  ]),
  'os-paging/1': clip('map', ['Parcel address', 'Page table', 'Physical rack'], [
    [0, null, 'parcel 3179','Page 3, offset 107','1024 bytes per page','Lookup pending'],
    [1, 0, 'page 3','Offset still 107','3 maps to frame 12','Frame 12 selected'],
    [2, 1, 'frame + offset','3179 translated','Frame 12 + offset 107','Address 12395'],
  ]),
  'os-paging/2': clip('map', ['Outer directory', 'Leaf table', 'Hotel room'], [
    [0, null, 'address 150','Index 2 of outer table','Inner index 1','Offset 6'],
    [1, 0, 'leaf reference','Outer 2 selected','Entry 1 → frame 7','16-byte frame'],
    [2, 1, 'frame 7','Outer 2','Inner 1','7 × 16 + 6 = 118'],
  ]),
  'os-paging/3': clip('map', ['Museum visitor', 'Guide’s TLB', 'Exhibit directory'], [
    [1, 0, 'page 6','Asks for page 6','Hit → frame 14','Walk unnecessary'],
    [2, 1, 'miss on page 6','Same request on miss','No cached entry','Page 6 → frame 14'],
    [1, 2, 'frame 14','Next visit','Cache 6 → 14','Mapping found'],
  ]),
  'os-virtual-memory/1': clip('shelves', ['Recipe reader', 'Kernel', 'Cookbook storage'], [
    [1, 0, 'page request','Touches illustration','Page fault','Contents on storage'],
    [1, null, 'mapping check','Read permitted','Choose a frame','Page available'],
    [1, 2, 'recipe page','Waiting to retry','Frame now resident','Illustration supplied'],
    [0, 1, 'retried read','Sees illustration','Mapping present','Page still backed'],
  ]),
  'os-virtual-memory/2': clip('shelves', ['Tray slot 0', 'Tray slot 1', 'Tray slot 2'], [
    [0, null, 'touch tray A','A used again','B loaded second','C loaded third'],
    [0, null, 'FIFO: tray D','D replaces A','B stays','C stays'],
    [1, null, 'LRU: tray D','A stays','D replaces B','C stays'],
    [1, 0, 'Clock hand','A bit 1 → 0','B bit 0; D replaces B','C bit 1'],
  ]),
  'os-virtual-memory/3': clip('shelves', ['Artist’s desk', 'Paint shelf', 'Canvas'], [
    [0, 1, 'red, green, blue','3 spaces full','Yellow on shelf','Needs yellow next'],
    [0, 1, 'yellow paint','Green, blue, yellow','Red evicted','Red needed next'],
    [1, 0, 'evicted palette','Repeated misses','Repeated transfers','Little time to paint'],
    [0, 1, 'fourth colour','4 colours fit','No repeated eviction','Painting resumes'],
  ]),
  'os-ipc-mechanisms/1': clip('queue', ['Baker', 'Byte pipe', 'Ticket reader'], [
    [1, 0, 'cake + pie slips','Writes two lines','9 bytes in order','No record yet'],
    [2, 1, 'CAK','Bytes in stream','6 bytes remain','CAK · partial'],
    [2, 1, 'last 6 bytes','Both lines written','Drained','CAKE then PIE'],
    [2, 1, 'read returns 0','All writers closed','Empty','EOF observed'],
  ]),
  'os-ipc-mechanisms/2': clip('map', ['Warehouse A', 'Reservation board', 'Warehouse B'], [
    [1, 0, 'shared mapping','Base 0x5000','One shared backing','Base 0xB000'],
    [2, 1, 'offset 0x10','Uses 0x5010','Same entry +16','Uses 0xB010'],
    [1, 0, 'reservation','Coordinates update','One valid record','Reads under protocol'],
  ]),
  'os-ipc-mechanisms/3': clip('queue', ['Cafe sender', 'Transport', 'Order reader'], [
    [2, 1, 'order envelopes','Sends SOUP and TEA','Message queue','2 distinct envelopes'],
    [1, 0, 'length prefix','Encode 4 and 3','4:SOUP3:TEA','4:SO incomplete'],
    [2, 1, 'remaining bytes','Both orders sent','Continuous stream','SOUP then TEA'],
  ]),
  'os-ipc-signals/1': clip('signal', ['Supervisor', 'Signal handler', 'Greenhouse loop'], [
    [1, 0, 'SIGTERM','Requests stop','Signal delivered','Watering active'],
    [2, 1, 'stop flag','Request sent','Sets flag briefly','Can observe request'],
    [2, null, 'cleanup','Awaiting exit','Handler returned','Close valves; exit'],
  ]),
  'os-ipc-signals/2': clip('desks', ['Bike owner', 'Repair counter', 'Pickup notice'], [
    [1, 0, 'blocking pickup','Waits at counter','Repair unfinished','No notice needed'],
    [0, 1, 'try later','Can come back later','Returns immediately','No pickup yet'],
    [0, 2, 'completion slip','Free after submission','Finishes repair','Signals completion'],
  ]),
  'os-ipc-signals/3': clip('signal', ['Weather stations', 'Readiness poll', 'Event loop'], [
    [1, 2, 'watch list','Station sockets','Register interests','Waits for input'],
    [2, 1, 'ready set','7 and 9 have data','Reports fd 7, fd 9','Receives ready set'],
    [2, 0, 'station bytes','Send available bytes','7 and 9 serviced','Accumulate fragments'],
    [1, 2, 'next wait','May receive new data','Watch remains active','Returns to polling'],
  ]),
  'os-files/1': clip('ledger', ['Archive directory', 'File object', 'Stored contents'], [
    [1, 0, 'draft.txt','Name: draft.txt','Object 326','Route card'],
    [2, 1, 'metadata','Entry unchanged','Length 10 bytes','Ten stored bytes'],
    [0, null, 'route.txt','Name: route.txt','Still object 326','Same ten bytes'],
  ]),
  'os-files/2': clip('shelves', ['Blueprint file', 'Open descriptor', 'Drawing desk'], [
    [1, 0, 'open handle','BLUEPRINT!','Offset 0','No bytes yet'],
    [2, 1, 'BLUE','6 bytes left','Offset 4','Reads BLUE'],
    [2, 1, 'PRI','Suffix NT!','Offset 7','Reads PRI'],
    [1, 2, 'close handle','File persists','Descriptor closed','BLUE and PRI read'],
  ]),
  'os-files/3': clip('map', ['Archive names', 'File object', 'Signpost'], [
    [1, 0, 'backup.obj','original.obj + backup','88 · two hard links','No signpost yet'],
    [2, 0, 'current.obj','original.obj exists','88 still reachable','Targets original.obj'],
    [0, null, 'remove old name','backup.obj remains','88 · one hard link','current.obj dangling'],
    [1, 0, 'open handle','Last name may go','Open refs keep data','Target path missing'],
  ]),
  'os-storage-io/1': clip('map', ['Shelf requests', 'Archive cart', 'Travel ledger'], [
    [1, 0, '10, 60, 55','Mapped from file','Starts at shelf 50','Distance 0'],
    [2, 1, 'FCFS path','Arrival order','50 → 10 → 60 → 55','40 + 50 + 5 = 95'],
    [2, 1, 'SSTF path','Closest next','50 → 55 → 60 → 10','5 + 5 + 50 = 60'],
    [2, null, 'wait record','Far shelves may wait','Travel 60 or 95','Compare fairness too'],
  ]),
  'os-storage-io/2': clip('shelves', ['Booking clerk', 'Page cache', 'Durable archive'], [
    [1, 0, 'reservation','write returned','Dirty bytes','Old data possible'],
    [2, 1, 'sync request','Requests sync','Writeback requested','Persistence pending'],
    [0, 2, 'sync result','Checks result','Flush processed','Storage work finished'],
    [2, 0, 'directory sync','New or renamed file','Data already synced','Persist name as needed'],
  ]),
  'os-storage-io/3': clip('workbench', ['Airport porter', 'DMA conveyor', 'Holding area'], [
    [1, 0, 'buffer descriptor','Sets destination','Knows allowed buffer','Reserved memory'],
    [2, 1, 'luggage batch','Free for other work','Transfers payload','Bytes arrive'],
    [0, 1, 'completion notice','Observes completion','Transfer finished','Ownership can change'],
    [0, 2, 'finished buffer','Processes results','Can accept next job','Ready for CPU'],
  ]),
  'os-linux-tools/1': clip('ledger', ['Thumbnail service', 'Process monitor', 'Thread view'], [
    [1, 0, 'service PID','Slow thumbnails','Find command + parent','Not sampled yet'],
    [1, 0, 'CPU samples','250% CPU','≈ 2.5 busy cores','Sample over time'],
    [2, 1, 'worker samples','Target service','PID established','Compare each thread'],
  ]),
  'os-linux-tools/2': clip('shelves', ['Reading room', 'Memory counters', 'Pressure history'], [
    [1, 0, '16 GiB total','Useful pages cached','0.8 free; 5.6 available','One snapshot'],
    [2, 1, 'pressure sample','Cache may be reclaimed','Check reclaim + swap','Look for sustained load'],
    [2, 0, 'later samples','Changing workload','Compare memory growth','Correlate with delays'],
  ]),
  'os-linux-tools/3': clip('ledger', ['Archive service', 'Live handles', 'Diagnostic trace'], [
    [2, 0, 'open request','Open fails','May be exhausted','EMFILE'],
    [1, 0, 'handle counts','Requests finish','40 → 180 → 250','Count keeps rising'],
    [1, 2, 'open/close pairs','Inspect all exits','Find unclosed handles','Check leak hypothesis'],
    [2, null, 'next symptom','Recheck slowdown','Count after fixes','Choose matching tool'],
  ]),
  'os-protection/1': clip('gate', ['Audit notebook', 'Credential check', 'Caller'], [
    [0, null, 'mode 0640','Owner rw-, group r--','Others ---','Mira owns file'],
    [1, 2, 'group member','Audit-group file','Group permits read','Write denied by mode'],
    [1, 0, 'path checks','Parent directory','Check path and policy','Final access decision'],
  ]),
  'os-protection/2': clip('desks', ['Studio A', 'Host OS', 'Studio B'], [
    [1, 0, 'local PID 1','Local manager 1','Distinct host tasks','Local manager 1'],
    [1, 2, 'cgroup budget','Bounded allocation','Accounts for usage','Own resource budget'],
    [1, 0, 'kernel request','Separate namespace','One shared kernel','Separate namespace'],
  ]),
  'os-protection/3': clip('workbench', ['Cockpit A', 'Hypervisor', 'Cockpit B'], [
    [0, 1, 'virtual controls','Virtual machine A','Models hardware','Virtual machine B'],
    [2, 1, 'guest boot','Runs kernel A','Manages guests','Runs kernel B'],
    [1, 2, 'CPU / RAM request','Receives host capacity','Allocates real hardware','Receives host capacity'],
  ]),
  'os-rtos/1': clip('clock', ['Guard control', 'Quality snapshot', 'Dashboard'], [
    [0, null, 'guard response','Hard deadline','Decision window','Display update'],
    [1, null, 'late snapshot','Deadline required','Late result discarded','Can still update'],
    [2, null, 'late update','Hard requirement','Firm requirement','Late but still useful'],
  ]),
  'os-rtos/2': clip('clock', ['Conveyor check', 'Scheduler at 12', 'Report'], [
    [1, 0, 'job parameters','Period 6; due 18','Both ready','Period 10; due 16'],
    [0, 1, 'RM dispatch','Shorter period wins','Compare 6 and 10','Report ready'],
    [2, 1, 'EDF dispatch','Check ready','Compare 18 and 16','Earlier due time wins'],
    [1, null, 'timing analysis','Execution cost','Check feasibility','Interference + cost'],
  ]),
  'os-rtos/3': clip('clock', ['Thumbnail L', 'Shutter H', 'Encoder M'], [
    [1, 0, 'locked metadata','Holds lock at 1 ms','Blocked at 1 ms','Ready to run'],
    [2, null, 'CPU interval','Resumes 5–7 ms','Waits 1–7 ms','Runs 1–5 ms'],
    [0, 1, 'boosted priority','Runs 1–3; unlocks','Wait falls to 2 ms','Waits behind L'],
    [1, 0, 'metadata lock','Normal priority again','Runs 3–4 ms','Runs 4–8 ms'],
  ]),
  'os-rtos-design/1': clip('clock', ['Conveyor sensor', 'Interrupt handler', 'Sorting task'], [
    [1, 0, 'sensor event','Event at 2 µs','Enters at 3 µs','Waiting'],
    [1, null, 'event record','Acknowledged','Runs 3–4 µs','Work queued'],
    [2, 1, 'sorting job','Event recorded','Returns at 4 µs','Runs 4–7 µs'],
    [2, 0, 'response time','Event at 2 µs','Latency 1 µs','Done at 7; total 5 µs'],
  ]),
  'os-rtos-design/2': clip('clock', ['Painting task', 'Delay budget', 'Deadline'], [
    [0, null, 'paint operation','Execution C = 3 ms','Compute delays next','9 ms from release'],
    [1, 0, 'delay estimates','C = 3 ms','J 1 + B 1 + I 2 = 4','9 ms bound required'],
    [2, 1, '7 ms bound','3 ms execution','4 ms other delays','9 − 7 = 2 ms slack'],
    [1, null, 'bound check','Verify execution bound','Verify J, B and I','Recheck if changed'],
  ]),
  'os-rtos-design/3': clip('clock', ['Robot checks', 'Watchdog', 'Recovery'], [
    [1, 0, 'health checkpoint','Motion + sensor OK','Refresh permitted','Idle'],
    [1, 0, 'valid refresh','Next checks stall','Last refresh at 0 ms','No new refresh'],
    [2, 1, 'timeout','Still stalled','Expires at 10 ms','Action triggered'],
    [2, null, 'recovery check','Check restart state','Timeout handled','Verify safe condition'],
  ]),
};
