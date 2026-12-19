"""Generate learning-only meshes in source space. See anatomy/SUBREGIONS.md."""
from pathlib import Path
import sys, csv, gzip, hashlib, json
import numpy as np
import nibabel as nib
from atlas_mesh import surface

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'anatomy/data'
SRC = Path(sys.argv[1])
INPUTS = {
    'annotation_full.nii.gz': '2b05581e39c44f2623d9b0a69f64e3df0823c20d054abef92973812313335dc3',
    'voxel_count.csv': '7348be087e6c2b6cb1fde1d604761cdd2d70e0e33ded6e1f322db334959d162f',
    'MNI152b_atlas_labels_0.5mm.nii.gz': '128ff46e2a996345c249456de7536eab03171a147c0a97d0bfe74f3d1953e5df',
    'Volumes_names-labels.csv': '31ce37c47edb7aafc0c69661289f2b6e7c12a7c3b6c36c063432333b9ac8a201',
}
def digest(b):
    return hashlib.sha256(b).hexdigest()

for filename, sha in INPUTS.items():
    assert digest((SRC / filename).read_bytes()) == sha, filename
manifest = dict(version='2026-12-19.1', inputs=INPUTS, affines={}, entries=[], files=[])
raw = bytearray()
batch = []

def flush():
    if not batch:
        return
    packed = gzip.compress(bytes(raw), compresslevel=9, mtime=0)
    sha = digest(packed)
    name = batch[0]['atlas'] + '-' + sha[:12] + '.bin.gz'
    (DATA / name).write_bytes(packed)
    for e in batch:
        e['file'] = name
    manifest['files'].append(dict(name=name, bytes=len(packed), sha256=sha, ids=[e['id'] for e in batch]))
    raw.clear()
    batch.clear()

def load(atlas, filename):
    image = nib.load(SRC / filename)
    assert image.header.get_xyzt_units()[0] == 'mm'
    manifest['affines'][atlas] = image.affine.tolist()
    return image.affine, np.asanyarray(image.dataobj).astype('int32')

def add(atlas, label, name, side, mask, affine, color=None):
    v, f = surface(mask, affine)
    centre = v.mean(0)
    assert len(v) < 65536 and len(f) > 0, (label, len(v))
    if side != 'M':
        assert centre[0] * (1 if side == 'R' else -1) > 0, (label, name, side, centre)
    p = np.rint(v * 20).astype('<i2').tobytes()
    t = f.astype('<u2').tobytes()
    if len(raw) + len(p) + len(t) > 600000:
        flush()
    def xyz(vec):
        return [round(float(x), 2) for x in vec]
    entry = dict(id=f'{atlas}-{side}-{label}', name=name, atlas=atlas, label=label,
                 hemisphere=side, voxels=int(mask.sum()), center=xyz(centre),
                 bounds=[xyz(v.min(0)), xyz(v.max(0))], vertices=len(v), triangles=len(f),
                 positionScale=.05, positionType='int16', indexType='uint16',
                 positionOffset=len(raw), indexOffset=len(raw)+len(p))
    if color:
        entry['color'] = color
    raw.extend(p + t)
    batch.append(entry)
    manifest['entries'].append(entry)

def labels(path, key):
    with (SRC / path).open(encoding='utf-8-sig', newline='') as file:
        return {int(row[key]): row for row in csv.DictReader(file)}

aff, vol = load('nsd2020', 'MNI152b_atlas_labels_0.5mm.nii.gz')
nsd = labels('Volumes_names-labels.csv', 'Label')
assert set(np.unique(vol)) == {0, *nsd.keys()}
# Use published left/right masks, including their original midline voxels.
for label, row in nsd.items():
    add('nsd2020', label, row['Name'].strip(), row['Hemisphere'][0].upper(), vol == label, aff)
flush()
aff, vol = load('allen2020', 'annotation_full.nii.gz')
allen = labels('voxel_count.csv', 'id')
assert nib.aff2axcodes(aff) == ('R', 'A', 'S')
x = np.arange(vol.shape[0])[:, None, None] * aff[0, 0] + aff[0, 3]
for label in [
    10468,10473,10483,10495,10307,10308,12073,10374,10375,10376,10367,10368,10369,
    10363,10362,10377,10335,10336,10337,10346,10350,10403,10409,10449,10450,
    12171,12173,12174,12292,12305,12369,12330,12405,12416,12535,12538,12600,
    10602,12805,12137,12158,
]:
    row = allen[label]
    assert row['annotated'] == 'True'
    mask = vol == label
    color = list(bytes.fromhex(row['color_hex_triplet']))
    if label in [10602,12369,12805]:
        sides = [('M', mask)]
    else:
        sides = [('L', mask & (x < 0)), ('R', mask & (x >= 0))]
    for side, part in sides:
        add('allen2020', label, row['name'], side, part, aff, color)
    print(label, row['name'], manifest['entries'][-1]['vertices'])
flush()
(DATA / 'subregions.json').write_text(json.dumps(manifest, ensure_ascii=False, separators=(',', ':'))+'\n', encoding='utf8')
print(len(manifest['entries']), 'models,', sum(f['bytes'] for f in manifest['files']), 'bytes')

