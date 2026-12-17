import json
import sys
from html.parser import HTMLParser
from pathlib import Path


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_head = False
        self.field = None
        self.values = {"links": [], "meta": {}, "jsonLd": []}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.values["lang"] = attrs.get("lang")
        if tag == "head":
            self.in_head = True
        if not self.in_head:
            return
        if tag == "title" or tag == "script" and attrs.get("type") == "application/ld+json":
            self.field = tag
        if tag == "base":
            self.values["base"] = attrs["href"]
        if tag == "link" and attrs.get("rel") in {"canonical", "alternate", "icon", "apple-touch-icon", "manifest"}:
            self.values["links"].append(attrs)
        if tag == "meta" and (attrs.get("name") or attrs.get("property")):
            self.values["meta"][attrs.get("name") or attrs.get("property")] = attrs.get("content")

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False
        if tag == self.field:
            self.field = None

    def handle_data(self, value):
        if self.field == "title":
            self.values["title"] = value
        if self.field == "script":
            self.values["jsonLd"].append(json.loads(value))


def read_documents(folder):
    documents = {}
    for file in sorted(folder.rglob("*.html")):
        parser = Head()
        parser.feed(file.read_text(encoding="utf-8"))
        documents[file.relative_to(folder).as_posix()] = parser.values
    return documents


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    output = Path(sys.argv[2])
    output.write_text(json.dumps({
        "documents": read_documents(folder),
        "robots": (folder / "robots.txt").read_text(encoding="utf-8"),
        "sitemap": (folder / "sitemap.xml").exists(),
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
