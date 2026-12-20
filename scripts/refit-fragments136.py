"""Apply the surveyed fragments cumulatively to an existing BUILD135 candidate.
Use --dist PATH and --scripts PATH. Input may already contain other patches.
Original triangles are cut on their own plane; no overlays or changed heights.
"""
import argparse,importlib.util,json,shutil,tempfile
import numpy as np
from pathlib import Path
import shapely as sh
from shapely.geometry import Point,Polygon,shape
from collections import defaultdict
here=Path(__file__).resolve().parent
from surface_owners136 import reassign_surface_owners
def read(f):return json.loads(f.read_bytes())
def dump(p,x):p.write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')))
def main(dist,scripts,report):
 import sys;sys.path.insert(0,str(scripts.resolve()))
 nm=importlib.util.spec_from_file_location('east',scripts/'rebuild-east-ground135.py')
 east=importlib.util.module_from_spec(nm);nm.loader.exec_module(east);ground=east.ground
 data=dist/'data';meta=read(data/'ground.json');js=dist/'surface74.js';src=js.read_text();rows=read(here.parent/'source-data/fragment-finishes136.json')
 if 'fragmentSeams136' in meta:raise ValueError('Already applied to this candidate')
 # Remove the artificial tongue in the existing post-finish definition. The two
 # real court surfaces already meet along their common boundary.
 a=" footStrip([-73.5,-321],[-69.737,-316.394],2.95,'path',['red90','plaza']);"
 if src.count(a)!=1:raise ValueError('Cannot locate original red-court strip')
 src=src.replace(' // Link the north deck edge to the nearest point on its existing service road.\n'+a,' // The timber court and paved concourse meet along the surveyed deck edge.')
 if a in src:src=src.replace(a,'')
 for old,new in [('function corridor(a,b,w,kind,roundEnd=true){','function corridor(a,b,w,kind,roundEnd=true,roundStart=true){'),('regions.push({p:circle(a,w),kind});if(roundEnd)','if(roundStart)regions.push({p:circle(a,w),kind});if(roundEnd)'),("a.width/2+.08,'plaza',i<a.p.length-1);","a.width/2+.08,'plaza',i<a.p.length-1,i>1);")]:
  if src.count(old)!=1:raise ValueError('Cannot locate original curb rule '+old)
  src=src.replace(old,new)
 first="const a=nav.roads.find(r=>r.id==='455468340');for(let i=1;i<a.p.length;i++)corridor(a.p[i-1],a.p[i],a.width/2+.08,'plaza',i<a.p.length-1,i>1);"
 if src.count(first)!=1:raise ValueError('Missing service joint')
 src=src.replace(first,"""const a=nav.roads.find(r=>r.id==='455468340');
for(let i=1;i<a.p.length;i++){
 const from=a.p[i-1],to=a.p[i],n=Math.hypot(to[0]-from[0],to[1]-from[1]);
 // The entry cross-section already belongs to the original terrain. Begin the legacy finish inside the pedestrian branch.
 const start=i===1?from.map((q,k)=>q+4.1*(to[k]-q)/n):from;
 corridor(start,to,a.width/2+.08,'plaza',i<a.p.length-1,i>1);
}""")
 rules=[(r['uid'],set(r['source']),r['target'],shape(r['geometry'])) for r in rows]
 # Empty or non-polygon remnants are never passed to the terrain splitter.
 with tempfile.TemporaryDirectory(dir=dist.parent) as dest:
  out=Path(dest);stats=ground.split_ground(data,out,meta,rules)
  repair=read(data/'repair85.json');rst=east.repair_stair_materials(repair,[r for r in rules if r[0] in ('F04','F12','F13')])
  # Repair85 replaces the corresponding base triangles over its audited ground-atlas regions.
  # Repair these source triangles too; otherwise an old apron is still shown on desktop and on mobile.
  rows=[];original=repair['ground']
  for m in original:
   v=np.asarray(m['positions'],float).reshape(-1,3)
   ix=np.arange(len(v)).reshape(-1,3)
   rows.append([dict(x=0,z=0,kind=m['kind']),v,ix])
  atlas,added=ground.cut_rows(rows,[r for r in rules if r[0] in ('render20','F20','n26','n29')])
  replaced=[]
  for i,(ref,v,ix) in enumerate(rows):
   vs=v[ix].reshape(-1,3)
   if added.get(i):vs=np.vstack([vs,np.asarray(added[i]).reshape(-1,3)])
   replaced.append(dict(original[i] if i<len(original) else {},kind=ref['kind'],positions=np.round(vs,6).reshape(-1).tolist()))
  repair['ground']=replaced
  nav=read(data/'walk.json');changed=reassign_surface_owners(nav,rules,'verge136')
  summary={'ground':stats,'stairAprons':rst,'groundAtlas':atlas,'ownerPolygonsUpdated':changed,'targetCases':len({r[0] for r in rules})}
  meta['fragmentSeams136']=summary
  dump(out/'ground.json',meta);dump(out/'repair85.json',repair);dump(out/'walk.json',nav);(out/'surface74.js').write_text(src)
  for f in ['ground.bin','ground-indices.bin','ground.json','repair85.json','walk.json']:shutil.copyfile(out/f,data/f)
  shutil.copyfile(out/'surface74.js',js)
 if report:dump(report,summary)
if __name__=='__main__':
 cli=argparse.ArgumentParser(description=__doc__);cli.add_argument('--dist',type=Path,required=True);cli.add_argument('--scripts',type=Path,required=True);cli.add_argument('--report',type=Path)
 a=cli.parse_args();main(a.dist,a.scripts,a.report)
