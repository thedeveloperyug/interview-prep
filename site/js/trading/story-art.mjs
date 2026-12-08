import { escape } from '../ui.mjs';

// Worked illustrations follow the starter program. Edited runs have a separate stdout-driven replay.
export const storyFrames = {
  'order-book': [
    {
      title: 'Join the line at one price',
      caption:
        'Two sellers post offers at 103 ticks per share. Seller #1 offers five shares and arrives first. Seller #2 offers four and waits behind #1.',
    },
    {
      title: 'Change the quantity',
      caption:
        'Seller #1 reduces five shares to three. This book lets a reduction keep the original place in line. Seller #2 still waits behind #1.',
    },
    {
      title: 'Fill the oldest offer',
      caption:
        'Buyer #4 asks for five shares at up to 103 ticks each. The matcher takes all three from seller #1 at 103. The buyer still needs two.',
    },
    {
      title: 'Leave the remainder on the book',
      caption:
        'The matcher takes two more from seller #2 at 103. The buyer now has five. Seller #2 still offers its remaining two shares to the next buyer.',
    },
  ],
  'tick-ring': [
    {
      title: 'Put a complete message in a tray',
      caption:
        'Think of a four-tray parcel carousel. The network thread decodes “1,101,4” as sequence 1, price 101 and size 4, writes the full tick into tray 0, then publishes the new write position.',
    },
    {
      title: 'Catch a burst while the reader is busy',
      caption:
        'Ticks 1, 2 and 3 occupy the three usable trays. Advancing the writer again would catch the reader, so tick 4 is dropped. The malformed “oops” packet was rejected during parsing.',
    },
    {
      title: 'Read in arrival order',
      caption:
        'The strategy thread copies ticks 1, 2 and 3 in order. After each copy it publishes the new read position, making the old tray safe for the network thread to reuse.',
    },
    {
      title: 'Notice the missing delivery',
      caption:
        'Tick 5 enters tray 3 and is read next. Both cursors wrap to tray 0. The strategy expected sequence 4, which tells it that a market update is missing.',
    },
  ],
  'event-dispatch': [
    {
      title: 'Connect the two listeners',
      caption:
        'Picture a shop sending each new price to a display and a warning bell. The C++ dispatcher holds references to a midpoint calculator and a spread alarm. The alarm threshold is three ticks.',
    },
    {
      title: 'Send the first quote to both',
      caption:
        'A bid is the buyer’s offer. An ask is the seller’s price. For 100 and 102, the first listener displays their midpoint of 101. The second sees a spread of two, so the count stays zero.',
    },
    {
      title: 'Let a wide spread ring the bell',
      caption:
        'The same two listeners receive 100 and 106 in order on one thread. The midpoint becomes 103. The six-tick spread exceeds three and the alarm counts one wide quote.',
    },
    {
      title: 'Remember the earlier alarm',
      caption:
        'The next quote is 103 and 104. Its midpoint is 103.5 and its spread is one. The bell stays quiet, and the cumulative wide-quote count remains one.',
    },
  ],
  'risk-gate': [
    {
      title: 'Reserve room for an accepted order',
      caption:
        'Picture a ticket desk with ten seats. Seven reservations leave three available even before anyone arrives. In the gateway, buy order #1 reserves room for seven shares against a ten-share limit.',
    },
    {
      title: 'Turn away a request that would overbook',
      caption:
        'A second buyer asks for four. Seven already reserved plus four requested would reach eleven. The gateway rejects order #2 and keeps the original seven reserved.',
    },
    {
      title: 'Convert two promises into fills',
      caption:
        'Two shares from order #1 actually trade. Like two ticket holders taking their seats, those two move from reserved to filled. The order still has five outstanding shares.',
    },
    {
      title: 'Release only what is still waiting',
      caption:
        'Canceling the rest of order #1 releases five reservations. The two completed fills stay in the account. It now owns two shares with zero open buys.',
    },
  ],
  'latency-budget': [
    {
      title: 'Price one local delivery in time',
      caption:
        'Imagine timing the journey of a packet like a courier delivery. The example assumes 600 ns to receive it, ten cache hits at 1 ns each and two memory reads at 80 ns each. That sums to 770 ns.',
    },
    {
      title: 'Collect one hundred arrivals',
      caption:
        'In this model, 97 packets finish in 770 ns. The last three also wait 4,000 ns for the thread to wake. Each of those takes 4,770 ns. Every square on the sample board represents one packet.',
    },
    {
      title: 'Choose the 50th and 99th times',
      caption:
        'Sort the 100 delays from shortest to longest. The 50th square gives p50, or the median. The 99th square gives p99, so the three slow packets move p99 to 4,770 ns.',
    },
    {
      title: 'Add the external trip separately',
      caption:
        'The model assigns another 20,000 ns to the external round trip. Adding that fixed trip to the local p99 gives 24,770 ns, or 24.77 µs. You can change these assumptions in the program.',
    },
  ],
  'trading-session': [
    {
      title: 'Receive an offer',
      caption:
        'Packet “1,103,3” says the first update offers three shares at 103 ticks. The network worker publishes it in the ring. The consumer checks sequence 1, loads the offer and tells the strategy.',
    },
    {
      title: 'Trace the first acknowledgment',
      caption:
        'The strategy requests two shares. The gateway accepts and reserves them. The venue supplies both at 103, and the fill acknowledgment moves two shares into the account’s position.',
    },
    {
      title: 'Stop an out-of-band order at the gate',
      caption:
        'Packet 2 offers one share at 106. The strategy asks to buy two at that price, but the gateway’s upper bound is 105. The request stops there and the filled position stays at two.',
    },
    {
      title: 'Pause when an update goes missing',
      caption:
        'Sequence 4 arrives while sequence 3 is expected. The consumer marks its picture stale and holds for a new snapshot, an up-to-date copy of the book. The strategy receives no quote for this packet.',
    },
  ],
};

