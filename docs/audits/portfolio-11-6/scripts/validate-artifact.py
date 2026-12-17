import hashlib
import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

from PIL import Image
from metadata import read_documents


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []

    def handle_starttag(self, tag, raw_attrs):
        attrs = dict(raw_attrs)
        for attr in ("src", "poster", "href"):
            if tag != "base" and attrs.get(attr):
                self.refs.append(attrs[attr])
        if attrs.get("srcset") and not attrs["srcset"].startswith("data:"):
            self.refs.extend(item.strip().split()[0] for item in attrs["srcset"].split(",") if item.strip())


def save(name, value):
    output = Path(__file__).resolve().parents[1] / "data" / f"{name}.json"
    output.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def kind(path):
    if path.startswith("projects/"):
        return "demo" if path in {"projects/padaria/index.html", "projects/odontoflow/index.html"} else "demo-internal"
    if path in {"404.html", "en/404.html"}:
        return "error"
    if path in {"services.html", "servicos.html"}:
        return "alias"
    if re.search(r"^(?:en/)?(?:projetos|projects)/[^/]+/", path):
        return "case"
    return "localized" if path.startswith("en/") or path == "en.html" else "public"


def validate(root, site, release):
    docs = read_documents(root)
    routes = {}
    locations = set()
    actual_assets = set()
    external_links = set()
    errors = []
    origin = urlsplit(site)
    prefix = origin.path
    unsupported = re.compile(r"(?:^|/)(?:uploads|\.git|\.env(?:\.|$)|project-drafts(?:\.|$)|project-imports(?:\.|/))|\.(?:map|pem|key|pfx|p12)$", re.I)
    secret = re.compile(rb"-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----|gh[pousr]_[a-zA-Z0-9]{30,}|github_pat_[a-zA-Z0-9_]{30,}|(?:AKIA|ASIA)[A-Z0-9]{16}")
    manifest = []
    suspicious = []
    for file in sorted(root.rglob("*")):
        if not file.is_file():
            continue
        path = file.relative_to(root).as_posix()
        payload = file.read_bytes()
        manifest.append({"path": path, "bytes": len(payload), "sha256": hashlib.sha256(payload).hexdigest()})
        if unsupported.search(path) or secret.search(payload):
            suspicious.append(path)
    assert not suspicious, suspicious

    def map_url(url):
        target = urlsplit(url)
        if target.netloc != origin.netloc or target.scheme != "https":
            external_links.add((target.scheme, target.netloc))
            return None
        if not target.path.startswith(prefix):
            raise AssertionError("Reference escapes mount: " + target.path)
        path = unquote(target.path[len(prefix):])
        if (root / path).is_file():
            return path
        if (root / path / "index.html").is_file():
            return (Path(path) / "index.html").as_posix()
        return path

    names = Counter()
    descriptions = Counter()
    for file, head in docs.items():
        classification = kind(file)
        document_url = urljoin(site, file.removesuffix("index.html") if file.endswith("index.html") else file)
        base = urljoin(document_url, head.get("base", ""))
        noindex = "noindex" in head["meta"].get("robots", "")
        alias = classification == "alias"
        indexable = classification in {"case", "localized", "public"}
        canonical = [item["href"] for item in head["links"] if item["rel"] == "canonical"]
        hreflang = {item["hreflang"]: item["href"] for item in head["links"] if item["rel"] == "alternate" and "hreflang" in item}
        routes[file] = {"url": document_url, "kind": classification, "noindex": noindex, "canonical": canonical, "hreflang": hreflang}
        assert noindex == (not release or not indexable), file
        if indexable:
            assert canonical == [document_url], (file, canonical, document_url)
            assert set(hreflang) == {"pt-BR", "en", "x-default"}, file
            assert hreflang[head["lang"]] == document_url and hreflang["x-default"] == hreflang["pt-BR"], file
            assert head["meta"]["og:url"] == document_url, file
            cover = map_url(head["meta"]["og:image"])
            assert cover and (root / cover).is_file(), file
            with Image.open(root / cover) as image:
                assert image.size == (int(head["meta"]["og:image:width"]), int(head["meta"]["og:image:height"])), (file, cover)
            assert head["meta"]["og:image:alt"]
            assert head["meta"]["og:title"] == head["title"] and head["meta"]["og:description"] == head["meta"]["description"]
            names[(head["lang"], head["title"])] += 1
            descriptions[(head["lang"], head["meta"]["description"])] += 1
            locations.add(document_url)
        elif alias:
            assert len(canonical) == 1 and not hreflang, file
        else:
            assert not canonical and not hreflang, file
        references = References()
        references.feed((root / file).read_text(encoding="utf-8"))
        for reference in set(references.refs):
            if reference.startswith(("#", "data:", "mailto:", "tel:", "blob:")):
                continue
            resolved = urljoin(base, reference)
            path = map_url(resolved)
            if path is None:
                continue
            if (root / path).is_file():
                actual_assets.add(path)
            else:
                errors.append((file, path))
    assert not errors, errors[:30]
    assert not any(value > 1 for value in names.values()), names
    assert not any(value > 1 for value in descriptions.values()), descriptions
    for route in routes.values():
        for localized in route["hreflang"].values():
            target = routes[map_url(localized)]
            assert target["hreflang"] == route["hreflang"], route
    cross_language_titles = Counter(title for _, title in names)
    for title, repetitions in cross_language_titles.items():
        if repetitions == 1:
            continue
        shared = [route["hreflang"] for file, route in routes.items() if route["url"] in locations and docs[file]["title"] == title]
        assert repetitions == 2 and shared[0] == shared[1], title
    robots = (root / "robots.txt").read_text(encoding="utf-8")
    sitemap = root / "sitemap.xml"
    if release:
        namespace = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
        xml = ET.parse(sitemap).getroot()
        urls = [entry.findtext(namespace + "loc") for entry in xml]
        assert xml.tag == namespace + "urlset" and set(urls) == locations and len(urls) == len(locations)
        assert f"Sitemap: {urljoin(site, 'sitemap.xml')}" in robots
    else:
        assert not sitemap.exists() and "Sitemap:" not in robots
    manifest_hash = hashlib.sha256(json.dumps(manifest, separators=(",", ":")).encode()).hexdigest()
    return {
        "site": site, "routes": routes, "metadata": docs,
        "sitemapEntries": len(locations) if release else 0, "robots": robots,
        "titlesSharedByTranslations": [title for title, count in cross_language_titles.items() if count > 1],
        "referenceTargets": len(actual_assets), "externalDestinations": sorted(external_links),
        "fileCount": len(manifest), "bytes": sum(entry["bytes"] for entry in manifest), "manifestSha256": manifest_hash,
        "manifest": manifest,
    }


staging = validate(Path(sys.argv[1]), "https://portfolio.example.invalid/portfolio/", False)
release = validate(Path(sys.argv[2]), "https://alexgianasi.com/", True)
save("route-inventory", release["routes"])
save("metadata-validation", {"release": release["metadata"], "staging": staging["metadata"]})
save("sitemap-validation", {label: {key: result[key] for key in ("site", "sitemapEntries", "robots")}
                            for label, result in (("release", release), ("staging", staging))})
save("build-validation", {label: {key: value for key, value in result.items() if key not in {"routes", "metadata"}}
                          for label, result in (("release", release), ("staging", staging))})
