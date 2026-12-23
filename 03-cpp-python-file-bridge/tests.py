"""Интеграционные тесты: реальные независимые запуски Python и C++."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent
PYTHON = sys.executable


class IntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.build = tempfile.TemporaryDirectory()
        cls.worker = Path(cls.build.name) / ("worker.exe" if os.name == "nt" else "worker")
        subprocess.run(["g++", "-std=c++17", "-Wall", "-Wextra", "-Wpedantic",
                        str(ROOT / "worker.cpp"), "-o", str(cls.worker)], check=True)

    @classmethod
    def tearDownClass(cls):
        cls.build.cleanup()

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def run_cmd(self, *args, success=True):
        result = subprocess.run([str(arg) for arg in args], cwd=self.path,
                                capture_output=True, encoding="utf-8")
        if success:
            self.assertEqual(result.returncode, 0, result.stderr + result.stdout)
        else:
            self.assertNotEqual(result.returncode, 0, result.stderr + result.stdout)
        return result

    def queue(self, *args, **kwargs):
        return self.run_cmd(PYTHON, ROOT / "bridge.py", "queue", *args, **kwargs)

    def check_results(self, **kwargs):
        return self.run_cmd(PYTHON, ROOT / "bridge.py", "check", **kwargs)

    def test_end_to_end(self):
        self.queue()
        self.run_cmd(self.worker)
        first = (self.path / "results.txt").read_bytes()
        self.check_results()
        self.run_cmd(self.worker)
        self.assertEqual((self.path / "results.txt").read_bytes(), first)

    def test_missing_result(self):
        self.queue()
        (self.path / "results.txt").write_text("task-001\t-1 0 2 2 8\n")
        self.assertIn("НЕТ ОТВЕТА", self.check_results(success=False).stdout)
        self.run_cmd(self.worker)
        self.check_results()

    def test_wrong_result(self):
        self.queue()
        (self.path / "results.txt").write_text("task-001\t0\n")
        self.check_results(success=False)
        self.run_cmd(self.worker, success=False)

    def test_int64_boundaries(self):
        self.queue("--task=9223372036854775807 -9223372036854775808 0")
        self.run_cmd(self.worker)
        self.check_results()
        self.assertIn("-9223372036854775808 0 9223372036854775807",
                      (self.path / "results.txt").read_text())

    def test_bad_queue(self):
        self.queue("--task=1 x", success=False)
        self.assertFalse((self.path / "tasks.txt").exists())

    def test_no_overwrite(self):
        self.queue()
        initial = (self.path / "tasks.txt").read_bytes()
        self.queue("--task=1", success=False)
        self.assertEqual((self.path / "tasks.txt").read_bytes(), initial)

    def test_no_missing_newline_corruption(self):
        self.queue()
        (self.path / "results.txt").write_text("task-001\t-1 0 2 2 8")
        self.run_cmd(self.worker)
        self.check_results()

    def test_malformed_cpp_input(self):
        (self.path / "tasks.txt").write_text("task-001\tabc\n")
        self.run_cmd(self.worker, success=False)
        self.assertFalse((self.path / "results.txt").exists())

    def test_same_path_rejected(self):
        self.queue()
        content = (self.path / "tasks.txt").read_bytes()
        self.run_cmd(self.worker, "tasks.txt", "tasks.txt", success=False)
        self.assertEqual((self.path / "tasks.txt").read_bytes(), content)


if __name__ == "__main__":
    unittest.main(verbosity=2)
