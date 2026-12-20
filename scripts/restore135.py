"""Reconcile reviewed ground-level streets with the previous courtyard partitions."""
import argparse, collections, importlib.util, json, math
from pathlib import Path
import numpy as np
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union

# Independent OSM surface or zebra tagging, or a strip flanked on both ends
# by the same visible carriageway on this particular through street.
ASPHALT={'435329617','457001557','435329625','456540217'}
MARKED_ROAD='167661223'
THROUGH_SEGMENTS={'167985255','386814647','93420617','456487333'}
def load_script(name,path):
 spec=importlib.util.spec_from_file_location(name,path);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
def cut_stair_aprons(ground,repair,cuts):
    # BUILD132 replaces the raw triangles around stairs with surveyed walkable
    # treads and aprons. Recut their own road faces, retaining the original y,
    # area/tile ownership and all vertical risers for collision and rendering.
    meshes=repair['steps132']['meshes']
    rows=[]
    for i,m in enumerate(meshes):
        if m['kind'] not in {'road','plaza'} or m['risers']:continue
        xyz=np.asarray(m['v'],dtype=float).reshape(-1,3)/100000
        ix=np.asarray(m['ix'],dtype=int).reshape(-1,3)
        rows.append([{'x':i,'z':0,'kind':m['kind']},xyz,ix])
    originals=len(rows)
    report,added=ground.cut_rows(rows,cuts)
    for i,(info,positions,indices) in enumerate(rows):
        owner=meshes[info['x']]
        if i<originals and indices.size==len(owner['ix']) and not added.get(i):continue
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
            meshes.append(m)
    return report

def run(data,out,scripts):
 ground=load_script('rebuild132',scripts/'rebuild-pedestrian-grounds132.py')
 nav=ground.read(data/'walk.json');meta=ground.read(data/'ground.json')
 if 'motorCourts135' in meta:raise ValueError('Street courtyard cuts have already been applied')
 roads={r['id']:r for r in nav['roads'] if r['category']=='road'};allroads={r['id']:r for r in nav['roads']}; osm=ground.ways_at(data)
 areas=collections.defaultdict(set);motor=ASPHALT|THROUGH_SEGMENTS|{MARKED_ROAD}
 for decision in nav['internal34']['roadVisualOwnership']:
  if decision['roadId'] in motor:areas[decision['roadId']].add(decision['areaId'])
 # Preserve earlier architectural steps, elevated passages, car park boundaries,
 # protected building footprints and forecourt paving outside the drive.
 surfaces=nav['surfaces'];masks={}
 for rid,area_names in areas.items():
  r=roads[rid]; tags=osm[rid][1]
  if rid in ASPHALT:assert tags['surface']=='asphalt'
  assert r['layer']=='0:no:no' and r['kind'] in ('service','residential')
  owned=[Polygon(s['outer'],s.get('holes',[])) for s in surfaces if s.get('internal34') and s['kind']=='plaza' and any(s['id'].endswith('-'+a) for a in area_names)]
  line=LineString(r['p'])
  widths={w for _,w in r.get('widthProfile32',[])} or {r['width']}
  if len(widths)!=1:raise ValueError('Reviewed carriageway width changed at '+rid)
  mask=unary_union(owned).buffer(.001).intersection(line.buffer(r['width']/2,cap_style='flat',join_style='round'))
  if mask.is_empty:raise ValueError('Road lost its old courtyard faces: '+rid)
  masks[rid]=mask
 # Build the six bars through the 751-dong junction into the same faces as the
 # pavement, using the single-carriageway width and the existing ground atlas.
 crossing=allroads['1544714451'];ctags=osm[crossing['id']][1];assert ctags.get('footway')=='crossing' and ctags.get('crossing:markings')=='zebra'
 l=LineString(roads[MARKED_ROAD]['p']);p=Point(crossing['p'][1]);station=l.project(p);assert p.distance(l)<.02
 a,b=np.array(crossing['p'][0]),np.array(crossing['p'][-1]);direction=(b-a)/np.linalg.norm(b-a)
 left=l.interpolate(station-.3);right=l.interpolate(station+.3);along=np.array(right.coords[0])-left.coords[0];along/=np.linalg.norm(along)
 cross=load_script('cross129',scripts/'rebuild-campus-crossings129.py');bars,_=cross.rectangles(dict(asphaltCenter=list(p.coords)[0],axis=direction,roadAxis=along,width=6,footwidth=crossing['width'],ends=crossing['p'][::len(crossing['p'])-1]))
 rules=[]
 for i,bar in enumerate(bars):
  patch=Polygon(bar).intersection(masks[MARKED_ROAD]);rules.append(('751-zebra-'+str(i+1),{'plaza','road'},'parkingLine41',patch))
 for rid,mask in masks.items():rules.append(('through-road-'+rid,{'plaza'},'road',mask))
 out.mkdir(parents=True,exist_ok=True)
 cuts=ground.split_ground(data,out,meta,rules);meta['motorCourts135']=dict(source='BUILD34 visual courtyard fragments, OSM road surface / marked crossing / preserved adjacent carriageway',cuts=cuts)
 repair=ground.read(data/'repair85.json');meta['motorCourts135']['stepApproachCuts']=cut_stair_aprons(ground,repair,rules);ground.save(out/'repair85.json',repair)
 ground.save(out/'ground.json',meta)
 print(json.dumps(cuts,ensure_ascii=False))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--data',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--scripts',type=Path,required=True);a=p.parse_args();run(a.data,a.out,a.scripts)
