"""Recover the mapped stair approach at the west entrance of the physics hall."""
import json,sys
from pathlib import Path
from collections import defaultdict
import numpy as np
import mapbox_earcut
from shapely.geometry import Polygon,LineString,Point
from shapely import get_parts,union_all

def read(p):return json.loads(p.read_bytes())
def dump(p,j):p.write_text(json.dumps(j,ensure_ascii=False,separators=(',',':')))
def coords(p):return dict(outer=list(p.exterior.coords)[:-1],holes=[list(r.coords)[:-1]for r in p.interiors])
def tris(s,t):
 xyz=t[:,[0,2]];plane=np.linalg.solve(np.c_[xyz,np.ones(3)],t[:,1]);orient=np.linalg.det(xyz[1:]-xyz[0]);out=[]
 for p in get_parts(s):
  if p.geom_type!='Polygon' or p.area<1e-8:continue
  rings=[np.array(r.coords)[:-1] for r in [p.exterior,*p.interiors]];xy=np.vstack(rings);ii=mapbox_earcut.triangulate_float64(xy,np.cumsum([len(r)for r in rings],dtype='uint32'))
  for tv in xy[ii].reshape(-1,3,2):
   det=np.linalg.det(tv[1:]-tv[0]);
   if abs(det)<1e-8:continue
   if det*orient<0:tv=tv[::-1]
   out.append(np.c_[tv[:,0],np.c_[tv,np.ones(3)]@plane,tv[:,1]])
 return out

