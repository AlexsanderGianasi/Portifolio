import hashlib
import json
from pathlib import Path


audit = Path(__file__).resolve().parents[1]
data = audit / 'data'


def read(name):
    raw = (data / f'{name}.json').read_bytes()
    return json.loads(raw.decode('utf-16' if raw.startswith(b'\xff\xfe') else 'utf-8-sig'))


def save(name, value):
    (data / f'{name}.json').write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


tests = {}
for name, expected in [('before-edge', 89), ('after-cross', 126), ('latest-edge', 95),
                       ('contact-off-edge-retest', 4), ('contact-off-cross-retest', 12)]:
    report = read(name)
    stats = report['stats']
    assert stats['expected'] == expected and stats['unexpected'] == stats['flaky'] == stats['skipped'] == 0, (name, stats)
    assert not report['errors'], name
    tests[name] = stats


def executions(suites):
    for suite in suites:
        for spec in suite['specs']:
            for test in spec['tests']:
                yield (spec['file'], spec['line'], spec['title'], test['projectName']), test['status']
        yield from executions(suite.get('suites', []))


cross = read('latest-cross')
retry = read('latest-cross-focus')
cross_stats = cross['stats']
assert cross_stats['expected'] + cross_stats['unexpected'] == 126 and cross_stats['skipped'] == cross_stats['flaky'] == 0
assert not cross['errors'] and not retry['errors']
assert retry['stats']['unexpected'] == retry['stats']['flaky'] == retry['stats']['skipped'] == 0
initial = dict(executions(cross['suites']))
focused = dict(executions(retry['suites']))
assert len(initial) == 126 and len(focused) == retry['stats']['expected']
assert all(status == 'expected' or focused.get(case) == 'expected' for case, status in initial.items())
tests['latest-cross'] = cross_stats
tests['latest-cross-focus'] = retry['stats']
tests['latest-cross-covered'] = len(initial)
save('test-summary', tests)

manifest = read('build-validation')['release']
files = {entry['path']: entry['sha256'] for entry in manifest['manifest']}
dist = Path('dist')
actual = {file.relative_to(dist).as_posix(): hashlib.sha256(file.read_bytes()).hexdigest()
          for file in dist.rglob('*') if file.is_file()}
assert actual == files
uploads = read('uploads-after')
assert uploads == read('uploads-before')
reflow = read('reflow-summary-after')
assert len(reflow) == 4
assert all(result['cases'] == 288 and result['overflow'] == result['headerOverlap'] == result['narrowCatalogControls'] == 0
           for result in reflow.values())
zoom = read('native-zoom')
assert len(zoom) == 20 and all(row['scrollWidth'] - row['viewport'] <= 1 for row in zoom)
assert len(read('bella-cdp')) == 16 and len(read('bella-lighthouse')) == 6
budgets = read('budget-check')
assert len(budgets) == 10 and all(row['passed'] for row in budgets)
save('final-integrity', {'candidateManifest': manifest['manifestSha256'], 'files': len(files), 'matchesWorkspaceBuild': True,
                         'uploads': uploads, 'reflowCases': sum(row['cases'] for row in reflow.values()), 'nativeZoomCases': len(zoom),
                         'budgetChecks': len(budgets)})
