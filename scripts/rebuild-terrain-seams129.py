#!/usr/bin/env python3
"""Generate the repaired 13 pedestrian terrace and 56 parking apron from checked terrain.
Use the original BUILD85 atlas as --base-atlas when regenerating from a previously patched
tree. Requires NumPy 2 and Shapely 2.1+ with constrained Delaunay triangulation.
"""
import argparse
import sys
from pathlib import Path
import numpy as np, json, shapely
from shapely.geometry import Polygon, Point, box
from shapely.strtree import STRtree
from shapely import get_parts
from collections import defaultdict
from math import hypot
from shapely.geometry.polygon import orient
from functools import lru_cache
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--data', required=True, type=Path, help='Source directory containing the original terrain mesh and walk.json')
parser.add_argument('--base-atlas', type=Path, help='Original BUILD85 repair85.json, before this revision')
parser.add_argument('--out', required=True, type=Path, help='Destination directory for the generated repair85.json')
args = parser.parse_args()
data_dir = args.data
output = args.out
atlas_input = args.base_atlas or data_dir / 'repair85.json'
atlas = json.loads(atlas_input.read_bytes())
if [r['id'] for r in atlas['regions']] != ['A', 'B']:
    raise ValueError('Supply the original A/B atlas with --base-atlas to avoid applying this correction twice.')
(old_terrace, stair_band) = [Polygon(m['p']) for m in atlas['regions']]
terrace = box(109, 31, 140, 54)
parking = box(-33, -137, -14, -112).difference(stair_band)
base = atlas['base']
# Use original on-disk terrain vertices; the plot bounds leave adjacent façades and stairs intact.
raw = np.fromfile(data_dir / 'ground.bin', '<f4')
indices = np.fromfile(data_dir / 'ground-indices.bin', '<u4')
tri = []
kinds = []
footprints = []

def add_face(kind, t):
    p = Polygon(t[:, [0, 2]])
    if p.area < 1e-07:
        return
    tri.append(t)
    kinds.append(kind)
    footprints.append(p)
for c in json.loads((data_dir / 'ground.json').read_bytes())['chunks']:
    v = raw[c['offset']:c['offset'] + 3 * c['count']].reshape(-1, 3)
    if not any((v[:, 0].max() >= x - 8 and v[:, 0].min() <= u + 8 and (v[:, 2].max() >= z - 8) and (v[:, 2].min() <= w + 8) for (x, z, u, w) in [terrace.bounds, parking.bounds])):
        continue
    t = v[indices[c['indexOffset']:c['indexOffset'] + c['indexCount']]].reshape(-1, 3, 3).astype(float)
    x = t[:, :, 0]
    z = t[:, :, 2]
    keep = np.zeros(len(t), bool)
    for (a, b, u, w) in [terrace.bounds, parking.bounds]:
        keep |= (x.max(1) > a - 8) & (x.min(1) < u + 8) & (z.max(1) > b - 8) & (z.min(1) < w + 8)
    for tt in t[keep]:
        add_face(c['kind'], tt)
source_count = len(tri)
for g in atlas['ground']:
    if g['kind'] == 'steps':
        continue
    t = np.array(g['positions']).reshape(-1, 3, 3)
    for tt in t[(t[:, :, 0].max(1) > 101) & (t[:, :, 0].min(1) < 148) & (t[:, :, 2].max(1) > 23) & (t[:, :, 2].min(1) < 62)]:
        add_face(g['kind'], tt)
tri = np.array(tri)
tree = STRtree(footprints)
coefficients = np.linalg.solve(np.stack([tri[:, :, 0], tri[:, :, 2], np.ones(tri[:, :, 0].shape)], axis=-1), tri[:, :, 1, None])[:, :, 0]

def plane_height(i, p):
    return coefficients[i, 0] * p[0] + coefficients[i, 1] * p[1] + coefficients[i, 2]

