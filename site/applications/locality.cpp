#include <algorithm>
#include <iostream>
#include <map>
#include <memory>
#include <memory_resource>
#include <string>
#include <utility>
#include <vector>

class CountingResource : public std::pmr::memory_resource {
    void *do_allocate(std::size_t n, std::size_t alignment) override {
        ++allocations;
        return std::pmr::new_delete_resource()->allocate(n, alignment);
    }
    void do_deallocate(void *p, std::size_t n, std::size_t alignment) override {
        std::pmr::new_delete_resource()->deallocate(p, n, alignment);
    }
    bool do_is_equal(const std::pmr::memory_resource &other) const noexcept override {
        return this == &other;
    }

public:
    int allocations = 0;
};

int main() {
    using Level = std::pair<int, int>;
    std::vector<Level> flat{{100, 4}, {102, 6}, {105, 2}};
    auto found = std::lower_bound(flat.begin(), flat.end(), 102,
                                  [](Level level, int p) { return level.first < p; });
    if (found != flat.end() && found->first == 102)
        std::cout << "Flat quantity " << found->second << '\n';
    std::map<int, int> tree(flat.begin(), flat.end());
    std::cout << "Tree quantity " << tree.at(102) << '\n';
    auto old_capacity = flat.capacity();
    flat.reserve(old_capacity + 1); // Reallocation invalidates found. Reacquire before use.
    std::cout << "Storage grew " << (flat.capacity() > old_capacity) << '\n';
    CountingResource resource;
    std::pmr::string symbol("ABC", &resource);
    std::cout << "Short string allocations " << resource.allocations << '\n';
    symbol.append(128, 'X');
    std::cout << "After appending " << resource.allocations << '\n';
}
