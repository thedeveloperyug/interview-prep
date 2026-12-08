#include <array>
#include <atomic>
#include <cstdint>
#include <functional>
#include <iostream>
#include <optional>
#include <thread>

// Four 5-bit items (bits 0..19), head (20..21) and count (22..24).
// A single CAS can publish both the new item and its position.
class TinyQueue {
    using Word = std::uint32_t;
    std::atomic<Word> state{0};
    static_assert(std::atomic<Word>::is_always_lock_free);
    static Word pack(Word slots, Word head, Word count) {
        return (slots & 0xfffffu) | (head << 20) | (count << 22);
    }

public:
    bool push(Word item) {
        if (item > 31)
            return false;
        auto old = state.load(std::memory_order_relaxed);
        for (;;) {
            Word head = (old >> 20) & 3, count = old >> 22;
            if (count == 4)
                return false;
            Word shift = ((head + count) % 4) * 5;
            Word slots = (old & ~(31u << shift)) | (item << shift);
            if (state.compare_exchange_weak(old, pack(slots, head, count + 1),
                                            std::memory_order_relaxed))
                return true;
        }
    }
    std::optional<Word> pop() {
        auto old = state.load(std::memory_order_relaxed);
        for (;;) {
            Word head = (old >> 20) & 3, count = old >> 22;
            if (!count)
                return {};
            Word item = (old >> (head * 5)) & 31u;
            if (state.compare_exchange_weak(old, pack(old, (head + 1) % 4, count - 1),
                                            std::memory_order_relaxed))
                return item;
        }
    }
};

int main() {
    TinyQueue queue;
    std::thread a([&] {
        queue.push(7);
        queue.push(11);
    });
    std::thread b([&] {
        queue.push(13);
        queue.push(17);
    });
    a.join();
    b.join();
    std::array<unsigned, 2> sums{};
    auto drain = [&](unsigned &sum) {
        while (auto item = queue.pop())
            sum += *item;
    };
    std::thread c(drain, std::ref(sums[0])), d(drain, std::ref(sums[1]));
    c.join();
    d.join();
    std::cout << "Combined consumer total " << sums[0] + sums[1] << '\n';
}
