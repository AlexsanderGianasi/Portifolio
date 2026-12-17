import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


audit = Path(__file__).resolve().parents[1]
staging, release, baseline = (Path(path).resolve() for path in sys.argv[1:])
existing = audit.parent / 'portfolio-11-6/scripts'
with tempfile.TemporaryDirectory(prefix='portfolio-1171-validation-') as scratch_dir:
    scratch = Path(scratch_dir)
    (scratch / 'scripts').mkdir()
    (scratch / 'data').mkdir()
    for script in ('validate-artifact.py', 'metadata.py'):
        shutil.copy2(existing / script, scratch / 'scripts' / script)
    subprocess.run([sys.executable, '-B', str(scratch / 'scripts/validate-artifact.py'), str(staging), str(release)], check=True)
    for output in (scratch / 'data').glob('*.json'):
        shutil.copy2(output, audit / 'data' / output.name)

manifests = json.loads((audit / 'data/build-validation.json').read_text(encoding='utf-8'))
history = json.loads((audit.parent / 'portfolio-11-7/data/build-validation.json').read_text(encoding='utf-8'))
baseline_files = [{
    'path': file.relative_to(baseline).as_posix(), 'bytes': file.stat().st_size,
    'sha256': hashlib.sha256(file.read_bytes()).hexdigest(),
} for file in sorted(baseline.rglob('*')) if file.is_file()]
assert baseline_files == history['release']['manifest']

current = manifests['release']['manifest']
def demo_files(rows):
    return {row['path']: row['sha256'] for row in rows if row['path'].startswith('projects/padaria/')}

before, after = demo_files(baseline_files), demo_files(current)
assert before.keys() == after.keys()
edited = [name for name in before if before[name] != after[name]]
assert edited == ['projects/padaria/portfolio-extras.css'], edited
assert len([path for path in after if path.endswith('.webp')]) == 14
result = {'baselineManifest': history['release']['manifestSha256'], 'candidateManifest': manifests['release']['manifestSha256'],
          'bellaOnlyChanged': edited, 'bellaWebp': 14, 'manifestFiles': len(current)}
(audit / 'data/artifact-comparison.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
print(result)
