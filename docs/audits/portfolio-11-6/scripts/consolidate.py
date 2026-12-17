import json
from pathlib import Path
from statistics import median

from PIL import Image, ImageChops


audit = Path(__file__).resolve().parents[1]
data = audit / "data"


def read(name):
    return json.loads((data / f"{name}.json").read_text(encoding="utf-8-sig"))


def save(name, value):
    (data / f"{name}.json").write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


tests = {"beforeCommands": read("before-exits"),
         "afterCommands": {"build": 0, **read("after-static-exits"), **read("after-browser-exits")},
         "unitAfter": 9, "importAfter": 4}
for name in ("before-e2e", "after-e2e", "after-cross", "focused-e2e"):
    report = read(name)
    tests[name] = {**report["stats"], "retries": [project["retries"] for project in report["config"]["projects"]]}
assert tests["after-e2e"]["expected"] == 89 and tests["after-cross"]["expected"] == 108
assert all(tests[name]["unexpected"] == 0 and tests[name]["flaky"] == 0 for name in ("after-e2e", "after-cross"))
assert all(result == 0 for result in tests["afterCommands"].values())
save("test-results", tests)

before_budgets = read("budget-check-before")
after_budgets = read("budget-check-after")
assert len(after_budgets) == 10 and all(row["passed"] for row in after_budgets)
assert read("uploads-before") == read("uploads-after")
runtime = read("targeted-performance-after")
save("performance-guardrails", {
    "budgets": [{**item, "delta": {metric: item["delivery"][metric] - previous["delivery"][metric]
                                  for metric in item["delivery"]}}
                for previous, item in zip(before_budgets, after_budgets, strict=True)],
    "runtime": {**runtime, "median": {page: {metric: median(row[metric] for row in rows if metric in row)
                                           for metric in ("lcp", "js", "transfer", "taskMs", "requests")}
                                     for page, rows in runtime["samples"].items()}},
    "priorReference": "../../portfolio-11-5/data/performance-guardrails.json",
    "uploads": read("uploads-after"),
    "openIssue": "AUD-PERF-001",
})

pairs = []
for first in sorted((audit / "evidence" / "before").glob("*.png")):
    second = audit / "evidence" / "after" / first.name
    with Image.open(first) as image, Image.open(second) as updated:
        difference = ImageChops.difference(image.convert("RGB"), updated.convert("RGB"))
        pairs.append({"file": first.name, "samePixels": difference.getbbox() is None,
                      "changedPercent": round(100 * (1 - difference.convert("L").histogram()[0] / (image.width * image.height)), 2)})
assert len(pairs) == 25
save("visual-comparison", {"pairs": pairs, "before": read("visual-before"), "after": read("visual-after")})

issues = json.loads((audit.parent / "portfolio-11-5/data/issues-status.json").read_text(encoding="utf-8"))
updates = {
    "AUD-SEO-001": {"state": "validado-localmente-11.6",
                    "pending": "Aplicar e verificar o release no host autorizado. Sitemap público atual respondeu 404. Validar idioma do erro e cards externos.",
                    "evidence": "metadata-validation.json, sitemap-validation.json, host-smoke.json"},
    "AUD-NAV-002": {"state": "validado-localmente-11.6",
                    "pending": "Validar no host autorizado o fallback localizado e o HTTP de aliases, erros e assets ausentes.",
                    "evidence": "host-smoke.json, after-e2e.json"},
    "AUD-PRIV-001": {"state": "validado-localmente-11.6",
                     "pending": "Confirmar conta EmailJS, destinatário, retenção, tratamento e autorização de teste real.",
                     "evidence": "privacy-inventory.json, focused-e2e.json"},
    "AUD-DEP-001": {"state": "corrigido-e-validado-localmente-11.6",
                    "pending": "Monitorar avisos na atualização de ferramentas.",
                    "evidence": "dependency-full-after.json, pnpm-lock.yaml"},
}
for issue in issues:
    if issue["id"] in updates:
        issue["previous11_5"] = dict(issue)
        issue.update(updates[issue["id"]])
save("issues-status", issues)

candidate = read("build-validation")["release"]
host = read("host-smoke")
assert all(not entry["violations"] and entry["disabledFormPreservesDraft"] for entry in host.values())
save("deployment-readiness", {
    "verdict": "RELEASE CANDIDATE — EXTERNAL VALIDATION PENDING",
    "candidate": {key: candidate[key] for key in ("site", "fileCount", "bytes", "manifestSha256")},
    "configuration": {"PORTFOLIO_BUILD": "release", "SITE_URL": candidate["site"], "PORTFOLIO_CONTACT": "off"},
    "externalPending": ["Proprietário e host definitivo", "Entrega EmailJS", "Prévia social real", "HTTPS, redirects e headers no artefato publicado",
                        "Validação física", "Política operacional de privacidade", "Rollback no host"],
})
save("security-findings", {
    "history": read("historical-secret-paths"),
    "artifactScan": "Nenhuma assinatura de chave privada ou PAT pesquisada e nenhum mapa de origem ou diretório privado no candidato.",
    "reportOnly": {name: {"requests": len(result["samples"]), "violations": result["violations"]} for name, result in host.items()},
    "providerPending": ["HSTS", "Escopo real de CSP", "Configuração de origem e destinatário EmailJS"],
})
save("dependency-analysis", {
    "advisory": "https://github.com/advisories/GHSA-3924-r96c-gp9w",
    "minimatch": {"before": "11.0.9", "after": "11.0.10", "scope": "dev/lint e parser"},
    "allAfter": read("dependency-full-after")["metadata"]["vulnerabilities"],
    "productionAfter": read("dependency-prod-after")["metadata"]["vulnerabilities"],
    "source": "pnpm audit em 16 de dezembro de 2026",
})
