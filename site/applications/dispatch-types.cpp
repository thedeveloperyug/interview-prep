#include <iostream>
#include <memory>
#include <variant>

struct Feed {
    int id = 7;
    virtual int price() const = 0;
    virtual ~Feed() = default;
};
struct Live : virtual Feed {};
struct Logged : virtual Feed {};
struct Venue final : Live, Logged {
    int price() const override { return 103; }
};

template <class Child> struct StaticFeed {
    int read() const { return static_cast<const Child &>(*this).price(); }
};
struct Replay : StaticFeed<Replay> {
    int price() const { return 101; }
};
struct Snapshot {
    int price() const { return 102; }
};

int main() {
    auto venue = std::make_unique<Venue>();
    Feed *via_live = static_cast<Live *>(venue.get());
    Feed *via_log = static_cast<Logged *>(venue.get());
    std::cout << "One shared base " << (via_live == via_log) << '\n';
    std::unique_ptr<Feed> feed = std::move(venue);
    std::cout << "Virtual feed " << feed->price() << ", venue bytes " << sizeof(Venue) << '\n';
    Replay replay;
    std::cout << "CRTP feed " << replay.read() << '\n';
    std::variant<Replay, Snapshot> choice{Snapshot{}};
    std::cout << "Variant feed " << std::visit([](const auto &f) { return f.price(); }, choice)
              << '\n';
}
