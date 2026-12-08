#include <iostream>
#include <tuple>

struct Quote {
    int bid, ask;
};
struct Midpoint {
    int twice_mid = 0;
    void on_quote(Quote q) { twice_mid = q.bid + q.ask; } // Keep half ticks exactly.
};
struct SpreadAlarm {
    int limit, wide = 0;
    void on_quote(Quote q) {
        if (q.ask - q.bid > limit)
            ++wide;
    }
};

template <class... Listeners> class Dispatcher {
    std::tuple<Listeners &...> subscribers;

public:
    explicit Dispatcher(Listeners &...listeners) : subscribers(listeners...) {}
    void publish(Quote q) {
        std::apply([&](auto &...subscriber) { (subscriber.on_quote(q), ...); }, subscribers);
    }
};

int main() {
    Midpoint mid;
    SpreadAlarm alarm{3};
    Dispatcher bus(mid, alarm); // Subscribers outlive the bus.
    for (Quote q : {Quote{100, 102}, Quote{100, 106}, Quote{103, 104}}) {
        if (q.bid <= 0 || q.ask < q.bid || q.ask > 1000000)
            continue;
        bus.publish(q);
        std::cout << "Quote " << q.bid << '/' << q.ask << " midpoint " << mid.twice_mid / 2.0
                  << " wide alerts " << alarm.wide << '\n';
    }
}
