#include <algorithm>
#include <array>
#include <cstdint>
#include <iostream>

using Ns = std::int64_t;
struct Costs {
    Ns cache, dram, receive, wakeup, wire_round_trip;
};
// Model one dependent path. Keep the external round trip separate.
Ns local(const Costs &c, int cached_reads, int dram_reads, bool slept) {
    return c.receive + c.cache * cached_reads + c.dram * dram_reads + (slept ? c.wakeup : 0);
}
template <std::size_t N> Ns percentile(std::array<Ns, N> samples, unsigned percent) {
    // Nearest rank, for 1 <= percent <= 100.
    std::sort(samples.begin(), samples.end());
    return samples[(percent * N + 99) / 100 - 1];
}
int main() {
    Costs assumed{1, 80, 600, 4000, 20000}; // Illustrative nanoseconds.
    std::array<Ns, 100> local_samples{};
    for (int message = 0; message < 100; ++message) {
        bool slept = message >= 97; // Three of a hundred arrivals wait for scheduling.
        local_samples[message] = local(assumed, 10, 2, slept);
    }
    auto p50 = percentile(local_samples, 50);
    auto p99 = percentile(local_samples, 99);
    std::cout << "Local p50 " << p50 << " ns\n";
    std::cout << "Local p99 " << p99 << " ns\n";
    std::cout << "External round trip " << assumed.wire_round_trip << " ns\n";
    std::cout << "Including external trip at p99 " << p99 + assumed.wire_round_trip << " ns\n";
}
