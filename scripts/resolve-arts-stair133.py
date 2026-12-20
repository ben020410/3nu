"""Close the paved landing at the mapped stair beside Arts Building 54."""
import argparse
import importlib.util
import json
from pathlib import Path

from shapely.geometry import LineString
from shapely.ops import substring

spec=importlib.util.spec_from_file_location('joins133',Path(__file__).with_name('resolve-pedestrian-joins133.py'))
joins=importlib.util.module_from_spec(spec)
spec.loader.exec_module(joins)
ground=joins.ground


def build(data,out):
    if out.resolve()==data.resolve() or out.exists() and any(out.iterdir()):
        raise ValueError('Use an empty output directory')
    nav=ground.read(data/'walk.json')
    roads={r['id']:r for r in nav['roads']}
    stair=roads['456522811']
    assert stair['p'][-1]==roads['456522812']['p'][0]==roads['1214721599']['p'][0]
    line=LineString(stair['p'])
    # Stair 456522811 and both pedestrian streets share the same node. The
    # beveled apron between the end of their built strips belongs to the path.
    landing=substring(line,line.length-5,line.length).buffer(stair['width']/2,cap_style='flat')
    rule=[('arts-54-stair-landing',{'road','grass','planting','brick84','arts-brick84'},'path',landing)]
    meta=ground.read(data/'ground.json')
    if 'artsStairLanding133' in meta:raise ValueError('Already applied')
    out.mkdir(parents=True,exist_ok=True)
    cuts=ground.split_ground(data,out,meta,rule)
    repair=ground.read(data/'repair85.json')
    stair_cuts=joins.cut_stair_aprons(repair,rule)
    ground.save(out/'repair85.json',repair)
    meta['artsStairLanding133']={'ground':cuts,'stairAprons':stair_cuts}
    ground.save(out/'ground.json',meta)
    print(json.dumps(meta['artsStairLanding133'],indent=2))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data',type=Path,required=True)
    parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args()
    build(args.data,args.out)
