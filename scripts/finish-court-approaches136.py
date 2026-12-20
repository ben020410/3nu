"""Join mapped paths and stair landings to the paving of their receiving courtyard.

Split only existing triangles, on their own height planes. The left and right
intersections mark where the surrounding court already meets the incoming path.
The original stair flight and navigation line keep their geometry.
"""
import argparse
import importlib.util
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, MultiPoint, Point, Polygon
from shapely.ops import substring, unary_union

from surface_owners136 import reassign_surface_owners

here = Path(__file__).resolve().parent
module = importlib.util.spec_from_file_location('east135', here/'rebuild-east-ground135.py')
east = importlib.util.module_from_spec(module)
module.loader.exec_module(east)
ground = east.ground


def approach_rules(road, spec, roads):
    tip = spec['endpoint']
    points = road['p'] if tip == road['p'][0] else road['p'][::-1]
    if points[0] != tip:
        raise ValueError(f"Unmatched endpoint {tip}")
    line = LineString(points)
    width = road['width']
    end = np.array(tip)
    inward = np.array(line.interpolate(.05).coords[0]) - end
    inward /= np.linalg.norm(inward)
    across = np.array([-inward[1], inward[0]])
    # The paint silhouette in the brick court came from a pedestrian street
    # historically classified as a road. Keep the narrower joining walks there.
    apron_width = width / 2 + .13
    far = end - inward * apron_width * 1.5
    cap = Polygon([end+across*apron_width, end-across*apron_width,
                   far-across*apron_width, far+across*apron_width])
    if road['kind']=='pedestrian':
        # Two pedestrian streets and a narrower stair meet in the brick court.
        # The mouths own their full widths and share a single bevelled junction.
        cores=[]
        mouths=[]
        for arm in [road]+[r for r in roads if r is not road and tip in r['p']]:
            vertices=arm['p'] if arm['p'][0]==tip else arm['p'][::-1]
            if vertices[0]!=tip:
                raise ValueError('Unexpected interior junction')
            direction=np.array(vertices[1])-end
            direction/=np.linalg.norm(direction)
            side=np.array([-direction[1],direction[0]])*arm['width']/2
            street=LineString(vertices)
            station=min(3.5,street.length/2)
            cross=end+direction*station
            mouths.extend([cross+side,cross-side])
            cores.append(substring(street,station,street.length).buffer(arm['width']/2,cap_style='flat'))
        junction=Point(end).buffer(max(np.linalg.norm(pt-end) for pt in mouths)+.05)
        through=[east.walk.carriageway(r) for r in roads
                 if r['category']=='road' and r['kind']!='pedestrian' and len(r['p'])>1
                 and any(np.linalg.norm(end-np.asarray(q))<40 for q in r['p'])]
        cap=junction.difference(unary_union(cores+[MultiPoint(mouths).convex_hull]+through))
    if spec.get('entireFlatInset'):
        # A single disconnected strip is entirely inside the continuous apron.
        # Only its walk finish changes; adjoining steps keep their own material.
        cap=line.buffer(apron_width,quad_segs=24)
    if not spec.get('entireFlatInset') and spec['finish']=='court' and max(spec['left'],spec['right']) > 0:
        # Follow bends up to the first change of the actual flanking finish.
        # Move the cross-section to those two edges separately at oblique joins.
        length = min(line.length, max(spec['left'],spec['right'])+.12)
        def flank(station, sign):
            station=min(line.length,station)
            portion=substring(line,0,min(line.length,max(.001,station)))
            samples=np.array(portion.coords)
            path=[]
            for i,point in enumerate(samples):
                delta=samples[min(i+1,len(samples)-1)]-samples[max(i-1,0)]
                delta/=np.linalg.norm(delta)
                path.append(point+np.array([-delta[1],delta[0]])*sign*apron_width)
            return path
        left=flank(min(length,spec['left']+.12),1)
        right=flank(min(length,spec['right']+.12),-1)
        runway=Polygon(left+right[::-1]).buffer(0)
        cap=cap.union(runway)
    label=road['id']+'@'+','.join(map(str,tip))
    return (label,{'path','steps'}|({'road'} if road['kind']=='pedestrian' else set()),spec['receiver'],cap)


def build(data, out, plan):
    if out.exists() and any(out.iterdir()):
        raise ValueError('Use an empty output directory')
    out.mkdir(exist_ok=True,parents=True)
    meta=ground.read(data/'ground.json')
    if 'courtApproaches136' in meta:
        raise ValueError('Court approaches already applied')
    nav=ground.read(data/'walk.json')
    roads=nav['roads']
    rules=[]
    for spec in ground.read(plan)['approaches']:
        road=next(r for r in roads if r['id']==spec['id'] and spec['endpoint'] in (r['p'][0],r['p'][-1]))
        rules.append(approach_rules(road,spec,roads))
    regular=ground.split_ground(data,out,meta,rules)
    repair=ground.read(data/'repair85.json')
    stair_rules=[(key,kinds,'arts-brick84' if dest=='brick84' else dest,shape) for key,kinds,dest,shape in rules]
    stair=east.repair_stair_materials(repair,stair_rules)
    owner_count=reassign_surface_owners(nav,rules,'court136')
    meta['courtApproaches136']={'ground':regular,'landings':stair,'ownerPolygons':owner_count}
    ground.save(out/'walk.json',nav)
    ground.save(out/'ground.json',meta)
    ground.save(out/'repair85.json',repair)
    for row in regular+stair:
        print(row['id'],row['source'],row['target'],row['squareMetres'])


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--data',type=Path,required=True)
    cli.add_argument('--out',type=Path,required=True)
    cli.add_argument('--plan',type=Path,default=here.parent/'source-data/court-approaches136.json')
    a=cli.parse_args()
    build(a.data,a.out,a.plan)
