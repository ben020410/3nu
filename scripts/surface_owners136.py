"""Keep material polygons and their original source IDs consistent with the triangulated floor."""
import shapely as sh
from shapely.geometry import Polygon

def reassign_surface_owners(nav,rules,suffix):
 tree=sh.STRtree([g for u,src,dst,g in rules]);edited=0;surfs=[]
 for n in nav['surfaces']:
  kind=n['kind'];g=Polygon(n['outer'],n.get('holes',[])).buffer(0);parts=[]
  # Resolve only the original owner of a mask. Preserve traffic, walkability,
  # elevations, names and source provenance while splitting material boundary.
  for i in sorted(tree.query(g,predicate='intersects')):
   u,src,dst,mask=rules[i]
   if kind not in src:continue
   p=g.intersection(mask)
   if p.area<.008:continue
   parts.append((dst,p));g=g.difference(mask)
  if not parts:surfs.append(n);continue
  edited+=1;geos=[]
  for k,q in [(kind,g)]+parts:
   for p in sh.get_parts(q):
    if p.geom_type!='Polygon' or p.area<.000015:continue
    geos.append((k,p))
  # Keep historical ID for the largest surviving original-kind portion, or the
  # largest replacement if every old face was transferred to the same owner.
  geos.sort(key=lambda q:(q[0]!=kind,-q[1].area))
  for j,(k,p) in enumerate(geos):
   def pts(r):return [[round(x,6),round(z,6)] for x,z in r.coords[:-1]]
   v=dict(n,kind=k,outer=pts(p.exterior),holes=[pts(h) for h in p.interiors]);v['id']=n['id'] if j==0 else f"{n['id']}-{suffix}-{j}";surfs.append(v)
 nav['surfaces']=surfs
 return edited