@lru_cache(40000)
# Choose the authored surface inside A and the original source outside its boundary.
def source_height(x, z):
    p = Point(x, z)
    j = tree.query(p, predicate='intersects')
    eligible = j[j >= source_count] if old_terrace.contains(p) else j[j < source_count]
    if not len(eligible):
        eligible = j
    if not len(eligible):
        return None
    return min((plane_height(i, (x, z)) for i in eligible))

def polygon_parts(poly):
    return [p for p in get_parts(poly) if p.geom_type == 'Polygon' and p.area > 1e-08]

def xz(poly):
    return np.array(list(poly.exterior.coords)[:-1])
from shapely.geometry import LineString
from itertools import product
from math import ceil, floor, exp
navigation = json.loads((data_dir / 'walk.json').read_bytes())
route = next((r for r in navigation['roads'] if r['id'] == '167597852'))
if route['kind'] != 'pedestrian' or len(route['p']) < 2:
    raise ValueError('13 pedestrian route changed')
axis = LineString(route['p'][-2:])
half_width = route['width'] / 2
(ox, oz) = axis.coords[0]
(vx, vz) = (axis.coords[-1][0] - ox, axis.coords[-1][1] - oz)
norm = hypot(vx, vz)
vx /= norm
vz /= norm
start_distance = (109 - ox) / vx
end_distance = (140 - ox) / vx

def axis_point(t):
    return (ox + t * vx, oz + t * vz)

def smoothstep(v):
    v = min(1, max(0, v))
    return v * v * (3 - 2 * v)

def weighted_height(x, z, r):
    total = 0
    ww = 0
    for (dx, dz) in product(range(-r, r + 1), repeat=2):
        h = source_height(round(x + dx, 5), round(z + dz, 5))
        if h is None:
            continue
        w = exp(-(dx * dx + dz * dz) / (r * r * 0.8))
        ww += w
        total += w * h
    return total / ww if ww else None
start_height = source_height(*axis_point(start_distance))
end_height = source_height(*axis_point(end_distance))
print('A axis grade endpoints', start_height, end_height, flush=True)

@lru_cache(16000)
def lattice_height(x, z):
    measuredY = source_height(x, z)
    if x < 0:
        return weighted_height(x, z, 1) or measuredY or base
    h = weighted_height(x, z, 3) or measuredY or base
    t = (x - ox) * vx + (z - oz) * vz
    cross = abs((x - ox) * vz - (z - oz) * vx)
    u = max(0, min(1, (t - start_distance) / (end_distance - start_distance)))
    axisY = start_height * (1 - u) + end_height * u
    w = 1 - smoothstep((cross - half_width) / 5)
    return h * (1 - w) + axisY * w

def interpolated_height(x, z):
    u = floor(x)
    v = floor(z)
    dx = x - u
    dz = z - v
    if dx + dz < 1:
        return lattice_height(u, v) * (1 - dx - dz) + lattice_height(u + 1, v) * dx + lattice_height(u, v + 1) * dz
    return lattice_height(u + 1, v + 1) * (dx + dz - 1) + lattice_height(u, v + 1) * (1 - dx) + lattice_height(u + 1, v) * (1 - dz)

# Preserve the mapped width and taper only the transition into the existing forecourt.
def mapped_corridor():
    corridor = axis.buffer(half_width, cap_style='flat')
    x0 = 110
    x1 = 114
    wedge = Polygon([(x0, axis_point((x0 - ox) / vx)[1]), (x1, axis_point((x1 - ox) / vx)[1] - 3), (142, axis_point((142 - ox) / vx)[1] - 3), (142, axis_point((142 - ox) / vx)[1] + 3), (x1, axis_point((x1 - ox) / vx)[1] + 3)])
    routed = corridor.intersection(wedge)
    return routed
routed = mapped_corridor()

def material_pieces(poly, kind, is_terrace):
    if not (is_terrace and kind == 'grass'):
        return [(kind, poly)]
    return [('road', poly.intersection(routed)), ('grass', poly.difference(routed))]

def scale(p, area):
    d = area.boundary.distance(Point(*p))
    return smoothstep(d / (3 if p[0] > 0 else 1.1))
