"""Тесты взаимодействия двух программ."""
import os
import random
import subprocess
import unittest
from pathlib import Path

from benchmark import cpp_sort

EXE = Path(os.environ.get("SORT_EXE", "./sort")).resolve()


class SortingTest(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(cpp_sort([], EXE), [])

    def test_one(self):
        self.assertEqual(cpp_sort([7], EXE), [7])

    def test_duplicates_negative_zero(self):
        self.assertEqual(cpp_sort([4, -2, 0, 4, -2], EXE), [-2, -2, 0, 4, 4])

    def test_long_long_limits(self):
        numbers = [2**63 - 1, -2**63, 0]
        self.assertEqual(cpp_sort(numbers, EXE), sorted(numbers))

    def test_random(self):
        rng = random.Random(15)
        numbers = [rng.randint(-1000, 1000) for _ in range(10000)]
        self.assertEqual(cpp_sort(numbers, EXE), sorted(numbers))

    def test_overflow(self):
        result = subprocess.run(
            [str(EXE)], input=str(2**63), text=True, capture_output=True
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn("out of range", result.stderr)

    def test_bad_input(self):
        result = subprocess.run(
            [str(EXE)], input="1 invalid 2", text=True, capture_output=True
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn("Invalid input", result.stderr)


if __name__ == "__main__":
    unittest.main()
