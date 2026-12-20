"""Refit the existing repair85 ground atlas beside Gwanjeong's pharmacy-side stair.
Run with the local dist/data directory. Keeps the existing mask and stair geometry.
"""
import argparse, json, math
from pathlib import Path
from shapely.geometry import Point, Polygon, box
from shapely.ops import triangulate

def smooth(t):
    t=min(1,max(0,t))
    return t*t*(3-2*t)

def run(data):
    path=data/'repair85.json'
    raw=json.loads(path.read_text())
    lib=json.loads((data/'walk.json').read_text())['precinct29']['library']
    u,v=lib['u'],lib['v']
    ox,oz=lib['origin']
    base=lib['base']
    def local(pt):
        dx,dz=pt[0]-ox,pt[2]-oz
        return dx*u[0]+dz*u[1], dx*v[0]+dz*v[1]
    def world(a,d,h):
        return [round(ox+u[0]*a+v[0]*d,7),round(base+h,7),round(oz+u[1]*a+v[1]*d,7)]
    flight=next(f for f in lib['surfaces'] if f['id']=='far-stair25-1')
    landing=flight['hi']
    a0,foot=local([flight['from'][0],0,flight['from'][1]])
    edge=a0+flight['width']/2
    _,crest=local([flight['to'][0],0,flight['to'][1]])
    assert abs(edge-131.8)<.001 and abs(foot+21)<.001
    # Last point and tangent lie on the retained eastern edge of the mapped pavement.
    cutlen=11.2
    def toe(a):
        t=min(1,max(0,(a-edge)/cutlen))
        # Cubic Hermite: turn gently away from the first tread, rejoin the pavement.
        end=-25.519
        return (1-smooth(t))*foot+smooth(t)*end+(t*t*t-t*t)*(.105*cutlen)
    contour=[(edge+cutlen*i/28,toe(edge+cutlen*i/28)) for i in range(29)]
    # A thin rectangular domain contains the old meandering interface. The outer
    # endpoint is acquired from the old road edge, never changes adjacent tiles.
    mask=Polygon(contour+[(edge+cutlen,foot+1.4),(edge,foot+1.4)])
    target=box(edge,-27.2,edge+cutlen,foot+1.4)
    region=Polygon([local([x,0,z]) for x,z in next(r['p'] for r in raw['regions'] if r['id']=='A')])
    def grade(a,d,h):
        # Existing ground under the tread is not raised into the stair. The bank
        # immediately outside meets the inclined exposed cheek continuously.
        if not edge-.04<a<edge+12 or not -38<d<foot+1.4:return h
        gradeU=smooth((edge+12-a)/11.5)*smooth((d+38)/3.3)
        # Honour the independently generated ground at all outer mask seams.
        gradeU*=smooth(region.boundary.distance(Point(a,d))/1.75)
        relative=toe(a)-d
        run=foot-crest
        shoulder=1.4
        if relative<=run-shoulder:
            rise=max(0,relative)
        elif relative<run+shoulder:
            rise=run-(run+shoulder-relative)**2/(4*shoulder)
        else:
            rise=run
        t=rise/run
        first=landing*t
        # About 15 cm of the original stone stringer remains visible along the flight.
        shaped=max(0,first-.14*t)
        return h+(shaped-h)*gradeU
    output={g['kind']:[] for g in raw['ground']}
    changed=0; recut=0;before_area=after_area=0.; converted=0.
    for g in raw['ground']:
        kind=g['kind']; dest=output[kind];p=g['positions']
        for i in range(0,len(p),9):
            verts=[p[i+j:i+j+3] for j in (0,3,6)]
            coords=[local(x) for x in verts]
            ax,ay=zip(*coords)
            if kind not in ('road','grass') or max(ax)<edge-.04 or min(ax)>edge+12 or max(ay)<-38 or min(ay)>foot+1.4:
                dest.extend(p[i:i+9]);continue
            poly=Polygon(coords);original=poly.area
            if original<1e-10:
                dest.extend(p[i:i+9]);continue
            before_area+=original
            a,b,c=coords
            h=[x[1]-base for x in verts]
            den=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            def at(x,z):
                f=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(z-a[1]))/den
                k=((b[0]-a[0])*(z-a[1])-(x-a[0])*(b[1]-a[1]))/den
                return grade(x,z,h[0]+f*(h[1]-h[0])+k*(h[2]-h[0]))
            inside=poly.intersection(target)
            if inside.area<1e-9:
                dest.extend(n for x,z in coords for n in world(x,z,at(x,z)))
                after_area+=original;changed+=1;continue
            # Seed every split piece from its original triangle plane, then assign it
            # to exactly one material. Geometry outside the new interface is retained.
            groups=[(kind,poly.difference(target)),('road',inside.intersection(mask)),('grass',inside.difference(mask))]
            for own,pieces in groups:
                for geom in getattr(pieces,'geoms',[pieces]):
                    if geom.geom_type!='Polygon' or geom.area<1e-10:continue
                    tris=[geom] if len(geom.exterior.coords)==4 else [t for t in triangulate(geom) if geom.covers(t.representative_point()) and geom.covers(t)]
                    if abs(sum(t.area for t in tris)-geom.area)>1e-7:
                        import shapely
                        tris=list(shapely.get_parts(shapely.constrained_delaunay_triangles(geom)))
                    for t in tris:
                        pts=list(t.exterior.coords)[:3]; sign=(pts[1][0]-pts[0][0])*(pts[2][1]-pts[0][1])-(pts[2][0]-pts[0][0])*(pts[1][1]-pts[0][1])
                        if sign*den<0:pts.reverse()
                        output[own].extend(n for x,z in pts for n in world(x,z,at(x,z)))
                        after_area+=t.area
                        if own!=kind:converted+=t.area
            recut+=1
    if converted < .01:
        print('The paved edge already follows the stair foot; keeping existing slopes.')
        return
    if abs(before_area-after_area)>1e-5:
        raise ValueError(f'Projected ground area changed: {before_area} -> {after_area}')
    for g in raw['ground']:g['positions']=output[g['kind']]
    path.write_text(json.dumps(raw,separators=(',',':'),ensure_ascii=False))
    print('existing faces regraded/repartitioned:',changed,recut,'projected area:',before_area,after_area,'remapped area:',converted)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('data',type=Path);run(p.parse_args().data)
