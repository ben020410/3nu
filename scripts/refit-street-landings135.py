"""Regrade through lanes at existing engineering stairs and keep their authored risers."""
import json,gzip,math,sys,importlib.util
from functools import lru_cache
from collections import defaultdict
from pathlib import Path
import numpy as np
from shapely.geometry import Point,LineString,Polygon,box
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely import get_parts,union_all
import mapbox_earcut
def read(p):return json.loads(p.read_bytes())
def smooth(q):q=max(0,min(1,q));return q*q*(3-2*q)
def module(p):
 s=importlib.util.spec_from_file_location('step_generator',p);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
def split_poly(sh):
 for p in get_parts(sh):
  if p.geom_type!='Polygon' or p.area<1e-8:continue
  rings=[np.array(r.coords)[:-1]for r in [p.exterior,*p.interiors]];v=np.vstack(rings);ix=mapbox_earcut.triangulate_float64(v,np.cumsum([len(r)for r in rings],dtype='uint32'))
  for t in v[ix].reshape(-1,3,2):yield t if np.linalg.det(t[1:]-t[0])>0 else t[::-1]
def indexed(ts):
 v=np.rint(np.array(ts).reshape(-1,3)*1e5).astype(np.int64);vs,ix=np.unique(v,axis=0,return_inverse=True);return vs.ravel().tolist(),ix.ravel().tolist()
