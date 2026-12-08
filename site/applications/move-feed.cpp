#include <iostream>
#include <string>
#include <utility>

struct Packet {
    std::string symbol;
};                                        // Rule of zero.
Packet direct() { return Packet{"ABC"}; } // Guaranteed construction in place since C++17.
Packet named() {
    Packet result{"XYZ"};
    return result;
} // NRVO is optional.

void deliver(const Packet &p) { std::cout << "Borrow " << p.symbol << '\n'; }
void deliver(Packet &&p) {
    Packet owned = std::move(p);
    std::cout << "Take ownership of " << owned.symbol << '\n';
}
template <class T> void route(T &&packet) { deliver(std::forward<T>(packet)); }
int main() {
    Packet original = named();
    route(original);
    route(direct());
    route(std::move(original));
}
