import { osChapters } from './os-curriculum.mjs';
import { handbookChapter } from './handbook-labs.mjs';
import { chapter, lesson, example } from './curriculum-format.mjs';
import { foundations } from './cpp-foundations.mjs';
import { language } from './cpp-language.mjs';
import { library } from './cpp-library.mjs';
import { systems } from './cpp-systems.mjs';

const ai = chapter('ml-foundations', 'Applied ML Foundations', 'Learn how a model transforms data into predictions, then check that it works on data it has never seen.', 'Beginner', 'network', [
  lesson('training-data', 'Training, Validation & Test Data', 'A model learns from examples. Separate examples used for learning from the examples used to choose settings and to estimate generalization.', [
    ['Features and labels', 'Features describe an example and the label is the target. Define what information will be available when the model is used.'],
    ['Three distinct splits', 'Fit parameters on training data, tune on validation data, and reserve a test set for a final estimate. Keep time-ordered data chronological when future samples should never influence past ones.'],
    ['Data leakage', 'Fit preprocessing only on training data and apply the learned transformation to later splits. Split by entity if repeated examples from one entity could otherwise appear on both sides.'],
  ], ['Collect examples', 'Split data', 'Fit on training', 'Evaluate unseen'], example(['array', 'iostream', 'numeric'], `int main() {
    std::array<double, 3> train{10, 12, 14};
    double mean = std::accumulate(train.begin(), train.end(), 0.0) / train.size();
    double held_out = 17;
    std::cout << "Centered held-out value: " << held_out - mean << '\\n';
}`), 'Why center test data using the training mean?', 'The test split should simulate new data seen after training. Using its statistics to fit preprocessing leaks information.'),
  lesson('gradient-descent', 'Loss & Gradient Descent', 'Loss measures prediction error. Gradient descent repeatedly moves model parameters in a direction that locally reduces the loss.', [
    ['Loss function', 'A loss gives training an objective. For one point with target 8 and input 2, half squared error is 0.5 × (2w − 8)².'],
    ['Gradient and learning rate', 'The gradient is the derivative of loss with respect to parameters. Subtract a learning-rate-scaled gradient. A large step can overshoot, while a tiny step can converge slowly.'],
    ['Monitoring', 'Track training and validation behavior. Decreasing training loss alongside rising validation loss is one sign that the model may be overfitting.'],
  ], ['Predict', 'Measure loss', 'Calculate gradient', 'Update weights'], example(['iomanip', 'iostream'], `int main() {
    double weight = 0;
    for (int step = 1; step <= 5; ++step) {
        double error = 2 * weight - 8;
        weight -= 0.1 * (2 * error);
        std::cout << "Step " << step << ": weight " << std::fixed
                  << std::setprecision(3) << weight << '\\n';
    }
}`), 'What does the learning rate control?', 'It scales the movement taken in the negative gradient direction at each update.'),
  lesson('classification-metrics', 'Classification Metrics', 'Accuracy can hide mistakes when classes are imbalanced. Count the types of prediction error before deciding which metric reflects the product goal.', [
    ['Confusion matrix', 'True positives and true negatives are correct. False positives flag cases that are negative. False negatives miss cases that are positive.'],
    ['Precision and recall', 'Precision divides true positives by predicted positives. Recall divides true positives by actual positives. Define how you handle a zero denominator.'],
    ['Decision threshold', 'Moving the classification threshold often trades precision against recall. Select a threshold on validation data based on the relative costs of errors.'],
  ], ['Prediction scores', 'Apply threshold', 'Count outcomes', 'Choose metric'], example(['iostream'], `int main() {
    double true_positive = 8, false_positive = 2, false_negative = 4;
    std::cout << "Precision: " << true_positive / (true_positive + false_positive) << '\\n';
    std::cout << "Recall: " << true_positive / (true_positive + false_negative) << '\\n';
}`), 'Which metric measures the fraction of real positives detected?', 'Recall. Its denominator contains true positives and false negatives.'),
]);

