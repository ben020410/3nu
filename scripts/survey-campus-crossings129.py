import argparse,collections,json,math,sys,xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np
from shapely.geometry import LineString,Point,Polygon
from shapely import union_all
from collections import defaultdict
DATA=Path(sys.argv[1]);OUT=Path(sys.argv[2]);OUT.mkdir(exist_ok=True,parents=True)
def load(f):return json.loads((DATA/f).read_bytes())
nav=load('walk.json');zones={z['name']:union_all([Polygon(p) for p in z['polygons']]) for z in load('map-zones50.json')['zones']}
R=ET.parse(DATA/'source.osm');N={n.get('id'):n for n in R.iter('node')};W={w.get('id'):w for w in R.iter('way')}
def tags(w):return {t.get('k'):t.get('v') for t in w.iter('tag')}
def xy(n):return np.array([(float(n.get('lon'))-126.952)*111320*math.cos(math.radians(37.459)),(float(n.get('lat'))-37.459)*111320])
nodes={k:[n.get('ref') for n in w.iter('nd')] for k,w in W.items()}
by=defaultdict(set)
for k,w in W.items():
 if tags(w).get('highway'):
  for n in nodes[k]:by[n].add(k)
roads=defaultdict(list)
for r in nav['roads']:roads[r['id']].append(r)
P=np.fromfile(DATA/'ground.bin','<f4');I=np.fromfile(DATA/'ground-indices.bin','<u4');groups=[]
for c in load('ground.json')['chunks']:
 p=P[c['offset']:c['offset']+3*c['count']].reshape(-1,3)[:,::2].astype(float)
 if not len(p):continue
 ix=I[c['indexOffset']:c['indexOffset']+c['indexCount']].reshape(-1,3)
 groups.append((c['kind'],p.min(0),p.max(0),p[ix]))
ped={'footway','pedestrian','path','steps'};land={'path','plaza','gateStone44','civicStone42','finishStone45','rearPaving','acroStone39','finishStone43'}
def unit(v):return v/np.linalg.norm(v)
def left(v):return np.array([-v[1],v[0]])
def normpiece(points):return [x for i,x in enumerate(points) if i==0 or x!=points[i-1]]
class Reject(Exception):pass
def require(v,s):
 if not v:raise Reject(s)
