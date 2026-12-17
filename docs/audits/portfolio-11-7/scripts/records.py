import json
from pathlib import Path


root = Path(__file__).resolve().parents[1]
data = root / 'data'


def read(path):
    raw = path.read_bytes()
    return json.loads(raw.decode('utf-16' if raw.startswith((b'\xff\xfe', b'\xfe\xff')) else 'utf-8-sig'))


def save(name, value):
    (data / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


confirmed = {
    'AUD-NAV-001': ('validado-no-webkit-windows', ['tests.json', 'manual-checks.json']),
    'AUD-NAV-002': ('validado-localmente', ['host-smoke.json', 'tests.json']),
    'AUD-A11Y-001': ('validado-localmente', ['tests.json', '../evidence/accessibility/axe.json']),
    'AUD-A11Y-002': ('validado-localmente', ['tests.json', '../evidence/accessibility/axe.json']),
    'AUD-A11Y-003': ('validado-localmente', ['tests.json']),
    'AUD-FUN-001': ('validado-localmente', ['e2e.json', 'cross.json']),
    'AUD-FUN-002': ('validado-localmente', ['e2e.json']),
    'AUD-MOB-001': ('validado-na-escala-padrao', ['responsive.json', 'text-resize.json']),
    'AUD-MOB-002': ('validado-localmente', ['responsive.json', 'manual-checks.json']),
    'AUD-MOB-003': ('validado-em-emulacao', ['cross.json', 'manual-checks.json']),
    'AUD-MOB-004': ('validado-em-emulacao', ['cross.json', 'manual-checks.json']),
    'AUD-I18N-001': ('validado-localmente', ['contact-flow-results.json', 'tests.json']),
    'AUD-PERF-001': ('aberto', ['performance-summary.json', 'bella-timeline.json', 'heap-analysis.json']),
    'AUD-PRIV-001': ('validado-localmente-pendente-externo', ['host-smoke.json', '../14-SEGURANCA-E-PRIVACIDADE.md']),
    'AUD-SEO-001': ('validado-localmente-pendente-externo', ['sitemap-validation.json', 'external-links.json']),
    'AUD-ARCH-001': ('validado-localmente', ['build-validation.json', 'import-fixtures.json']),
    'AUD-UX-001': ('parcial', ['manual-checks.json', 'cta-inventory.json']),
    'AUD-REC-001': ('parcial', ['first-impression-after.json', '../17-AVALIACAO-RECRUTAMENTO.md']),
    'AUD-UI-001': ('parcial', ['impeccable.json', 'responsive.json']),
    'AUD-DEP-001': ('alerta-historico-ausente-na-consulta', ['dependencies.json', 'dependencies-production.json']),
}
historical = read(root.parent / 'portfolio-11-6/data/issues-status.json')
assert {item['id'] for item in historical} == set(confirmed)
records = []
for item in historical:
    state, evidence = confirmed[item['id']]
    records.append({'id': item['id'], 'priority': item.get('priority'), 'state': state, 'evidence': evidence,
                    'previous': {field: item[field] for field in ('state', 'pending') if field in item}})
records.extend([
    {'id': 'AUD-A11Y-004', 'priority': 'P2', 'state': 'reproduzido', 'evidence': ['text-resize.json'],
     'pending': 'Confirmar ampliação nativa e 320 CSS px após correção.'},
    {'id': 'AUD-UX-002', 'priority': 'P2', 'state': 'reproduzido-no-modo-desabilitado', 'evidence': ['host-smoke.json'],
     'pending': 'Informar a indisponibilidade antes da digitação.'},
    {'id': 'AUD-IMP-001', 'priority': 'P3', 'state': 'reproduzido-em-fixture', 'evidence': ['import-fixtures.json'],
     'pending': 'Localizar a entrada inválida no diagnóstico do CLI.'},
])
save('issues-status.json', records)
save('external-pending.json', [
    {'owner': 'Proprietário e host', 'status': 'pendente', 'scope': ['implantação autorizada', 'HTTPS, CSP e HSTS', 'cache e compressão', 'rotas de erro, sitemap e rollback']},
    {'owner': 'Proprietário e EmailJS', 'status': 'pendente', 'scope': ['conta, templates e origens permitidas', 'autorização e entrega real', 'retenção e acesso']},
    {'owner': 'Proprietário', 'status': 'pendente', 'scope': ['LinkedIn e WhatsApp físico', 'autoria, experiências, inglês e PDF']},
    {'owner': 'QA físico', 'status': 'pendente', 'scope': ['iPhone, iPad e Android', 'teclado virtual, pinch, safe areas e orientação', 'VoiceOver e TalkBack']},
    {'owner': 'Performance', 'status': 'pendente', 'scope': ['composição e hardware distinto', 'INP de campo']},
    {'owner': 'Plataformas sociais', 'status': 'pendente', 'scope': ['processamento de prévias PT e EN']},
])
for name in ('dependencies.json', 'dependencies-production.json', 'impeccable.json'):
    save(name, read(data / name))
