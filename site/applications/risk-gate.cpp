#include <algorithm>
#include <array>
#include <cstdint>
#include <iostream>
#include <string_view>

enum class Side { buy, sell };
class Gateway {
    struct Open {
        Side side{};
        int left{};
    };
    std::array<Open, 64> orders{};
    std::array<std::int64_t, 3> accepted{};
    unsigned next = 0, used = 0;
    std::int64_t latest = 0;
    int buys = 0, sells = 0, position = 0;
    int &reserved(Side side) { return side == Side::buy ? buys : sells; }
    bool valid_id(int id) const { return id >= 0 && id < static_cast<int>(orders.size()); }

public:
    static constexpr int limit = 10, reference = 100, band = 5;
    std::string_view submit(std::int64_t ms, int id, Side side, int price, int size) {
        if (ms < latest)
            return "stale time";
        latest = ms;
        if (!valid_id(id) || size <= 0 || size > limit)
            return "invalid order";
        if (orders[id].left)
            return "duplicate id";
        if (price < reference - band || price > reference + band)
            return "price band";
        if (side == Side::buy ? position + buys + size > limit : position - sells - size < -limit)
            return "position limit";
        if (used == accepted.size() && ms - accepted[next] < 1000)
            return "order rate";
        accepted[next] = ms;
        next = (next + 1) % accepted.size();
        used = std::min<unsigned>(used + 1, accepted.size());
        orders[id] = {side, size};
        reserved(side) += size;
        return "accepted";
    }
    bool fill(int id, int quantity) {
        if (!valid_id(id) || quantity <= 0 || quantity > orders[id].left)
            return false;
        auto &order = orders[id];
        order.left -= quantity;
        reserved(order.side) -= quantity;
        position += order.side == Side::buy ? quantity : -quantity;
        return true;
    }
    bool cancel(int id) {
        if (!valid_id(id) || !orders[id].left)
            return false;
        auto &order = orders[id];
        reserved(order.side) -= order.left;
        order.left = 0;
        return true;
    }
    void show() const {
        std::cout << "Position " << position << " open buys " << buys << " open sells " << sells
                  << '\n';
    }
};

int main() {
    Gateway gate;
    auto send = [&](int ms, int id, Side side, int price, int size) {
        std::cout << "Order " << id << " -> " << gate.submit(ms, id, side, price, size) << '\n';
        gate.show();
    };
    send(0, 1, Side::buy, 101, 7);
    send(10, 2, Side::buy, 100, 4); // Worst case would reach eleven.
    send(20, 3, Side::sell, 150, 1);
    gate.fill(1, 2);
    gate.cancel(1);
    gate.show();
    send(30, 4, Side::sell, 100, 2);
    send(40, 5, Side::buy, 100, 1);
    send(50, 6, Side::buy, 100, 1);
    send(1000, 6, Side::buy, 100, 1);
    gate.show();

    Gateway replay;
    int passed = 0;
    for (int i = 0; i < 10000; ++i) {
        if (replay.submit(i, 0, Side::buy, 100, 1) == "accepted") {
            ++passed;
            replay.cancel(0);
        }
    }
    std::cout << "10,000 simulated arrivals: " << passed << " accepted\n";
}
