"""End the existing dining-court stair surface at its two mapped landings."""
from pathlib import Path
import argparse
import importlib.util
import numpy as np
from shapely.geometry import Polygon

def run(data, output):
    if output.exists() and any(output.iterdir()):
        raise ValueError('Choose an empty output directory.')
    output.mkdir(exist_ok=True, parents=True)
    spec = importlib.util.spec_from_file_location('paving', Path(__file__).with_name('rebuild-pedestrian-grounds132.py'))
    paving = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(paving)
    roads = paving.read(data/'walk.json')['roads']
    stair = next(r for r in roads if r['id'] == '1544714448')
    ends = np.asarray(stair['p'])
    rules = []
    for i, next_id in enumerate(['1544714464','1544714449']):
        tip = ends[i]
        approach = next(r for r in roads if r['id'] == next_id)
        assert tip.tolist() in approach['p']
        d = tip - ends[1 - i]
        d /= np.linalg.norm(d)
        radius = stair['width']/2 + .05
        across = np.array([-d[1], d[0]])*radius
        left, right = tip + across, tip - across
        cap = Polygon((left, right, right + d*radius, left + d*radius))
        rules.append((next_id, {'steps'}, 'plaza', cap))
    meta = paving.read(data/'ground.json')
    cuts = paving.split_ground(data, output, meta, rules)
    assert len(cuts) == 2 and all(1.7 < c['squareMetres'] < 2.0 for c in cuts)
    meta['diningStair135'] = cuts
    paving.save(output/'ground.json', meta)
    print(cuts)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    run(args.data, args.out)
