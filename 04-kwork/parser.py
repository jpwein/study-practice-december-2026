"""Product cards to CSV: JSON-LD first, then standard Open Graph metadata."""
from __future__ import annotations

import argparse
import csv
import json
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

FIELDS = ("url", "name", "description", "price", "currency", "sku", "photos")


class MetadataParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.meta = {}
        self.jsonld = []
        self.capture = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta":
            key = attrs.get("property") or attrs.get("name")
            value = attrs.get("content")
            if key and value:
                self.meta.setdefault(key.lower(), []).append(value)
        if tag == "script" and attrs.get("type", "").lower().split(";")[0].strip() == "application/ld+json":
            self.capture = True
            self.parts = []

    def handle_data(self, data):
        if self.capture:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.capture:
            self.capture = False
            try:
                self.jsonld.append(json.loads("".join(self.parts)))
            except json.JSONDecodeError:
                pass


def find_product(obj):
    if isinstance(obj, list):
        for entry in obj:
            product = find_product(entry)
            if product:
                return product
    elif isinstance(obj, dict):
        types = obj.get("@type", [])
        if isinstance(types, str):
            types = [types]
        if any(str(t).split("/")[-1].lower() == "product" for t in types):
            return obj
        for value in obj.values():
            product = find_product(value)
            if product:
                return product
    return None


def collect_images(obj):
    if isinstance(obj, str):
        return [obj]
    if isinstance(obj, list):
        return [url for part in obj for url in collect_images(part)]
    if isinstance(obj, dict):
        return collect_images(obj.get("contentUrl") or obj.get("url") or "")
    return []


def parse_product(html: str, source: str) -> dict:
    parser = MetadataParser()
    parser.feed(html)
    meta = parser.meta
    product = find_product(parser.jsonld) or {}

    def first(*keys):
        return next((meta[key][0] for key in keys if meta.get(key)), "")

    def val(*values):
        return str(next((v for v in values if v is not None and v != ""), "")).strip()

    if not product and not (first("og:type").lower() == "product" or first("product:price:amount")):
        raise ValueError("Разметка карточки товара не найдена")
    offer = product.get("offers") or {}
    if isinstance(offer, list):
        offer = next((item for item in offer if isinstance(item, dict)), {})
    if not isinstance(offer, dict):
        offer = {}
    name = val(product.get("name"), first("og:title", "twitter:title"))
    if not name:
        raise ValueError("Карточка товара без названия")
    pictures = collect_images(product.get("image")) + meta.get("og:image", []) + meta.get("twitter:image", [])
    urls = []
    for picture in pictures:
        absolute = urljoin(source, picture.strip())
        if absolute and absolute not in urls:
            urls.append(absolute)
    return {
        "url": source, "name": name,
        "description": val(product.get("description"), first("og:description", "description")),
        "price": val(offer.get("price"), offer.get("lowPrice"), first("product:price:amount")),
        "currency": val(offer.get("priceCurrency"), first("product:price:currency")),
        "sku": val(product.get("sku"), first("product:retailer_item_id")),
        "photos": "|".join(urls),
    }


def read_html(source: str, timeout: float = 15) -> tuple[str, str]:
    scheme = urlsplit(source).scheme
    if scheme in ("http", "https"):
        request = Request(source, headers={"User-Agent": "EducationalProductParser/1.0"})
        with urlopen(request, timeout=timeout) as response:
            data = response.read(5_000_001)
            if len(data) > 5_000_000:
                raise ValueError("Страница слишком большая (более 5 МБ)")
            charset = response.headers.get_content_charset() or "utf-8"
            return data.decode(charset, errors="replace"), response.geturl()
    path = Path(source).resolve()
    return path.read_text(encoding="utf-8-sig"), path.as_uri()


def export_rows(sources, output, timeout=15):
    rows, failures = [], []
    for source in dict.fromkeys(sources):
        try:
            html, address = read_html(source, timeout)
            rows.append(parse_product(html, address))
        except (OSError, ValueError, LookupError) as error:
            failures.append((source, str(error)))
    # Не перезаписываем входные файлы или существующий результат.
    with Path(output).open("x", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)
    return rows, failures


def main(argv=None):
    parser = argparse.ArgumentParser(description="Извлечение карточек товаров в CSV")
    parser.add_argument("sources", nargs="*", help="Ссылки на карточки или локальные HTML-файлы")
    parser.add_argument("-i", "--input-list", help="Файл со списком ссылок, по одной на строку")
    parser.add_argument("-o", "--output", default="products.csv")
    parser.add_argument("--timeout", type=float, default=15)
    args = parser.parse_args(argv)
    try:
        if args.timeout <= 0:
            parser.error("--timeout должен быть положительным")
        sources = args.sources[:]
        if args.input_list:
            sources += [line.strip() for line in Path(args.input_list).read_text(encoding="utf-8-sig").splitlines() if line.strip() and not line.lstrip().startswith("#")]
        if not sources:
            parser.error("Укажите хотя бы одну карточку")
        rows, failures = export_rows(sources, args.output, args.timeout)
        for source, error in failures:
            print(f"Ошибка: {source}: {error}", file=sys.stderr)
        print(f"Успешно: {len(rows)}; ошибок: {len(failures)}. CSV: {args.output}")
        return 1 if failures else 0
    except OSError as error:
        print(f"Ошибка файлов: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
