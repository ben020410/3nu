"""Cut one continuous walking band through the original arts courtyard paving."""
import argparse, json, tempfile, importlib.util, shutil, sys, subprocess
from pathlib import Path
import numpy as np
import shapely as sh
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
def read(p):return json.loads(p.read_bytes())
def write(p,o):p.write_text(json.dumps(o,ensure_ascii=False,separators=(',',':'),allow_nan=False))
def east(scripts):
 sys.path.insert(0,str(scripts));spec=importlib.util.spec_from_file_location('east138',scripts/'rebuild-east-ground135.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
def current_cuts(nav, original_court):
 find=lambda id:next(r for r in nav['roads'] if r['id']==id)
 stair=find('456356704')
 a=np.array(stair['p'][-1]);start=np.array(stair['p'][0]);u=a-start;u/=np.linalg.norm(u);n=np.array([-u[1],u[0]])
 threshold=np.array(find('456534592')['p'][0])
 reference=find('456534589')['p'];corner=np.array(reference[2]);fromnorth=np.array(reference[1]);northv=fromnorth-corner;northv/=np.linalg.norm(northv)
 top=corner+northv*3.6
 # Merge the ribbon gradually on leaving the existing north walkway. The
 # second Bezier is tangent to the east approach at its original road mouth.
 mid=a+u*1.35;heading=np.array([.761,-.649]);toward=np.array(find('456534592')['p'][1])-threshold;toward/=np.linalg.norm(toward)
 end=threshold+toward*1.2
 handles=[(top,top-northv*5,mid-heading*2.4,mid,1.25,1.65),
          (mid,mid+heading*3.12,end-toward*3.2,end,1.65,1.7)]
 left=[];right=[]
 for x,h,j,y,w0,w1 in handles:
  for t in np.linspace(0,1,33):
   p=(1-t)**3*x+3*(1-t)**2*t*h+3*(1-t)*t*t*j+t**3*y
   d=3*(1-t)**2*(h-x)+6*(1-t)*t*(j-h)+3*t*t*(y-j);d/=np.linalg.norm(d)
   w=w0+(w1-w0)*(3*t*t-2*t*t*t);nr=np.array([-d[1],d[0]])
   left.append(p+nr*w);right.append(p-nr*w)
 band=Polygon(left+right[::-1]).buffer(0)
 # Existing 2.2m flight. The landing widens uniformly over its two flanks,
 # at its existing elevation. Leave actual treads and vertical risers alone.
 w=stair['width']/2
 apron=Polygon([a-u*.1-n*w,a+u*1.95-n*1.46,a+u*1.95+n*1.46,a-u*.1+n*w])
 route=band.union(apron)
 # The brick court ownership from brick84. On the west, the previous paving
 # predates the court polygon. Use the stair wall and the existing entrance
 # walk as the boundary. This straight line meets the roadway at the same
 # angle as the glazed frontage and has no orphan coloured slivers.
 court=original_court
 door_start=np.array([49.131,414.289]);door_mid=np.array([52.46,409.74]);dv=door_mid-door_start;dv/=np.linalg.norm(dv)
 # The courtyard starts at the northern jamb line of the original west doorway.
 # This also lines up the connector on both sides of the existing stair.
 dn=np.array([-dv[1],dv[0]])
 edge=door_start+dn*1.25
 inner=Polygon([edge+dv*-1.5,edge+dv*19,a+10*u-8.8*n,a+10*u+11*n,a-1*u+11*n])
 # Match the upstream boundary in the section NORMAL to its axis, including
 # its whole 2.5m width. A world-Z clip would remove a triangular chip.
 northn=np.array([-northv[1],northv[0]])
 half=Polygon([top+northn*30,top-northn*30,top-northn*30-northv*37,top+northn*30-northv*37])
 court=court.union(inner).intersection(box(47,403,73.1,429)).intersection(half)
 # Keep the full 50-dong door approach to the staircase. The two registered
 # entrances are in the existing surface74 plan, and retain their own paving.
 door=LineString([door_start,door_start+dv*12.4]).buffer(1.25,cap_style='flat')
 court=court.difference(door)
 # The existing straight northern section meets the original upstream edges
 # at their exact drawn width; retain source outlines at the seam.
 q=route.intersection(court)
 return q,court.difference(route.buffer(.0007)),(a,u,n)
def update_owners(nav,geom,suffix="arts138"):
 from shapely.geometry import mapping
 used={a['id'] for a in nav['surfaces']};out=[];counts=0
 for b in nav['surfaces']:
  k=b['kind'];g=Polygon(b['outer'],b.get('holes',[])).buffer(0)
  parts=[]
  for src,target,mask in geom:
   if k not in src or not g.intersects(mask): continue
   cut=g.intersection(mask)
   if cut.area<.001:continue
   parts.extend((target,p) for p in sh.get_parts(cut) if p.geom_type=='Polygon' and p.area>.00001);g=g.difference(mask)
  if not parts:out.append(b);continue
  counts+=1
  parts.extend((k,p) for p in sh.get_parts(g) if p.geom_type=='Polygon' and p.area>.00001)
  parts.sort(key=lambda s:(s[0]!=k,-s[1].area))
  for i,(name,bounds) in enumerate(parts):
   fid=b['id']if i==0 else f"{b['id']}-{suffix}-{i}"
   if i and fid in used:raise ValueError(fid)
   used.add(fid);ring=lambda r:[[round(x,7),round(z,7)]for x,z in r.coords[:-1]]
   out.append(dict(b,id=fid,kind=name,outer=ring(bounds.exterior),holes=[ring(r)for r in bounds.interiors]))
 nav['surfaces']=out;return counts
def build(dist,scripts,report=None):
 data=dist/'data';meta=read(data/'ground.json')
 if 'artsCourt138' in meta:return meta['artsCourt138']
 module=dist.resolve()/'brick84.js'
 original_court=Polygon(json.loads(subprocess.check_output(['node','-e','process.stdout.write(JSON.stringify(require(process.argv[1]).polygon))',str(module)])))
 nav=read(data/'walk.json');repair=read(data/'repair85.json');a,b,_=current_cuts(nav,original_court);gpu=east(scripts)
 # Grass becomes brick in the existing courtyard only. Do not accept a grass
 # or planting outside the actual brick material area for a new footpath.
 g=original_court
 def cuts(native):
  brick='arts-brick84' if native else 'brick84'
  return [('F12-walk',{'brick84','arts-brick84'},'path',a),
          ('F12-walk-base',{'grass','planting'},'path',a.intersection(g)),
          ('F12-court',{'path'},brick,b)]
 with tempfile.TemporaryDirectory(dir=dist.parent)as td:
  td=Path(td);ground=gpu.ground.split_ground(data,td,meta,cuts(False));stairs=gpu.repair_stair_materials(repair,cuts(True));owners=update_owners(nav,[tuple(row[1:])for row in cuts(False)])
  if sum(r['squareMetres']for r in ground)<40:raise RuntimeError('Unexpected coverage')
  out=dict(ground=ground,stairFloors=stairs,surfaceOwners=owners);meta['artsCourt138']=out
  write(td/'ground.json',meta);write(td/'repair85.json',repair);write(td/'walk.json',nav)
  for f in td.iterdir():shutil.copyfile(f,data/f.name)
 if report:write(report,out)
 return out
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--dist',type=Path,required=True);parser.add_argument('--scripts',type=Path,required=True);parser.add_argument('--report',type=Path);args=parser.parse_args()
 print(json.dumps(build(args.dist,args.scripts,args.report)))
