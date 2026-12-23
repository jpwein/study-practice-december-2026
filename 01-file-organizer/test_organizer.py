"""Проверки через запуск скомпилированной программы."""
from pathlib import Path
import os
import subprocess
import sys
import tempfile
import unittest

BINARY = Path(sys.argv.pop(1)).resolve()

class OrganizerTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.source = self.root / "downloads"
        self.source.mkdir()
        self.dest = self.root / "organized"

    def tearDown(self):
        self.tmp.cleanup()

    def run_organizer(self, code=0, source=None, dest=None):
        result = subprocess.run(
            [str(BINARY), str(source or self.source), str(dest or self.dest)],
            capture_output=True, text=True
        )
        self.assertEqual(result.returncode, code, result.stdout + result.stderr)
        return result

    def test_empty(self):
        output = self.run_organizer().stdout
        self.assertIn("Copied: 0, skipped: 0, errors: 0", output)

    def test_categories_and_originals(self):
        examples = {
            "2026-12-15_19-25-33.PNG": "images",
            "Практика.pdf": "documents",
            "hello.py": "code",
            "work.zip": "archives",
            "misc.dat": "other",
            "no_extension": "other",
        }
        for filename in examples:
            (self.source / filename).write_bytes(filename.encode())
        (self.source / "subdir").mkdir()
        result = self.run_organizer()
        self.assertIn("Copied: 6, skipped: 0, errors: 0", result.stdout)
        for filename, folder in examples.items():
            self.assertEqual((self.dest / folder / filename).read_bytes(),
                             (self.source / filename).read_bytes())
        self.assertFalse((self.dest / "other" / "subdir").exists())

    def test_conflicts_and_repeated_run(self):
        document = self.source / "task.txt"
        document.write_text("new", encoding="utf-8")
        folder = self.dest / "documents"
        folder.mkdir(parents=True)
        (folder / document.name).write_text("old", encoding="utf-8")
        self.run_organizer()
        self.assertEqual((folder / "task.txt").read_text(), "old")
        self.assertEqual((folder / "task (1).txt").read_text(), "new")
        self.assertEqual(document.read_text(), "new")
        self.assertIn("Copied: 0, skipped: 1, errors: 0", self.run_organizer().stdout)
        self.assertEqual(len(list(folder.iterdir())), 2)

    def test_invalid_source_and_destination(self):
        self.run_organizer(code=2, source=self.root / "missing")
        self.run_organizer(code=2, dest=self.source)
        file = self.root / "regular.txt"
        file.write_text("keep")
        self.run_organizer(code=2, dest=file)
        self.assertEqual(file.read_text(), "keep")

    def test_unreadable_source(self):
        locked = self.source / "locked.txt"
        locked.write_text("keep")
        available = self.source / "working.txt"
        available.write_text("ok")
        locked.chmod(0)
        try:
            if os.access(locked, os.R_OK):
                self.skipTest("Environment does not enforce permission restriction")
            result = self.run_organizer(code=1)
            self.assertIn("ERROR locked.txt", result.stderr)
            self.assertEqual((self.dest / "documents" / "working.txt").read_text(), "ok")
        finally:
            locked.chmod(0o600)
        self.assertEqual(locked.read_text(), "keep")

    @unittest.skipUnless(os.name == "posix", "POSIX symlink test")
    def test_symlinks_not_followed(self):
        outside = self.root / "external"
        outside.mkdir()
        (outside / "secret.txt").write_text("unrelated")
        (self.source / "shortcut.txt").symlink_to(outside / "secret.txt")
        (self.source / "work.txt").write_text("new")
        self.dest.mkdir()
        (self.dest / "documents").symlink_to(outside, target_is_directory=True)
        self.run_organizer(code=1)
        self.assertEqual(sorted(p.name for p in outside.iterdir()), ["secret.txt"])
        self.assertEqual((outside / "secret.txt").read_text(), "unrelated")

if __name__ == "__main__":
    unittest.main(verbosity=2)
