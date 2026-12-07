import { demo as d, original } from './format.mjs';

export default {
  encapsulation: [
    original,
    d(
      '',
      'A const observer reads whichever card receives the call. Change one card and compare the other.',
      `Card student{12}, visitor{5};
student.topUp(4);
const Card& ticket = student;
std::cout << ticket.balance() << ' ' << visitor.balance();`,
      `class Card {
    int credit;
public:
    explicit Card(int credit) : credit(credit) {}
    void topUp(int amount) { if (amount > 0) this->credit += amount; }
    int balance() const { return this->credit; }
};`,
    ),
    d(
      '',
      'Each card counts its own reads, even through a const reference. The static counter counts cards constructed across both objects.',
      `const Card a, b;
a.inspect(); a.inspect(); b.inspect();
std::cout << a.reads << " / " << b.reads << " across " << Card::issued << " cards";`,
      `struct Card {
    inline static int issued = 0;
    mutable int reads = 0;
    Card() { ++issued; }
    void inspect() const { ++reads; }
};`,
    ),
  ],
  lifecycle: [
    original,
    d(
      '',
      'Direct initialization accepts a voltage explicitly. Uncomment the last line to test whether an implicit conversion is allowed.',
      `Voltage supply{5};
std::cout << supply.volts;
// Voltage accidental = 5;`,
      `struct Voltage {
    int volts;
    explicit Voltage(int value) : volts(value) {}
};`,
    ),
    d(
      '',
      'A device opens its members in declaration order and closes them in reverse order. Swap their declarations and run again.',
      `Device recorder;`,
      `struct Part {
    const char* name;
    explicit Part(const char* n) : name(n) { std::cout << "Open " << n << std::endl; }
    ~Part() { std::cout << "Close " << name << std::endl; }
};
struct Device { Part power{"power"}; Part sensor{"sensor"}; };`,
    ),
  ],
  'copy-move': [
    d(
      'vector',
      'Copy a layer, then repaint its first pixel. Vector value semantics give the duplicate independent storage.',
      `Layer original{{10,20}};
Layer duplicate = original;
duplicate.pixels[0] = 90;
Layer backup;
backup = duplicate;
std::cout << original.pixels[0] << ' ' << backup.pixels[0];`,
      `struct Layer { std::vector<int> pixels; };`,
    ),
    d(
      'utility',
      'Pass a named brush and a temporary through the same wrapper. Forwarding preserves which overload the caller selected.',
      `Brush pen;
relay(pen);
relay(Brush{});
relay(std::move(pen));`,
      `struct Brush {};
void select(Brush&) { std::cout << "Named brush" << std::endl; }
void select(Brush&&) { std::cout << "Temporary or movable brush" << std::endl; }
template<class T> void relay(T&& value) { select(std::forward<T>(value)); }`,
    ),
    original,
    d(
      'vector',
      'Return a layer by value. Its vector handles ownership, copying and moving without hand-written special members.',
      `Layer image = thumbnail();
Layer backup = image;
image.pixels[0] = 42;
std::cout << image.pixels[0] << " / " << backup.pixels[0];`,
      `struct Layer { std::vector<int> pixels; };
Layer thumbnail() { return Layer{{10,20}}; }`,
    ),
  ],
  'operator-overloading': [
    original,
    d(
      'array cstddef',
      'Index a coordinate and print the whole position through a stream.',
      `Point selected{{4, 7}};
std::cout << selected << " y=" << selected[1];`,
      `struct Point {
    std::array<int,2> coordinates;
    int operator[](std::size_t i) const { return coordinates.at(i); }
};
std::ostream& operator<<(std::ostream& out, const Point& p) {
    return out << '(' << p[0] << ", " << p[1] << ')';
}`,
    ),
    d(
      '',
      'A hidden friend streams a private coordinate. Clients can print the position without receiving a mutable reference.',
      `Position p{12};
std::cout << p;`,
      `class Position {
    int x;
public:
    explicit Position(int value) : x(value) {}
    friend std::ostream& operator<<(std::ostream& out, const Position& p) {
        return out << "x=" << p.x;
    }
};`,
    ),
  ],
  inheritance: [
    d(
      '',
      'Both devices inherit the serial number. A temperature probe also inherits the sensor reading.',
      `Probe temp;
Logger log;
std::cout << temp.serial << " reads " << temp.reading << ", logger " << log.serial;`,
      `struct Device { int serial = 101; };
struct Sensor : Device { int reading = 24; };
struct Probe : Sensor {};
struct Logger : Device {};`,
    ),
    original,
    d(
      'type_traits',
      'A public base conversion forms part of a device interface. Try the same conversion for the private base.',
      `std::cout << std::boolalpha
          << std::is_convertible_v<Sensor*, Device*> << ' '
          << std::is_convertible_v<Controller*, Device*>;`,
      `struct Device {};
struct Sensor : public Device {};
class Controller : private Device {};`,
    ),
  ],
  polymorphism: [
    d(
      '',
      'Overload resolution uses the static type of each argument to choose a drawing operation.',
      `draw(Circle{});
draw(Square{});`,
      `struct Circle {}; struct Square {};
void draw(Circle) { std::cout << "Circle" << std::endl; }
void draw(Square) { std::cout << "Square" << std::endl; }`,
    ),
    original,
    d(
      'memory',
      'Destroy a drawing through its base owner. The virtual destructor runs derived cleanup before base cleanup.',
      `std::unique_ptr<Shape> item = std::make_unique<Photo>();
item.reset();`,
      `struct Shape { virtual ~Shape() { std::cout << "Close shape"; } };
struct Photo : Shape { ~Photo() override { std::cout << "Release photo" << std::endl; } };`,
    ),
    d(
      '',
      'The base reference dispatches to the actual shape. A checked downcast reveals whether the same object supports resizing.',
      `Circle circle;
Shape& shape = circle;
std::cout << shape.name() << std::endl;
if (auto* p = dynamic_cast<Circle*>(&shape)) std::cout << p->radius;`,
      `struct Shape { virtual const char* name() const = 0; virtual ~Shape() = default; };
struct Circle : Shape {
    int radius = 3;
    const char* name() const override { return "Circle"; }
};`,
    ),
  ],
  'template-basics': [
    d(
      '',
      'Use the same measurement holder for a whole-number count and a fractional reading.',
      `Sample<int> count{3};
Sample<double> heat{21.5};
std::cout << count.value << " / " << heat.value;`,
      `template<class T> struct Sample { T value; };`,
    ),
    d(
      'array cstddef',
      'The band count is a compile-time argument. Changing 4 creates a different buffer type.',
      `Bands<4> equalizer{};
std::cout << equalizer.values.size() << " bands";`,
      `template<std::size_t N> struct Bands { std::array<int,N> values; };`,
    ),
    original,
  ],
  specialization: [
    d(
      '',
      'Printing the double sample implicitly instantiates the template. The explicit instantiation requests the integer version up front.',
      `emit(7);
emit(2.5);`,
      `template<class T> void emit(T value) { std::cout << value << std::endl; }
template void emit<int>(int);`,
    ),
    d(
      '',
      'Specialize one formatter so a switch is shown as on or off while ordinary measurements keep numeric formatting.',
      `Display<int>::show(12);
Display<bool>::show(true);`,
      `template<class T> struct Display {
    static void show(T value) { std::cout << value << std::endl; }
};
template<> struct Display<bool> {
    static void show(bool value) { std::cout << (value ? "on" : "off"); }
};`,
    ),
    d(
      '',
      'The partial specialization matches a pointer to any element type. Compare an integer with its address.',
      `std::cout << Label<int>::name << ' ' << Label<int*>::name;`,
      `template<class T> struct Label { static constexpr auto name = "value"; };
template<class T> struct Label<T*> { static constexpr auto name = "address"; };`,
    ),
  ],
  variadic: [
    d(
      '',
      'A single log call accepts different argument types. The expansion sends each field to the stream in order.',
      `logFields("tile", 3, 0.5);`,
      `template<class... Fields> void logFields(const Fields&... fields) {
    ((std::cout << fields << ' '), ...);
}`,
    ),
    d(
      '',
      'Use subtraction to make the order of a fold visible. Work through (10 − 3) − 1 and 10 − (3 − 1).',
      `std::cout << left(10, 3, 1) << ' ' << right(10, 3, 1);`,
      `template<class... N> auto left(N... n) { return (... - n); }
template<class... N> auto right(N... n) { return (n - ...); }`,
    ),
    original,
  ],
  'compile-time': [
    d(
      'array',
      'A consteval call sets a fixed array size. The constinit counter is initialized statically and can still change at runtime.',
      `std::array<int, slots(3)> table{};
++requests;
std::cout << table.size() << " slots, " << requests << " request";`,
      `constexpr int doubleSize(int n) { return n * 2; }
consteval int slots(int n) { return doubleSize(n); }
constinit int requests = 0;`,
    ),
    d(
      'type_traits',
      'A compile-time branch selects the path that fits each measurement type.',
      `describe(5);
describe(5.5);`,
      `template<class T> void describe(T value) {
    if constexpr (std::is_integral_v<T>) std::cout << "Count " << value << std::endl;
    else std::cout << "Reading " << value << std::endl;
}`,
    ),
    d(
      'type_traits',
      'enable_if removes the integer-only overload when its type condition is false. The fallback then becomes viable.',
      `std::cout << classify(5) << ' ' << classify(5.5);`,
      `template<class T, std::enable_if_t<std::is_integral_v<T>, int> = 0>
const char* classify(T) { return "integer"; }
const char* classify(...) { return "other"; }`,
    ),
  ],
  concepts: [
    d(
      'string',
      'A requires expression checks whether a value supports multiplication. Compare a number and a label.',
      `std::cout << std::boolalpha << Scalable<int> << ' ' << Scalable<std::string>;`,
      `template<class T> concept Scalable = requires(T n) { n * 2; };`,
    ),
    d(
      'concepts',
      'The requires clause accepts whole-unit counts. Uncomment the fractional call and read the constraint diagnostic.',
      `std::cout << packets(3);
// std::cout << packets(2.5);`,
      `template<class T> requires std::integral<T>
T packets(T count) { return count * 4; }`,
    ),
    original,
  ],
};