const ink = '#202e32',
  muted = '#4c6060',
  paper = '#f8f4e9',
  rule = '#b8c4bb';
const green = '#19634f',
  mint = '#9dd7b1',
  ochre = '#93421e',
  peach = '#ffc69b',
  red = '#953d35';

function label(x, y, text, { size = 17, weight = 600, fill = ink, anchor = 'start', mono = false } = {}) {
  const font = mono ? 'ui-monospace, monospace' : 'system-ui, sans-serif';
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${escape(text)}</text>`;
}
function line(d, stroke = ink, width = 2, extra = '') {
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
}
function rect(x, y, w, h, fill, stroke = 'none', radius = 0) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
}
function circle(x, y, r, fill, stroke = 'none', width = 2) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}
function move(art, dx, dy, delay = 0) {
  return `<g class="ts-travel" style="--ts-x:${dx}px;--ts-y:${dy}px;--ts-delay:${delay}ms">${art}</g>`;
}
function tag(x, y, w, word, fill, fg = ink) {
  return (
    rect(x, y, w, 29, fill, 'none', 5) +
    label(x + w / 2, y + 20, word, { size: 15, fill: fg, weight: 730, anchor: 'middle' })
  );
}
function envelope(x, y, word, fill = mint) {
  return `<g transform="translate(${x} ${y})">${rect(0, 0, 44, 31, fill, ink, 3)}
    ${line('M2 3l20 14L42 3', ink, 1.5)}${label(22, 27, word, { size: 12, weight: 800, anchor: 'middle', mono: true })}</g>`;
}
function foilTicket(x, y, w, h, color) {
  return `<path d="M${x + 5} ${y}h${w - 10}q5 0 5 5v${h / 2 - 11}a6 6 0 0 0 0 12v${h / 2 - 11}q0 5 -5 5h-${w - 10}q-5 0 -5 -5v-${h / 2 - 11}a6 6 0 0 0 0 -12v-${h / 2 - 11}q0 -5 5 -5Z" fill="${color}" stroke="${ink}" stroke-width="2"/>`;
}
function strip(x, y, w, lines = 3) {
  return Array.from({ length: lines }, (_, i) =>
    line(`M${x} ${y + i * 5}h${w - (i % 2) * 5}`, muted, 1),
  ).join('');
}

function bookScene(step) {
  const qty = [
    [5, 4],
    [3, 4],
    [0, 4],
    [0, 2],
  ][step];
  const filled = [0, 0, 3, 5][step];
  // Price rail with the oldest resting order on the left.
  let art = label(20, 30, 'Sell queue at 103 ticks', { size: 21, weight: 760 });
  art += line('M22 55H330', ink, 5) + line('M24 59H328', rule, 2);
  [0, 1].forEach((i) => {
    const x = 25 + i * 153;
    const ticket =
      foilTicket(x, 65, 137, 124, qty[i] ? (i ? '#e6e6d3' : mint) : '#e4e6de') +
      label(x + 12, 90, 'SELLER #' + (i + 1), { size: 16, mono: true }) +
      line(`M${x + 10} 101h117`, muted, 1, 'stroke-dasharray="4 4"') +
      label(x + 12, 138, String(qty[i]), { size: 38, weight: 760, fill: qty[i] ? ink : muted }) +
      label(x + 12, 163, qty[i] ? 'shares left' : 'sold out', { size: 16, fill: muted }) +
      line(`M${x + 62} 56v17`, ink, 5) +
      circle(x + 62, 55, 5, ink);
    art += step === 0 || (step === 1 && i === 0) ? move(ticket, 0, -13, i * 140) : ticket;
  });
  art +=
    label(25, 214, 'First in line', { size: 15, fill: muted }) +
    label(178, 214, 'Second in line', { size: 15, fill: muted });
  art +=
    rect(346, 18, 154, 208, '#ece4cf', ink, 7) + label(362, 44, 'Buy ticket #4', { size: 18, weight: 760 });
  if (step < 2) {
    art +=
      line('M361 60h121', rule, 1) +
      label(364, 100, 'Waiting for', { size: 17 }) +
      label(364, 124, 'a buyer', { size: 17 }) +
      strip(364, 174, 85);
  } else {
    art += label(362, 71, '5 requested', { size: 17, fill: muted }) + line('M361 83h124', rule, 1);
    for (let i = 0; i < 5; i++) {
      const x = 364 + (i % 3) * 39,
        y = 103 + Math.floor(i / 3) * 35;
      const share =
        rect(x, y, 30, 24, i < filled ? '#d9ad59' : paper, ink, 3) +
        line(`M${x + 9} ${y + 12}h12`, i < filled ? ochre : rule);
      art +=
        i < filled && i >= (step === 2 ? 0 : 3)
          ? move(share, step === 2 ? -205 : -94, -15, (i % 3) * 150)
          : share;
    }
    art += label(362, 192, filled + ' of 5 filled', { size: 20, weight: 760 });
  }
  const footer = [
    'Two sellers, one price',
    'Seller #1 keeps first place',
    '3 shares from seller #1',
    '2 more shares from seller #2',
  ][step];
  return (
    art + line('M20 236H500', rule, 1) + label(24, 264, footer, { size: 18, weight: 690, fill: green })
  );
}

function ringScene(step) {
  const contents = [
    [1, 0, 0, 0],
    [1, 2, 3, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ][step];
  const cursor = [
    [1, 0],
    [3, 0],
    [3, 3],
    [0, 0],
  ][step];
  const boxes = [
    [72, 65],
    [212, 65],
    [212, 151],
    [72, 151],
  ];
  let art = label(20, 30, 'Four-tray message carousel', { size: 21, weight: 760 });
  art += `<rect x="69" y="88" width="213" height="92" rx="46" fill="none" stroke="${ink}" stroke-width="36"/>
        <rect x="69" y="88" width="213" height="92" rx="46" fill="none" stroke="#b3c5b7" stroke-width="31"/>
        <rect class="ts-belt" x="69" y="88" width="213" height="92" rx="46" fill="none" stroke="#60796b" stroke-width="13" stroke-dasharray="3 8"/>`;
  for (let i = 0; i < 4; i++) {
    const [x, y] = boxes[i];
    art += rect(x, y, 72, 55, contents[i] ? '#b8dbbd' : '#e9e7d9', ink, 6);
    art += label(x + 36, y + 17, 'TRAY ' + i, { size: 12, mono: true, anchor: 'middle', fill: muted });
    if (contents[i]) {
      const content = label(x + 36, y + 42, '#' + contents[i], { size: 22, weight: 800, anchor: 'middle' });
      art += move(content, 0, -16, i * 80);
    } else art += line(`M${x + 24} ${y + 34}h24`, rule, 2);
  }
  art += line('M159 87h28m-5 -5 5 5 -5 5', ink) + line('M187 180h-28m5 -5 -5 5 5 5', ink);
  art += label(335, 64, ['Network writes', 'Queue is full', 'Strategy reads', 'Sequence check'][step], {
    size: 20,
    weight: 750,
  });
  const first = ['Packet #1', 'Drop tick #4', 'Read #1, #2, #3', 'Expected #4'][step];
  const second = ['101 × 4 shares', '3 ticks waiting', '3 trays freed', 'Received #5'][step];
  art +=
    label(336, 97, first, { size: 18, fill: step === 1 ? red : ink }) +
    label(336, 122, second, { size: 17, fill: muted });
  const packet = envelope(
    338,
    151,
    step === 0 ? '1' : step === 1 ? '4' : step === 2 ? '3' : '5',
    step === 1 ? peach : mint,
  );
  art += move(packet, step === 2 || step === 3 ? -66 : 34, step === 1 ? -16 : 0);
  if (step === 1) art += line('M391 153l18 20m0 -20 -18 20', red, 3);
  art += line('M20 230H500', rule, 1);
  art +=
    label(25, 260, 'Read index  ' + cursor[1], { size: 19, mono: true, fill: green }) +
    label(277, 260, 'Write index  ' + cursor[0], { size: 19, mono: true, fill: ochre });
  return art;
}

function dispatchScene(step) {
  const bid = [null, 100, 100, 103][step],
    ask = [null, 102, 106, 104][step],
    mid = ['—', '101', '103', '103.5'][step];
  let art = label(20, 30, 'One quote reaches two listeners', { size: 21, weight: 760 });
  art +=
    foilTicket(21, 77, 128, 109, peach) +
    label(34, 103, 'MARKET', { size: 16, mono: true }) +
    label(34, 136, step ? 'Bid ' + bid : 'Bid  —', { size: 19 }) +
    label(34, 164, step ? 'Ask ' + ask : 'Ask  —', { size: 19 });
  art +=
    line('M149 130h25q13 0 13 -13V99q0 -12 14 -12h46', rule, 4) +
    line('M149 130h25q13 0 13 13v29q0 12 15 12h45', rule, 4);
  art += circle(186, 130, 6, ink);
  if (step)
    art +=
      move(circle(240, 87, 6, green, ink), -81, 36, 0) +
      move(circle(240, 184, 6, ochre, ink), -81, -41, 350);
  // A dial and a separate physical bell make each callback's job visible.
  art += rect(251, 52, 247, 77, '#e2e9d9', ink, 7);
  art += line('M265 106a26 26 0 0 1 52 0', ink, 3) + line('M268 101l4 -1m18 -21v5m21 8 -3 2', muted, 2);
  const hands = ['M291 105l-17 0', 'M291 105l-9 -15', 'M291 105l8 -17', 'M291 105l12 -15'];
  art += line(hands[step], green, 3) + circle(291, 105, 3, ink);
  art +=
    label(333, 78, 'Midpoint', { size: 17, fill: muted }) + label(333, 113, mid, { size: 30, weight: 760 });
  art += rect(251, 149, 247, 76, step === 2 ? '#f7d2aa' : '#eae7db', ink, 7);
  const bell =
    line('M272 201h37l-5 -8v-10q0 -13 -13 -13t-13 13v10z', ink, 2.8) +
    circle(291, 167, 2.5, ink) +
    line('M286 207q5 5 10 0', ink, 2);
  art += step === 2 ? `<g class="ts-bell">${bell}</g>` : bell;
  if (step === 2) art += line('M268 176q-4 4 -4 9m48 -10q5 4 5 10', ochre, 2);
  art +=
    label(333, 176, 'Wide-spread alarm', { size: 16, fill: muted }) +
    label(333, 209, step >= 2 ? '1 alert' : '0 alerts', { size: 22, weight: 750 });
  const foot = [
    'Connect midpoint first, alarm second',
    '102 − 100 = 2 ticks',
    '106 − 100 = 6 ticks',
    '104 − 103 = 1 tick',
  ][step];
  return (
    art +
    line('M20 236H500', rule, 1) +
    label(23, 264, foot, { size: 18, fill: step === 2 ? ochre : green })
  );
}

function seat(x, y, status) {
  const fill = status === 'filled' ? mint : status === 'reserved' ? '#f4c17f' : paper;
  let art =
    rect(x + 3, y, 35, 22, fill, ink, 6) +
    rect(x + 1, y + 17, 39, 10, fill, ink, 3) +
    line(`M${x + 6} ${y + 29}v4m28 -4v4`, ink, 2);
  if (status === 'filled') art += line(`M${x + 13} ${y + 9}l5 5 9 -9`, green, 2.5);
  if (status === 'reserved')
    art += label(x + 21, y + 14, 'R', { size: 13, mono: true, weight: 750, anchor: 'middle' });
  return art;
}
function riskScene(step) {
  const fills = [0, 0, 2, 2][step],
    reserved = [7, 7, 5, 0][step];
  let art = label(20, 30, 'Ten seats represent a ten-share limit', { size: 21, weight: 760 });
  art +=
    foilTicket(20, 65, 152, 132, step === 1 ? peach : '#d7e7d9') +
    label(34, 93, ['ORDER #1', 'ORDER #2', 'FILL #1', 'CANCEL #1'][step], { size: 17, mono: true }) +
    line('M33 103H159', muted, 1, 'stroke-dasharray="4 4"') +
    label(35, 143, ['Buy 7', 'Buy 4', 'Fill 2', 'Free 5'][step], { size: 31, weight: 760 }) +
    label(35, 174, ['Accepted', 'Rejected', 'Completed', 'Released'][step], {
      size: 17,
      fill: step === 1 ? red : green,
    });
  art += line('M191 67q154 -32 300 0', ink, 3) + line('M199 74q145 -28 284 0', rule, 2);
  for (let i = 0; i < 10; i++) {
    const x = 194 + (i % 5) * 59,
      y = 92 + Math.floor(i / 5) * 59;
    const status = i < fills ? 'filled' : i < fills + reserved ? 'reserved' : 'free';
    const glyph = seat(x, y, status);
    const changing =
      (step === 0 && status === 'reserved') ||
      (step === 2 && status === 'filled') ||
      (step === 3 && i >= 2 && i < 7);
    art += changing ? move(glyph, 0, -7, (i % 5) * 85) : glyph;
  }
  art += line('M20 215H500', rule, 1);
  art +=
    label(23, 246, 'Filled  ' + fills, { size: 18, fill: green, mono: true }) +
    label(171, 246, 'Reserved  ' + reserved, { size: 18, fill: ochre, mono: true }) +
    label(367, 246, 'Free  ' + (10 - fills - reserved), { size: 18, mono: true });
  return art;
}

function latencyScene(step) {
  let art = label(20, 30, 'Time one hundred packet deliveries', { size: 21, weight: 760 });
  // The chart is sorted left-to-right and top-to-bottom to show nearest rank.
  for (let i = 0; i < 100; i++) {
    const x = 25 + (i % 10) * 16,
      y = 63 + Math.floor(i / 10) * 15;
    const slow = i >= 97;
    const square = rect(
      x,
      y,
      11,
      10,
      step === 0 && i > 0 ? '#e2e4d9' : slow ? '#bd5c34' : green,
      'none',
      2,
    );
    art += step === 1 && slow ? move(square, 0, -14, (i - 97) * 200) : square;
    if (step >= 2 && (i === 49 || i === 98)) art += rect(x - 2.5, y - 2.5, 16, 15, 'none', ink, 3);
  }
  art += label(24, 232, step ? '100 sorted samples' : 'One local sample', { size: 16 });
  art += label(24, 255, step ? 'Each square = 1 packet' : 'Time in nanoseconds', { size: 14, fill: muted });
  const slip = `<path d="M214 55h282v174l-8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -8 -4 -8 4 -10 -4Z" fill="#fffaf0" stroke="${ink}" stroke-width="2"/>`;
  const rows = [
    [
      ['Receive', '600 ns'],
      ['10 cache hits', '10 ns'],
      ['2 memory reads', '160 ns'],
      ['Local time', '770 ns'],
    ],
    [
      ['Typical packet', '770 ns'],
      ['Wake-up wait', '4,000 ns'],
      ['Slow packets', '3 of 100'],
      ['Slow time', '4,770 ns'],
    ],
    [
      ['50th sample', '770 ns'],
      ['99th sample', '4,770 ns'],
      ['Slow packets', '3 of 100'],
      ['Local p99', '4,770 ns'],
    ],
    [
      ['Local p99', '4,770 ns'],
      ['Round trip', '20,000 ns'],
      ['Sum', '24,770 ns'],
      ['Overall p99', '24.77 µs'],
    ],
  ][step];
  art +=
    slip +
    label(230, 80, 'MODEL RECEIPT', { size: 15, mono: true, fill: muted }) +
    line('M229 89h250', rule, 1, 'stroke-dasharray="3 4"');
  for (let i = 0; i < 4; i++) {
    const y = [115, 143, 170, 210][i];
    art +=
      label(230, y, rows[i][0], { size: 16, weight: i === 3 ? 750 : 570 }) +
      label(478, y, rows[i][1], {
        size: 17,
        mono: true,
        anchor: 'end',
        weight: i === 3 ? 760 : 600,
        fill: i === 3 ? green : ink,
      });
  }
  art += line('M229 183h250', rule, 1);
  if (step >= 1)
    art +=
      circle(221, 250, 5, green) +
      label(231, 256, '770 ns', { size: 14, fill: muted }) +
      circle(353, 250, 5, '#bd5c34') +
      label(363, 256, '4,770 ns', { size: 14, fill: muted });
  return art;
}

function station(x, kind, active) {
  const bg = active ? mint : '#e6e7d9';
  let image = '';
  if (kind === 'feed') {
    image = rect(-18, -10, 36, 23, bg, ink, 3) + line('M-16 -7L0 2 16 -7', ink);
  } else if (kind === 'strategy') {
    image = rect(-16, -13, 32, 26, bg, ink, 4) + rect(-8, -6, 16, 12, paper, ink, 1);
    for (const k of [-10, 0, 10]) image += line(`M${k} -17v4m0 26v4`, ink, 1.8);
  } else if (kind === 'risk') {
    image = line('M-17 13v-25m2 1h30l-4 6h-27m25 0v18', ink, 3) + line('M-5 -11l-4 6m14 -6 -4 6', ochre, 2);
  } else {
    image = line('M-18 -6l18 -10 18 10zm2 21h32m-31 -3h30m-26 -16V9m9 -13V9m9 -13V9', ink, 2.4);
  }
  return `<g transform="translate(${x} 104)">${circle(0, 0, 28, bg, ink, 2)}${image}</g>`;
}
function sessionScene(step) {
  const stages = [
    ['Feed', 'feed'],
    ['Strategy', 'strategy'],
    ['Risk gate', 'risk'],
    ['Venue', 'venue'],
  ];
  const xs = [64, 190, 319, 452],
    reach = [1, 3, 2, 0][step];
  let art = label(20, 30, 'A packet travels through the engine', { size: 21, weight: 760 });
  art += line('M63 104H452', rule, 5);
  if (reach) art += line(`M63 104H${xs[reach]}`, green, 5);
  for (const [i, [name, kind]] of stages.entries()) {
    art +=
      station(xs[i], kind, i <= reach) +
      label(xs[i], 154, name, { size: 17, anchor: 'middle', fill: i <= reach ? ink : muted });
    if (i < 3) art += line(`M${xs[i] + 63} 99l6 5 -6 5`, i < reach ? green : muted, 2);
  }
  if (step === 1) {
    art +=
      line('M452 73V55H320v18', green, 1.6, 'stroke-dasharray="4 4"') +
      move(circle(322, 55, 5, green), 127, 0, 550);
  }
  const token = rect(xs[reach] - 16, 59, 32, 11, step >= 2 ? peach : '#efb95d', ink, 2);
  art += move(token, reach ? xs[0] - xs[reach] : -30, 0);
  const title = ['Incoming feed', 'Fill acknowledgment', 'Price check', 'Sequence check'][step];
  const detail = ['#1 · ask 103 × 3', '2 shares at 103', '106 exceeds 105', 'Expected #3, got #4'][step];
  const balance = ['Position 0', 'Position 2', 'Position 2', 'Position 2'][step];
  art +=
    rect(20, 181, 479, 72, paper, ink, 5) +
    label(35, 204, title, { size: 14, fill: muted }) +
    label(35, 234, detail, { size: 21, weight: 730, fill: step >= 2 ? red : green }) +
    line('M339 193v48', rule, 1) +
    label(353, 204, 'Account ledger', { size: 14, fill: muted }) +
    label(353, 234, balance, { size: 19, weight: 730 });
  return art;
}

const scenes = {
  'order-book': bookScene,
  'tick-ring': ringScene,
  'event-dispatch': dispatchScene,
  'risk-gate': riskScene,
  'latency-budget': latencyScene,
  'trading-session': sessionScene,
};
const motionStyles = `@media (prefers-reduced-motion: no-preference) {
  .ts-story[data-playing="true"] .ts-travel {animation:ts-story-arrive 1.05s cubic-bezier(.16,.66,.29,1) var(--ts-delay) both}
  .ts-story[data-playing="true"] .ts-belt {animation:ts-story-convey 1.1s linear 1}
  .ts-story[data-playing="true"] .ts-bell {transform-origin:291px 167px;animation:ts-story-ring .55s ease both 2}
}
@keyframes ts-story-arrive {from {transform:translate(var(--ts-x),var(--ts-y));opacity:.18} to {transform:translate(0,0);opacity:1}}
@keyframes ts-story-convey {from {stroke-dashoffset:44} to {stroke-dashoffset:0}}
@keyframes ts-story-ring {0%,100% {transform:rotate(0deg)} 30% {transform:rotate(-10deg)} 70% {transform:rotate(9deg)}}`;

/** Render a complete SVG. With animate=false it is a still image, including in an exported file. */
export function storyArt(id, step = 0, { animate = false, compact = false } = {}) {
  if (!Object.hasOwn(scenes, id)) return '';
  const index = Math.min(3, Math.max(0, Number.isInteger(step) ? step : 0));
  const { title, caption } = storyFrames[id][index];
  // Compact cards omit the footer to keep the primary action prominent.
  const height = compact ? 230 : 280;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="ts-story" data-story="${id}" data-step="${index + 1}" data-playing="${animate}" viewBox="0 0 520 ${height}" width="520" height="${height}" style="display:block;width:100%;height:auto;border-radius:8px;overflow:hidden" role="img" aria-label="${escape(title + '. ' + caption)}">
    <title>${escape(title)}</title><desc>${escape(caption)}</desc>
    ${animate ? `<style>${motionStyles}</style>` : ''}
    ${rect(0, 0, 520, 280, paper)}${scenes[id](index)}
  </svg>`;
}
