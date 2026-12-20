"""Place the first existing risers clear of the carriageway without moving its plan.
The monotone station transform acts along the straight stair axis. Its lateral
boundaries stay on the same world lines and its cut endpoints are pinned.
"""
import json,sys
from pathlib import Path
from collections import defaultdict
from shapely.geometry import Polygon
import shapely as sh
import numpy as np,mapbox_earcut as ear
from shapely.ops import unary_union
SPECS={'185937119':([337.075,160.29],[345.152,170.954],[0,2.1404,3.6565,5.1726,6.6888],[0,4.48,5.22,5.96,6.6888]),'456539211':([137.071,496.42],[173.009,492.379],[0,2.2,4.1853,6.1706],[0,4.4,5.29,6.1706])}
def polygons(g):
 if g.geom_type=='Polygon':
  if g.area>1e-9:yield g
 elif hasattr(g,'geoms'):
  for p in g.geoms:yield from polygons(p)
def trig(poly):
 rings=[np.asarray(a.coords)[:-1] for a in (poly.exterior,*poly.interiors)]
 v=np.vstack(rings);ix=ear.triangulate_float64(v,np.cumsum([len(a) for a in rings],dtype='<u4'))
 return v[ix].reshape(-1,3,2)
def fmt(p,x):p.write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')))
def fit(path):
 path=Path(path);cfg=json.loads(path.read_bytes())
 if cfg.get('streetStairLandings137'):return cfg['streetStairLandings137']
 result={};ms=cfg['steps132']['meshes']
 for ident,(o,end,ts,nt) in SPECS.items():
  o=np.array(o);f=np.array(end)-o;f=f/np.linalg.norm(f);s=np.array([-f[1],f[0]])
  group=[m for m in ms if m['area'].endswith('-'+ident)];cover=defaultdict(list);gpre=[];added=defaultdict(list);moved=0;walltab=[];blocks=[]
  def wpts(a,b):return Polygon([o+f*t+s*u for t,u in [(a,-12),(b,-12),(b,12),(a,12)]])
  stops=sorted(set([-40]+ts+[100]));strips=[(a,b,wpts(a,b)) for a,b in zip(stops,stops[1:])]
  def warp(p):
   p=np.asarray(p);t=(p-o)@f;dt=np.interp(t,ts,np.subtract(nt,ts),left=0,right=0)
   return p+np.expand_dims(dt,axis=-1)*f
  for m in group:
   v=np.asarray(m['v']).reshape(-1,3)*1e-5;ix=np.asarray(m['ix']).reshape(-1,3)
   if m.get('risers'):
    q=v[:,[0,2]];new=warp(q);changes=np.linalg.norm(q-new,axis=1)>.001;moved+=int(changes.sum());v[:,0]=new[:,0];v[:,2]=new[:,1];m['v']=np.rint(v*1e5).astype(int).ravel().tolist();continue
   for raw in v[ix]:
    q=raw[:,[0,2]];t=(q-o)@f
    if t.min()>ts[-1]+.0001 or t.max()<-.0001:continue
    poly=Polygon(q)
    if poly.area>1e-9:cover[m['kind']].append(poly);gpre.append(poly)
  if not moved:raise ValueError('Missing original risers')
  cover={k:sh.union_all(arr,grid_size=.00003) for k,arr in cover.items()}
  def triang(g):
   for pp in polygons(g):
    for a in trig(pp):
     if abs(np.linalg.det(a[1:]-a[0]))>1e-9:yield a
  preserve=0;gpost=[]
  for m in group:
   if m.get('risers'):continue
   v=np.asarray(m['v']).reshape(-1,3)*1e-5;inds=np.asarray(m['ix']).reshape(-1,3);keep=[]
   for idx in inds:
    raw=v[idx];q=raw[:,[0,2]];times=(q-o)@f
    if times.min()>ts[-1]+.0001 or times.max()<-.0001:keep.extend(idx);continue
    det=np.linalg.det(q[1:]-q[0]);poly=Polygon(q)
    if abs(det)<1e-9:continue
    slope=np.linalg.solve(q[1:]-q[0],raw[1:,1]-raw[0,1])
    for a,b,strip in strips:
     if times.min()>b or times.max()<a:continue
     for tri in triang(poly.intersection(strip)):
      xy=warp(tri);mt=Polygon(xy);oldH=raw[0,1]+(tri-q[0])@slope
      if mt.area<1e-9:continue
      ns=np.linalg.solve(xy[1:]-xy[0],oldH[1:]-oldH[0]);parts=[];left=mt
      for k,shape in cover.items():
       if k==m['kind']:continue
       overlap=left.intersection(shape)
       if overlap.area>1e-8:parts.append((k,overlap));left=left.difference(shape)
      parts.append((m['kind'],left))
      for k,c in parts:
       for t in triang(c):
        if np.linalg.det(t[1:]-t[0])*det<0:t=t[::-1]
        ty=oldH[0]+(t-xy[0])@ns;added[k].append(np.c_[t[:,0],ty,t[:,1]]);gpost.append(Polygon(t))
   m['ix']=np.array(keep).astype(int).tolist()
  # Preserve original mesh order (many cached diagnostics refer to it).
  for kind,triangles in added.items():
   out=next(m for m in group if not m.get('risers') and m['kind']==kind)
   points=[tuple(a) for a in np.asarray(out['v']).reshape(-1,3)];index={p:i for i,p in enumerate(points)}
   for a in np.rint(np.vstack(triangles)*1e5).astype(int):
    p=tuple(a)
    if p not in index:index[p]=len(points);points.append(p)
    out['ix'].append(index[p])
   out['v']=np.asarray(points).ravel().tolist()
  gp=sh.union_all(gpre,grid_size=.00003);ga=sh.union_all(gpost,grid_size=.00003);err=gp.symmetric_difference(ga).area;stack=sum(p.area for p in gpost)-ga.area
  if err>.013 or stack>.015:raise ValueError((ident,err,stack))
  result[ident]=dict(old=ts,new=nt,stepCount=6 if ident=='185937119' else 16,projectedFootprintMismatch=err,possibleDoubleArea=stack,riserv=moved)
 cfg['streetStairLandings137']=result;fmt(path,cfg);return result
if __name__=='__main__':print(fit(sys.argv[1]))
