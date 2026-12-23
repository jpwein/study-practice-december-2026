"""Файловая очередь: Python создаёт задачи и проверяет ответы C++."""
import argparse
from pathlib import Path
import sys

MIN_INT = -(2**63)
MAX_INT = 2**63 - 1
DEFAULT_TASKS = ["8 2 -1 2 0", "9 9 9", "-6 -2 -5", "", "42"]


def parse_numbers(raw: str) -> list[int]:
    values = []
    for token in raw.split():
        digits = token[1:] if token.startswith("-") else token
        if not digits or not digits.isascii() or not digits.isdecimal():
            raise ValueError(f"Некорректное число: {token!r}")
        value = int(token)
        if not MIN_INT <= value <= MAX_INT:
            raise ValueError(f"Число вне диапазона int64: {value}")
        values.append(value)
    return values


def read_records(path: Path) -> dict[str, list[int]]:
    records = {}
    with path.open(encoding="utf-8") as source:
        for line_no, line in enumerate(source, 1):
            fields = line.rstrip("\r\n").split("\t")
            if len(fields) != 2 or not fields[0] or any(c.isspace() for c in fields[0]):
                raise ValueError(f"{path}:{line_no}: ожидаются ID, табуляция и числа")
            task_id, raw = fields
            if task_id in records:
                raise ValueError(f"{path}:{line_no}: повтор ID {task_id}")
            records[task_id] = parse_numbers(raw)
    return records


def enqueue(path: Path, tasks: list[str]) -> int:
    # Сначала проверяем все задачи, затем создаём новый файл. Старую очередь
    # не перезаписываем: это защищает ещё не обработанные задания.
    values = [parse_numbers(raw) for raw in tasks]
    with path.open("x", encoding="utf-8", newline="\n") as target:
        for index, numbers in enumerate(values, 1):
            target.write(f"task-{index:03d}\t{' '.join(map(str, numbers))}\n")
    print(f"Создан файл {path}: {len(values)} заданий")
    return 0


def check(tasks_path: Path, results_path: Path) -> int:
    tasks = read_records(tasks_path)
    results = read_records(results_path)
    failed = False
    print(f"Заданий: {len(tasks)}, ответов: {len(results)}")
    for task_id, original in tasks.items():
        expected = sorted(original)
        actual = results.get(task_id)
        valid = actual == expected
        failed |= not valid
        print(f"{task_id}: {original} -> C++: "
              f"{actual if actual is not None else 'НЕТ ОТВЕТА'}; "
              f"Python: {expected} | {'OK' if valid else 'ОШИБКА'}")
    extra = sorted(results.keys() - tasks.keys())
    if extra:
        print(f"Лишние ответы: {', '.join(extra)}")
        failed = True
    print("Проверка НЕ пройдена" if failed else "Все ответы совпадают.")
    return int(failed)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_subparsers(dest="mode", required=True)
    queue = modes.add_parser("queue", help="создать файл заданий")
    queue.add_argument("--tasks", type=Path, default=Path("tasks.txt"))
    queue.add_argument("--task", action="append", help='числа через пробелы; повторяемая опция')
    verify = modes.add_parser("check", help="проверить файл ответов")
    verify.add_argument("--tasks", type=Path, default=Path("tasks.txt"))
    verify.add_argument("--results", type=Path, default=Path("results.txt"))
    args = parser.parse_args()
    try:
        if args.mode == "queue":
            return enqueue(args.tasks, args.task if args.task is not None else DEFAULT_TASKS)
        return check(args.tasks, args.results)
    except (OSError, ValueError) as exc:
        print(f"Ошибка: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
