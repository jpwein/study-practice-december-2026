"""Сравнение сортировки в отдельном процессе C++ и Python."""
import argparse
import random
import statistics
import subprocess
from pathlib import Path
from time import perf_counter


def cpp_sort(numbers, executable):
    """Передать данные через stdin и прочитать ответ из stdout."""
    payload = " ".join(map(str, numbers))
    response = subprocess.run(
        [str(Path(executable).resolve())],
        input=payload,
        capture_output=True,
        text=True,
        check=True,
        timeout=30,
    )
    return list(map(int, response.stdout.split()))


def compare(numbers, executable, repeats):
    cpp_times, python_times = [], []
    for _ in range(repeats):
        start = perf_counter()
        cpp_result = cpp_sort(numbers, executable)
        cpp_times.append(perf_counter() - start)

        start = perf_counter()
        python_result = sorted(numbers)
        python_times.append(perf_counter() - start)
        if cpp_result != python_result:
            raise RuntimeError("Результаты сортировки не совпали")
    return cpp_result, statistics.median(cpp_times), statistics.median(python_times)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--exe", default="./sort")
    parser.add_argument("--size", type=int, default=200_000)
    parser.add_argument("--repeats", type=int, default=5)
    args = parser.parse_args()
    if args.size < 0 or args.repeats < 1:
        parser.error("size >= 0, repeats >= 1")
    rng = random.Random(42)
    numbers = [rng.randint(-1_000_000, 1_000_000) for _ in range(args.size)]
    result, cpp_time, python_time = compare(numbers, args.exe, args.repeats)
    print(f"Количество чисел: {len(numbers):,}")
    print(f"Повторений: {args.repeats}")
    print(f"C++ (внешний процесс, stdin/stdout): {cpp_time * 1000:.3f} мс")
    print(f"Python sorted():                    {python_time * 1000:.3f} мс")
    print(f"Результаты совпадают: да")
    print(f"Первые 10 чисел: {result[:10]}")


if __name__ == "__main__":
    main()
