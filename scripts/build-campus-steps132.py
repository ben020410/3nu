"""Bake reviewed outdoor stair and approach geometry from the previous static terrain.
Run against an unchanged source build. Keeps the existing ground at the outer boundary.
The compressed rises fit the game's simplified precinct grades; none are survey heights.
"""
import argparse,gzip,json,math
from collections import defaultdict
from pathlib import Path
import numpy as np
from shapely.geometry import Point,Polygon,LineString
from shapely.ops import unary_union
from shapely.strtree import STRtree
import mapbox_earcut

def dump(p,obj):
    p.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')))
def tris(geom):
    if geom.is_empty:return
    if geom.geom_type!='Polygon':
        for a in getattr(geom,'geoms',[]):yield from tris(a)
        return
    if geom.area<1e-7:return
    rings=[np.asarray(r.coords)[:-1] for r in (geom.exterior,*geom.interiors)]
    v=np.vstack(rings); ix=mapbox_earcut.triangulate_float64(v,np.cumsum(list(map(len,rings)),dtype='uint32'));yield from v[ix].reshape(-1,3,2)
def station_frames(coords):
    p=np.asarray(coords,dtype=float);delta=np.diff(p,axis=0);length=np.linalg.norm(delta,axis=1);direction=delta/length[:,None]
    normal=np.c_[-direction[:,1],direction[:,0]];miters=[normal[0]]
    for a,b in zip(normal,normal[1:]):
        n=a+b;n/=np.linalg.norm(n);miters.append(n/max(.5,n@a))
    miters=np.asarray([*miters,normal[-1]]);cum=np.r_[0,np.cumsum(length)]
    def frame(s):
        if s<0:return p[0]+direction[0]*s,normal[0]
        if s>cum[-1]:return p[-1]+direction[-1]*(s-cum[-1]),normal[-1]
        k=min(len(length)-1,np.searchsorted(cum[1:],s,side='right'));t=(s-cum[k])/length[k];return p[k]+delta[k]*t, miters[k]*(1-t)+miters[k+1]*t
    return cum,frame

def build_plans(roads,plans):
    cells=[];walls=[];regions=[];summary=[]
    for plan in plans:
        pieces=[roads[v] for v in plan['ids']];points=[];cuts=[0];counts=plan['counts']
        for seg in pieces:
            if points and points[-1]!=seg['p'][0]: raise ValueError('Unjoined source stair '+seg['id'])
            points.extend(seg['p'] if not points else seg['p'][1:]);cuts.append(len(points)-1)
        stations,frame=station_frames(points);half=pieces[0]['width']/2;outer=plan['shoulder'];lo,hi=plan['offsets']
        # Corners, connected street entrances and both endpoints receive level landings.
        runs=[];riser=(hi-lo)/sum(counts);height=lo
        for di,count in enumerate(counts):
            k0,k1=cuts[di:di+2];flights=[]
            for k in range(k0,k1):
                span=stations[k+1]-stations[k];land=min(2.20,max(.6,span*.16));flights.append((stations[k]+land,stations[k+1]-land))
            sizes=np.array([b-a for a,b in flights]);shares=sizes/sizes.sum()*count;n=np.floor(shares).astype(int)
            for k in np.argsort(-(shares-n))[:count-sum(n)]:n[k]+=1
            cursor=stations[k0]
            for (a,b),qty in zip(flights,n):
                for x in stations[(stations>cursor+.00001)&(stations<a-.00001)]:
                    runs.append((cursor,x,height,height));cursor=x
                if a>cursor:runs.append((cursor,a,height,height))
                for k in range(qty):
                    height+=riser;runs.append((a+(b-a)*k/qty,a+(b-a)*(k+1)/qty,height,height))
                cursor=b
            if cursor<stations[k1]:runs.append((cursor,stations[k1],height,height))
        runs=[(-plan['caps'][0],0,0,lo),*runs,(stations[-1],stations[-1]+plan['caps'][1],hi,0)]
        rings=[];prev=None
        for idx,(a,b,ha,hb) in enumerate(runs):
            if b-a<1e-7:continue
            pa,na=frame(a);pb,nb=frame(b)
            lip=min(.20,(outer-half)*.5)
            stations_across=np.array([-outer,-half-lip,-half,half,half+lip,outer])
            aa=np.array([pa+na*x for x in stations_across])
            bb=np.array([pb+nb*x for x in stations_across])
            # The verge is a continuous bank. Only the stone tread and narrow
            # reveal at its edge expose a vertical riser, never the adjacent street.
            prior=runs[idx-1][3] if idx else ha
            following=runs[idx+1][2] if idx+1<len(runs) else hb
            midside_a=(prior+ha)/2
            midside_b=(hb+following)/2
            AH=[0,midside_a,ha,ha,midside_a,0]
            BH=[0,midside_b,hb,hb,midside_b,0]
            if prev is not None and abs(prior-ha)>.001:
                for j in (1,2,3):
                    walls.append((aa[j],aa[j+1],prev[j],prev[j+1],AH[j],AH[j+1]))
            prev=BH
            rings.append(Polygon([aa[0],bb[0],bb[-1],aa[-1]]))
            for i in range(len(aa)-1):
                quad=np.array([aa[i],bb[i],bb[i+1],aa[i+1]])
                hs=np.array([AH[i],BH[i],BH[i+1],AH[i+1]])
                for ix in ([0,1,2],[0,2,3]):
                    v=quad[ix];poly=Polygon(v);delta=np.linalg.solve(v[1:]-v[0],hs[ix][1:]-hs[ix][0]);cells.append((poly,v[0],hs[ix][0],delta,None))
        poly=unary_union(rings).simplify(.00001,preserve_topology=True)
        if poly.geom_type!='Polygon' or len(poly.interiors):raise ValueError('Invalid ramp envelope')
        regions.append(dict(id='outdoor-steps132-'+plan['ids'][0],p=np.round(np.asarray(poly.exterior.coords)[:-1],5).tolist(),bounds=list(poly.bounds)))
        summary.append(dict(ids=plan['ids'],steps=counts,modelRise=round(abs(hi-lo),3),width=half*2,bounds=list(poly.bounds)))
    return cells,walls,regions,summary

