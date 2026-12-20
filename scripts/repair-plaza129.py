"""Restore the verge opposite the 301 apron, on existing triangles and road boundary.
Run after the BUILD128 source terrain recipe, before baking static ground.
"""
import json
from pathlib import Path
import numpy as np
import mapbox_earcut as earcut
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

data = Path(__file__).resolve().parents[1] / 'dist' / 'data'
def read(name): return json.loads((data / name).read_bytes())
def save(name, obj): (data / name).write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')))
aprons={f'end27-{i}-edge32-0' for i in (2,5,8,9,10,16)}
targets = aprons | {'landuse31-upper-301-entry-1-edge32-0-edge33-0', 'ring33-11-3'}
nav = read('walk.json')
surfaces = [s for s in nav['surfaces'] if s['id'] in targets]
assert {s['id'] for s in surfaces} == targets
meta = read('ground.json')
if 'verge129' in meta:
 assert all(s['kind']=='grass' for s in surfaces)
 raise SystemExit('The 301 verge is already integrated.')
assert all(s['kind']==('path' if s['id'] in aprons else 'plaza') for s in surfaces)
areas={kind:[Polygon(s['outer'],s.get('holes',[])) for s in surfaces if s['kind']==kind] for kind in ('path','plaza')}
totalArea=sum(unary_union(group).area for group in areas.values())
pos = np.fromfile(data/'ground.bin', dtype='<f4')
indices = np.fromfile(data/'ground-indices.bin', dtype='<u4')
buffers = []
grass = {}
transferred = 0
def pieces(geom):
 if geom.geom_type=='Polygon':return [geom]
 return [p for g in getattr(geom,'geoms',[]) for p in pieces(g)]
def triangulate(geom, v):
 verts=[];ix=[];coords=v[:,[0,2]]
 plane=np.linalg.solve(np.column_stack((coords,np.ones(3))),v[:,1])
 winding=np.linalg.det(np.stack([coords[1]-coords[0],coords[2]-coords[0]]))
 for p in pieces(geom):
  if p.area<1e-8:continue
  rings=[list(r.coords)[:-1] for r in [p.exterior,*p.interiors]]
  xz=np.array(sum(rings,[]))
  tri=earcut.triangulate_float64(xz,np.cumsum(list(map(len,rings)),dtype=np.uint32)).reshape(-1,3)
  for a,b,c in tri:
   direction=np.linalg.det(np.stack([xz[b]-xz[a],xz[c]-xz[a]]))
   ix.extend([len(verts)+int(i) for i in ((a,b,c) if direction*winding>=0 else (a,c,b))])
  verts.extend((x,plane[0]*x+plane[1]*z+plane[2],z) for x,z in xz)
 return verts,ix
for part in meta['chunks']:
 v=pos[part['offset']:part['offset']+part['count']*3].reshape(-1,3)
 ix=indices[part['indexOffset']:part['indexOffset']+part['indexCount']]
 key=(part['x'],part['z']);buf=[v,ix];buffers.append(buf)
 if part['kind']=='grass':grass[key]=buf
 if part['kind'] not in areas:continue
 bounds=box(v[:,0].min(),v[:,2].min(),v[:,0].max(),v[:,2].max());local=[p for p in areas[part['kind']] if bounds.intersects(p)]
 if not local:continue
 zone=unary_union(local)
 tri=v[ix.reshape(-1,3)];x,z=tri[:,:,0],tri[:,:,2];x0,z0,x1,z1=zone.bounds
 mask=(x.min(1)<=x1)&(x.max(1)>=x0)&(z.min(1)<=z1)&(z.max(1)>=z0)
 remove=[];rest=[];toGrass=[]
 for i in np.where(mask)[0]:
  face=tri[i].astype(float);p=Polygon(face[:,[0,2]]);hit=p.intersection(zone)
  if hit.area<1e-8:continue
  remove.append(i);transferred+=hit.area
  for geom,target in ((p.difference(zone),rest),(hit,toGrass)):
   vv,ii=triangulate(geom,face)
   if vv:target.append(np.array(vv)[ii])
 if remove:
  # Keep unmodified indices and vertex values untouched.
  keep=np.delete(ix.reshape(-1,3),remove,axis=0).flatten()
  extra=np.concatenate(rest) if rest else np.empty((0,3));buf[:]=[np.vstack([v,extra]),np.r_[keep,np.arange(len(v),len(v)+len(extra))]]
  receiver=grass[key];gv,gi=receiver;add=np.concatenate(toGrass)
  receiver[:]=[np.vstack([gv,add]),np.r_[gi,np.arange(len(gv),len(gv)+len(add))]]
assert abs(transferred-totalArea)<.08,(transferred,totalArea)
pp=[];ii=[];po=io=0
for part,(v,ix) in zip(meta['chunks'],buffers):
 part.update(offset=po,count=len(v),indexOffset=io,indexCount=len(ix));pp.append(v);ii.append(ix);po+=v.size;io+=len(ix)
np.concatenate(pp).astype('<f4').tofile(data/'ground.bin');np.concatenate(ii).astype('<u4').tofile(data/'ground-indices.bin')
meta.update(vertices=po//3,triangles=io//3,bytes=(po+io)*4,verge129={'surfaces':sorted(targets),'area':round(transferred,4)})
for s in surfaces:s['kind']='grass'
save('ground.json',meta);save('walk.json',nav)
print(meta['verge129'])
