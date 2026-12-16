import difflib
import json
import re
from pathlib import Path
from statistics import median

from PIL import Image, ImageChops


audit = Path(__file__).resolve().parent.parent
data = audit / "data"
root = audit.parents[2]


def read(name):
    return json.loads((data / f"{name}.json").read_text(encoding="utf-8-sig"))


def save(name, value):
    (data / f"{name}.json").write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def source(name):
    return (root / "src" / f"{name}.ts").read_text(encoding="utf-8-sig")


before = read("content-before")
before["contact-privacy-content"] = ""
after = {name: source(name) for name in before}
save("content-after", after)
save("content-changes", {
    name: "".join(difflib.unified_diff(
        before[name].splitlines(keepends=True), content.splitlines(keepends=True),
        fromfile=f"before/{name}.ts", tofile=f"after/{name}.ts"
    )) for name, content in after.items() if before[name] != content
})
save("content-inventory", {
    "configurations": [{
        "path": f"src/{name}.ts", "changed": before[name] != content,
        "beforeLines": len(before[name].splitlines()), "afterLines": len(content.splitlines()),
    } for name, content in after.items()],
    "links": "cta-inventory.json",
    "contacts": "contact-flow-results.json",
})
assert before["profile"] == after["profile"]
assert before["contact-intent"] == after["contact-intent"]
assert before["service-details"] == after["service-details"]
catalog = after["commercial"].split("export const commercialCopy", 1)[0]
assert before["commercial"].split("export const commercialCopy", 1)[0] == catalog
assert read("uploads-before") == read("uploads-after")
services = {}
plans = {}
for slug, fields in re.findall(r"slug: '([^']+)'(.*?)(?=slug: '|\Z)", catalog, flags=re.S):
    price = re.search(r"\bprice: (\d+)", fields)
    setup = re.search(r"\bsetup: (\d+), monthly: (\d+)", fields)
    if setup:
        plans[slug] = {"setup": int(setup[1]), "monthly": int(setup[2])}
    elif price:
        services[slug] = {"startingAt": int(price[1]), "monthly": "monthly: true" in fields}
    else:
        services[slug] = {"kind": "custom quote" if "quoteOnly: true" in fields else "by consultation"}

cta = read("contact-flow-results")
save("pricing-consistency", {
    "currency": "BRL em PT e EN",
    "catalogAndPlansUnchanged": True,
    "serviceGuidesUnchanged": True,
    "noConfiguredCampaigns": re.search(r"export const campaigns: readonly Campaign\[\] = \[\]", (root / "src/campaigns.tsx").read_text(encoding="utf-8")) is not None,
    "services": services,
    "plans": plans,
    "renderedServiceRoutes": cta["serviceRoutes"],
    "otherSurfaces": "after-e2e.json · commercial-recruiter.spec.mjs",
})

visual = []
for previous in sorted((audit / "evidence" / "before").glob("*.png")):
    current = audit / "evidence" / "after" / previous.name
    with Image.open(previous) as first, Image.open(current) as second:
        delta = ImageChops.difference(first.convert("RGB"), second.convert("RGB"))
        visual.append({
            "image": previous.name, "width": first.width, "height": first.height,
            "pixelsChangedPercent": round(100 * (1 - delta.convert("L").histogram()[0] / (first.width * first.height)), 2),
        })
viewport = read("viewport-matrix")
save("visual-comparison", {
    "mode": "Edge, movimento reduzido, luz/escuro, PT/EN",
    "pairs": visual,
    "viewportCases": len(viewport),
    "horizontalDocumentOverflowCases": sum(item["overflow"] > 1 for item in viewport),
    "elementContainment": {
        name: {
            "checked": sum(name in item for item in viewport),
            "overflow": sum(item.get(name, {}).get("horizontallyContained") is False for item in viewport),
        }
        for name in ("card", "dialog", "form", "mascot", "menu", "notice")
    },
    "whatsAppBelowFold": [{
        "size": f"{item['width']}×{item['height']}", "route": item["route"],
        "bottom": round(item["whatsapp"]["bottom"]),
    } for item in viewport if item["whatsapp"] and not item["whatsapp"]["inFirstViewport"]],
    "limits": "Diferenças de pixel incluem o fluxo natural da tipografia e o estado capturado. Matriz emulada.",
})

reference = read("targeted-performance-before")
final = read("targeted-performance-after")
metrics = ("lcp", "taskMs", "js", "transfer", "requests")
budget_before = read("budget-check-before")
budget_after = read("budget-check-after")
save("performance-guardrails", {
    "profile": final["profile"], "measurementWindow": final["window"],
    "samples": {route: {
        metric: {phase: round(median(row[metric] for row in report["samples"][route] if metric in row), 1)
                 for phase, report in (("before", reference), ("after", final))}
        for metric in metrics
    } for route in final["samples"]},
    "budgets": [{
        **entry,
        "change": {key: entry["delivery"][key] - previous["delivery"][key] for key in entry["delivery"]},
    } for previous, entry in zip(budget_before, budget_after, strict=True)],
    "openIssue": "AUD-PERF-001",
    "uploads": read("uploads-after"),
})

prior = json.loads((audit.parent / "portfolio-11-4/data/issues-status.json").read_text(encoding="utf-8-sig"))
updates = {
    "AUD-PRIV-001": {"state": "validado-localmente-11.5", "pending": "Retenção, acesso e entrega no ambiente externo dependem de confirmação.", "evidence": "privacy-data-inventory.json"},
    "AUD-UX-001": {"state": "parcialmente-tratado-11.5", "pending": "Catálogo permanece no submenu e no CTA dos destaques; atalho mobile de WhatsApp pode ficar abaixo da dobra em paisagem.", "evidence": "cta-inventory.json e viewport-matrix.json"},
    "AUD-REC-001": {"state": "parcialmente-tratado-11.5", "pending": "Datas, alegação de vendas no currículo e autoria detalhada dependem do proprietário.", "evidence": "project-claims-validation.json"},
    "AUD-UI-001": {"state": "parcialmente-tratado-11.5", "pending": "Aviso e atalho reutilizam componentes e tokens existentes; continua aberta a revisão visual residual.", "evidence": "visual-comparison.json"},
}
for issue in prior:
    if issue["id"] in updates:
        issue["previous"] = dict(issue)
        issue.update(updates[issue["id"]])
save("issues-status", prior)


def results(name):
    report = read(name)
    return {"file": name + ".json", **report["stats"], "retriesConfigured": report["config"]["projects"][0]["retries"]}


save("test-results", {
    "before": {"commands": read("before-exits"), "edge": results("before-e2e")},
    "after": {
        "commands": {"build": 0, **read("after-static-exits"), **read("after-browser-exits")},
        "edge": results("after-e2e"), "crossBrowser": results("after-cross"),
        "unitPassed": 7, "importPassed": 4,
    },
    "exploratoryCheck": {
        "file": "focused-e2e.json",
        "finding": "O primeiro teste de aviso em Serviços precisava abrir o formulário recolhível antes de conferir a visibilidade. A suíte final reproduz a abertura pelo visitante.",
    },
    "parallelCrossCheck": {
        **results("parallel-cross"),
        "finding": "A checagem do sexto guia em português no Firefox atingiu o limite global de 30 segundos enquanto a suíte Edge rodava em paralelo. O trace registrou as verificações finais continuando durante a preparação da evidência. A matriz final usa a configuração padrão e roda sem outra suíte ativa.",
    },
})
