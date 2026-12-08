#include <bit>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <limits>
#include <optional>

std::optional<int> add_size(int a, int b) {
    if (a < 0 || b < 0 || a > std::numeric_limits<int>::max() - b)
        return {};
    return a + b;
}
int main() {
    static_assert(sizeof(float) == sizeof(std::uint32_t) && std::numeric_limits<float>::is_iec559);
    float price = 1.5f;
    auto bits = std::bit_cast<std::uint32_t>(price);
    std::cout << "Price bits " << std::hex << bits << std::dec << '\n';
    std::cout << "Decoded " << std::bit_cast<float>(bits) << '\n';
    auto total = add_size(std::numeric_limits<int>::max(), 1);
    if (!total)
        std::cout << "Quantity overflow rejected\n";
    else
        std::cout << "Quantity " << *total << '\n';
}
