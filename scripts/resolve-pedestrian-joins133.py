"""Recut the source terrain at mapped pedestrian streets incorrectly surfaced as driveways.

Apply after BUILD132. The input is the current dist/data directory; --out is empty.
Each triangle is split on its existing height plane. Road centre/width and routing
remain available for navigation. The listed widths are model widths, not surveys.
"""
import argparse
import importlib.util
import json
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union, substring

spec=importlib.util.spec_from_file_location('ground132',Path(__file__).with_name('rebuild-pedestrian-grounds132.py'))
ground=importlib.util.module_from_spec(spec)
spec.loader.exec_module(ground)

from pedestrian_ownership133 import pedestrian_surface

COURT_DRIVES={'456534589','456534590'}

def carriageway(road):
    # Match the swept design widths of compile-roads32, including local tapers.
    line=LineString(road['p'])
    profile=road.get('widthProfile32')
    if not profile:
        return line.buffer(road['width']/2,quad_segs=8)
    # A profile can contain only the two end widths of a winding road.
    # Sample the actual centreline vertices too, so its swept area follows
    # the bend rather than the straight chord between those endpoints.
    points=np.asarray(road['p'])
    stations=np.r_[0,np.cumsum(np.linalg.norm(np.diff(points,axis=0),axis=1))]
    weights=np.asarray(profile)
    stations=np.unique(np.r_[stations,weights[:,0]])
    widths=np.interp(stations,weights[:,0],weights[:,1])
    discs=[line.interpolate(s).buffer(w/2,quad_segs=8) for s,w in zip(stations,widths)]
    return unary_union([disc.union(other).convex_hull for disc,other in zip(discs,discs[1:])] or discs)

def rules(data):
    nav=ground.read(data/'walk.json')
    roads=[r for r in nav['roads'] if r.get('layer')=='0:no:no' and r['category']=='road' and len(r['p'])>1]
    geometries={id(r):carriageway(r) for r in roads}
    def occupied(keep):
        return unary_union([geometries[id(r)] for r in roads if keep(r)])
    vehicle_area=occupied(lambda r:r['kind']!='pedestrian')
    result=[]
    for r in roads:
        if not pedestrian_surface(r):continue
        # A through lane keeps both of its edges. At a dead-end service road the
        # half-disc beyond the last node is not the boundary of the lane.
        body=geometries[id(r)].buffer(.035).difference(vehicle_area)
        result.append((r['id'],{'road'},'path',body))
    # Use the boundary that already owns the rest of this courtyard in Brick84.
    import re
    source=(data.parent/'brick84.js').read_text()
    match=re.search(r'const polygon=(\[\[.*?\]\]);', source)
    if not match: raise ValueError('Missing Brick84 courtyard perimeter')
    court=Polygon(json.loads(match[1]))
    private_drive=occupied(lambda r:r['id'] in COURT_DRIVES)
    through_road=occupied(lambda r:r['id'] not in COURT_DRIVES and r['kind']!='pedestrian')
    shared=private_drive.buffer(.035).intersection(court).difference(through_road)
    # Way 456922927 continues across the apron along a short shared-access
    # segment to the 460872138 stair-side approach. All three nodes coincide;
    # do not extend a hypothetical path across the unconnected brick plaza.
    foot=next(r for r in nav['roads'] if r['id']=='456922927')
    shared_drive=next(r for r in roads if r['id']=='456534589')
    stair=next(r for r in nav['roads'] if r['id']=='460872138')
    assert foot['p'][0]==shared_drive['p'][0] and stair['p'][0]==shared_drive['p'][1]
    end=LineString(stair['p']).interpolate(4)
    width=foot['width']
    stem=LineString([*reversed(foot['p']),shared_drive['p'][1]]).buffer(width/2,quad_segs=8)
    taper=Point(shared_drive['p'][1]).buffer(width/2,quad_segs=8).union(
        end.buffer(stair['width']/2,quad_segs=8)).convex_hull
    result.append(('arts-footway-to-stair',{'road'},'path',stem.union(taper).intersection(shared)))
    # Building 50 has two mapped entrances. Their original BUILD132 strips
    # stopped at the old asphalt; inside a shared courtyard neither should turn
    # into a loose white stub. Keep their existing directions and connect to
    # the same service alignment, including its raised stair-apron sectors.
    shared_line=LineString(shared_drive['p'])
    door_sources={'road','grass','brick84','arts-brick84'}
    for label,door,old_end in [('north',(49.926,430.252),(57.55,429.53)),
                              ('south',(49.131,414.289),(52.46,409.74))]:
        station=shared_line.project(Point(old_end))
        join=shared_line.interpolate(station)
        link=LineString([door,old_end,join.coords[0]]).buffer(1.25,cap_style='flat')
        result.append(('arts-50-'+label+'-door',door_sources,'path',link))
        # Use the actual centreline around the corner; stop at the brick boundary
        # if the service road carries on in asphalt outside the courtyard.
        segment=substring(shared_line,shared_line.project(Point(stair['p'][0])),station)
        corridor=segment.buffer(1.25,quad_segs=8).intersection(court)
        result.append(('arts-50-'+label+'-apron',{'road','brick84','arts-brick84'},'path',corridor))
    short_stair=next(r for r in nav['roads'] if r['id']=='456522809')
    stair_run=LineString(short_stair['p']).buffer(short_stair['width']/2,cap_style='flat')
    result.append(('arts-stair-foot',door_sources,'path',stair_run.intersection(court).difference(through_road)))
    result.append(('arts-shared-court',{'road'},'brick84',shared))
    # The residential branch terminates at the top of the short mapped stair.
    # Its round cap protrudes into the stair and the brick on either side.
    for label,road_id,link_id in [('arts-stair','456534592','456522809'),
                                   ('arts-service-mouth','168003065','456522812')]:
        branch=next(r for r in roads if r['id']==road_id)
        tip,inside=np.array(branch['p'][:2]);along=inside-tip;along=along/np.linalg.norm(along)
        cross=np.array([-along[1],along[0]])*(branch['width']/2+.08)
        reach=tip-along*(branch['width']/2+.08)
        cap=Polygon([tip+cross,reach+cross,reach-cross,tip-cross])
        link=next(r for r in nav['roads'] if r['id']==link_id)
        assert np.linalg.norm(tip-np.array(link['p'][-1]))<.01
        link_area=LineString(link['p']).buffer(link['width']/2,cap_style='flat')
        result.extend([(label+'-landing',{'road'},'path',cap.intersection(link_area)),
                       (label+'-shoulders',{'road'},'brick84',cap.difference(link_area))])
    # Some earlier junction triangles extend beyond the original centreline
    # sweeps, e.g. (78.55,444.40) and (85.40,440.96). Keep the through-road
    # envelope and return only residual corners within this court to its paving.
    result.append(('arts-junction-wings',{'road'},'brick84',court.difference(through_road.buffer(.012))))
    return result