def generate(data,out,spec):
    cfg=json.loads((data/'repair85.json').read_text()); specdata=json.loads(spec.read_text())
    if cfg.get('steps132'):raise ValueError('Already integrated')
    nav=json.loads((data/'walk.json').read_text());roads={r['id']:r for r in nav['roads']};cells,walls,regions,summary=build_plans(roads,specdata['plans'])
    for approach in specdata['pathApproaches']:
        a,b=np.asarray(approach['points'])
        d=(b-a)/np.linalg.norm(b-a)
        normal=np.array([-d[1],d[0]])*approach['width']/2
        polygon=Polygon([a-normal,b-normal,b+normal,a+normal])
        regions.append(dict(id=approach['id'],p=np.asarray(polygon.exterior.coords)[:-1].round(5).tolist(),bounds=list(polygon.bounds)))
        cells.append((polygon,a,0,np.zeros(2),'path'))
    shapes=[v[0] for v in cells];tree=STRtree(shapes)
    parcels=[Polygon(r['p']) for r in regions];parcelsTree=STRtree(parcels)
    def patch_id(point):
        nearest=parcelsTree.nearest(point)
        if parcels[nearest].distance(point)>.001: raise ValueError('Unowned stair triangle')
        return int(nearest)
    owners=[patch_id(s.representative_point()) for s in shapes]
    bykind=defaultdict(list);sourcepolys=[];sourcevalues=[];sourceTiles=[];planes=defaultdict(list)
    manifest=json.loads((data/'static119/ground.json').read_text())
    compact=lambda a:np.asarray(a).round(5).ravel().tolist()
    for chunk in manifest['chunks']:
        raw=gzip.decompress((data/'static119'/chunk['file']).read_bytes())
        def arr(f):return np.frombuffer(raw,{'Float32Array':'<f4','Uint16Array':'<u2','Uint32Array':'<u4'}[f['type']],f['count'],f['offset'])
        for mesh in chunk['meshes']:
            points=arr(mesh['fields']['position']).reshape(-1,3); indices=arr(mesh['indices']).reshape(-1,3);ts=points[indices].astype('float64')
            # Selected neighborhoods are ground level. Preserve unrelated raised structures.
            x,z=ts[:,:,0],ts[:,:,2];keep=np.zeros(len(ts),bool)
            for region in regions:
                x0,z0,x1,z1=region['bounds'];keep|=(x.max(1)>=x0)&(x.min(1)<=x1)&(z.max(1)>=z0)&(z.min(1)<=z1)
            for t in ts[keep]:
                verts=t[:,::2];edge=verts[1:]-verts[0];det=np.linalg.det(edge)
                if abs(det)<1e-7:continue
                basepoly=Polygon(verts);hits=tree.query(basepoly,predicate='intersects')
                if not len(hits):continue
                slope=np.linalg.solve(edge,t[1:,1]-t[0,1]);sourcepolys.append(basepoly);sourceTiles.append(mesh['name'].split('-')[1:3]);sourcevalues.append((verts[0],t[0,1],slope));kind=mesh['material'].removeprefix('ground-')
                intercept=t[0,1]-verts[0]@slope
                planes[(kind,round(intercept,5),round(slope[0],7),round(slope[1],7))].append(basepoly)
    # Flat authored districts contain thousands of triangles. Merge only co-planar faces
    # from the same land cover before clipping the new profile to its original boundary.
    for (kind,y0,gx,gz),polys in planes.items():
        cover=unary_union(polys).simplify(.000005,preserve_topology=True)
        for i in tree.query(cover,predicate='intersects'):
            shape,start,delta,grad,repaint=cells[i]
            for p in tris(shape.intersection(cover)):
                y=y0+p[:,0]*gx+p[:,1]*gz+delta+(p-start)@grad
                if np.linalg.det(p[1:]-p[0])<0:p=p[::-1];y=y[::-1]
                bykind[(owners[i],repaint if repaint and kind=='grass' else kind)].extend(compact(np.column_stack([p[:,0],y,p[:,1]])))
    sourceTree=STRtree(sourcepolys)
    def base(p):
        ids=sourceTree.query(Point(p).buffer(.002),predicate='intersects')
        if not len(ids):raise ValueError('Missing strip base '+str(p))
        return max(sourcevalues[i][1]+(p-sourcevalues[i][0])@sourcevalues[i][2] for i in ids)
    faces=defaultdict(list)
    for a,b,al,bl,ah,bh in walls:
        ay,by=base(a),base(b)
        aa=[a[0],ay+al,a[1]];bb=[b[0],by+bl,b[1]];ab=[a[0],ay+ah,a[1]];ba=[b[0],by+bh,b[1]]
        for t in [[aa,bb,ba],[aa,ba,ab]]:
            tri=np.array(t)
            if np.linalg.norm(np.cross(*(tri[1:]-tri[0])))>.000001:faces[patch_id(Point((a+b)/2))].extend(compact(tri[::-1]))
    cfg['regions']+=regions
    # This terrain is cut from all previous material partitions; add only these exclusive faces.
    def indexed(kind,positions,vertical=False):
        coords=np.rint(np.asarray(positions).reshape(-1,3)*100000).astype(np.int32)
        verts,indices=np.unique(coords,axis=0,return_inverse=True)
        return dict(kind=kind,v=verts.ravel().tolist(),ix=indices.ravel().tolist(),risers=vertical)
    tiles=[sourceTiles[sourceTree.nearest(parcel.representative_point())] for parcel in parcels]
    meshes=[dict(indexed(kind,v),area=regions[area]['id'],tile=tiles[area]) for (area,kind),v in sorted(bykind.items())]
    meshes.extend(dict(indexed('steps',v,True),area=regions[area]['id'],tile=tiles[area]) for area,v in faces.items())
    cfg['steps132']={'regions':[r['bounds'] for r in regions],'meshes':meshes,'source':'campus-steps132.json'}
    out.mkdir(exist_ok=True,parents=True);dump(out/'repair85.json',cfg);dump(out/'steps132-stats.json',dict(plans=summary,triangles={str(k):len(v)//9 for k,v in bykind.items()},riserFaces=sum(len(v)//9 for v in faces.values()),sourceMeshes=len(sourcepolys)))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--data',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--spec',type=Path,default=Path(__file__).resolve().parents[1]/'source-data/campus-steps132.json');a=p.parse_args();generate(a.data,a.out,a.spec)
