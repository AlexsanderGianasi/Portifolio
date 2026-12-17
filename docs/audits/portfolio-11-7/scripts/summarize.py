import collections
import gzip
import json
import statistics
from pathlib import Path


root = Path(__file__).resolve().parents[1]
data = root / "data"


def load(path):
    payload = path.read_bytes()
    return json.loads(payload.decode("utf-16" if payload[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8-sig"))


def read(name):
    return load(data / f"{name}.json")


def save(name, content):
    (data / f"{name}.json").write_text(json.dumps(content, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def stats(values):
    return ({"n": len(values), "min": round(min(values), 2), "median": round(statistics.median(values), 2),
             "max": round(max(values), 2), "stdev": round(statistics.pstdev(values), 2)}
            if values else {"n": 0})


manifest = read("build-validation")["release"]
reference = load(root.parent / "portfolio-11-6/data/build-validation.json")["release"]
assert manifest["manifest"] == reference["manifest"]
assert read("uploads-after") == load(root.parent / "portfolio-11-6/data/uploads-after.json")
geometry = read("responsive")
axe = load(root / "evidence/accessibility/axe.json")
save("coverage", {
    "geometry": {"total": len(geometry["rows"]), "categories": collections.Counter(row["category"] for row in geometry["rows"]),
                 "sweepWidths": len(geometry["sweep"]), "screenshots": len(geometry["screenshots"]),
                 "overflow": sum(row["scroll"] - row["viewport"] > 1 for row in geometry["rows"]),
                 "mascotHits": sum(len(row["hits"]) for row in geometry["rows"])},
    "axe": {"contexts": len(axe), "errors": sum("error" in row for row in axe),
            "violations": collections.Counter(item["id"] for row in axe for item in row.get("violations", [])),
            "review": collections.Counter(item["id"] for row in axe for item in row.get("incomplete", []))},
    "manifest": {"sha256": manifest["manifestSha256"], "sameAs116": True, "files": manifest["fileCount"], "bytes": manifest["bytes"]},
})
save("tests", {
    "commands": {**read("static-exits"), **read("browser-exits")},
    **{name: {**read(name)["stats"], "projects": [
        {"name": project["name"], "retries": project["retries"]} for project in read(name)["config"]["projects"]
    ]} for name in ("e2e", "cross")},
    "unit": 9, "projectImport": 4,
    "budgets": read("budget-check-after"),
})


def cls(entries):
    maximum, window, opened, previous = 0, 0, -6000, -6000
    for entry in entries:
        if entry.get("hadRecentInput"):
            continue
        at = entry["startTime"]
        if at - previous >= 1000 or at - opened >= 5000:
            window, opened = 0, at
        window += entry["value"]
        maximum, previous = max(maximum, window), at
    return maximum


if (data / "cdp-after.json").exists():
    cdp = read("cdp-after")
    per_route = {}
    for key in sorted({row["key"] for row in cdp["samples"]}):
        per_route[key] = {}
        for profile in sorted({row["profile"] for row in cdp["samples"] if row["key"] == key}):
            rows = [row for row in cdp["samples"] if row["key"] == key and row["profile"] == profile]
            successful = [row for row in rows if row.get("startup")]
            values = collections.defaultdict(list)
            lcp_elements = collections.Counter()
            for row in successful:
                cutoff = row["startup"]
                entries = cutoff["entries"]
                largest = entries.get("largest-contentful-paint", [])
                if largest:
                    values["lcp"].append(largest[-1]["startTime"])
                    node = largest[-1].get("node") or {}
                    lcp_elements[f'{node.get("tag")} {node.get("classes", "")}'.strip()] += 1
                fcp = next((entry["startTime"] for entry in entries.get("paint", []) if entry["name"] == "first-contentful-paint"), None)
                if fcp is not None:
                    values["fcp"].append(fcp)
                nav = cutoff.get("navigation")
                if nav:
                    values["ttfb"].append(nav["responseStart"])
                    values["transferBytes"].append(nav["transferSize"] + sum(resource["transferSize"] for resource in cutoff["resources"]))
                values["requests"].append(len(row["requests"]))
                values["cls"].append(cls(entries.get("layout-shift", [])))
                values["longTasks"].append(len(entries.get("longtask", [])))
                frames = entries.get("long-animation-frame", [])
                values["longAnimationFrames"].append(len(frames))
                if frames:
                    values["longFrameWorstMs"].append(max(frame["duration"] for frame in frames))
                    values["longFrameScriptMs"].append(sum(script["duration"] for frame in frames for script in frame["scripts"]))
                    values["longFrameLayoutMs"].append(sum(frame.get("layoutDuration", 0) for frame in frames))
                values["blockingExcessWithinWindow"].append(sum(max(0, item["duration"] - 50)
                       for item in entries.get("longtask", []) if fcp is not None and item["startTime"] >= fcp))
                if row.get("interaction"):
                    event_times = [event["duration"] for event in row["complete"]["entries"].get("event", [])
                                   if event.get("interactionId") and event["startTime"] > 8000]
                    if event_times:
                        values["interactiveEventLab"].append(max(event_times))
            per_route[key][profile] = {"samples": len(successful), "errors": [row["error"] for row in rows if "error" in row],
                "metrics": {metric: stats(numbers) for metric, numbers in values.items()}, "lcpCandidates": lcp_elements}
    traces = {}
    for path in (root / "evidence/traces").glob("*-trace.json.gz"):
        content = json.loads(gzip.decompress(path.read_bytes()))
        events = content.get("traceEvents", content) if isinstance(content, dict) else content
        indexed = collections.defaultdict(list)
        for event in events:
            if not event.get("dur"):
                continue
            if event.get("name") in {"RunTask", "RasterTask", "CompositeLayers", "BeginMainThreadFrame", "Paint", "UpdateLayoutTree",
                                      "BeginCommitCompositorFrame", "GPUTask", "EvaluateScript", "FunctionCall", "DrawFrame"}:
                indexed[event["name"]].append(event)
        traces[path.name] = {}
        for key, items in indexed.items():
            worst = max(items, key=lambda item: item["dur"])
            traces[path.name][key] = {"count": len(items), "wallMaxMs": worst["dur"] / 1000,
                "threadForWallMaxMs": worst["tdur"] / 1000 if "tdur" in worst else None,
                "threadMaxMs": max((item.get("tdur", 0) for item in items), default=0) / 1000 or None}
    save("performance-summary", {"environment": cdp["environment"], "routes": per_route, "rawTraceBreakdown": traces,
          "short": read("targeted-performance-after") if (data / "targeted-performance-after.json").exists() else None,
          "lighthouse": read("lighthouse-after") if (data / "lighthouse-after.json").exists() else None})

if (data / "lighthouse-after.json").exists() and (data / "targeted-performance-after.json").exists():
    lighthouse = {"11.0": {}, "11.7": {}}
    for key, old_name in {"home": "home", "journey": "journey", "services": "servicos"}.items():
        original = load(root.parent / f"portfolio-11/evidences/lighthouse/{old_name}.json")
        names = ("first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "speed-index", "cumulative-layout-shift")
        lighthouse["11.0"][key] = {"score": round(original["categories"]["performance"]["score"] * 100),
                                   **{name: original["audits"][name]["numericValue"] for name in names},
                                   "lighthouseVersion": original["lighthouseVersion"], "configSettings": original["configSettings"],
                                   "environment": original["environment"]}
    for row in read("lighthouse-after"):
        lighthouse["11.7"].setdefault(row["profile"], {})[row["key"]] = {
            field: value for field, value in row.items() if field not in {"key", "profile", "identity"}
        }
    short = {}
    for stage in ("11.4", "11.5", "11.6", "11.7"):
        phase = root.parent / ("portfolio-" + stage.replace(".", "-")) / "data/targeted-performance-after.json"
        result = load(phase)
        short[stage] = {"window": result["window"], "profile": result["profile"], "routes": {
            path: {key: stats([sample[key] for sample in rows if sample.get(key) is not None])
                   for key in ("lcp", "taskMs", "requests", "js", "transfer")}
            for path, rows in result["samples"].items()}}
    save("performance-history", {
        "lighthouse": lighthouse,
        "11.3": {"source": "../../portfolio-11-3/data/performance-comparison.json",
                 "cdpB": [row for row in load(root.parent / "portfolio-11-3/data/performance-comparison.json")
                          if row["method"] == "cdp" and row["key"].startswith("B/")]},
        "cdp8s": {"11.3.1": load(root.parent / "portfolio-11-3-1/data/performance-after.json"),
                  "11.7": per_route},
        "cdpLoadPlus950Ms": short,
    })
