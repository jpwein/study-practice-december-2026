import csv
import subprocess
import sys
import tempfile
import threading
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from parser import parse_product, export_rows, FIELDS

ROOT = Path(__file__).resolve().parents[1]


class Tests(unittest.TestCase):
    def test_jsonld_graph(self):
        row = parse_product((ROOT / "examples/item1.html").read_text(), "https://shop.example/item1")
        self.assertEqual(row["name"], "Кружка, синяя")
        self.assertEqual(row["price"], "450")
        self.assertEqual(row["photos"], "https://shop.example/images/cup.jpg|https://shop.example/images/cup-side.jpg")

    def test_open_graph(self):
        row = parse_product((ROOT / "examples/item2.html").read_text(), "https://shop.example/item2")
        self.assertEqual((row["name"], row["price"], row["currency"], row["sku"]), ("Ежедневник", "299.90", "RUB", "N02"))

    def test_missing_product(self):
        with self.assertRaisesRegex(ValueError, "не найдена"):
            parse_product("<h1>Blog post</h1>", "https://example.test/")

    def test_malformed_jsonld_fallback(self):
        row = parse_product('<script type="application/ld+json">{broken}</script><meta property="og:type" content="product"><meta property="og:title" content="Товар">', "https://example.test/")
        self.assertEqual(row["name"], "Товар")
        self.assertEqual(row["price"], "")

    def test_csv_partial_failure_and_preserve_existing(self):
        with tempfile.TemporaryDirectory() as tmp:
            output = Path(tmp) / "products.csv"
            sources = [str(ROOT / "examples/item1.html"), str(ROOT / "examples/item1.html"), str(Path(tmp) / "missing.html")]
            rows, failed = export_rows(sources, output)
            self.assertEqual((len(rows), len(failed)), (1, 1))
            with output.open(encoding="utf-8-sig", newline="") as file:
                reader = csv.DictReader(file)
                self.assertEqual(tuple(reader.fieldnames), FIELDS)
                self.assertEqual(next(reader)["name"], "Кружка, синяя")
            with self.assertRaises(FileExistsError):
                export_rows(sources, output)

    def test_http_and_cli(self):
        with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT / "examples"))) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                with tempfile.TemporaryDirectory() as tmp:
                    output = Path(tmp) / "products.csv"
                    url = f"http://127.0.0.1:{server.server_port}/item2.html"
                    run = subprocess.run([sys.executable, str(ROOT / "parser.py"), url, "-o", str(output)], capture_output=True, text=True)
                    self.assertEqual(run.returncode, 0, run.stderr)
                    self.assertIn("Успешно: 1", run.stdout)
                    with output.open(encoding="utf-8-sig", newline="") as file:
                        row = next(csv.DictReader(file))
                        self.assertEqual(row["name"], "Ежедневник")
                        self.assertTrue(row["photos"].endswith("/pictures/notebook.jpg"))
            finally:
                server.shutdown()
                thread.join()


if __name__ == "__main__":
    unittest.main()
