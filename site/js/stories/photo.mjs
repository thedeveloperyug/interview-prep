export const threadFrames = [
  { main: 'Open image', workers: ['Absent', 'Absent'], locals: ['—', '—'], pixels: [10, 20, 30, 40], writes: [] },
  { main: 'Start A', workers: ['Runnable', 'Absent'], locals: ['first 0 · last 2', '—'], pixels: [10, 20, 30, 40], writes: [] },
  { main: 'Start B', workers: ['Runnable', 'Runnable'], locals: ['first 0 · last 2', 'first 2 · last 4'], pixels: [10, 20, 30, 40], writes: [] },
  { main: 'Draw toolbar', workers: ['Edit pixel 0', 'Edit pixel 2'], locals: ['i = 0', 'i = 2'], pixels: [20, 20, 40, 40], writes: [0, 2] },
  { main: 'Join A', workers: ['Finish pixel 1', 'Runnable'], locals: ['return → frame ends', 'i = 3'], pixels: [20, 30, 40, 40], writes: [1] },
  { main: 'Join B', workers: ['Returned', 'Finish pixel 3'], locals: ['frame ended', 'return → frame ends'], pixels: [20, 30, 40, 50], writes: [3] },
  { main: 'Display pixels', workers: ['Joined', 'Joined'], locals: ['frame ended', 'frame ended'], pixels: [20, 30, 40, 50], writes: [] },
];
