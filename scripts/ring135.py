"""Connect modeled sidewalk approaches to the actual edges of the four-lane ring.
All changes use existing sidewalk and explicitly marked crossing ways. Maintains
the registered centers of vehicle lanes and the existing per-face ground heights.
"""
import argparse,collections, json, math,xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np
from shapely.geometry import Point,Polygon,LineString,MultiPoint
from shapely.ops import nearest_points,unary_union,substring
from shapely.strtree import STRtree
from restore135 import load_script
RING_IDS=['1544364807','1544364816','1544364784','1544714442','1544778666']
DRIVE_IDS=['1544364806','1544364820']
def run(data,out,scripts):
 ground=load_script('g132',scripts/'rebuild-pedestrian-grounds132.py');cross=load_script('c129',scripts/'rebuild-campus-crossings129.py')
 nav=ground.read(data/'walk.json');meta=ground.read(data/'ground.json')
 if 'curbCrossings135' in meta:raise ValueError('Already applied')
 ring=LineString(nav['ring33']['route']);half=nav['ring33']['carriageway']/2
 roadlist=nav['roads'];by={r['id']:r for r in roadlist};ways=ground.ways_at(data)
 osm=ET.parse(data/'source.osm');nids={w.get('id'):[n.get('ref') for n in w.findall('nd')] for w in osm.iter('way')};nodes={n.get('id'):{t.get('k'):t.get('v') for t in n.findall('tag')} for n in osm.iter('node')}
 build=ground.read(data/'campus.json');structures=unary_union([Polygon(b['p'],b.get('holes',[])) for b in build['buildings'] if len(b['p'])>2])
 near=collections.defaultdict(list)
 for r in roadlist:
  if r['id'] in nids:
   for node in nids[r['id']]:near[node].append(r['id'])
 def closest(v):
  q=Point(v);foot=ring.interpolate(ring.project(q));return np.array(foot.coords[0])
 def curb(v,clear):
  x=np.array(v);f=closest(x);delta=x-f;d=np.linalg.norm(delta)
  if d>.001 and d<clear:return f+delta*(clear/d)
  return x
 # Proposals are constrained to the vicinity of the actual crossing pair.
 # The 12-metre taper merges back into the previously modeled footway.
 sites={};seeds=[];selected=set()
 for ident in RING_IDS+DRIVE_IDS:
  if ways[ident][1].get('crossing:markings')!='zebra':continue
  ns=nids[ident];p=by[ident]['p'];cn=[n for n in ns if nodes[n].get('highway')=='crossing']
  if len(cn)!=1 or nodes[cn[0]].get('traffic_calming')in('table','hump') or nodes[cn[0]].get('crossing:island')=='yes':continue
  side=[next((i for i in near[n] if i!=ident and ways[i][1].get('footway')=='sidewalk'),None) for n in [ns[0],ns[-1]]]
  if None in side:continue
  selected.update(side);mid=np.array(p[ns.index(cn[0])]);motor=[i for i in near[cn[0]] if by[i]['category']=='road'];primary=next((i for i in motor if i in nav['ring33']['orderedIds']),motor[0])
  for end,i in zip([p[0],p[-1]],side):seeds.append(np.array(end))
  sites[ident]=(side,mid,primary)
 seeds=np.asarray(seeds);newpaths={};pairs=[];new_end_at={};clear=half+1.5
 def move(v):
  d=np.linalg.norm(seeds-v,axis=1).min();alpha=np.clip((25-d)/12,0,1)
  return v+(curb(v,clear)-v)*alpha
 pedestrianShapes=[];oldPedestrian=[];protectedRoads=[ring.buffer(half,join_style='round')]
 for i in sorted(selected):
  r=by[i];line=LineString(r['p']);prev=np.array(r['p']);newPts=[];oldPts=[]
  for a,b in zip(prev,prev[1:]):
   # Subdivide long sidewalk legs only where the curb alignment changes.
   dist=np.linalg.norm(b-a);units=max(1,int(np.ceil(dist/2)))
   for t in np.arange(units)/units:
    v=a+(b-a)*t;oldPts.append(v);newPts.append(move(v))
  oldPts.append(prev[-1]);newPts.append(move(prev[-1]))
  newpaths[i]=(np.array(oldPts),np.array(newPts))
  for v in prev:new_end_at[tuple(v)]=move(v)
  radius=r['width']/2
  oldPedestrian.append(line.buffer(radius,cap_style='flat',join_style='round'))
  changed=LineString(newPts).buffer(radius,cap_style='flat',join_style='round')
  pedestrianShapes.append(changed)
 # Only the portions where both geometries differ are switched. Protect all other
 # vehicle ways at branch intersections and existing building footprints.
 for r in roadlist:
  if r['category']=='road' and r.get('layer')=='0:no:no' and r['kind']!='pedestrian' and r['id'] not in nav['ring33']['orderedIds'] and len(r['p'])>1:
   z=LineString(r['p']).buffer(r['width']/2,cap_style='flat',join_style='round')
   if any(z.distance(Point(s))<30 for s in seeds):protectedRoads.append(z)
 carriageway=unary_union(protectedRoads)
 ped=unary_union(pedestrianShapes).difference(carriageway).difference(structures)
 old=unary_union(oldPedestrian);zone=unary_union([Point(v).buffer(26) for v in seeds])
 ped=ped.intersection(zone);newby={};envelopes=[];bars=[];crossPaths=[]
 for ident,(side,mid,road_id) in sites.items():
  r=by[ident];motor=LineString(by[road_id]['p']);width=by[road_id]['width']
  left,right=[move(np.array(r['p'][k])) for k in [0,-1]]
  if ident in DRIVE_IDS:
   # A side-road crossing runs parallel to the main ring. Its stripe belongs
   # to that branch, so intersect its axis at the curb instead of in a ring lane.
   f=Point(mid);q=motor.intersection(ring.buffer(clear).boundary)
   options=[g for g in getattr(q,'geoms',[q]) if g.geom_type=='Point']
   center=np.array(min(options,key=lambda p:p.distance(f)).coords[0])
   if np.linalg.norm(center-mid)>5:raise ValueError('Crossing shifts outside curb')
  else:
   center=np.asarray(closest(mid));motor=ring;width=15
  station=motor.project(Point(center));along=np.array(motor.interpolate(station+.5).coords[0])-motor.interpolate(station-.5).coords[0];along/=np.linalg.norm(along)
  axis=right-left;axis/=np.linalg.norm(axis)
  if abs(along@axis)>.48:raise ValueError('Oblique lane or wrong branch')
  # Use the line through the physical OSM-road intersection; projected end
  # heights are resolved by the original terrain when a walker follows it.
  new_line=np.array([left,center,right])
  old_line=np.array(r['p'])
  if len(old_line)!=3:raise ValueError('Review geometry changed')
  newpaths[ident]=(old_line,new_line);crossPaths.append(LineString(new_line).buffer(r['width']/2,cap_style='flat'))
  # A crossing and a sidewalk can both end at the same OSM node.
  # Build their common corner from their two end sections. Flat ends alone
  # leave an unowned wedge at bends, even at the actual pedestrian node.
  for end,adjacent,leg in [(left,side[0],center),(right,side[1],center)]:
   previous,revised=newpaths[adjacent]
   idx=int(np.linalg.norm(revised-end,axis=1).argmin())
   if np.linalg.norm(revised[idx]-end)>.01:raise ValueError('Detached sidewalk')
   vv=[]
   for q,w in [(leg,r['width'])]+[(revised[k],by[adjacent]['width']) for k in [idx-1,idx+1] if 0<=k<len(revised)]:
    axis_to=q-end;d=np.linalg.norm(axis_to)
    if d<.0001:continue
    u=axis_to/d;normal=np.array([-u[1],u[0]])*w/2
    # Put recurring triangulation vertices on the interior of the junction.
    vv.extend([end+u*.06+normal,end+u*.06-normal,end-u*.015+normal,end-u*.015-normal])
   corner=MultiPoint(vv).convex_hull
   if corner.geom_type=='Polygon':crossPaths.append(corner)
  for p,v in zip(old_line,new_line):new_end_at[tuple(p)]=v
  ps,env=cross.rectangles(dict(asphaltCenter=center,axis=axis,roadAxis=along,width=width,footwidth=r['width'],ends=[left,right]))
  envelopes.append(env)
  for j,bar in enumerate(ps):
   geom=Polygon(bar)
   if ident in DRIVE_IDS:geom=geom.difference(protectedRoads[0])
   bars.append((ident+'-stripe-'+str(j),{'road'},'parkingLine41',geom))
  newby[ident]=dict(ends=[left.tolist(),right.tolist()],center=center.tolist(),length=LineString(new_line).length,rawCenter=mid.tolist(),side=side,carriageway=road_id)
 # New walks reach the crosswalk from each side, outside the continuous body
 # of the carriageway. Keep the nominal width of both street and sidewalk.
 crossingApproaches=unary_union(crossPaths).difference(carriageway).difference(structures)
 rules=[*bars,('mapped-sidewalk-approaches',{'grass','soil','planting'},'path',ped.union(crossingApproaches))]
 # Retain existing park/plaza paving. Old path ownership is only withdrawn if
 # moving the center left a full stranded spur, not on unrelated footpaths.
 otherPaths=[LineString(r['p']).buffer(r['width']/2,cap_style='flat') for r in roadlist if r['category']=='path' and r['id'] not in newpaths and len(r['p'])>1 and LineString(r['p']).distance(zone)<2]
 obsolete=old.intersection(zone).difference(ped.union(crossingApproaches)).difference(unary_union(otherPaths)).difference(carriageway)
 rules.append(('retired-sidewalk-shoulders',{'path'},'grass',obsolete))
 # Reposition the original graph nodes on the same linear reference; shared
 # nodes remain shared. Road intersections stay on their original carriageway.
 segments=[];dest=[];tags=[]
 for i,(oldpts,newpts) in newpaths.items():
  for a,b,c,d in zip(oldpts,oldpts[1:],newpts,newpts[1:]):
   if np.linalg.norm(a-c)+np.linalg.norm(b-d)<.001:continue
   segments.append(LineString([a,b]));dest.append((a,b,c,d));tags.append(i)
  by[i]['p']=np.round(newpts,5).tolist()
 tree=STRtree(segments);moved=0;anchors=set(nav['anchors'].values())
 for j,p in enumerate(nav['points']):
  v=np.array(p[:2]);key=tuple(v);q=Point(v)
  if key in new_end_at:to=new_end_at[key]
  else:
   hits=tree.query(q.buffer(.025));close=[idx for idx in hits if segments[idx].distance(q)<.012]
   if not close:continue
   idx=min(close,key=lambda k:segments[k].distance(q));a,b,c,d=dest[idx];u=b-a
   t=np.clip((v-a)@u/(u@u),0,1);to=c+t*(d-c)
  if np.linalg.norm(to-v)<.001:continue
  if j in anchors:
   # The automation research institute's existing arrival is 0.66m from
   # the aligned sidewalk center, on the continuous finished sidewalk.
   if j==14103 and np.linalg.norm(to-v)<.7 and ped.buffer(.01).covers(q):continue
   raise ValueError('Protected building entrance would move: '+str(j))
  p[:2]=to.round(5).tolist();moved+=1
 for r in roadlist:
  if r['id']in newpaths or r['category']=='road':continue
  for p in r['p']:
   if tuple(p) in new_end_at:p[:]=new_end_at[tuple(p)].round(5).tolist()
 # Existing lane-gap data for 33 source crossings is preserved and merged.
 gap=cross.mark_gaps(nav,envelopes);current=nav['ring33']['crossingGaps129']
 for trav,gaps in gap.items():
  for offset,intervals in gaps.items():
   joined=[]
   for a,b in sorted(current[trav][offset]+intervals):
    if joined and a<=joined[-1][1]+.01:joined[-1][1]=max(joined[-1][1],b)
    else:joined.append([a,b])
   current[trav][offset]=joined
 out.mkdir(exist_ok=True,parents=True);cuts=ground.split_ground(data,out,meta,rules);meta['curbCrossings135']={'sites':newby,'movedNodes':moved,'cuts':cuts}
 ground.save(out/'ground.json',meta);ground.save(out/'walk.json',nav)
 print(moved,len(newby),len(bars),{p['id']:p['squareMetres'] for p in cuts if 'stripe' not in p['id']})
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--data',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--scripts',type=Path,required=True);v=p.parse_args();run(v.data,v.out,v.scripts)
