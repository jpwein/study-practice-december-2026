"""Сравнение реального времени последовательной раскладки 60 файлов с утилитой."""
from pathlib import Path
import argparse
import statistics
import subprocess
import tempfile
import time
import shutil
import platform

parser = argparse.ArgumentParser()
parser.add_argument("binary", type=Path)
args = parser.parse_args()
binary = args.binary.resolve()
categories = [
    ("png", "images"), ("pdf", "documents"), ("cpp", "code"),
    ("zip", "archives"), ("dat", "other")
]

with tempfile.TemporaryDirectory() as temp:
    root = Path(temp)
    source = root / "downloads"
    source.mkdir()
    manifest = []
    for i in range(60):
        ext, folder = categories[i % len(categories)]
        item = source / f"practice_{i:02}.{ext}"
        item.write_bytes(bytes([i]) * 65536)
        manifest.append((item, folder))
    reference_times, utility_times = [], []
    for repeat in range(5):
        reference = root / f"manual_{repeat}"
        automatic = root / f"auto_{repeat}"
        start = time.perf_counter()
        for item, folder_name in manifest:
            folder = reference / folder_name
            folder.mkdir(parents=True, exist_ok=True)
            # Эквивалент отдельной терминальной команды копирования для каждого файла.
            if platform.system() == "Windows":
                subprocess.run(["cmd", "/d", "/c", "copy", "/-Y", str(item), str(folder / item.name)],
                               check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                subprocess.run(["cp", "-n", str(item), str(folder / item.name)], check=True)
        reference_times.append(1000 * (time.perf_counter() - start))

        start = time.perf_counter()
        subprocess.run([str(binary), str(source), str(automatic)],
                       check=True, stdout=subprocess.DEVNULL)
        utility_times.append(1000 * (time.perf_counter() - start))
        for item, folder in manifest:
            assert (reference / folder / item.name).read_bytes() == item.read_bytes()
            assert (automatic / folder / item.name).read_bytes() == item.read_bytes()
    manual = statistics.median(reference_times)
    auto = statistics.median(utility_times)
    print(f"Platform: {platform.platform()}")
    print("Files: 60 x 64 KiB; 5 runs; milliseconds")
    print("Run | Separate copy commands | C++ organizer")
    for i, (x,y) in enumerate(zip(reference_times, utility_times), 1):
        print(f"{i:3} | {x:22.2f} | {y:13.2f}")
    print(f"Median: {manual:.2f} ms vs {auto:.2f} ms")
    print(f"Speedup in this command-line scenario: {manual / auto:.2f}x")
    print("Integrity: all 600 destination files match the original bytes.")