def cut_stair_aprons(repair,cuts):
    # BUILD132 replaces the raw triangles around stairs with surveyed walkable
    # treads and aprons. Recut their own road faces, retaining the original y,
    # area/tile ownership and all vertical risers for collision and rendering.
    meshes=repair['steps132']['meshes']
    rows=[]
    for i,m in enumerate(meshes):
        if m['kind'] not in {'road','grass','brick84','arts-brick84'} or m['risers']:continue
        xyz=np.asarray(m['v'],dtype=float).reshape(-1,3)/100000
        ix=np.asarray(m['ix'],dtype=int).reshape(-1,3)
        rows.append([{'x':i,'z':0,'kind':m['kind']},xyz,ix])
    originals=len(rows)
    report,added=ground.cut_rows(rows,cuts)
    for i,(info,positions,indices) in enumerate(rows):
        owner=meshes[info['x']]
        if i<originals and indices.size==len(owner['ix']):continue
        if not indices.size and not added.get(i) and i>=originals:continue
        if added.get(i):
            vv,new_ix=np.unique(np.rint(np.asarray(added[i])*100000).astype('int64'),axis=0,return_inverse=True)
            indices=np.vstack([indices,new_ix.reshape(-1,3)+len(positions)])
            vertices=np.vstack([np.rint(positions*100000).astype('int64'),vv]).ravel().tolist()
        else:
            vertices=owner['v']
        if i<originals:
            owner.update(v=vertices,ix=indices.ravel().tolist())
        else:
            m=dict(owner,v=vertices,ix=indices.ravel().tolist(),kind=info['kind'])
            if m['kind']=='brick84':m['kind']='arts-brick84'
            meshes.append(m)
    return report

def build(data,out):
    if out.resolve()==data.resolve() or out.exists() and any(out.iterdir()):
        raise ValueError('Use an empty output directory')
    meta=ground.read(data/'ground.json')
    if 'pedestrianJoins133' in meta: raise ValueError('Already applied')
    out.mkdir(parents=True,exist_ok=True)
    boundaries=rules(data)
    cuts=ground.split_ground(data,out,meta,boundaries)
    repair=ground.read(data/'repair85.json')
    stair_cuts=cut_stair_aprons(repair,boundaries)
    ground.save(out/'repair85.json',repair)
    meta['pedestrianJoins133']={'ground':cuts,'stairAprons':stair_cuts}
    ground.save(out/'ground.json',meta)
    print(json.dumps(meta['pedestrianJoins133'],ensure_ascii=False,indent=2))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data',type=Path,required=True)
    parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args()
    build(args.data,args.out)
