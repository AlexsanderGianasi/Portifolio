import collections
import json
import statistics
from pathlib import Path

from PIL import Image, ImageChops


audit = Path(__file__).resolve().parents[1]
data = audit / 'data'


def load(name):
    raw = (data / f'{name}.json').read_bytes()
    return json.loads(raw.decode('utf-16' if raw.startswith(b'\xff\xfe') else 'utf-8-sig'))


def save(name, values):
    (data / f'{name}.json').write_text(json.dumps(values, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def describe(values):
    return {'n': len(values), 'minimum': round(min(values), 2), 'median': round(statistics.median(values), 2),
            'maximum': round(max(values), 2), 'populationStdDev': round(statistics.pstdev(values), 2)} if values else {'n': 0}


def visual():
    pairs = []
    evidence = audit / 'evidence'
    for baseline in sorted(evidence.glob('before-*.png')):
        candidate = evidence / ('after-' + baseline.name[7:])
        if not candidate.exists():
            continue
        old = Image.open(baseline).convert('RGB')
        new = Image.open(candidate).convert('RGB')
        diff = ImageChops.difference(old, new)
        changed = sum(pixel != (0, 0, 0) for pixel in diff.get_flattened_data())
        pairs.append({'before': baseline.name, 'after': candidate.name, 'changedPixelsPct': 100 * changed / (old.width * old.height),
                      'bounds': diff.getbbox()})
    save('visual-comparison', pairs)


for phase in ('before', 'after'):
    rows = load('reflow-' + phase)
    data_by_engine = collections.defaultdict(collections.Counter)
    for row in rows:
        values = data_by_engine[row['name']]
        values['cases'] += 1
        values['overflow'] += int(row['root'] - row['viewport'] > 1 or abs(row['scroll']) > 1)
        values['headerOverlap'] += int(row['overlap'])
        if controls := row.get('controls'):
            values['narrowCatalogControls'] += int(controls['searchTextWidth'] <= 40 or controls['sortLabelWidth'] + 2 < controls['sortWidth'])
    save('reflow-summary-' + phase, data_by_engine)

timings = {}
for item in load('bella-cdp'):
    key = f"{item['phase']}/{item['reducedMotion']}"
    values = timings.setdefault(key, collections.defaultdict(list))
    final = item['lcp'][-1]
    fcp = next(paint['at'] for paint in item['paints'] if paint['name'] == 'first-contentful-paint')
    values['lcp'].append(final['at'])
    values['fcp'].append(fcp)
    values['headingVisible'].append(next(sample['at'] for sample in item['samples'] if sample['heading'] >= .95))
    values['actionVisible'].append(next(sample['at'] for sample in item['samples'] if sample['action'] >= .95))
    values['ready'].append(item['ready'])
    values['blockingWindow'].append(sum(max(0, task['duration'] - 50) for task in item['tasks'] if fcp <= task['at'] < 8000))
    values['lcpTags'].append(final.get('tag'))
save('bella-cdp-summary', {key: {metric: dict(collections.Counter(samples)) if metric == 'lcpTags' else describe(samples)
                                for metric, samples in metrics.items()} for key, metrics in timings.items()})
visual()
