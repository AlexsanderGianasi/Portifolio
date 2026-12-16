import json
import re
import statistics
from pathlib import Path

from PIL import Image, ImageChops

root = Path(__file__).resolve().parent.parent
data = root / "data"
evidence = root / "evidence"
repo = root.parents[2]
final_phase = "verified" if (data / "verified-cross.json").exists() else "after"
final_tests = "verified" if final_phase == "verified" else "final"


def load(name):
    path = data / f"{name}.json"
    source = path.read_bytes()
    return json.loads(source.decode("utf-16" if source.startswith(b"\xff\xfe") else "utf-8-sig"))


def save(name, value):
    (data / f"{name}.json").write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


visual = []
for first in sorted((evidence / "before").glob("*.png")):
    second = evidence / final_phase / first.name
    if not second.exists():
        visual.append({"scenario": first.stem, "state": "absent-after"})
        continue
    with Image.open(first) as before, Image.open(second) as after:
        if before.size != after.size:
            visual.append({"scenario": first.stem, "state": "size-difference"})
            continue
        mask = ImageChops.difference(before.convert("RGB"), after.convert("RGB"))
        red, green, blue = mask.split()
        changed = before.width * before.height - ImageChops.lighter(ImageChops.lighter(red, green), blue).histogram()[0]
        visual.append({"scenario": first.stem, "pixels": changed, "fraction": changed / (before.width * before.height),
                       "bounds": mask.getbbox()})
save("visual-comparison", {"method": "Edge, movimento reduzido e estados equivalentes", "pairs": visual,
                           "identical": sum(row.get("pixels") == 0 for row in visual),
                           "finalEvidenceFolder": final_phase,
                           "navigation": {phase: load(f"visual-{phase}") for phase in ("before", final_phase)}})

measurements = {phase: load("targeted-performance-" + suffix)["samples"]
                for phase, suffix in (("before", "before"), ("after", final_phase))}
routes = {}
for route, baseline in measurements["before"].items():
    routes[route] = {}
    for metric in ("lcp", "requests", "js", "transfer", "taskMs"):
        runs = {phase: [sample[metric] for sample in group[route] if metric in sample] for phase, group in measurements.items()}
        routes[route][metric] = {phase: {"median": statistics.median(values), "min": min(values), "max": max(values)}
                                  for phase, values in runs.items() if values}
    routes[route]["beforeExclusiveScripts"] = baseline[0]["routeScripts"]
    routes[route]["afterExclusiveScripts"] = measurements["after"][route][0]["routeScripts"]
budget_file = "budget-check-verified" if final_phase == "verified" else "budget-check"
save("performance-guardrails", {"profile": "11.3 B, cache frio, load + 950 ms", "runsPerPhase": 3, "routes": routes,
                                "existingBudgetVerifier": load(budget_file), "performanceIssue": "AUD-PERF-001 open"})

comparisons = {}
for label, phase in (("before", "before"), ("after", final_phase)):
    inv = load("inventory-" + phase)
    graph = load("dependency-graph-" + phase)
    files = load("components-inventory-" + phase)
    checks = load("typescript-inventory-" + phase)
    comparisons[label] = {
        "files": {name: len(values) for name, values in inv.items()},
        "staticRuntimeCycles": graph["staticRuntimeCycles"],
        "componentsDetected": len(files),
        "assertions": {kind: sum(row["kind"] == kind for row in checks) for kind in sorted({row["kind"] for row in checks})},
    }

save("architecture-inventory", {"comparison": comparisons, "entries": {
    "browser": "src/main.tsx", "shell": "src/site-shell.tsx", "application": "src/App.tsx",
    "routing": "src/site-metadata.ts", "screenRegistry": "src/route-screens.ts",
    "prerender": ["src/prerender.tsx", "scripts/render.mjs"],
    "demos": {"odontoflow": "projects/odontoflow/", "bellaMassa": "public/projects/padaria/"},
    "import": ["scripts/projects.mjs", "scripts/project-import.mjs", "docs/PROJECT_IMPORT_WORKFLOW.md"],
    "state": ["src/theme.ts", "src/contact-intent.ts", "src/project-search.ts", "src/journey-stage.ts"],
    "content": ["src/content.ts", "src/profile.ts", "src/portfolio-projects.ts", "src/commercial.ts"],
    "motion": ["src/motion.ts", "src/window-motion.ts", "src/journey-stage.ts", "src/light-rays.tsx"],
}})

save("component-analysis", {"before": "components-inventory-before.json", "after": f"components-inventory-{final_phase}.json",
                            "changes": ["Shell extraído de App", "Expansão compartilhada sem dependência do diálogo de Projetos",
                                        "Validação do estado restaurado de filtros"],
                            "shared": ["Header", "Footer", "GlassFlipCard", "ServicePrice", "ContactFeedback", "animateWindow"],
                            "separate": ["ProjectExpandedDialog", "ServiceExpanded", "InteractivePreview", "Journey"]})

diagnostics = {}
for log in data.glob("ts-*.txt"):
    raw = log.read_bytes()
    content = raw.decode("utf-16" if raw.startswith(b"\xff\xfe") else "utf-8-sig")
    diagnostics[log.stem.removeprefix("ts-")] = len(re.findall(r"error TS\d+:", content))
