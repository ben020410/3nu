"""Rebuild the terrain-owned flight and shoulders between the two Pharmacy drives."""
import argparse, json, math, gzip, importlib.util
from collections import defaultdict
from pathlib import Path
import numpy as np
from shapely.geometry import Point,Polygon,LineString
from shapely.ops import unary_union,substring
from shapely.strtree import STRtree
def module(name,file):
 spec=importlib.util.spec_from_file_location(name,file); mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);return mod
def indexed(mat,vs,riser=False):
 coords,idx=np.unique(np.rint(np.asarray(vs).reshape(-1,3)*1e5).astype(np.int64),axis=0,return_inverse=True)
 return dict(kind=mat,risers=riser,area='pharmacy-front134',tile=['160','200'],v=coords.ravel().tolist(),ix=idx.ravel().tolist())
def build(data,out,scripts):
 import sys;sys.path.insert(0,str(scripts))
 jobs=module('join133',scripts/'resolve-pedestrian-joins133.py');g=jobs.ground;step=module('steps132',scripts/'build-campus-steps132.py')
 w=g.read(data/'walk.json');cfg=g.read(data/'repair85.json');meta=g.read(data/'ground.json')
 if any(r['id']=='pharmacy-front134' for r in cfg['regions']):raise ValueError('Front flight already compiled')
 by={r['id']:r for r in w['roads']}; road=by['167597850']; approach=by['junction32-357-407']; pts=list(reversed(road['p']))+approach['p'][1:];path=LineString(pts);station,frame=step.station_frames(pts)
 # Riser sequence follows only the measured climb. The lower shelf and turns
 # stay level. Opposite sides of both carriageways keep their original grade.
 lowS,highS=5.0,27.0; half=road['width']/2; shoulder=half+.8
 values=np.unique(np.round([lowS,6.3,7.5,9,10.5,12,13.5,15,16.5,18,*np.linspace(18.6,25.75,14),26.25,highS,*[s for s in station if lowS<s<highS]],8)); starts=list(np.linspace(18.6,25.75,14)); guard=.18
 def h(s):
  if s<=6.3:return None
  return 90.12+sum(v<s for v in starts)*.146
 def row(s):
  p,n=frame(s)
  return np.array([p+n*v for v in [-shoulder,-half-guard,-half,half,half+guard,shoulder]])
 rows=[row(s) for s in values]
 geom=unary_union([Polygon([a[0],b[0],b[-1],a[-1]]) for a,b in zip(rows,rows[1:])]).buffer(0)
 # A former approximate building-56 parking polygon crosses the separating
 # slope. Restrict the correction to its east-roadside fragment. The lot on the
 # building side of the lower road (fragment 3) stays unchanged.
 parking=next(s for s in w['surfaces'] if s['id']=='landuse31-science-56-service-4-edge32-0')
 lawn=Polygon(parking['outer'],parking['holes']).buffer(.007)
 end=Point(approach['p'][-1]);east=by[approach['ownerRoad']]
 bank=LineString(east['p']).buffer(east['width']/2,cap_style='flat')
 upper=substring(path,26.7,path.length).buffer(half,join_style='mitre',cap_style='flat').difference(bank)
 old=substring(path,26.7,path.length).buffer(approach['width']/2+.18)
 rules=[('stair-upper-landing',{'steps','path','grass','parking'},'path',upper),
  ('pharmacy-slope-on-road-east',{'parking'},'grass',lawn),
  ('retire-flared-upper-edge',{'path','steps'},'grass',old.difference(upper).difference(bank))]
 out.mkdir(exist_ok=True,parents=True)
 cuts=g.split_ground(data,out,meta,rules)
 # Collect the previous effective terrain planes. Cached ground excludes the
 # custom B courtyard added after baking, so its original planes are included.
 src=[];polys=[];kinds=[]; bounds=np.array(geom.bounds)
 def nearby(t):
  T=t[:,:,::2];return (T[:,:,0].max(1)>=bounds[0])&(T[:,:,0].min(1)<=bounds[2])&(T[:,:,1].max(1)>=bounds[1])&(T[:,:,1].min(1)<=bounds[3])
 def add(tris,kind):
  for t in tris[nearby(tris)]:
   p=Polygon(t[:,::2]);
   if p.area>1e-9 and p.intersects(geom):src.append(t);polys.append(p);kinds.append(kind)
 for chunk in g.read(data/'static119/ground.json')['chunks']:
  raw=gzip.decompress((data/'static119'/chunk['file']).read_bytes())
  arr=lambda f:np.frombuffer(raw,{'Float32Array':'<f4','Uint16Array':'<u2','Uint32Array':'<u4'}[f['type']],f['count'],f['offset'])
  for m in chunk['meshes']:
   if m['name'].startswith('terrain-160-200-') and 'steps132-' not in m['name']:
    xyz=arr(m['fields']['position']).astype(float).reshape(-1,3);add(xyz[arr(m['indices']).reshape(-1,3)],m['material'].removeprefix('ground-'))
 # The existing stair apron/region B may be improved upstream before this pass.
 for m in cfg['steps132']['meshes']:
  if m['risers']:continue
  xyz=np.array(m['v']).reshape(-1,3)/1e5;add(xyz[np.array(m['ix'],dtype=int).reshape(-1,3)],m['kind'])
 for m in cfg['ground']:add(np.array(m['positions']).reshape(-1,3,3),m['kind'])
 tree=STRtree(polys);tops=defaultdict(list);wall=[]
 grades=[np.linalg.solve(t[1:,::2]-t[0,::2],t[1:,1]-t[0,1]) for t in src]
 def y(i,xz):return src[i][0,1]+(xz-src[i][0,::2])@grades[i]
 def base(xz):
  ids=tree.query(Point(xz).buffer(.0002),predicate='intersects')
  if len(ids)==0:raise ValueError(('no stair source',xz))
  return max(y(i,xz) for i in ids)
 def alpha(s):return max(0,min(1,(s-lowS)/1.3,(highS-s)/1.25))
 levels=[h((a+b)/2) for a,b in zip(values,values[1:])]
 levels=[90.12 if v is None else v for v in levels]
 def emit(p,height,mat):
  for xz in step.tris(p):
   if np.linalg.det(xz[1:]-xz[0])<0:xz=xz[::-1]
   heights=height(xz)
   tops[mat].extend(np.c_[xz[:,0],heights,xz[:,1]])
 for k,(a,b) in enumerate(zip(rows,rows[1:])):
  s0,s1=values[k:k+2];level=levels[k]
  for j in range(5):
   face=[a[j],b[j],b[j+1],a[j+1]]
   strength=np.array([0,.84,1,1,.84,0])
   weights=[alpha(s0)*strength[j],alpha(s1)*strength[j],alpha(s1)*strength[j+1],alpha(s0)*strength[j+1]]
   for ids in [[0,1,2],[0,2,3]]:
    x=np.array([face[i] for i in ids]);ww=np.array([weights[i] for i in ids]);q=Polygon(x)
    slope=np.linalg.solve(x[1:]-x[0],ww[1:]-ww[0])
    for i in tree.query(q,predicate='intersects'):
     area=polys[i].intersection(q)
     if area.area<1e-8:continue
     def target(xz):
      original=y(i,xz);return original+np.clip(ww[0]+(xz-x[0])@slope,0,1)*(level-original)
     oldkind=kinds[i]
     if j==2:mat=('road' if oldkind=='road' else 'steps' if 18.6-1e-5<s0<25.75+1e-5 else 'path')
     else:mat= 'grass' if oldkind in ('steps','parking','path','grass') else oldkind
     emit(area,target,mat)
  if k==0 or abs(level-levels[k-1])<1e-8:continue
  weights=np.array([0,.84,1,1,.84,0])*alpha(s0)
  for j in range(5):
   v=[]
   for orig,weight in zip(a[j:j+2],weights[j:j+2]):
    oldY=base(orig);lo=oldY+weight*(levels[k-1]-oldY);hi=oldY+weight*(level-oldY)
    v.append([[orig[0],lo,orig[1]],[orig[0],hi,orig[1]]])
   tri=[v[0][0],v[1][0],v[1][1],v[0][0],v[1][1],v[0][1]]
   wall.extend(tri)
 # Remove the same footprint from each existing owner, including B and the
 # older stair apron complex, before the new tread faces enter the height index.
 def change(tris,kind):
  near=nearby(tris);result=defaultdict(list)
  candidates=[(m,shape) for _,sources,m,shape in rules if kind in sources]
  for i,t in enumerate(tris):
   if not near[i] and not candidates:
    result[kind].extend(t);continue
   poly=Polygon(t[:,::2])
   if poly.area<1e-8 or not (near[i] and poly.intersects(geom)) and not any(poly.intersects(q) for _,q in candidates):
    result[kind].extend(t);continue
   parts=[];remaining=poly.difference(geom) if near[i] else poly
   for mat,shape in candidates:
    area=remaining.intersection(shape)
    if area.area>1e-8:parts.append((mat,area));remaining=remaining.difference(shape)
   parts.append((kind,remaining));dy=np.linalg.solve(t[1:,::2]-t[0,::2],t[1:,1]-t[0,1]);sign=np.linalg.det(t[1:,::2]-t[0,::2])
   for mat,area in parts:
    for x in step.tris(area):
     if sign*np.linalg.det(x[1:]-x[0])<0:x=x[::-1]
     result[mat].extend(np.round(np.c_[x[:,0],t[0,1]+(x-t[0,::2])@dy,x[:,1]],7))
  return result
 extra=[];cfgrows=defaultdict(list)
 for m in cfg['ground']:
  for mat,v in change(np.asarray(m['positions']).reshape(-1,3,3),m['kind']).items():cfgrows[mat].extend(v)
 originalOrder=[item['kind'] for item in cfg['ground']]
 cfg['ground']=[{'kind':mat,'positions':np.asarray(cfgrows[mat]).ravel().tolist()}
                for mat in dict.fromkeys([*originalOrder,*cfgrows])]
 for m in cfg['steps132']['meshes']:
  if m['risers'] or m['tile']!=['160','200']:continue
  xyz=np.array(m['v']).reshape(-1,3)/1e5;t=xyz[np.array(m['ix'],dtype=int).reshape(-1,3)]
  if not nearby(t).any() and not any(Polygon(ti[:,::2]).intersects(q) for ti in t for _,sources,_,q in rules if m['kind'] in sources):continue
  groups=change(t,m['kind']);cols=groups.pop(m['kind'],[])
  if len(cols):m.update({k:v for k,v in indexed(m['kind'],cols).items() if k in ['v','ix']})
  else:m['v']=[];m['ix']=[]
  for mat,v in groups.items():extra.append(indexed(mat,v))
 region={'id':'pharmacy-front134','p':np.round(np.asarray(geom.exterior.coords)[:-1],6).tolist(),'bounds':list(geom.bounds)}
 cfg['regions'].append(region);cfg['steps132']['regions'].append(region['bounds'])
 for mat,v in tops.items():extra.append(indexed(mat,v))
 extra.append(indexed('steps',wall,True));cfg['steps132']['meshes']+=extra
 g.save(out/'repair85.json',cfg);meta['pharmacyFront134']={'joinedStair':road['id'],'joinedWalk':approach['id'],'materialCuts':cuts,'riseCount':len(starts),'modelRiser':.146};g.save(out/'ground.json',meta)
 print(meta['pharmacyFront134'],region)
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--data',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--scripts',type=Path,required=True);a=p.parse_args();build(a.data,a.out,a.scripts)
