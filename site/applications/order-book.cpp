#include <algorithm>
#include <array>
#include <bit>
#include <iostream>

enum class Side { buy, sell };

class OrderBook {
    // Dense order IDs and an eight-tick price window keep every lookup bounded.
    static constexpr int floor = 100, levels = 8, max_id = 64;
    struct Order {
        Side side{};
        int price{}, remaining{}, prev{}, next{};
    };
    struct Level {
        int first{}, last{};
    };
    std::array<Order, max_id + 1> orders{};
    std::array<std::array<Level, levels>, 2> ladder{};
    std::array<unsigned, 2> occupied{};

    bool live(int id) const { return id > 0 && id <= max_id && orders[id].remaining > 0; }
    static bool valid(int price, int size) {
        return price >= floor && price < floor + levels && size > 0;
    }
    void unlink(int id) {
        auto &o = orders[id];
        int side = static_cast<int>(o.side), tick = o.price - floor;
        auto &level = ladder[side][tick];
        if (o.prev)
            orders[o.prev].next = o.next;
        else
            level.first = o.next;
        if (o.next)
            orders[o.next].prev = o.prev;
        else
            level.last = o.prev;
        if (!level.first)
            occupied[side] &= ~(1u << tick);
        o = {};
    }
    int match(Side side, int limit, int size) {
        int other = side == Side::buy ? 1 : 0;
        while (size && occupied[other]) {
            int tick = side == Side::buy ? std::countr_zero(occupied[other])
                                         : static_cast<int>(std::bit_width(occupied[other])) - 1;
            int price = floor + tick;
            if (side == Side::buy ? price > limit : price < limit)
                break;
            int maker = ladder[other][tick].first;
            int filled = std::min(size, orders[maker].remaining);
            std::cout << "Fill " << filled << " at " << price << " against #" << maker << '\n';
            size -= filled;
            orders[maker].remaining -= filled;
            if (!orders[maker].remaining)
                unlink(maker);
        }
        return size;
    }

public:
    int remaining(int id) const { return live(id) ? orders[id].remaining : 0; }
    bool add(int id, Side side, int price, int size) {
        if (id <= 0 || id > max_id || live(id) || !valid(price, size))
            return false;
        size = match(side, price, size);
        if (!size)
            return true;
        int s = static_cast<int>(side), tick = price - floor;
        auto &level = ladder[s][tick];
        orders[id] = {side, price, size, level.last, 0};
        if (level.last)
            orders[level.last].next = id;
        else
            level.first = id;
        level.last = id;
        occupied[s] |= 1u << tick;
        return true;
    }
    bool cancel(int id) {
        if (!live(id))
            return false;
        unlink(id);
        return true;
    }
    bool modify(int id, int price, int size) {
        if (!live(id) || !valid(price, size))
            return false;
        auto &o = orders[id];
        if (o.price == price && size <= o.remaining) {
            o.remaining = size;
            return true;
        }
        Side side = o.side;
        unlink(id);
        return add(id, side, price, size);
    }
    void display() const {
        for (int s = 0; s < 2; ++s) {
            std::cout << (s == 0 ? "Bids" : "Asks");
            for (int p = 0; p < levels; ++p) {
                int tick = s == 0 ? levels - 1 - p : p;
                for (int id = ladder[s][tick].first; id; id = orders[id].next)
                    std::cout << " [" << floor + tick << " x " << orders[id].remaining << " #" << id
                              << ']';
            }
            std::cout << '\n';
        }
    }
};

int main() {
    OrderBook book;
    book.add(1, Side::sell, 103, 5);
    book.add(2, Side::sell, 103, 4);
    book.add(3, Side::buy, 101, 7);
    book.display();
    book.modify(1, 103, 3); // A reduction preserves queue position.
    book.display();
    book.add(4, Side::buy, 103, 5);
    book.cancel(3);
    book.display();
}