def run(data,source,scripts):
 cfg=read(data/'repair85.json')
 if 'engineeringLandings135'in cfg:return
 nav=read(data/'walk.json');roads={q['id']:q for q in nav['roads']};plans=read(source/'campus-steps132.json')['plans'];generator=module(scripts/'build-campus-steps132.py')
 # A true mapped path passes through each of these stair ends. Its width
 # stays level at the junction and the original variation is spread along
 # the approaches. A nearby parallel street is kept outside the lateral taper.
 cases=[('356701920',0,'356701921'),('356701920',-1,'356701922'),('457001560',-1,'456934305'),('456934310',-1,'456934308')]
 ops=[];models={}
 for sid,end,rid in cases:
  if sid not in models:
   plan=next(q for q in plans if q['ids']==[sid]);cells=generator.build_plans(roads,[plan])[0]
   models[sid]=(cells,STRtree([q[0]for q in cells]))
  plan=next(q for q in plans if q['ids']==[sid]);offset=plan['offsets'][end];r=roads[rid];lane=LineString(r['p']);p=roads[sid]['p'][end]
  center=lane.project(Point(p));half=r['width']/2
  alongmax=max(13,abs(offset)*21)+3.5;outer=half+(3.0 if sid=='456934310' else 5)
  # Build the local union of the centreline and its shoulder. The mesh is
  # clipped at an enclosing rectangle, where the height adjustment is zero.
  ds=np.linspace(max(0,center-alongmax-.3),min(lane.length,center+alongmax+.3),60)
  line=LineString([lane.interpolate(d) for d in ds])
  bx=line.buffer(outer+.3,quad_segs=2).minimum_rotated_rectangle
  ops.append(dict(sid=sid,end=end,rid=rid,center=center,offset=offset,outer=outer,half=half,alongmax=alongmax,
                  lane=lane,kind='road' if r['category']=='road' else 'path',strip=lane.buffer(half,join_style='mitre'),clip=bx))
 # Two ends of the same stair may meet at the edge of their shoulder. Cut the
 # existing ground once per union rather than assigning it to two overlapping roofs.
 union=unary_union([o['clip']for o in ops])
 clips=list(get_parts(union))
 @lru_cache(maxsize=200000)
 def weight(x,z):
  p=Point(x,z);vals=[]
  for i,o in enumerate(ops):
   a,b,c,d=o['clip'].bounds
   if not a<=x<=c or not b<=z<=d:continue
   l=o['lane'];dist=l.distance(p);along=abs(o['center']-l.project(p))
   f=(1-smooth((dist-o['half']-.15)/(o['outer']-o['half']-.15)))*(1-smooth((along-3.5)/(o['alongmax']-3.5)))
   if f>1e-7:vals.append((i,f))
  return vals
 @lru_cache(maxsize=250000)
 def delta(x,z):
  out=0;p=Point(x,z)
  for i,w in weight(x,z):
   o=ops[i];cs,tree=models[o['sid']]
   # Evaluate the height of the old narrow terminal at this coordinate. At a
   # riser the same delta must apply to both vertices to preserve the full rise.
   old=[cs[j][2]+(np.array([x,z])-cs[j][1])@cs[j][3]for j in tree.query(p.buffer(.00004),predicate='intersects')]
   off=max(old,default=0)
   out+=w*(o['offset']-off)
  return out
 @lru_cache(maxsize=16000)
 def grid(x,z):
  # A continuous triangulated surface on a regular support keeps material
  # boundaries, stair approaches and foot heights on the same surface.
  step=3.
  return [Polygon(t)for t in [[(x,z),(x+step,z),(x+step,z+step)],[(x,z),(x+step,z+step),(x,z+step)]]]
 def remesh(t,shape,forcedKind,out):
  if shape.is_empty or shape.area<1e-8:return
  coord=t[:,::2];flat=np.max(t[:,1])-np.min(t[:,1])<.000002
  plane=None if flat else np.linalg.solve(np.c_[coord,np.ones(3)],t[:,1])
  def height(x,z):return (t[0,1] if flat else plane[0]*x+plane[1]*z+plane[2])+delta(round(x,5),round(z,5))
  a,b,c,d=shape.bounds
  for ii in range(math.floor(a/3),math.ceil(c/3)):
   for jj in range(math.floor(b/3),math.ceil(d/3)):
    for cell in grid(ii*3,jj*3):
     if not cell.intersects(shape):continue
     for vs in split_poly(shape.intersection(cell)):
      hs=[height(x,z)for x,z in vs];out[forcedKind].append(np.column_stack((vs[:,0],hs,vs[:,1])))
 # Existing source triangles in the exclusive stair parcels. The intact player
 # and riser collision geometry remains exactly the same along each flight.
 sr=cfg['steps132']['meshes'];add_by_owner=defaultdict(list);modcounts={}
 for m in list(sr):
  sid=m.get('area','').removeprefix('outdoor-steps132-')
  pts=np.array(m['v']).reshape(-1,3)/1e5
  if sid not in models:
   continue
  if m['risers']:
   for p in pts:p[1]+=delta(round(p[0],5),round(p[2],5))
   m['v']=np.rint(pts*1e5).astype(np.int64).ravel().tolist();continue
  out=defaultdict(list)
  for t in pts[np.array(m['ix']).reshape(-1,3)]:
   sh=Polygon(t[:,::2])
   if sh.area<1e-8:continue
   if not sh.intersects(union):out[m['kind']].append(t);continue
   bands=[(m['kind'],sh)]
   for o in ops:
    if sid!=o['sid'] or m['kind']!='steps':continue
    rest=[];strip=o['strip'].intersection(o['clip'])
    for k,v in bands:
     if k=='steps' and v.intersects(strip):
      rest.append((o['kind'],v.intersection(strip)));rest.append((k,v.difference(strip)))
     else:rest.append((k,v))
    bands=rest
   for k,v in bands:remesh(t,v,k,out)
  for k,tris in out.items():
   if not tris:continue
   if k==m['kind']:m['v'],m['ix']=indexed(tris)
   else:add_by_owner[(m['area'],k,tuple(m['tile']))]+=tris
 for (owner,k,tile),tris in add_by_owner.items():
  existing=next((m for m in sr if m['area']==owner and tuple(m['tile'])==tile and m['kind']==k and not m['risers']),None)
  if not existing:existing=dict(area=owner,kind=k,tile=list(tile),risers=False,v=[],ix=[]);sr.append(existing)
  if existing['ix']:
   existing_tops=(np.array(existing['v']).reshape(-1,3)/1e5)[np.array(existing['ix']).reshape(-1,3)]
   tris=list(existing_tops)+tris
  existing['v'],existing['ix']=indexed(tris)
 # Obtain the native, pre-existing material partitions, with actual previous
 # stair parcels already cut out. Preserve holes, painted classes and levels.
 gm=read(data/'static119/ground.json');out=defaultdict(list);flats=defaultdict(list)
 for ch in gm['chunks']:
  raw=gzip.decompress((data/'static119'/ch['file']).read_bytes())
  for m in ch['meshes']:
   if not m['name'].startswith('terrain-') or 'steps132-' in m['name']:continue
   f=m['fields']['position'];ix=m['indices'];p=np.frombuffer(raw,'<f4',f['count'],f['offset']).astype(float).reshape(-1,3)
   if not len(p)or not box(p[:,0].min(),p[:,2].min(),p[:,0].max(),p[:,2].max()).intersects(union):continue
   v=p[np.frombuffer(raw,'<u2' if ix['type']=='Uint16Array'else'<u4',ix['count'],ix['offset'])].reshape(-1,3,3)
   for i,clip in enumerate(clips):
    a,b,c,d=clip.bounds
    ts=v[(v[:,:,0].max(1)>=a)&(v[:,:,0].min(1)<=c)&(v[:,:,2].max(1)>=b)&(v[:,:,2].min(1)<=d)]
    for t in ts:
     sh=Polygon(t[:,::2]);k=m['material'].removeprefix('ground-');tile=tuple(m['name'].split('-')[1:3]);region='engineering-lane135-'+str(i)
     if sh.area<=.000001 or not sh.intersects(clip):continue
     piece=sh.intersection(clip);owner=(region,k,tile)
     if np.ptp(t[:,1])<.000002:flats[(owner,float(t[0,1]))].append(piece)
     else:remesh(t,piece,owner,out)
 # Most native triangles partition exactly the same horizontal material. Restore
 # its original contour before adding sparse grade points to prevent subdividing
 # thousands of unnecessary interior seams. Different heights keep separate ownership.
 for (owner,height),items in flats.items():
  shape=union_all(items,grid_size=.00001)
  flat=np.array([[0,height,0],[1,height,0],[0,height,1.]])
  remesh(flat,shape,owner,out)
 for i,v in enumerate(clips):
  assert v.geom_type=='Polygon' and not len(v.interiors)
  cfg['regions'].append(dict(id='engineering-lane135-'+str(i),p=list(v.exterior.coords)[:-1],bounds=list(v.bounds)))
 for (owner,k,tile),tris in out.items():
  verts,ix=indexed(tris);sr.append(dict(area=owner,kind=k,tile=list(tile),risers=False,v=verts,ix=ix))
 cfg['engineeringLandings135']=[dict(stair=o['sid'],road=o['rid'],offset=o['offset'],halfLength=round(o['alongmax'],2)) for o in ops]
 (data/'repair85.json').write_text(json.dumps(cfg,ensure_ascii=False,separators=(',',':')))
 print('Native replacement triangles',sum(map(len,out.values())),'partitions',[(k,len(v))for k,v in out.items()])
if __name__=='__main__':run(*(Path(v)for v in sys.argv[1:]))
