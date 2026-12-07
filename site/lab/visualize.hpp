#ifndef INTERVIEW_PREP_VISUALIZE_HPP
#define INTERVIEW_PREP_VISUALIZE_HPP

#include <algorithm>
#include <cstdio>
#include <initializer_list>
#include <iterator>
#include <mutex>
#include <sstream>
#include <string>
#include <string_view>
#include <vector>

// The replay reads these records from stderr. stdout belongs to the program.
namespace viz {
namespace detail {
inline std::string quote(std::string_view value) {
    std::string out = "\"";
    for (unsigned char c : value) {
        if (c == '"' || c == '\\') out += '\\';
        if (c < 32) {
            char escaped[7];
            std::snprintf(escaped, sizeof escaped, "\\u%04x", static_cast<unsigned>(c));
            out += escaped;
        } else out += static_cast<char>(c);
    }
    return out + '"';
}

inline void record(const std::string& body) {
    static std::mutex lock;
    static unsigned count = 0;
    std::lock_guard guard(lock);
    if (count > 160) return;
    if (count++ == 160) std::fputs("@study [\"limit\"]\n", stderr);
    else std::fprintf(stderr, "@study [%s]\n", body.c_str());
}
} // namespace detail

template<class T>
void watch(std::string_view label, const T& value) {
    std::ostringstream text;
    text << std::boolalpha << value;
    detail::record("\"watch\"," + detail::quote(label) + "," + detail::quote(text.str()));
}

template<class Range>
void cells(std::string_view label, const Range& values) {
    std::ostringstream row;
    row << "\"cells\"," << detail::quote(label) << ",[";
    std::size_t count = 0;
    for (const auto& value : values) {
        if (count == 32) break;
        std::ostringstream cell;
        cell << value;
        if (count++) row << ',';
        row << detail::quote(cell.str());
    }
    row << "]," << std::size(values);
    detail::record(row.str());
}

template<class T>
void visit(std::string_view label, std::size_t index, const T& value) {
    std::ostringstream text;
    text << value;
    detail::record("\"visit\"," + detail::quote(label) + "," + std::to_string(index) +
                   "," + detail::quote(text.str()));
}

// A small shared grayscale image. The lock keeps each read/modify/write and
// its replay record together, including when edited worker ranges overlap.
class Photo {
    std::mutex gate;
    std::vector<int> pixels;
    int serial = 0;

public:
    Photo(std::initializer_list<int> initial) : pixels(initial) {
        for (int& value : pixels) value = std::clamp(value, 0, 255);
        cells("Image opened", pixels);
    }

    class Job {
        Photo& photo;
        int id;
    public:
        Job(Photo& image, std::string_view label, int first, int last) : photo(image) {
            std::lock_guard guard(photo.gate);
            id = ++photo.serial;
            detail::record("\"start\"," + std::to_string(id) + "," + detail::quote(label) +
                           "," + std::to_string(first) + "," + std::to_string(last));
        }
        Job(const Job&) = delete;
        Job& operator=(const Job&) = delete;
        ~Job() { detail::record("\"finish\"," + std::to_string(id)); }

        template<class Filter>
        void change(int index, Filter filter) {
            std::lock_guard guard(photo.gate);
            if (index < 0 || static_cast<std::size_t>(index) >= photo.pixels.size()) {
                detail::record("\"outside\"," + std::to_string(id) + "," + std::to_string(index));
                return;
            }
            const int before = photo.pixels[index];
            const int after = std::clamp(static_cast<int>(filter(before)), 0, 255);
            photo.pixels[index] = after;
            detail::record("\"write\"," + std::to_string(id) + "," + std::to_string(index) +
                           "," + std::to_string(before) + "," + std::to_string(after));
        }
    };

    Job worker(std::string_view label, int first, int last) {
        return Job(*this, label, first, last);
    }

    std::vector<int> snapshot() {
        std::lock_guard guard(gate);
        cells("Image read", pixels);
        return pixels;
    }
};
} // namespace viz
#endif
