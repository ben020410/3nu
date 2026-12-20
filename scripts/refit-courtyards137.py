"""BUILD137 — courtyard and threshold survey, four areas. Apply to cumulative candidate."""
import sys,json,argparse,tempfile,importlib.util,shutil
from pathlib import Path
from collections import Counter
import numpy as np, shapely as sh
from shapely.geometry import shape,Polygon,Point
base=Path(__file__).resolve().parent
def read(p):return json.loads(p.read_text())
def dump(p,a):p.write_text(json.dumps(a,ensure_ascii=False,separators=(',',':'),allow_nan=False))
def load_east(scripts):
 sys.path.insert(0,str(scripts));spec=importlib.util.spec_from_file_location('nu137east',scripts/'rebuild-east-ground135.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);return mod
def owners(nav,rules):
 idx=sh.STRtree([r[3] for r in rules]);out=[];used=set(s['id'] for s in nav['surfaces']);count=0
 for s in nav['surfaces']:
  k=s['kind'];g=Polygon(s['outer'],s.get('holes',())).buffer(0);parts=[]
  for id_ in sorted(idx.query(g,predicate='intersects')):
   uid,src,dst,mask=rules[id_]
   if k not in src:continue
   patch=g.intersection(mask)
   if patch.area<.002:continue
   parts.extend((dst,q) for q in sh.get_parts(patch) if q.geom_type=='Polygon' and q.area>1e-5);g=g.difference(mask)
  if not parts:out.append(s);continue
  parts.extend((k,q) for q in sh.get_parts(g) if q.geom_type=='Polygon' and q.area>1e-5);parts.sort(key=lambda x:(x[0]!=k,-x[1].area))
  count+=1
  for n,(dst,q) in enumerate(parts):
   key=s['id'] if n==0 else f"{s['id']}-court137-{n}"
   if n and key in used:raise ValueError(f'ID collision {key}')
   used.add(key);points=lambda ring:[[round(x,7),round(y,7)] for x,y in ring.coords[:-1]]
   out.append(dict(s,kind=dst,outer=points(q.exterior),holes=[points(h) for h in q.interiors],id=key))
 nav['surfaces']=out;return count
def apply(dist,scripts,report=None):
 data=dist/'data';meta=read(data/'ground.json');nav=read(data/'walk.json')
 if 'courtyards137' in meta:raise ValueError('Already applied')
 rows=read(base.parent/'source-data/courtyards137.json');rules=[(r['uid'],set(r['source']),r['target'],shape(r['geometry'])) for r in rows]
 e=load_east(scripts);surface=dist/'surface74.js'
 old=" footStrip([64.02,421.28],[66.12,421.28],2.1,'soil',['brick84']);"
 text=surface.read_text();assert text.count(old)==1
 # The original tree exists exactly at this coordinate in the mapped planting layer.
 assert any(abs(t[0]-65.07)<.001 and abs(t[1]-421.28)<.001 for t in nav['trees'])
 new=""" const treeX=65.07,treeZ=421.28,treeBedRadius=.72;
 const pit=Array.from({length:24},(_,i)=>{const theta=i*2*Math.PI/24;
   return [treeX+treeBedRadius*Math.cos(theta),treeZ+treeBedRadius*Math.sin(theta)];});
 plazaEdges.push({p:pit,kind:'soil',only:['brick84'],localSeam:true,
   bounds:[treeX-treeBedRadius,treeZ-treeBedRadius,treeX+treeBedRadius,treeZ+treeBedRadius]});"""
 with tempfile.TemporaryDirectory(dir=dist.parent) as temp:
  out=Path(temp);stats=e.ground.split_ground(data,out,meta,rules)
  repair=read(data/'repair85.json')
  stairs=e.repair_stair_materials(repair,[r for r in rules if r[0]=='F12' and r[2]!='brick84'])
  navstats=owners(nav,rules)
  stat=dict(ground=stats,stairs=stairs,surfaceOwners=navstats,treeBed=dict(x=65.07,z=421.28,radius=.72))
  meta['courtyards137']=stat;dump(out/'ground.json',meta);dump(out/'walk.json',nav)
  if stairs:dump(out/'repair85.json',repair)
  for f in out.iterdir():shutil.copyfile(f,data/f.name)
  surface.write_text(text.replace(old,new))
 if report:dump(report,stat)
 return stat
def apply_tip(dist,scripts,report=None):
 data=dist/'data';meta=read(data/'ground.json')
 if 'artsCourtyardTerminal137' in meta:return meta['artsCourtyardTerminal137']
 repair=read(data/'repair85.json')
 # A->B is the existing straight shoulder of the entrance. Its continuation
 # meets the surviving transverse edge exactly at D. The three source seams
 # are still collinear in local 136 and in the combined 137 geometry.
 b=(55.867,409.678);c=(55.7616,409.7779);t=(56.6864,410.7269);d=(56.9253632243,410.5246905794)
 patch=Polygon([b,c,t,d]).buffer(.0006,join_style='mitre')
 rules=[('F12-terminal',{'road'},'path',patch)]
 e=load_east(scripts);nav=read(data/'walk.json')
 with tempfile.TemporaryDirectory(dir=dist.parent) as dest:
  out=Path(dest);g=e.ground.split_ground(data,out,meta,rules)
  s=e.repair_stair_materials(repair,rules);n=owners(nav,rules)
  if not s or abs(sum(x['squareMetres'] for x in s)-.3044)>.007:raise ValueError(f'Stair landing verification failed: {s}')
  stats=dict(ground=g,stairReplacement=s,surfaceOwners=n,vertices=[b,c,t,d])
  meta['artsCourtyardTerminal137']=stats
  dump(out/'ground.json',meta);dump(out/'repair85.json',repair);dump(out/'walk.json',nav)
  for f in out.iterdir():shutil.copyfile(f,data/f.name)
 if report:dump(report,stats)
 return stats

if __name__=='__main__':
 c=argparse.ArgumentParser(description=__doc__);c.add_argument('--dist',type=Path,required=True);c.add_argument('--scripts',type=Path,required=True);c.add_argument('--report',type=Path)
 a=c.parse_args();apply(a.dist,a.scripts,a.report);apply_tip(a.dist,a.scripts,a.report.with_name(a.report.stem+"-tip.json") if a.report else None)
