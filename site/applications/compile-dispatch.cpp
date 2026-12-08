#include <concepts>
#include <iostream>
#include <type_traits>

struct WholeTicks {};
struct HalfTicks {};
template <class Unit> struct Scale;
template <> struct Scale<WholeTicks> {
    static constexpr int factor = 1;
};
template <> struct Scale<HalfTicks> {
    static constexpr int factor = 2;
};

consteval int max_price(int major, int scale) { return major * scale; }

// Before concepts, substitution failure could remove an overload.
template <class T, std::enable_if_t<std::is_integral_v<T>, int> = 0>
constexpr bool positive(T value) {
    return value > 0;
}

template <class Unit, std::integral T> constexpr bool accepts(T ticks) {
    if constexpr (std::same_as<T, bool>)
        return false;
    else
        return positive(ticks) && ticks <= max_price(100, Scale<Unit>::factor);
}
int main() {
    static_assert(accepts<HalfTicks>(180));
    int quote = 180;
    std::cout << "Whole-tick venue accepts " << accepts<WholeTicks>(quote) << '\n';
    std::cout << "Half-tick venue accepts " << accepts<HalfTicks>(quote) << '\n';
}
