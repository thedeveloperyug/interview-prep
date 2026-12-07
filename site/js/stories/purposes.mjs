import { osPurposes } from '../os-curriculum.mjs';
import { handbookPurposes } from '../handbook-labs.mjs';
// Each entry answers why the learner would use this concept in its worked example.
export const purposes = {
  ...handbookPurposes,
  ...osPurposes,
  compilation: [
    'Let two map screens share the same declarations without repeating them by hand.',
    'Turn a travel-time formula into instructions a processor can run.',
    'Build the route calculator and the map screen separately, then connect the call between them.',
    'Give every caller the same distance function when several files include its declaration.'],
  variables: [
    'Keep fractional temperatures, whole degrees and the heater switch in forms that fit their jobs.',
    'Add two sensor readings without accidentally storing a wrapped result.',
    'Keep the half degree when averaging two integer thermometer readings.',
    'Find out whether a general sensor handle can safely provide a temperature reading.'],
  operators: [
    'Decide whether someone still has time to pass through a timed door.',
    'Skip a badge lookup when the reader is already offline.',
    'Check one permission without disturbing the other flags in a badge.',
    'Make the door test the intended permission bit even when operators have different priorities.'],
  'control-flow': [
    'Send each scanner event to the matching part of the parcel system.',
    'Choose whether a scanner should check for work first or show its prompt at least once.',
    'Weigh every parcel on a shelf without managing an index.',
    'Skip a bad reading and stop the batch when the end marker arrives.'],
  functions: [
    'Let the checkout screen call pricing code that lives in a different file.',
    'Decide whether a helper should edit the customer’s cart or work on a copy.',
    'Give regular and group bookings a simple call while keeping their pricing rules separate.',
    'Count seats in nested bookings by asking each smaller booking for its own total.'],
  arrays: [
    'Jump straight to a numbered seat by calculating its distance from the first slot.',
    'Show the station name on a ticket without copying all its characters.',
    'Keep a seat number and its reservation state together so they travel as one value.',
    'Use both billing and rail codes in the same program without mixing up their names.'],
  'memory-layout': [
    'Understand which parts of a photo editor exist as soon as the program starts.',
    'Let a resize operation keep temporary values and return to the right place.',
    'Keep a photo’s pixels alive after the function that loaded them returns.'],
  pointers: [
    'Let a calibration tool update the actual sensor sample through its address.',
    'Move between samples in one buffer without copying them.',
    'Spot when a saved address can no longer safely reach a live sample.',
    'Express whether a sample must be present or may be missing.'],
  allocation: [
    'Create as many map tiles as the selected level needs and release them together.',
    'Keep track of who releases a level’s storage when the player leaves it.',
    'Construct the next level object in an existing slot with suitable size and alignment.'],
  raii: [
    'Close a recording automatically when its owning object leaves scope.',
    'Release recording resources even when processing fails midway.',
    'Have a recording session clean up the resources that its members already own.'],
  'smart-pointers': [
    'Hand a download buffer to its next owner without copying the file.',
    'Keep one image alive while two views are displaying it.',
    'Let a cache find an image without forcing the image to stay in memory.'],
  allocators: [
    'Lay out position records so each field starts at an address the processor can use.',
    'Choose where a frame’s temporary containers obtain their storage.',
    'Reclaim a frame’s temporary memory together when rendering ends.'],
  encapsulation: [
    'Keep an invalid fare from changing a transit card’s balance.',
    'Read one passenger’s card balance without changing that card.',
    'Separate one card’s data from information shared by every card.'],
  lifecycle: [
    'Give a device valid settings whether it is opened with defaults or a chosen name.',
    'Make the caller explicitly choose when a value should become a device object.',
    'Keep a device’s dependencies alive until the components that use them have closed.'],
  'copy-move': [
    'Duplicate a drawing layer so editing the copy leaves the original usable.',
    'Let a layer operation reuse a temporary buffer when the caller can give it away.',
    'Transfer a large pixel buffer without copying every pixel.',
    'Return a finished layer by value and let its owning members handle cleanup.'],
  'operator-overloading': [
    'Express a position plus a displacement in the same order as the geometry.',
    'Print a selected point using the same stream as the rest of the drawing.',
    'Give a specific printer access to coordinates while keeping other callers outside.'],
  inheritance: [
    'Share common device behavior across related types of hardware.',
    'Give a board one device identity when two interfaces lead back to the same base.',
    'Choose which inherited operations a caller can use on a device.'],
  polymorphism: [
    'Select a drawing operation from argument types already known during compilation.',
    'Ask different shapes for their area through one common interface.',
    'Release the complete shape when a drawing stores it through a base pointer.',
    'Understand how a call on a general shape reaches a concrete implementation.'],
  'template-basics': [
    'Reuse a sampling buffer with different kinds of measurements.',
    'Make the sample count part of the buffer type when the size is fixed.',
    'Give typical callers a ready-to-use buffer while allowing different settings.'],
  specialization: [
    'Generate the formatter needed for a concrete data type.',
    'Display a switch as a named state even when other values use the generic formatter.',
    'Apply one formatting rule to a whole family of pointer types.'],
  variadic: [
    'Accept a variable number of log arguments while retaining their types.',
    'Choose how an expression groups its operands when the order affects the result.',
    'Let an empty logging or counting batch produce a meaningful starting value.'],
  'compile-time': [
    'Prepare a known table size before the program starts serving requests.',
    'Choose the implementation that fits the input type during compilation.',
    'Keep an unsuitable overload out of consideration for an unsupported type.'],
  concepts: [
    'Name the operations a measurement must support before a function can use it.',
    'Give the compiler a rule for accepting or rejecting a candidate overload.',
    'Let callers use a generic operation with types that meet its contract.'],
  sequences: [
    'Grow a playlist while understanding when old references to songs become invalid.',
    'Add urgent and regular tracks at opposite ends of a play queue.',
    'Insert a song next to a known list node while keeping other nodes in place.',
    'Give a fixed-band equalizer exactly one slot per band.'],
  associative: [
    'Show a catalogue in name order and choose whether repeated keys are allowed.',
    'Look up one order by its number without walking through every order.',
    'Understand why a growing hash table occasionally rearranges its buckets.'],
  adapters: [
    'Undo the user’s most recent edit first.',
    'Let the printer serve waiting documents in arrival order.',
    'Run the most urgent pending job before less urgent work.'],
  iterators: [
    'Read reminders from a one-pass stream without assuming you can go back.',
    'Choose a navigation operation the underlying reminder collection supports.',
    'Continue through a reminder list safely after removing the current item.'],
  algorithms: [
    'Turn raw sales figures into a filtered or transformed report.',
    'Jump to the first qualifying sale in a sorted collection.',
    'Let independent sales calculations share processing work safely.',
    'Describe a filtered report that computes each entry only when it is requested.'],
  deduction: [
    'Choose whether dragging a point updates the original coordinate or a temporary copy.',
    'Return editable access to a coordinate when that is what the caller needs.',
    'Give the two parts of a coordinate readable local names.'],
  lambdas: [
    'Choose whether a photo filter remembers the slider setting or reads its current value.',
    'Let a filter own the settings it needs when it runs later.',
    'Store different filter implementations behind a common call signature.'],
  vocabulary: [
    'Represent a missing reading without inventing a special temperature value.',
    'Store one of several known measurement types and handle the active one.',
    'Choose between a record with fixed fields and storage for open-ended data.',
    'Return either a usable record or a reason the reader rejected it.'],
  exceptions: [
    'Let a failed save reach the part of the editor that can tell the user.',
    'Keep the previous version usable if writing the replacement fails.',
    'Let a container choose a safe way to relocate an edit history.',
    'Make an expected save failure visible in a function’s return value.'],
  utilities: [
    'Build a report path and timeout using types that express what the values mean.',
    'Expose a report interface while keeping its implementation details in the module.',
    'Format just the requested part of a report batch without copying the whole buffer.',
    'Ship a report tool on compilers that support different language features.'],
  threads: [
    'Keep a photo editor responsive while workers brighten different parts of one image.',
    'Let the user cancel a long export between tiles and finish the worker cleanly.',
    'Give a worker its own boundaries while allowing it to reach the original pixels.'],
  'data-races': [
    'See why two simultaneous counter updates need coordination to preserve both changes.',
    'Protect the whole counter update when workers edit shared state.',
    'Let a preview give up waiting for a busy resource and try again later.',
    'Let several readers browse a catalogue while updates still have exclusive access.'],
  locks: [
    'Release a seat-map lock on every exit path from a booking operation.',
    'Let someone else use the seat map while the first caller does slower independent work.',
    'Transfer a reservation between two maps without each caller waiting on the other.',
    'Load fares once even when several booking threads request them at the same time.'],
  communication: [
    'Let a worker sleep until there is an image in the queue.',
    'Limit how many image decodes can use scarce resources at once.',
    'Keep image-processing stages in step when a later stage needs earlier results.'],
  async: [
    'Choose whether generating a cover must start now or can wait for the result consumer.',
    'Let multiple views use the result of one completed cover render.',
    'Let a caller wait for a result produced by a callback elsewhere.'],
  atomics: [
    'Let competing producers reserve distinct sequence numbers.',
    'Publish a ready flag so another worker can safely read the prepared pixels.',
    'Recognize when a value can change away and back before a worker checks it.',
    'Reduce cache traffic when independent workers frequently update adjacent counters.'],
  coroutines: [
    'Pause a parser partway through a message and resume when more data arrives.',
    'Define how the parser hands results or failures back to its caller.',
    'Release a suspended parser’s frame when its owner is finished with it.'],
  'build-systems': [
    'List the source files and dependencies needed to build a particular program.',
    'Rebuild the affected parts after an edit and reuse the rest.',
    'Decide how a library will travel with the program that uses it.'],
  debugging: [
    'Stop where the wrong item is selected and inspect the actual index.',
    'Choose instrumentation that helps locate a bad memory access or invalid operation.',
    'Choose a diagnostic tool that can reveal timing-dependent mistakes or lost memory.'],
  performance: [
    'Read just the coordinates needed by a calculation while using each cache line well.',
    'Understand why an unpredictable decision inside a busy loop can cost time.',
    'Compare builds of a real workload before choosing optimization flags.',
    'Find which call paths consume the most time before rewriting the code.']
};
