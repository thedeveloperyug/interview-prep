#include <array>
#include <charconv>
#include <iostream>
#include <optional>
#include <span>
#include <string_view>

struct Trade {
    std::string_view symbol;
    int quantity;
};
std::optional<Trade> parse(std::span<const char> bytes) {
    if (bytes.empty())
        return {};
    std::string_view line(bytes.data(), bytes.size());
    auto split = line.find(',');
    if (split == line.npos || split == 0)
        return {};
    auto text = line.substr(split + 1);
    int quantity = 0;
    auto end = text.data() + text.size();
    auto [next, error] = std::from_chars(text.data(), end, quantity);
    if (error != std::errc{} || next != end || quantity <= 0)
        return {};
    return Trade{line.substr(0, split), quantity};
}
int main() {
    std::array<char, 5> packet{'A', 'B', 'C', ',', '4'};
    int total = 0, minimum = 3;
    auto record = [minimum, &total](Trade trade) {
        auto [symbol, quantity] = trade;
        if (quantity >= minimum)
            total += quantity;
        std::cout << symbol << " quantity " << quantity << " recorded total " << total << '\n';
    };
    if (auto trade = parse(packet))
        record(*trade);
    else
        std::cout << "Malformed trade\n";
}
