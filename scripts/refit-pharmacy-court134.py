"""Repartition the narrow section of the existing No. 21 forecourt beside the stair crossing."""
import argparse
import importlib.util
from pathlib import Path
from shapely.geometry import Polygon

spec = importlib.util.spec_from_file_location('ground132', Path(__file__).with_name('rebuild-pedestrian-grounds132.py'))
ground = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ground)

def build(data, out):
    nav = ground.read(data / 'walk.json')
    meta = ground.read(data / 'ground.json')
    if 'pharmacyCourt134' in meta or out.resolve() == data.resolve() or out.exists() and any(out.iterdir()):
        raise ValueError('Use an unmodified input and empty output directory')
    court = next(s for s in nav['surfaces'] if s.get('id') == 'landuse31-pharmacy-21-forecourt-3-edge32-0')
    driveway = next(r for r in nav['roads'] if r['id'] == '457001557')
    west, east = driveway['p'][1:3]
    # Keep both mapped ends on the facade. Close the near end at a right angle
    # to the building frontage, all the way to the existing road edge.
    near, far = court['outer'][0], court['outer'][-1]
    dx, dz = far[0] - near[0], far[1] - near[1]
    rx, rz = east[0] - west[0], east[1] - west[1]
    def road_crossing(pt):
        t = ((pt[0] - west[0]) * dx + (pt[1] - west[1]) * dz) / (rx * dx + rz * dz)
        return (west[0] + t * rx, west[1] + t * rz)
    mask = Polygon([near, far, court['outer'][-2], road_crossing(far), road_crossing(near)])
    # The source mask extends into the carriageway to avoid even thin seams.
    # Only grass in the passage between the actual paved surfaces changes.
    assert mask.is_valid and 150 < mask.area < 480
    out.mkdir(parents=True, exist_ok=True)
    changes = ground.split_ground(data, out, meta, [('pharmacy-21-forecourt', {'grass'}, 'plaza', mask)])
    meta['pharmacyCourt134'] = changes
    ground.save(out / 'ground.json', meta)
    print(changes)

if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--data', type=Path, required=True)
    cli.add_argument('--out', type=Path, required=True)
    args = cli.parse_args()
    build(args.data, args.out)
