"""Match entrance-tagged OSM nodes to the existing exterior, leaving bespoke models alone."""
import json, math, xml.etree.ElementTree as ET
from pathlib import Path
from shapely.geometry import LineString, Point

root=Path(__file__).resolve().parents[1]/'dist'/'data'
def read(name): return json.loads((root/name).read_text())
campus=read('campus.json'); profiles=read('official-profiles.json')
cache=read('static119/manifest.json')['buildings']; nav=read('walk.json')
osm=ET.parse(root/'source.osm'); nodes={n.get('id'):n for n in osm.iter('node')}; ways={w.get('id'):w for w in osm.iter('way')}
lon,lat=campus['origin']; sx=111320*math.cos(math.radians(lat))
roads=[(LineString(r['p']),r['width']/2) for r in nav['roads'] if len(r['p'])>1 and r['category']!='road']
accepted=[]
for b in campus['buildings']:
 id=b['id']; profile=profiles.get(id)
 if not profile: continue
 profile.pop('entrances129',None)
 if id not in ways or id not in cache: continue
 ordinary=any(i['record']['name']=='building-'+id+'-detail-glass' for i in cache[id]['meshes'])
 if not ordinary:continue
 # Bespoke builders also reuse the official glass primitive; exclude those owners.
 if any(any(k.startswith('exterior') for k in (m['record'].get('metadata') or {})) for m in cache[id]['meshes']):continue
 if profile.get('lowerGlassHeight') or any(k.startswith('finish') for k in profile):continue
 poly=b['p']; edges=list(zip(poly,poly[1:]+poly[:1])); sign=1 if sum(a[0]*d[1]-a[1]*d[0] for a,d in edges)>0 else -1
 for ref in dict.fromkeys(v.get('ref') for v in ways[id].findall('nd')):
  nd=nodes[ref]; tags={t.get('k'):t.get('v') for t in nd.findall('tag')}
  if tags.get('entrance') not in ('main','yes') or tags.get('access') in ('private','no'):continue
  p=Point((float(nd.get('lon'))-lon)*sx,(float(nd.get('lat'))-lat)*111320)
  if min((g.distance(p)-w for g,w in roads),default=100)>2.4: continue
  dist,i,t,q=min((g.distance(p),i,g.project(p),g.interpolate(g.project(p))) for i,e in enumerate(edges) if (g:=LineString(e)).length>.05)
  if dist>0.35:continue
  a,d=edges[i];dx,dz=d[0]-a[0],d[1]-a[1];length=math.hypot(dx,dz);ux,uz=dx/length,dz/length
  # Both ends must lie on the actual wall including straight OSM way subdivisions.
  if any(min(LineString(e).distance(Point(q.x+s*ux,q.y+s*uz)) for e in edges)>.055 for s in (-.88,.88)):continue
  n=[round(sign*uz,4),round(-sign*ux,4)]; rec={'node':ref,'p':[round(q.x,3),round(q.y,3)],'out':n}
  if any(math.dist(rec['p'],v['p'])<1.9 for v in profile.get('entrances129',[])): continue
  profile.setdefault('entrances129',[]).append(rec);accepted.append((id,ref))
(root/'official-profiles.json').write_text(json.dumps(profiles,ensure_ascii=False,separators=(',',':')))
print(len(accepted),'doors on',len(set(a for a,b in accepted)),'buildings')
