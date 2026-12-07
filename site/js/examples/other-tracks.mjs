import { demo as d, original } from './format.mjs';
export default {
  'training-data': [
    d(
      'array',
      'Each observation combines the measurements available at prediction time with the historical outcome used to train.',
      `struct Trip { int distance, traffic, minutes; };
std::array trips{Trip{5,2,14}, Trip{8,1,18}};
for (auto trip : trips)
    std::cout << "Inputs " << trip.distance << ',' << trip.traffic << " -> label " << trip.minutes << std::endl;`,
    ),
    d(
      'array',
      'Keep chronological order when separating training, validation and the final test. Change the dates or boundaries.',
      `std::array days{1,2,3,4,5,6};
for (int day : days) std::cout << day << ' ' << (day <= 3 ? "train" : day <= 5 ? "validation" : "test") << std::endl;`,
    ),
    original,
  ],
  'gradient-descent': [
    d(
      '',
      'Try weights 0, 3 and 4. The prediction approaches the target and half squared error falls to zero.',
      `double weight = 3, target = 8;
double predicted = 2 * weight;
double error = predicted - target;
std::cout << "Prediction " << predicted << ", loss " << 0.5 * error * error;`,
    ),
    original,
    d(
      'array',
      'Choose a checkpoint by the lowest validation loss. The training loss can continue falling after validation has worsened.',
      `std::array train{1.0,0.6,0.3}, validation{1.1,0.7,0.9};
int best = 0;
for (int i=0; i<3; ++i) {
    if (validation[i] < validation[best]) best=i;
    std::cout << train[i] << " / " << validation[i] << std::endl;
}
std::cout << "Keep epoch " << best+1;`,
    ),
  ],
  'classification-metrics': [
    d(
      'array',
      'Change one prediction and recount correct alarms, false alarms, missed cases and correct negatives.',
      `std::array actual{1,0,1,0}, predicted{1,1,0,0};
int matrix[2][2]{};
for (int i=0;i<4;++i) ++matrix[actual[i]][predicted[i]];
std::cout << "TN " << matrix[0][0] << " FP " << matrix[0][1]
          << " FN " << matrix[1][0] << " TP " << matrix[1][1];`,
    ),
    original,
    d(
      'array',
      'Lower the threshold to 0.4 and inspect which observations receive alerts.',
      `std::array scores{0.2,0.45,0.8};
double threshold = 0.6;
for (double score : scores) std::cout << score << (score >= threshold ? " alert" : " pass") << std::endl;`,
    ),
  ],
  gpio: [
    d(
      '',
      'Model an active-high button and LED. Change the input and watch the output pin follow it.',
      `bool buttonHigh = true;
bool ledHigh = buttonHigh;
std::cout << (ledHigh ? "LED on" : "LED off");`,
    ),
    original,
    d(
      'bitset',
      'This model uses write-one-to-clear semantics. Writing a one to the selected flag acknowledges it while leaving other pending flags intact.',
      `unsigned pending = 0b1101;
unsigned acknowledge = 0b0100;
pending &= ~acknowledge;
std::cout << "Remaining flags " << std::bitset<4>(pending);`,
    ),
  ],
  'serial-buses': [
    original,
    d(
      'bitset',
      'Form the address byte for a seven-bit I²C device. Change the read flag and inspect the least significant bit.',
      `unsigned address = 0x48;
bool read = true;
std::cout << std::bitset<8>((address << 1) | unsigned(read));`,
    ),
    d(
      'array',
      'Compare modelled data-setup times with a device limit. The short interval identifies the sample to examine in a logic analyzer trace.',
      `std::array setupNs{35,18,40};
for (int ns : setupNs) std::cout << ns << (ns >= 25 ? " ns OK" : " ns too short") << std::endl;`,
    ),
  ],
  interrupts: [
    d(
      'array',
      'Compare repeated polling with notifications produced only at the sensor event times in this model.',
      `std::array arrivals{2,5};
for (int tick=1;tick<=6;++tick) {
    std::cout << "Poll " << tick << std::endl;
    for (int event : arrivals) if (event == tick) std::cout << "Interrupt at " << tick << std::endl;
}`,
    ),
    original,
    d(
      'array',
      'Compare each completion time against its absolute deadline. Change a duration and observe the first missed period.',
      `std::array work{2,5,7};
int period = 5;
for (int i=0;i<3;++i) {
    int finish = i*period + work[i];
    std::cout << "Tick " << i << (finish <= (i+1)*period ? " on time" : " late") << std::endl;
}`,
    ),
  ],
};
