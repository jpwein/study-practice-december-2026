#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

int main() {
    // Читаем целые числа из stdin до конца потока.
    std::vector<long long> numbers;
    std::string token;
    while (std::cin >> token) {
        try {
            std::size_t consumed = 0;
            const long long number = std::stoll(token, &consumed);
            if (consumed != token.size()) throw std::invalid_argument("token");
            numbers.push_back(number);
        } catch (const std::invalid_argument&) {
            std::cerr << "Invalid input: expected integers\n";
            return 1;
        } catch (const std::out_of_range&) {
            std::cerr << "Invalid input: integer out of range\n";
            return 1;
        }
    }
    if (std::cin.bad()) {
        std::cerr << "Input stream read error\n";
        return 1;
    }
    std::sort(numbers.begin(), numbers.end());

    for (std::size_t i = 0; i < numbers.size(); ++i) {
        if (i != 0) std::cout << ' ';
        std::cout << numbers[i];
    }
    std::cout << '\n';
}