def run(d):
 nav=read(d/'walk.json');faces=nav['surfaces'];forest=next(s for s in faces if s.get('id')=='landuse31-science-561-wooded-edge-1-edge32-0-cut34-0');wood=Polygon(forest['outer'],forest['holes']);
 if any(s.get('id','').endswith('-physics-entry135')for s in faces):return
 stair=next(r for r in nav['roads']if r['id']=='248013967');line=LineString(stair['p']);strip=line.buffer(stair['width']/2,cap_style='flat');treads=wood.intersection(strip)
 # The southern leftover is wholly inside the originally registered paved
 # forecourt. The established northern planted border is kept as drawn.
 ab=nav['landuse31']['registration']['userImage'];
 reg=lambda x,y:(ab['a']*x-ab['b']*y+ab['c'],-(ab['b']*x+ab['a']*y+ab['d']))
 court=Polygon([reg(x,y)for x,y in [(1463,516),(1570,533),(1632,588),(1620,661),(1547,691),(1457,651)]]);
 fragments=[x for x in get_parts(wood.difference(treads))if x.area>.00001];south=[p for p in fragments if court.buffer(.0001).covers(p)];assert len(south)==1 and 3.8<south[0].area<4,[(p.area,court.intersection(p).area)for p in fragments];pave=south[0];keep=wood.difference(union_all([pave,treads]));keep=max(get_parts(keep),key=lambda p:p.area);assert 9.5<keep.area<9.8
 short=LineString([line.interpolate(line.length-4.75),line.interpolate(line.length)]).buffer(stair['width']/2,cap_style='flat')
 # Some plaza fragments also close off the two corner tips of the same tread.
 # Reclassify on the exact stair strip to restore both parallel edges together.
 canopy=[]
 for face in list(faces):
  if face.get('kind')!='plaza' or 'outer' not in face:continue
  sh=Polygon(face['outer'],face.get('holes',[]))
  if not sh.is_valid or not sh.intersects(short):continue
  overlap=sh.intersection(short)
  if overlap.area<.0001:continue
  canopy.append(overlap);parts=sorted([q for q in get_parts(sh.difference(short))if q.geom_type=='Polygon'and q.area>.0001],key=lambda q:-q.area);assert parts
  face.update(coords(parts[0]));faces.extend({**face,'id':face['id']+'-physics-margin135-'+str(i),**coords(q)}for i,q in enumerate(parts[1:]))
 plaza_steps=union_all(canopy);masks={'steps':treads,'plaza':pave};meta=read(d/'ground.json');raw=np.fromfile(d/'ground.bin','<f4');idx=np.fromfile(d/'ground-indices.bin','<u4');chunks=meta['chunks'];blocks=[];add=defaultdict(list);targets={};weights=defaultdict(float)
 for ci,c in enumerate(chunks):
  vv=raw[c['offset']:c['offset']+c['count']*3].reshape(-1,3);ix=idx[c['indexOffset']:c['indexOffset']+c['indexCount']].reshape(-1,3);blocks.append((vv,ix));
  if (c['x'],c['z'])!=(160,200)or c['kind']not in ('wood','plaza','steps'):continue
  a,b,x,z=wood.bounds;ts=vv[ix];hit=(ts[:,:,0].max(1)>=a-.15)&(ts[:,:,0].min(1)<=x+.15)&(ts[:,:,2].max(1)>=b-.15)&(ts[:,:,2].min(1)<=z+.15)
  if c['kind'] in masks and np.any(hit):targets[c['kind']]=ci
  if c['kind'] not in ('wood','plaza') or not np.any(hit):continue
  local=masks if c['kind']=='wood' else {'steps':short}
  good=np.ones(len(ix),dtype=bool);rest=[]
  for j in np.flatnonzero(hit):
   t=ts[j].astype(float);sh=Polygon(t[:,[0,2]]);
   if sh.area<.000001:continue
   pieces={k:sh.intersection(g) for k,g in local.items()if sh.intersects(g)};pieces={k:p for k,p in pieces.items()if p.area>.0000002}
   if not pieces:continue
   good[j]=False
   parts=sh.difference(union_all(list(pieces.values())));rest+=tris(parts,t)
   for k,p in pieces.items():add[k]+=tris(p,t);weights[k]+=p.area
  if not good.all():
   v=np.asarray(rest,dtype='<f4').reshape(-1,3);blocks[ci]=(np.concatenate((vv,v)),np.concatenate((ix[good],np.arange(len(vv),len(vv)+len(v),dtype='<u4').reshape(-1,3))))
 for k,g in masks.items():
  expect=g.area+(plaza_steps.area if k=='steps'else 0)
  assert abs(weights[k]-expect)<.005,(k,weights[k],expect)
  vv,ix=blocks[targets[k]];v=np.asarray(add[k],dtype='<f4').reshape(-1,3);blocks[targets[k]]=(np.concatenate((vv,v)),np.concatenate((ix,np.arange(len(vv),len(vv)+len(v),dtype='<u4').reshape(-1,3))))
 po=io=0
 with (d/'ground.bin').open('wb')as pf,(d/'ground-indices.bin').open('wb')as fi:
  for c,(vv,ix)in zip(chunks,blocks):
   vv.astype('<f4',copy=False).tofile(pf);ix.astype('<u4',copy=False).tofile(fi);c.update(offset=po,count=len(vv),indexOffset=io,indexCount=ix.size);po+=vv.size;io+=ix.size
 meta.update(bytes=4*(po+io),vertices=po//3,triangles=io//3);dump(d/'ground.json',meta)
 forest.update(coords(keep));
 for k,g in masks.items():
  owner='precinct29-38-0-retained31-0-edge32-0'if k=='steps'else'landuse31-science-561-forecourt-2-edge32-1-cut34-0';old=next(s for s in faces if s.get('id')==owner)
  pieces=get_parts(union_all([g,plaza_steps]))if k=='steps'else [g]
  for i,part in enumerate(q for q in pieces if q.geom_type=='Polygon' and q.area>.000001):faces.append({**old,'id':owner+('-'+str(i)if i else '')+'-physics-entry135',**coords(part)})
 dump(d/'walk.json',nav);print('Native classified areas, square metres:',dict(weights),'retained northern planting',keep.area)
if __name__=='__main__':run(Path(sys.argv[1]))
