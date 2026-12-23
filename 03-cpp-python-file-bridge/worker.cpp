#include <algorithm>
#include <charconv>
#include <cstdint>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <limits>
#include <map>
#include <sstream>
#include <stdexcept>
#include <string>
#include <system_error>
#include <vector>

using Numbers = std::vector<std::int64_t>;
using Records = std::map<std::string, Numbers>;

Numbers parse_numbers(const std::string& text) {
    std::istringstream stream(text);
    Numbers values;
    std::string token;
    while (stream >> token) {
        std::int64_t value{};
        auto [end, ec] = std::from_chars(token.data(), token.data() + token.size(), value);
        if (ec != std::errc{} || end != token.data() + token.size()) {
            throw std::runtime_error("invalid int64: " + token);
        }
        values.push_back(value);
    }
    return values;
}

Records read_records(const std::string& path) {
    std::ifstream input(path);
    if (!input) throw std::runtime_error("cannot open: " + path);
    Records records;
    std::string line;
    std::size_t line_number = 0;
    while (std::getline(input, line)) {
        ++line_number;
        if (!line.empty() && line.back() == '\r') line.pop_back();
        const auto sep = line.find('\t');
        if (sep == 0 || sep == std::string::npos || line.find('\t', sep + 1) != std::string::npos)
            throw std::runtime_error(path + ":" + std::to_string(line_number) + ": invalid record");
        const auto id = line.substr(0, sep);
        if (id.find_first_of(" \r\n\v\f") != std::string::npos)
            throw std::runtime_error("invalid task ID: " + id);
        auto [it, inserted] = records.emplace(id, parse_numbers(line.substr(sep + 1)));
        if (!inserted) throw std::runtime_error("duplicate task ID: " + id);
    }
    if (input.bad()) throw std::runtime_error("read failed: " + path);
    return records;
}

int main(int argc, char* argv[]) {
    if (argc > 3) {
        std::cerr << "Usage: worker [tasks.txt] [results.txt]\n";
        return 2;
    }
    const std::string tasks_path = argc >= 2 ? argv[1] : "tasks.txt";
    const std::string results_path = argc >= 3 ? argv[2] : "results.txt";
    try {
        const auto tasks = read_records(tasks_path);
        Records processed;
        // Проверяем реальное существование файла, не пропускаем ошибку доступа.
        bool needs_newline = false;
        if (std::filesystem::exists(results_path)) {
            if (std::filesystem::equivalent(tasks_path, results_path))
                throw std::runtime_error("tasks and results must be different files");
            processed = read_records(results_path);
            if (std::filesystem::file_size(results_path) > 0) {
                std::ifstream existing(results_path, std::ios::binary);
                existing.seekg(-1, std::ios::end);
                needs_newline = existing.get() != '\n';
                if (!existing) throw std::runtime_error("cannot read end of: " + results_path);
            }
        }
        // Сверяем уже существующие ответы, чтобы не принять устаревший результат
        // от другой очереди. При конфликте новый вывод не записывается.
        for (const auto& [id, previous] : processed) {
            const auto found = tasks.find(id);
            if (found == tasks.end()) throw std::runtime_error("unrelated answer: " + id);
            auto sorted = found->second;
            std::sort(sorted.begin(), sorted.end());
            if (previous != sorted) throw std::runtime_error("stale or incorrect answer: " + id);
        }
        std::ofstream output(results_path, std::ios::app);
        if (!output) throw std::runtime_error("cannot append: " + results_path);
        std::size_t count = 0;
        for (auto [id, numbers] : tasks) {
            if (processed.count(id)) continue;
            std::sort(numbers.begin(), numbers.end());
            if (needs_newline) { output << '\n'; needs_newline = false; }
            output << id << '\t';
            for (std::size_t i = 0; i < numbers.size(); ++i) {
                if (i != 0) output << ' ';
                output << numbers[i];
            }
            output << '\n';
            if (!output) throw std::runtime_error("write failed: " + results_path);
            ++count;
        }
        output.close();
        if (!output) throw std::runtime_error("write failed: " + results_path);
        std::cout << "Processed: " << count << "; already present: " << processed.size() << '\n';
    } catch (const std::exception& exc) {
        std::cerr << "Error: " << exc.what() << '\n';
        return 1;
    }
    return 0;
}
