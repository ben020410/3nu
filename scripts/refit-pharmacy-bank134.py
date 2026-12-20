"""Refit the upper/lower pharmacy access lanes and their existing Region B bank.
The render mesh and player floor queries read the same replacement atlas.
"""
import argparse,json,math
from pathlib import Path
from functools import lru_cache
from shapely.geometry import Polygon,Point,LineString,box
import shapely
import numpy as np
import mapbox_earcut
from shapely.ops import unary_union

def run(data):
    path=data/'repair85.json'
    atlas=json.loads(path.read_bytes())
    if 'pharmacyApproach134' in atlas:return
    nav=json.loads((data/'walk.json').read_bytes())
    roads={r['id']:r for r in nav['roads']}
    low=roads['37929023']['p']
    high=roads['457001557']['p']
    footprint=Polygon(next(r['p'] for r in atlas['regions'] if r['id']=='B'))
    flights=unary_union([Polygon(q['p']) for q in atlas['stairFootprints']])
    south_steps=LineString(roads['167597850']['p'])
    by_kind={q['kind']:q['positions'] for q in atlas['ground']}
    def smooth(t):
        t=max(0,min(1,t))
        return t*t*(3-2*t)
    def axis(way,z):
        for (x0,z0),(x1,z1) in zip(way,way[1:]):
            if min(z0,z1)-.0001<=z<=max(z0,z1)+.0001:
                return x0+(x1-x0)*(z-z0)/(z1-z0)
        raise ValueError(z)
    # Region B's two source lanes span 6.10m in these horizontal sections.
    # Sample the retained lane faces rather than assuming level roads.
    bands={}
    road=by_kind['road']
    for i in range(0,len(road),9):
        v=[road[i+j:i+j+3] for j in (0,3,6)]
        if max(p[2] for p in v)<-153 or min(p[2] for p in v)>-82.9 or min(p[0] for p in v)>25 or max(p[0] for p in v)<-43:continue
        for row in range(math.floor(min(p[2] for p in v)),1+math.floor(max(p[2] for p in v))):
            bands.setdefault(row,[]).append(v)
    def lane_height(x,z):
        for tri in bands.get(math.floor(z),[]):
            (a,y,b),(c,h,e),(f,g,j)=tri
            det=(c-a)*(j-b)-(f-a)*(e-b)
            if abs(det)<1e-10:continue
            u=((x-a)*(j-b)-(z-b)*(f-a))/det
            v=((c-a)*(z-b)-(e-b)*(x-a))/det
            if min(u,v,1-u-v)>=-1e-5:return y+u*(h-y)+v*(g-y)
        return None
    @lru_cache(None)
    def section(z):
        x0,x1=axis(low,z),axis(high,z)
        return x0+3.05,x1-3.05,lane_height(x0+2.7,z),lane_height(x1-2.7,z)
    # The north end of the old vertical lip already tapers to a single
    # point on the adjoining tile. Merge the remaining pairs before fading
    # into that tile so the last 3m cannot retain a sliver of stone.
    seam_values={}
    positions=by_kind['steps']
    for i in range(0,len(positions),3):
        x,y,z=positions[i:i+3]
        if -86<=z<=-83 and 0<x<1.1:
            seam_values.setdefault((round(x,3),z),set()).add(y)
    seam_heights={k:(max(v)+min(v))/2 for k,v in seam_values.items() if len(v)>1}
    # The lower flight interrupts the grass bank, but should not interrupt
    # the bank's own cross-section on either side of its cheeks. Use the
    # flight's registered centreline and rise to fit those two narrow strips.
    first=atlas['stairFootprints'][0]
    front=(np.array(first['p'][0])+np.array(first['p'][3]))/2
    back=(np.array(first['p'][1])+np.array(first['p'][2]))/2
    vx,vz=back-front
    flight_length2=vx*vx+vz*vz
    @lru_cache(None)
    def grade(x,y,z):
        if not -153<z<-83 or x<-42 or x>24:return y
        p=Point(x,z)
        if not footprint.covers(p):return y
        a,b,lo,hi=section(z)
        # The original landing cuts through a lane sample at a handful of
        # stations. The neighbouring face of that lane has the same level.
        if -140<z<-115 and (lo is None or hi is None):
            lo=lo if lo is not None else lane_height(a-2.25,z)
            hi=hi if hi is not None else lane_height(b+2.25,z)
        if x<a-.002 or x>b+.002 or None in (lo,hi) or b-a<2:return y
        # At the installed stair's cheeks keep its stone footings and side trim.
        # The north/south boundaries must still meet the neighbouring atlas.
        weight=smooth((z+153)/4)*smooth((-83-z)/3)*smooth((flights.distance(p)-.3)/3.5)
        if z<-148:weight*=smooth((south_steps.distance(p)-2.15)/2)
        t=min(1,max(0,(x-a)/(b-a)))
        y=seam_heights.get((round(x,3),z),y)
        h=lo+(hi-lo)*smooth(t)
        result=y+(h-y)*weight
        if -141<z<-115:
            # Extents are the measured endpoints of the two broken bank
            # faces in the old atlas. The 4m fade meets unaltered turf.
            seam=-19.62047+(z+137)*.61447
            cross=abs(x-seam)/math.sqrt(1+.61447**2)
            blend=(1-smooth((cross-1)/8))*smooth((z+141)/4)*smooth((-115-z)/4)
            if blend:
                t=max(0,min(1,((x-front[0])*vx+(z-front[1])*vz)/flight_length2))
                near_stair=(1-smooth(flights.distance(p)/4))*smooth(min(x-a,b-x)/1.5)
                cheek=atlas['base']+first['lo']+(first['hi']-first['lo'])*t
                target=h+(cheek-h)*near_stair
                result+=(target-result)*blend
        return round(result,6)
    touched=0; stone=0; new_grass=[]
    for kind in ('grass','steps'):
        pos=by_kind[kind];out=[]
        for i in range(0,len(pos),9):
            old=pos[i:i+9];new=old.copy()
            for j in (0,3,6):new[j+1]=grade(*old[j:j+3])
            if new!=old:touched+=1
            # The old 1cm-model-width lip consisted of nearly vertical stone
            # triangles. When its banks meet, return its footprint to the slope.
            if kind=='steps' and new!=old:
                d0=abs(new[1]-new[4]);d1=abs(new[1]-new[7]);d2=abs(new[4]-new[7])
                pairs=[(j,k) for j,k in [(0,3),(0,6),(3,6)] if math.hypot(new[j]-new[k],new[j+2]-new[k+2])<.002]
                if pairs and max(abs(new[j+1]-new[k+1]) for j,k in pairs)<.02:
                    new_grass.extend(new[:3]+new[6:]+new[3:6]);stone+=1;continue
            out.extend(new)
        pos[:]=out
    by_kind['grass'].extend(new_grass)
    # Match the incoming lane's mapped 5m width and the existing apron on both
    # sides at north row -83. Transition within B; all other areas are unchanged.
    rows=[]
    for z in range(-92,-82):
        t=smooth((z+92)/9)
        x=axis(low,z)
        laneHalf=3.05+(.5*roads['37929023']['width']*math.sqrt(1+.03607**2)-3.05)*t
        # At -83, the adjoining eastern pavement ends at x=-.94.
        outer=3.05+(axis(low,-83)*-1-.94-3.05)*t
        rows.append((z,x-3.05,x-laneHalf,x+laneHalf,x+outer))
    def ribbon(a,b):
        return Polygon([(r[a],r[0]) for r in rows]+[(r[b],r[0]) for r in reversed(rows)])
    slab=unary_union([ribbon(1,2),ribbon(3,4)])
    changes=[]
    for kind in ['road','grass']:
        pos=by_kind[kind];out=[]
        for i in range(0,len(pos),9):
            ts=[pos[i+j:i+j+3] for j in (0,3,6)]
            if all(p[2]<-92 for p in ts) or all(p[2]>-83 for p in ts) or all(p[0]>0 for p in ts) or all(p[0]<-12 for p in ts):
                out.extend(pos[i:i+9]);continue
            ps=[(p[0],p[2]) for p in ts]
            poly=Polygon(ps)
            if poly.area<1e-8 or not poly.intersects(slab):
                out.extend(pos[i:i+9]);continue
            toApron=poly.intersection(slab)
            if toApron.area<1e-8:
                out.extend(pos[i:i+9]);continue
            (ax,ay,az),(bx,by,bz),(cx,cy,cz)=ts
            det=(bx-ax)*(cz-az)-(bz-az)*(cx-ax)
            for target,arr in [(poly.difference(slab),out),(toApron,changes)]:
                for pp in shapely.get_parts(target):
                    if pp.geom_type!='Polygon' or pp.area<1e-8:continue
                    rings=[np.asarray(r.coords)[:-1] for r in [pp.exterior,*pp.interiors]]
                    vertices=np.vstack(rings)
                    ends=np.cumsum([len(r) for r in rings],dtype='uint32')
                    indices=mapbox_earcut.triangulate_float64(vertices,ends)
                    for vertices3 in vertices[indices].reshape(-1,3,2):
                        ring=list(vertices3)
                        a,b,c=ring
                        if ((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*det<0:ring.reverse()
                        for x,z in ring:
                            u=((x-ax)*(cz-az)-(z-az)*(cx-ax))/det
                            v=((bx-ax)*(z-az)-(bz-az)*(x-ax))/det
                            arr.extend([round(x,7),round(ay+u*(by-ay)+v*(cy-ay),7),round(z,7)])
        pos[:]=out
    by_kind['rearPaving'].extend(changes)
    # The old rectangular landing was aligned with the world axes instead of
    # the first stair. Carry the road up to both ends of the actual first
    # riser, then use turf outside this short approach.
    landing=next(q for q in atlas['surfaces'] if q['id']=='repair85-lower')
    original_ring=landing['p']
    old=Polygon(original_ring)
    f=atlas['stairFootprints'][0]['p']
    left,right=np.array(f[0]),np.array(f[3])
    direction=np.array(f[0])-np.array(f[1]);direction/=np.linalg.norm(direction)
    entrance=Polygon([left,right,right+direction*7,left+direction*7])
    near,further=old.bounds[1]-5,old.bounds[3]+5
    lane=Polygon([(axis(low,near)+3.05,near),(-40,near),(-40,further),(axis(low,further)+3.05,further)])
    asphalt=entrance.union(lane)
    first=Polygon(f)
    oldbase=old.difference(first)
    def emit_poly(shape,out,get_y):
        for poly in shapely.get_parts(shape):
            if poly.geom_type!='Polygon' or poly.area<1e-8:continue
            rings=[np.asarray(r.coords)[:-1] for r in [poly.exterior,*poly.interiors]]
            pts=np.vstack(rings)
            ix=mapbox_earcut.triangulate_float64(pts,np.cumsum([len(r) for r in rings],dtype='uint32'))
            for tri in pts[ix].reshape(-1,3,2):
                a,b,c=tri
                if (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0:tri=tri[::-1]
                for x,z in tri:out.extend([round(x,7),round(get_y(x,z),7),round(z,7)])
    # Only the few adjoining source triangles touched by the stair entrance
    # are repartitioned. Both sides interpolate the very same edge heights.
    # Match both edges of the old cutout at the same elevation. The former
    # stone slab and the first metre of road approach are level in this atlas.
    cutout=old.union(entrance)
    def transition_height(x,z,y):
        distance=cutout.distance(Point(x,z))
        return atlas['base']+(y-atlas['base'])*smooth(distance/1.5)
    for i in range(0,len(by_kind['grass']),3):
        x,y,z=by_kind['grass'][i:i+3]
        if -31<x<-14 and -139<z<-126:
            by_kind['grass'][i+1]=round(transition_height(x,z,y),7)
    retained=[];changed_area=0
    grass=by_kind['grass']
    for i in range(0,len(grass),9):
        original=grass[i:i+9]
        tri=np.array(original).reshape(3,3)
        if min(tri[:,2])>-127.9 or max(tri[:,2])<-136.4 or min(tri[:,0])>-16.9 or max(tri[:,0])<-25:
            retained.extend(original);continue
        poly=Polygon(tri[:,[0,2]])
        new_road=poly.intersection(entrance)
        if new_road.area<1e-8:retained.extend(original);continue
        changed_area+=new_road.area
        a,b,c=np.linalg.solve(np.column_stack((tri[:,0],tri[:,2],np.ones(3))),tri[:,1])
        original_y=lambda x,z:transition_height(x,z,a*x+b*z+c)
        emit_poly(poly.difference(entrance),retained,original_y)
        emit_poly(new_road,by_kind['road'],lambda x,z:atlas['base'])
    grass[:]=retained
    # Only the original landing's uncovered footprint is returned to the
    # ground. No triangle is emitted under a riser.
    road_back=oldbase.intersection(asphalt)
    turf_back=oldbase.difference(asphalt)
    emit_poly(road_back,by_kind['road'],lambda x,z:atlas['base'])
    emit_poly(turf_back,by_kind['grass'],lambda x,z:atlas['base'])
    assert abs(road_back.area+turf_back.area-oldbase.area)<1e-8
    for key in ['surfaces','stairTreads','stairFootprints']:
        atlas[key]=[q for q in atlas[key] if q['p']!=original_ring]
    removes={tuple(p)for p in original_ring}
    faces=atlas['stairFaces'];kept=[]
    for i in range(0,len(faces),9):
        tri=[faces[i+j:i+j+3]for j in (0,3,6)]
        if all((x,z)in removes and abs(y-atlas['base'])<.301 for x,y,z in tri):continue
        # The optical V in the carriageway was the old slab's segmented
        # vertical return. Its top triangles alone do not account for that lip.
        if all(old.boundary.distance(Point(x,z))<1e-5 and abs(y-atlas['base'])<.31 for x,y,z in tri):
            continue
        kept.extend(faces[i:i+9])
    atlas['stairFaces']=kept
    atlas['pharmacyApproach134']={'adjustedFaces':touched,'rejoinedBankFaces':stone,
        'landingRoadArea':round(road_back.area,4),'landingTurfArea':round(turf_back.area,4),
        'approachGroundReassigned':round(changed_area,4)}
    path.write_text(json.dumps(atlas,ensure_ascii=False,separators=(',',':')))
    print(atlas['pharmacyApproach134'])
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('data',type=Path);run(p.parse_args().data)
