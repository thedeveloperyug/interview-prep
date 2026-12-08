#include <array>
#include <cstddef>
#include <iostream>
#include <memory>
#include <memory_resource>
#include <vector>

int main() {
    // Automatic storage holds the bytes. The arena hands out aligned pieces.
    alignas(std::max_align_t) std::array<std::byte, 512> bytes{};
    std::pmr::monotonic_buffer_resource arena(bytes.data(), bytes.size(),
                                              std::pmr::null_memory_resource());
    {
        std::pmr::vector<int> ticks(&arena);
        ticks.reserve(8);
        ticks.push_back(103);
        std::cout << "First tick " << ticks.front() << '\n';
    } // Destroy objects before resetting the whole arena.
    arena.release();
    auto owner = std::make_unique<int>(103);
    auto transferred = std::move(owner);
    std::cout << "Unique owner moved: " << static_cast<bool>(transferred) << '\n';
    auto snapshot = std::make_shared<const int>(104);
    {
        auto reader = snapshot;
        std::cout << "Snapshot owners " << reader.use_count() << '\n';
    }
    std::cout << "After reader exits " << snapshot.use_count() << '\n';
}
