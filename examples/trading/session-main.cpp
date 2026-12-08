// One strategy borrows the gateway and venue for the duration of the replay.
struct Router {
    risk::Gateway &gateway;
    venue::OrderBook &book;
    int time_ms = 0;
    int decision_id = 10;
    void on_quote(events::Quote quote) {
        constexpr int wanted = 2;
        const int id = ++decision_id;
        auto decision = gateway.submit(++time_ms, id, risk::Side::buy, quote.ask, wanted);
        std::cout << "Risk " << decision << '\n';
        if (decision != "accepted")
            return;
        if (!book.add(id, venue::Side::buy, quote.ask, wanted)) {
            gateway.cancel(id);
            std::cout << "Venue rejected\n";
            return;
        }
        int remaining = book.remaining(id);
        int filled = wanted - remaining;
        if (filled)
            gateway.fill(id, filled);
        if (remaining) {
            book.cancel(id);
            gateway.cancel(id);
        }
        std::cout << "Executed " << filled << " of " << wanted << '\n';
        gateway.show();
    }
};

int main() {
    feed::Ring ring;
    std::thread network([&] {
        auto publish = [&](feed::Tick tick) {
            while (!ring.push(tick))
                std::this_thread::yield();
        };
        for (auto packet : {"1,103,3", "2,106,1", "4,104,2"}) {
            if (auto tick = feed::parse(packet))
                publish(*tick);
        }
        publish({0, 0, 0}); // End-of-stream sentinel after all real messages.
    });
    venue::OrderBook book;
    risk::Gateway gate;
    Router router{gate, book};
    events::Midpoint midpoint;
    events::Dispatcher bus(midpoint, router);
    unsigned expected = 1;
    bool stale = false;
    while (true) {
        auto tick = ring.pop();
        if (!tick) {
            std::this_thread::yield();
            continue;
        }
        if (!tick->sequence)
            break;
        std::cout << "Received " << tick->sequence << " ask " << tick->price << '\n';
        if (stale || tick->sequence != expected) {
            stale = true;
            std::cout << "Hold for snapshot\n";
            continue;
        }
        ++expected;
        // Bound inputs before narrowing to the venue's integer tick and ID range.
        if (tick->price < 100 || tick->price > 107 || tick->size > 1000 ||
            !book.add(1, venue::Side::sell, static_cast<int>(tick->price),
                      static_cast<int>(tick->size)))
            continue;
        int ask = static_cast<int>(tick->price);
        bus.publish({ask - 1, ask}); // Synthetic one-tick spread for this feed.
        book.cancel(1);              // Next packet replaces the previous offer.
    }
    network.join();
}