const embedded = chapter('embedded-foundations', 'Embedded Systems Foundations', 'Understand the boundary between firmware and hardware with small, portable examples of device behavior.', 'Beginner', 'chip', [
  lesson('gpio', 'GPIO & Register Masks', 'Microcontrollers expose hardware through registers. An individual bit can enable a feature or report a state while nearby bits control unrelated features.', [
    ['GPIO', 'A general-purpose I/O pin can be configured as an input or output according to the microcontroller. Read the datasheet for pin modes and electrical limits.'],
    ['Masks', 'Set bits with OR, clear bits with AND and an inverted mask, and test bits with AND. A mask helps preserve unrelated fields when read-modify-write is supported.'],
    ['Hardware semantics', 'Some registers have write-one-to-clear behavior or dedicated set/clear registers. Read the hardware definition before applying a generic mask operation. The example uses an ordinary variable to represent a register.'],
  ], ['Choose pin', 'Build mask', 'Update register', 'Read state'], example(['bitset', 'cstdint', 'iostream'], `int main() {
    std::uint8_t gpio_output = 0;
    constexpr unsigned led = 1u << 3;
    gpio_output |= led;
    std::cout << std::bitset<8>(gpio_output) << '\\n';
    gpio_output &= static_cast<std::uint8_t>(~led);
    std::cout << std::bitset<8>(gpio_output) << '\\n';
}`), 'Why check the datasheet before writing a peripheral register?', 'Registers can have side effects or mixed write semantics. The correct operation depends on the particular field and hardware.'),
  lesson('serial-buses', 'SPI & I²C', 'Serial buses transfer data across a small number of signals. The bus protocol defines both the wiring roles and how devices interpret the timing.', [
    ['SPI signals', 'Typical SPI uses a clock, controller output, controller input, and a chip-select signal. Both sides agree on bit order, timing, and mode.'],
    ['I²C signals', 'I²C uses open-drain data and clock lines with pull-ups. Addressing selects a device on the shared bus, and receivers acknowledge bytes where the protocol calls for it.'],
    ['Timing and debugging', 'A logic analyzer can decode a transfer and show when a signal changes. Check the data sheet for setup, hold, and clock limits. This example shows only byte serialization.'],
  ], ['Select device', 'Clock out bits', 'Sample or acknowledge', 'End transfer'], example(['cstdint', 'iostream'], `int main() {
    std::uint8_t byte = 0b10110010;
    for (int index = 7; index >= 0; --index)
        std::cout << ((byte >> index) & 1u);
    std::cout << '\\n';
}`), 'How do several I²C devices share the same line pair?', 'Each target uses an address, and the controller sends the address when starting its transaction. Address conflicts require design attention.'),
  lesson('interrupts', 'Interrupts & Periodic Work', 'An interrupt requests CPU attention when hardware has an event. Short handlers keep interrupt latency bounded and leave slower work to ordinary code.', [
    ['Polling and interrupts', 'Polling repeatedly checks state. Interrupts notify the processor, which can run a handler according to its current masking and priority rules.'],
    ['Work deferral', 'A handler commonly acknowledges the peripheral and records an event for later processing. Use the platform’s supported synchronization mechanism between handler and main code.'],
    ['Timers and deadlines', 'Periodic interrupts can trigger scheduling ticks or sampling. A real-time requirement is a deadline. Measure worst-case timing and consider what happens when work takes too long.'],
  ], ['Timer event', 'Acknowledge', 'Record pending work', 'Handle in main loop'], example(['iostream'], `int main() {
    // This models a timer in a desktop program.
    unsigned pending = 0;
    for (int tick = 1; tick <= 6; ++tick) {
        if (tick % 2 == 0) ++pending;
        if (pending) {
            --pending;
            std::cout << "Sample processed at tick " << tick << '\\n';
        }
    }
}`), 'Why avoid slow logging directly in an interrupt handler?', 'It can increase response latency and may require facilities that are unsafe in interrupt context. Record the event and process it later.'),
]);

export const tracks = [
  { id: 'cpp', name: 'C++', title: 'C++ Interview Prep', icon: 'code', tag: 'SYSTEMS PROGRAMMING', chapters: [...foundations, ...language, ...library, ...systems, handbookChapter], summary: 'Build your C++ fundamentals, understand what happens under the hood, and practice the concepts that come up in technical interviews.' },
  { id: 'os', name: 'Operating Systems', title: 'Operating Systems Interview Prep', icon: 'chip', tag: 'KERNEL & SYSTEMS', chapters: osChapters, summary: 'Understand the operating system from scratch: processes, CPU scheduling, synchronization, virtual memory, IPC, file systems, Linux and real-time systems.' },
  { id: 'ai', name: 'AI / ML', title: 'AI / ML Interview Prep', icon: 'network', tag: 'MACHINE LEARNING', chapters: [ai], summary: 'Build an intuition for model training, data quality, and evaluation with small examples you can run.' },
  { id: 'embedded', name: 'Embedded Systems', title: 'Embedded Systems Prep', icon: 'chip', tag: 'HARDWARE & FIRMWARE', chapters: [embedded], summary: 'Trace how firmware talks to hardware, from GPIO and serial buses to interrupts and real-time work.' },
];

export const lessonsFor = track => track.chapters.flatMap(module => module.lessons);
export const lessons = tracks.flatMap(track => track.chapters.flatMap((module, chapterIndex) =>
  module.lessons.map((topic, lessonIndex) => ({ ...topic, track, module, chapterIndex, lessonIndex }))));