save("typescript-analysis", {"isolatedCompilerProbesBefore": diagnostics, "enabled": ["noImplicitReturns", "noFallthroughCasesInSwitch"],
                             "deferred": ["noUncheckedIndexedAccess", "exactOptionalPropertyTypes"], "inventory": comparisons})
save("css-analysis", {"before": load("css-inventory-before"), "after": load("css-inventory-" + final_phase),
                      "consolidation": {"token": "--focus-ring-width", "usedBy": ["base", "Contato", "Tema", "Liquid Glass"],
                                        "preserved": ["cor", "offset", "forced-colors", "ordem da cascata"]}})
save("design-system-analysis", {"catalog": "../../../DESIGN_SYSTEM.md", "source": "src/design-tokens.css",
                                "surfaces": ["shell", "Projeto", "Serviço", "Contato", "Habilidades", "Trajetória"],
                                "modes": ["claro", "escuro", "movimento reduzido", "forced colors"],
                                "comparison": "visual-comparison.json"})
audit = {}
for label in ("dependency-audit", "dependency-audit-prod"):
    report = load(label)
    audit[label] = {"counts": report["metadata"]["vulnerabilities"],
                    "advisories": [{field: item.get(field) for field in ("module_name", "severity", "url", "patched_versions")}
                                   for item in report.get("advisories", {}).values()]}
manifest = json.loads((repo / "package.json").read_text(encoding="utf-8-sig"))
package_entries = (repo / "pnpm-lock.yaml").read_text(encoding="utf-8-sig").split("\npackages:\n", 1)[1].split("\nsnapshots:\n", 1)[0]
versions = {}
for name, version in re.findall(r"(?m)^  ['\"]?([^'\":\n]+)@([0-9][^'\":\n]*)['\"]?:$", package_entries):
    versions.setdefault(name, set()).add(version)
save("dependency-analysis", {"imports": ["dependency-graph-before.json", f"dependency-graph-{final_phase}.json"],
                             "production": manifest["dependencies"], "development": manifest["devDependencies"],
                             "multiplePackageVersions": {name: sorted(items) for name, items in versions.items() if len(items) > 1},
                             "registryAudit": audit, "lockfileChanged": False})

tests = {phase: {"exit": load(f"{prefix}-exits"), "e2e": load(f"{prefix}-e2e")["stats"]}
         for phase, prefix in (("baseline", "baseline"), ("final", final_tests))}
tests["firstCandidateCrossBrowser"] = load("final-cross")["stats"]
tests["final"]["crossBrowser"] = load(f"{final_tests}-cross")["stats"]
tests["uploadsIdentical"] = load("uploads-before") == load("uploads-" + final_phase)
for phase, prefix in (("baseline", "baseline"), ("final", final_tests)):
    for suite in ("unit", "projects"):
        raw = (data / f"{prefix}-{suite}.txt").read_bytes()
        content = raw.decode("utf-16" if raw.startswith(b"\xff\xfe") else "utf-8-sig")
        tests[phase][suite] = {field: int(re.search(rf"(?m)^(?:#|ℹ) {field} (\d+)", content).group(1))
                               for field in ("pass", "fail")}
save("test-results", tests)

tasks = {
    "rotas": "src/site-metadata.ts", "projetos": "src/portfolio-projects.ts", "serviços": "src/commercial.ts",
    "traduções": "src/content.ts", "tokens": "src/design-tokens.css", "Trajetória": "src/journey-stage.ts",
    "diálogos": "src/project-expanded.tsx", "Contato": "src/contact-page.tsx",
    "importação": "docs/PROJECT_IMPORT_WORKFLOW.md", "testes": "docs/TESTING.md", "build": "scripts/render.mjs",
}
save("onboarding", {"method": "conferência local com README e guia de arquitetura",
                    "tasks": {task: {"path": path, "exists": (repo / path).is_file()} for task, path in tasks.items()},
                    "verified": ["build local", "preview", "rotas estáticas", "testes", "importação em fixture"],
                    "friction": ["fonte histórica e export ativo da padaria", "build prévio para a suíte do navegador"]})

history = json.loads((root.parent / "portfolio-11-3" / "data" / "issues-status.json").read_text(encoding="utf-8-sig"))
updates = {
    "AUD-ARCH-001": {"state": "validated-locally-11.4", "evidence": "README, arquitetura, build e rotas"},
    "AUD-UI-001": {"state": "partially-addressed-11.4", "evidence": "largura do foco, catálogo e regressão visual", "pending": "unificação adicional quando houver inconsistência confirmada"},
    "AUD-PERF-001": {"state": "open", "pending": "limitações registradas na 11.3.1", "evidence": "performance-guardrails.json"},
}
for problem in history:
    problem.update(updates.get(problem["id"], {}))
history.append({"id": "AUD-FUN-002", "state": "validated-locally-11.4", "evidence": "catalog-invalid-storage-before.json e regressão no navegador"})
history.append({"id": "AUD-DEP-001", "state": "open", "evidence": "alerta baixo transitivo de desenvolvimento no minimatch", "reference": "dependency-analysis.json"})
if final_phase == "verified":
    history.append({"id": "AUD-A11Y-003", "state": "validated-locally-11.4" if tests["final"]["exit"]["cross"] == 0 else "retested-locally-11.4",
                    "evidence": "webkit-focus-probe.json e verified-focus-webkit.json", "subject": "Foco ao abrir a prévia dentro de outro diálogo"})
save("issues-status", history)