positions_by_material = defaultdict(list)
patch_cells = defaultdict(int)

def emit(kind, q, fn):
    for p in polygon_parts(q):
        for tr in get_parts(shapely.constrained_delaunay_triangles(p)):
            v = xz(orient(tr, sign=1))
            for (x, z) in v:
                positions_by_material[kind].extend([round(x, 6), round(fn(float(x), float(z)), 6), round(z, 6)])
# Preserve the original BUILD85 atlas outside the work perimeter.
for g in atlas['ground']:
    kind = g['kind']
    if kind == 'steps':
        positions_by_material[kind].extend(g['positions'])
        continue
    for source_triangle in np.array(g['positions']).reshape(-1, 3, 3):
        if source_triangle[:, 0].max() < 109 or source_triangle[:, 0].min() > 140 or source_triangle[:, 2].max() < 31 or (source_triangle[:, 2].min() > 54):
            positions_by_material[kind].extend(source_triangle.ravel().tolist())
            continue
        p = Polygon(source_triangle[:, [0, 2]])
        if not p.is_valid or p.area < 1e-08:
            continue
        if not terrace.intersects(p):
            positions_by_material[kind].extend(source_triangle.ravel().tolist())
            continue
        if terrace.covers(p):
            continue
        cc = np.linalg.solve(np.stack([source_triangle[:, 0], source_triangle[:, 2], np.ones(3)], axis=1), source_triangle[:, 1])
        emit(kind, p.difference(terrace), lambda x, z: cc @ [x, z, 1])

def material_fragments(idx, area, is_terrace):
    p = footprints[idx].intersection(area)
    if p.area < 1e-08:
        return []
    if idx < source_count and is_terrace:
        p = p.difference(old_terrace)
    return material_pieces(p, kinds[idx], is_terrace)
for (region, area, is_terrace) in [('13', terrace, True), ('56', parking, False)]:
    candidates = tree.query(area, predicate='intersects')
    groups = defaultdict(list)
    for i in candidates:
        if not is_terrace and i >= source_count:
            continue
        for (kind, q) in material_fragments(i, area, is_terrace):
            groups[kind].extend(polygon_parts(q))
    step = 2
    for (kind, pieces) in groups.items():
        material = shapely.union_all(pieces, grid_size=1e-06)
        for contour in polygon_parts(material):
            (x0, z0, x1, z1) = contour.bounds
            for x in range(step * floor(x0 / step), ceil(x1), step):
                for z in range(step * floor(z0 / step), ceil(z1), step):
                    cell = contour.intersection(box(x, z, x + step, z + step))
                    if cell.is_empty or cell.area < 1e-08:
                        continue
                    lower = Polygon([(x, z), (x + step, z), (x, z + step)])

                    def surface_height(u, v):
                        blend = scale((u, v), area)
                        meas = source_height(u, v)
                        if meas is None:
                            j = tree.nearest(Point(u, v))
                            meas = plane_height(j, (u, v))
                        return blend * interpolated_height(u, v) + (1 - blend) * meas
                    for part in [cell.intersection(lower), cell.difference(lower)]:
                        emit(kind, part, surface_height)
                    patch_cells[kind] += 1
    # Only remove underlying source triangles outside the original BUILD85 masks.
    cut = area.difference(old_terrace) if is_terrace else area
    for (seq, g) in enumerate(polygon_parts(cut)):
        pts = xz(g)
        atlas['regions'].append({'id': 'BUILD129-' + region + '-' + str(seq), 'p': np.round(pts, 7).tolist(), 'bounds': list(g.bounds)})
atlas['ground'] = [{'kind': k, 'positions': v} for (k, v) in positions_by_material.items()]
output.mkdir(parents=True, exist_ok=True)
(output / 'repair85.json').write_text(json.dumps(atlas, separators=(',', ':'), ensure_ascii=False))
print(patch_cells, {g['kind']: len(g['positions']) // 9 for g in atlas['ground']})
