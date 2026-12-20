"""Reshape or reassign existing paved triangles at reviewed road junctions.

Input is the full raw ground directory. Output is a fresh staging directory.
Reuses the earlier crossing envelope/road markings. Dependencies: NumPy,
Shapely 2+, mapbox-earcut. The approved masks carry the location and source
node or crossing id. Their radii describe the model, not field measurements.
"""
import argparse
import importlib.util
import json
from collections import Counter, defaultdict
from pathlib import Path

import mapbox_earcut
import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union


def read(path):
    return json.loads(path.read_bytes())


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))


def polygons(geometry):
    if geometry.geom_type == 'Polygon' and not geometry.is_empty:
        yield geometry
    elif hasattr(geometry, 'geoms'):
        for part in geometry.geoms:
            yield from polygons(part)


def triangles(geometry):
    for polygon in polygons(geometry):
        rings = [np.asarray(r.coords)[:-1] for r in [polygon.exterior, *polygon.interiors]]
        vertices = np.vstack(rings).astype('float64')
        ends = np.cumsum([len(r) for r in rings], dtype='uint32')
        indices = mapbox_earcut.triangulate_float64(vertices, ends)
        yield from vertices[indices].reshape(-1, 3, 2)


def build(data, out, definitions):
    if out.resolve().is_relative_to(data.resolve()) or (out.exists() and any(out.iterdir())):
        raise ValueError('Output must be a separate empty staging directory')
    manifest = read(data / 'ground.json')
    if 'roadJunctions131' in manifest:
        raise ValueError('Patch already applied')
    definition = read(definitions)
    rules = definition['rules']
    spec = importlib.util.spec_from_file_location('crossings129', Path(__file__).with_name('rebuild-campus-crossings129.py'))
    crossings = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(crossings)
    envelopes = []
    for row in definition['crossings']:
        bars, envelope = crossings.rectangles(row)
        envelopes.append(envelope)
        for bar in bars:
            rules.append(dict(id=row['id'], type='mapped-zebra', source='road', target=crossings.MARK,
                              polygon=np.asarray(bar).tolist()))
    for rule in rules:
        rule['shape'] = Polygon(rule['polygon'])
        if not rule['shape'].is_valid:
            raise ValueError(f"Invalid revision mask at {rule['id']}")
    points = np.fromfile(data / 'ground.bin', '<f4')
    indices = np.fromfile(data / 'ground-indices.bin', '<u4')
    original = []
    receivers = {}
    new = defaultdict(list)
    additions = defaultdict(list)
    measured = Counter()
    max_area_error = 0
    for chunk in manifest['chunks']:
        pos = points[chunk['offset']:chunk['offset'] + 3*chunk['count']].reshape(-1, 3)
        ix = indices[chunk['indexOffset']:chunk['indexOffset'] + chunk['indexCount']].reshape(-1, 3)
        record = dict(chunk=chunk, pos=pos, ix=ix)
        original.append(record)
        key = (chunk['x'], chunk['z'], chunk['kind'])
        receivers.setdefault(key, record)
    source_kinds = {r['source'] for r in rules}
    for item in original:
        chunk = item['chunk']
        raw = item['pos'][item['ix']]
        if not len(raw) or chunk['kind'] not in source_kinds:
            continue
        xz = raw[:, :, ::2]
        lo = xz.min(axis=1)
        hi = xz.max(axis=1)
        tile = box(*lo.min(axis=0), *hi.max(axis=0))
        affecting = defaultdict(list)
        for k, rule in enumerate(rules):
            if rule['source'] != chunk['kind'] or not tile.intersects(rule['shape']):
                continue
            left, bottom, right, top = rule['shape'].bounds
            hits = np.flatnonzero((lo[:, 0] < right) & (hi[:, 0] > left) & (lo[:, 1] < top) & (hi[:, 1] > bottom))
            for idx in hits:
                affecting[idx].append(k)
        drop = []
        for idx, ids in affecting.items():
            face = Polygon(xz[idx])
            remain = face
            fragments = []
            for k in ids:
                rule = rules[k]
                shape = rule['shape']
                inside = remain.intersection(shape)
                if inside.area < 1e-9:
                    continue
                measured[k] += inside.area
                fragments.append((rule['target'], inside))
                remain = remain.difference(shape)
            if not fragments:
                continue
            drop.append(idx)
            fragments.append((chunk['kind'], remain))
            pts = raw[idx].astype(float)
            edges = pts[1:] - pts[0]
            gradient = np.linalg.solve(edges[:, ::2], edges[:, 1])
            sign = np.linalg.det(edges[:, ::2])
            area = 0
            for kind, shape in fragments:
                key = chunk['x'], chunk['z'], kind
                if key not in receivers:
                    target = dict(chunk=dict(chunk, kind=kind), pos=np.empty((0, 3), '<f4'), ix=np.empty((0, 3), '<u4'))
                    receivers[key] = target
                    new[id(item)].append(target)
                owner = item if kind == chunk['kind'] else receivers[key]
                for tri in triangles(shape):
                    cross = np.linalg.det(tri[1:] - tri[0])
                    if abs(cross) < 1e-12:
                        continue
                    area += abs(cross)/2
                    # Clipping is in float64 while the game stores float32. A sliver
                    # below this grid can collapse or reverse as its vertices round.
                    # Its unit face normal would cancel a neighbouring full-size face
                    # in Babylon, leaving dark wedges on otherwise level pavement.
                    tri = tri.astype('<f4').astype(float)
                    stored_cross = np.linalg.det(tri[1:] - tri[0])
                    if abs(stored_cross) < 1e-12:
                        continue
                    if stored_cross * sign < 0:
                        tri = tri[::-1]
                    y = pts[0, 1] + (tri - pts[0, ::2]) @ gradient
                    additions[id(owner)].extend(np.column_stack((tri[:, 0], y, tri[:, 1])))
            error = abs(area - face.area)
            if error > 1e-6:
                raise ValueError(f'Area error at {key}, triangle {idx}: {error}')
            max_area_error = max(max_area_error, error)
        if drop:
            item['ix'] = np.delete(item['ix'], drop, axis=0)
    if any(measured[k] < .035 for k in range(len(rules))):
        raise ValueError(f'Empty or duplicate masks: {[rules[k]["id"] for k in range(len(rules)) if measured[k]<.035]}')
    if any(measured[k] < .97 * r['shape'].area for k,r in enumerate(rules) if r['type']=='mapped-zebra'):
        raise ValueError('Crossing mark leaves the asphalt')
    out.mkdir(parents=True, exist_ok=True)
    po = io = 0
    chunks = []
    with (out/'ground.bin').open('wb') as pf, (out/'ground-indices.bin').open('wb') as inf:
        for item in original:
            for row in [item, *new[id(item)]]:
                pos, ix = row['pos'], row['ix']
                extra = additions[id(row)]
                if extra:
                    pts, reverse = np.unique(np.asarray(extra, '<f4'), axis=0, return_inverse=True)
                    ix = np.vstack([ix, reverse.reshape(-1, 3)+len(pos)])
                    pos = np.vstack([pos, pts])
                ix = ix.astype('<u4', copy=False)
                chunk = dict(row['chunk'], offset=po, count=len(pos), indexOffset=io, indexCount=ix.size)
                chunks.append(chunk)
                pos.tofile(pf)
                ix.tofile(inf)
                po += pos.size
                io += ix.size
    summary = [dict(id=r['id'], type=r['type'], areaM2=round(measured[k], 5)) for k,r in enumerate(rules)]
    manifest.update(chunks=chunks, vertices=po//3, triangles=io//3, bytes=4*(po+io), roadJunctions131=summary)
    manifest['campusCrossings129'] = sorted(set(manifest['campusCrossings129']) | {r['id'] for r in definition['crossings']})
    write(out/'ground.json', manifest)
    nav = read(data/'walk.json')
    gaps = nav['ring33']['crossingGaps129']
    for name, offsets in crossings.mark_gaps(nav, envelopes).items():
        for offset, ranges in offsets.items():
            merged = []
            for start,end in sorted([*gaps[name].get(offset, []), *ranges]):
                if merged and start <= merged[-1][1]:
                    merged[-1][1] = max(merged[-1][1], end)
                else:
                    merged.append([start, end])
            gaps[name][offset] = merged
    detour = definition['southWalk']
    sidepath, = (r for r in nav['roads'] if r['id'] == detour['id'])
    if sidepath['p'] != detour['before']:
        raise ValueError('The original side approach has changed; review it before rebuilding')
    sidepath['p'] = detour['after']
    # Only private, degree-two nodes along this one path move. Keep all shared
    # endpoints, entrance anchors, the stair fork and the platform collision.
    first, last = detour['nodeRange']
    baseline = LineString(detour['before'])
    old_anchors = set(nav['anchors'].values())
    for i in range(first, last+1):
        pt = nav['points'][i]
        neighbours = [e[:2] for e in nav['edges'] if i in e[:2]]
        if i in old_anchors or len(neighbours) != 2 or baseline.distance(Point(pt[:2])) > .01:
            raise ValueError(f'Unexpected ownership of path node {i}')
        pt[0] = float(np.interp(pt[1], [p[1] for p in detour['after']], [p[0] for p in detour['after']]))
    # Keep the older finish ownership/planting clearance in step with the
    # actual triangles so subsequent operations read the corrected footway.
    finish = read(data/'finish41.json')
    ownership = [(r['target'], r['shape']) for r in rules
                 if r['type'] in ('engineering-path-reconnection', 'engineering-north-junction')]
    def footprint(poly):
        return {'outer':list(poly.exterior.coords)[:-1], 'holes':[list(h.coords)[:-1] for h in poly.interiors]}
    regions = []
    transferred = []
    for region in finish['regions']:
        poly = Polygon(region['outer'], region.get('holes',[]))
        if region['kind'] != 'grass' or all(poly.intersection(q).area<1e-6 for _,q in ownership):
            regions.append(region)
            continue
        for kind, shape in ownership:
            cut = poly.intersection(shape)
            if cut.area < 1e-6:
                continue
            for part in polygons(cut):
                if part.area > 1e-6:
                    regions.append(dict(kind=kind, **footprint(part)))
                    transferred.append(part)
            poly = poly.difference(shape)
        regions.extend(dict(kind='grass', **footprint(q)) for q in polygons(poly) if q.area>1e-6)
    finish['regions'] = regions
    if not transferred:
        raise ValueError('No portion of the engineering finish met the repaired paths')
    clearance = unary_union([Polygon(q['outer'],q['holes']) for q in finish['treeClearance']] + transferred)
    finish['treeClearance'] = [footprint(q) for q in polygons(clearance)]
    write(out/'finish41.json', finish)
    # A tree from the old humanities lawn stood inside the surveyed service
    # road. Keep the original plant, material, radius and collision model.
    humanities = read(data/'humanities45.json')
    for move in definition['humanitiesTrees']:
        tree, = (t for t in humanities['trees'] if t['id'] == move['id'])
        if any(abs(tree[k]-v) > 1e-5 for k,v in move['before'].items()):
            raise ValueError(f'Tree location changed at {tree["id"]}')
        tree.update(move['after'])
    write(out/'humanities45.json', humanities)
    write(out/'walk.json', nav)
    print(json.dumps(dict(masks=summary, maxAreaErrorM2=max_area_error)))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--definitions', type=Path, default=Path(__file__).resolve().parents[1]/'source-data/road-junctions131.json')
    args = parser.parse_args()
    build(args.data, args.out, args.definitions)