audit=[];chosen=[];old={'1544574873','1544574874','1544574876','1544574877','1544574878','1544574899','1544574884'}
for wid,w in W.items():
 if tags(w).get('footway')!='crossing':continue
 ns=nodes[wid];ts=tags(w);row={'id':wid,'modeled':bool(roads[wid])};audit.append(row)
 try:
  require(roads[wid],'outsideModeledRoads');require(wid not in old,'priorEastPatch')
  require(ts.get('crossing:markings')=='zebra' and not any(ts.get(t) in ('yes','raised') for t in ('bridge','tunnel','traffic_calming')),'noExplicitZebraWay')
  zebra=[n for n in ns if tags(N[n]).get('highway')=='crossing' and tags(N[n]).get('crossing:markings')=='zebra']
  require(len(zebra)==1,'multipleOrMissingRoadCrossingNodes')
  nid=zebra[0];nt=tags(N[nid]);row['node']=nid
  require(nt.get('traffic_calming') not in ('table','hump') and nt.get('crossing:island')!='yes','raisedOrRefuge')
  sides=[[k for k in by[n]-{wid} if tags(W[k]).get('highway') in ped and tags(W[k]).get('footway')!='crossing'
          and any(r['layer']=='0:no:no' for r in roads[k])] for n in (ns[0],ns[-1])]
  require(all(sides),'uncertainSidewalkNodes')
  rc=[k for k in sorted(by[nid]-{wid}) if any(r['category']=='road' and r['layer']=='0:no:no' for r in roads[k])]
  require(rc,'noSharedSurfaceLevelCarriageway')
  width=roads[rc[0]][0]['width'];require(width in (6,15) and all(roads[k][0]['width']==width for k in rc),'ambiguousRoadWidth')
  center=xy(N[nid]); route=np.array([xy(N[n]) for n in ns]);a,b=route[0],route[-1];axis=unit(b-a);L=np.linalg.norm(b-a);nrm=left(axis);cw=roads[wid][0]['width']
  require(all(r['layer']=='0:no:no' for r in roads[wid]) and all(abs((p-a)@nrm)<.35 for p in route),'curvedOrSeparatedLayer')
  dirs=[]
  for k in rc:
   i=nodes[k].index(nid)
   for j in [i-1,i+1]:
    if 0<=j<len(nodes[k]):dirs.append(unit(xy(N[nodes[k][j]])-center))
  require(len(dirs)==2 and dirs[0]@dirs[1]<-.82,'roadDirectionAmbiguous')
  road_axis=unit(dirs[0]-dirs[1]);dot=abs(axis@left(road_axis));row['cosNormal']=round(dot,3);require(dot>.88,'obliqueCrossing')
  # Inspect actual raw terrain at three offsets. The complete transverse
  # corridor must contain only continuous pedestrian surface / road / pedestrian surface.
  lo=np.minimum(a,b)-3;hi=np.maximum(a,b)+3;local=[];kind=[]
  for k,mn,mx,ts0 in groups:
   if np.any(mn>hi) or np.any(mx<lo):continue
   t=ts0[((ts0.min(1)<hi)&(ts0.max(1)>lo)).all(1)];local.extend(t);kind.extend([k]*len(t))
  t=np.asarray(local);xx=t[:,0];e=t[:,1]-xx;f=t[:,2]-xx;det=e[:,0]*f[:,1]-e[:,1]*f[:,0];kk=np.array(kind)
  def classes(ps):
   vals=[]
   for p in ps:
    q=p-xx
    with np.errstate(invalid='ignore',divide='ignore'):
     u=(q[:,0]*f[:,1]-q[:,1]*f[:,0])/det;v=(e[:,0]*q[:,1]-e[:,1]*q[:,0])/det
     matched=kk[(u>=-1e-9)&(v>=-1e-9)&(u+v<=1+1e-9)]
    vals.append(str(matched[0]) if len(set(matched))==1 else '?')
   return vals
  require(classes([center])==['road'],'crossingNodeOffAsphalt')
  for off in (0,-1.25,1.25):
   ds=np.linspace(.015,L-.015,math.ceil(L/.09));ps=a+axis*ds[:,None]+off*nrm
   vals=classes(ps);cl=['P' if k in land else ('R' if k=='road' else k) for k in vals]
   row.setdefault('sections',[]).append(normpiece(cl))
   require(normpiece(cl)==['P','R','P'],'noContinuousTwoSidedPaving')
   occupied=ds[np.array(cl)=='R'];start,end=occupied[0],occupied[-1];ww=(end-start+.09)*dot
   row.setdefault('roadWidths',[]).append(round(ww,2))
   require(abs(ww-width)<max(.9,width*.095),'modeledCarriagewayWidthMismatch')
   if off==0:
    require(abs((center-a)@axis-(start+end)/2)<.87,'misalignedRoadNode')
    row['asphaltCenter']=(a+axis*(start+end)/2).tolist()
  # The central-plaza remodel blocks this mapped crossing in all six walking trials.
  require(wid!='1544364823','existingWorldCollision')
  loc=next((k for k,z in zones.items() if z.covers(Point(center))),None)
  row.update(status='selected',zone=loc,road=rc,width=width,center=center.tolist(),axis=axis.tolist(),roadAxis=road_axis.tolist(),footwidth=cw,ends=[a.tolist(),b.tolist()]);chosen.append(row)
 except Reject as exc:row.update(status=str(exc))
(OUT/'audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2));(OUT/'select.json').write_text(json.dumps(chosen,ensure_ascii=False,indent=2))
print(collections.Counter(r['status'] for r in audit))
print([(r['id'],r['zone'],r['width']) for r in chosen])
print([r for r in audit if r['id'] in ('456509809','1544364805','1544364847')])
