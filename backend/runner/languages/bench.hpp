// What a C++ answer is given, and how its answer is read back. It's compiled ahead of time, so only the answer is
// compiled per run. `worker.py` adds a reader and a writer for each of Node, Links, Op and Run that the answer declares.
#include <algorithm>
#include <array>
#include <bitset>
#include <climits>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <deque>
#include <functional>
#include <iomanip>
#include <iostream>
#include <limits>
#include <list>
#include <map>
#include <memory>
#include <numeric>
#include <optional>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
#include <string_view>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <variant>
#include <vector>

namespace bench {
struct Json {
  enum Kind { null, truth, number, text, list, object } kind = null;
  bool yes = false;
  double amount = 0;
  long long whole = 0;
  std::string word;
  std::vector<Json> items;
  std::vector<std::pair<std::string, Json>> fields;
  const Json& operator[](const char* name) const { for (auto& [key, one] : fields) if (key == name) return one; static const Json nothing; return nothing; }
};
struct Reader {
  const std::string& from;
  size_t at = 0;
  char next() { while (at < from.size() && std::isspace((unsigned char)from[at])) at++; return at < from.size() ? from[at] : 0; }
  void letter(std::string& out, unsigned code) { if (code < 0x80) out += (char)code; else if (code < 0x800) { out += (char)(0xC0 | code >> 6); out += (char)(0x80 | (code & 63)); } else { out += (char)(0xE0 | code >> 12); out += (char)(0x80 | (code >> 6 & 63)); out += (char)(0x80 | (code & 63)); } }
  Json read() {
    Json one;
    char mark = next();
    if (mark == '[') { one.kind = Json::list; at++; while (next() != ']') { one.items.push_back(read()); if (next() == ',') at++; } at++; }
    else if (mark == '{') { one.kind = Json::object; at++; while (next() != '}') { std::string key = read().word; next(); at++; one.fields.emplace_back(key, read()); if (next() == ',') at++; } at++; }
    else if (mark == '"') {
      one.kind = Json::text;
      for (at++; from[at] != '"'; at++) {
        if (from[at] != '\\') { one.word += from[at]; continue; }
        char kind = from[++at];
        if (kind == 'u') { letter(one.word, std::stoul(from.substr(at + 1, 4), nullptr, 16)); at += 4; }
        else one.word += kind == 'n' ? '\n' : kind == 't' ? '\t' : kind == 'r' ? '\r' : kind == 'b' ? '\b' : kind == 'f' ? '\f' : kind;
      }
      at++;
    } else {
      size_t start = at;
      while (at < from.size() && !std::strchr(",]} \n\t\r", from[at])) at++;
      std::string word = from.substr(start, at - start);
      if (word == "true" || word == "false") { one.kind = Json::truth; one.yes = word == "true"; }
      else if (word != "null") { one.kind = Json::number; one.amount = std::stod(word); one.whole = word.find_first_of(".eE") == std::string::npos ? std::stoll(word) : (long long)one.amount; }
    }
    return one;
  }
};

template <class T> struct Want {};
// Nowhere in a chain is −1, because a list of whole numbers can't hold nothing.
inline int take(const Json& one, Want<int>) { return one.kind == Json::null ? -1 : (int)one.whole; }
inline long take(const Json& one, Want<long>) { return one.whole; }
inline long long take(const Json& one, Want<long long>) { return one.whole; }
inline double take(const Json& one, Want<double>) { return one.amount; }
inline bool take(const Json& one, Want<bool>) { return one.yes; }
inline char take(const Json& one, Want<char>) { return one.word.empty() ? 0 : one.word[0]; }
inline std::string take(const Json& one, Want<std::string>) { return one.word; }
template <class T> std::optional<T> take(const Json& one, Want<std::optional<T>>) { if (one.kind == Json::null) return std::nullopt; return take(one, Want<T>{}); }
template <class T> std::vector<T> take(const Json& one, Want<std::vector<T>>) { std::vector<T> out; out.reserve(one.items.size()); for (auto& each : one.items) out.push_back(take(each, Want<T>{})); return out; }

/** Our own kind of stream, so a writer added after this file is still found. */
struct Out : std::ostringstream {};
inline void quote(Out& out, const std::string& text) { out << '"'; for (unsigned char one : text) { if (one == '"' || one == '\\') out << '\\' << one; else if (one < 32) out << "\\u" << std::hex << std::setw(4) << std::setfill('0') << (int)one << std::dec; else out << one; } out << '"'; }
inline void say(Out& out, const std::string& one) { quote(out, one); }
inline void say(Out& out, const char* one) { quote(out, one); }
template <class T> std::enable_if_t<std::is_arithmetic_v<T>> say(Out& out, T one) {
  if constexpr (std::is_same_v<T, bool>) out << (one ? "true" : "false");
  else if constexpr (std::is_same_v<T, char>) quote(out, std::string(1, one));
  else if constexpr (std::is_floating_point_v<T>) { if (!std::isfinite(one)) throw std::runtime_error("Give back ordinary numbers only."); out << std::setprecision(17) << one; }
  else out << +one;
}
template <class T> void say(Out& out, const std::optional<T>& one);
template <class T> void say(Out& out, const std::vector<T>& all);
template <class T> void say(Out& out, const std::map<std::string, T>& all);
template <class T> void say(Out& out, const std::unordered_map<std::string, T>& all);
template <class A, class B> void say(Out& out, const std::pair<A, B>& one) { out << '['; say(out, one.first); out << ','; say(out, one.second); out << ']'; }
template <class T> void say(Out& out, const std::optional<T>& one) { if (one) say(out, *one); else out << "null"; }
template <class T> void say(Out& out, const std::vector<T>& all) { out << '['; for (size_t i = 0; i < all.size(); i++) { if (i) out << ','; if constexpr (std::is_same_v<T, bool>) say(out, (bool)all[i]); else say(out, all[i]); } out << ']'; }
template <class Map> void sayMap(Out& out, const Map& all) { out << '{'; bool first = true; for (auto& [key, one] : all) { if (!first) out << ','; first = false; quote(out, key); out << ':'; say(out, one); } out << '}'; }
template <class T> void say(Out& out, const std::map<std::string, T>& all) { sayMap(out, all); }
template <class T> void say(Out& out, const std::unordered_map<std::string, T>& all) { sayMap(out, all); }
/** A chain says nothing where these say −1. */
inline void link(Out& out, int to) { if (to == -1) out << "null"; else out << to; }

template <class Back, class... Takes, size_t... I> Back call(Back (*run)(Takes...), const Json& given, std::index_sequence<I...>) {
  std::tuple<std::decay_t<Takes>...> values{take(given.items[I], Want<std::decay_t<Takes>>{})...};
  return run(static_cast<Takes>(std::get<I>(values))...);
}
template <class Back, class... Takes> int answer(Back (*run)(Takes...)) {
  try {
    std::string text = std::getenv("TEST_ARGS");
    Json given = Reader{text}.read();
    if (given.items.size() != sizeof...(Takes)) throw std::runtime_error("Keep what the function takes as it was.");
    Out out;
    say(out, call(run, given, std::index_sequence_for<Takes...>{}));
    std::cout << "\x1e" "BRAINBUILDER_RESULT:" << out.str() << std::flush;
    return 0;
  } catch (const std::exception& problem) { std::cout << std::flush; std::cerr << problem.what() << std::flush; return 1; }
}
}  // namespace bench

using namespace std;
