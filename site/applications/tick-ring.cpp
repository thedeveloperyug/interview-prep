#include <array>
#include <atomic>
#include <charconv>
#include <cstdint>
#include <iostream>
#include <optional>
#include <string_view>
#include <thread>

struct Tick {
    unsigned sequence{}, price{}, size{};
};

std::optional<Tick> parse(std::string_view packet) {
    Tick tick;
    for (auto *field : {&tick.sequence, &tick.price, &tick.size}) {
        auto comma = packet.find(',');
        bool last = field == &tick.size;
        if ((comma == packet.npos) != last)
            return {};
        auto word = packet.substr(0, comma);
        if (word.empty())
            return {};
        auto end = word.data() + word.size();
        auto [next, error] = std::from_chars(word.data(), end, *field);
        if (error != std::errc{} || next != end || *field == 0)
            return {};
        if (!last)
            packet.remove_prefix(comma + 1);
    }
    return tick;
}

class Ring {
    static constexpr unsigned slots = 4; // One slot distinguishes full from empty.
    std::array<Tick, slots> ticks{};
    alignas(64) std::atomic<unsigned> write{0};
    alignas(64) std::atomic<unsigned> read{0};
    static_assert(std::atomic<unsigned>::is_always_lock_free);

public:
    static constexpr unsigned slot_count() { return slots; }
    static_assert(slots >= 2);
    bool push(Tick tick) { // Only the network thread calls push.
        auto w = write.load(std::memory_order_relaxed), next = (w + 1) % slots;
        if (next == read.load(std::memory_order_acquire))
            return false;
        ticks[w] = tick;
        write.store(next, std::memory_order_release);
        return true;
    }
    std::optional<Tick> pop() { // Only the strategy thread calls pop.
        auto r = read.load(std::memory_order_relaxed);
        if (r == write.load(std::memory_order_acquire))
            return {};
        Tick tick = ticks[r];
        read.store((r + 1) % slots, std::memory_order_release);
        return tick;
    }
};

int main() {
    Ring ring;
    std::cout << "Ring slots " << ring.slot_count() << '\n';
    // Phase gates reproduce a slow consumer and an exact overflow in this exercise.
    std::atomic<int> phase{0};
    int bad = 0, dropped = 0;
    auto send = [&](std::string_view packet) {
        auto tick = parse(packet);
        if (!tick)
            ++bad;
        else if (!ring.push(*tick)) {
            ++dropped;
            std::cout << "Dropped tick " << tick->sequence << '\n';
        } else
            std::cout << "Queued tick " << tick->sequence << '\n';
    };
    std::thread network([&] {
        for (auto packet : {"1,101,4", "2,102,3", "oops", "3,103,1", "4,104,2"})
            send(packet);
        phase.store(1, std::memory_order_release);
        while (phase.load(std::memory_order_acquire) != 2)
            std::this_thread::yield();
        send("5,105,2");
        phase.store(3, std::memory_order_release);
    });
    std::thread strategy([&] {
        unsigned expected = 1;
        auto drain = [&] {
            while (auto tick = ring.pop()) {
                if (tick->sequence != expected)
                    std::cout << "Gap: expected " << expected << '\n';
                std::cout << "Tick " << tick->sequence << " price " << tick->price << " size "
                          << tick->size << '\n';
                expected = tick->sequence + 1;
            }
        };
        while (phase.load(std::memory_order_acquire) != 1)
            std::this_thread::yield();
        drain();
        phase.store(2, std::memory_order_release);
        while (phase.load(std::memory_order_acquire) != 3)
            std::this_thread::yield();
        drain();
    });
    network.join();
    strategy.join();
    std::cout << "Malformed " << bad << ", dropped " << dropped << '\n';
}
