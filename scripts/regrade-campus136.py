"""Refit original campus surfaces in place. Reapply to an ungraded BUILD135-based candidate.
The reference for each grade is the adjacent in-game paving, not a surveyed street elevation.
"""
import argparse,importlib.util,json,math
from collections import defaultdict
from pathlib import Path
from functools import lru_cache
import numpy as np
import shapely as sh
from shapely.geometry import Point
from shapely.strtree import STRtree

def load(p):return json.loads(p.read_bytes())
def dump(p,v):p.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')))
def sm(t):
    t=np.clip(t,0,1)
    return t*t*(3-2*t)
def fields(spec):
    result=[]
    for key,r in spec.items():
        if r.get('stair') or key=='h1-1':continue
        xy=np.asarray(r['pts']);a,b=xy[[0,-1]];u=b-a;s=np.linalg.norm(u);u=u/s;v=np.array([-u[1],u[0]])
        # Apply the joined longitudinal grade across the traversable width and
        # leave both neighbouring strips at their pre-existing elevations.
        half=2.8 if key in ('n15','n21','h1-1') else 2.0
        if key in ('n22','n23','h3-3','h3-0'):half=3.5
        rise=r['baseline'][-1]-r['baseline'][0]
        result.append(dict(key=key,a=a,b=b,u=u,v=v,s=s,half=half,ha=r['baseline'][0],grade=rise/s,
                           points=xy,section=r['crossSections'],center=(a+b)/2,radius=s/2+half+5.0))
    return result
def raw_meshes(data):
    meta=load(data/'ground.json');raw=np.fromfile(data/'ground.bin','<f4');indices=np.fromfile(data/'ground-indices.bin','<u4')
    for c in meta['chunks']:
        p=raw[c['offset']:c['offset']+c['count']*3].reshape(-1,3)
        ix=indices[c['indexOffset']:c['indexOffset']+c['indexCount']].reshape(-1,3)
        yield c,p,ix,meta
class UnderlyingGround:
    def __init__(self,data,rects):
        tri=[]
        for _,p,ix,_ in raw_meshes(data):
            if not len(p):continue
            mn=p[:,::2].min(0);mx=p[:,::2].max(0)
            rs=[r for r in rects if np.all(mx>=r[0])and np.all(mn<=r[1])]
            if not rs:continue
            ts=p[ix];lo=ts[:,:,::2].min(1);hi=ts[:,:,::2].max(1);sel=np.zeros(len(ts),bool)
            for a,b in rs:sel|=np.all(hi>=a,axis=1)&np.all(lo<=b,axis=1)
            tri.extend(ts[sel])
        t=np.asarray(tri,dtype=np.float64);n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);mask=abs(n[:,1])>.0000001
        self.t=t[mask];self.n=n[mask];self.tree=STRtree(sh.polygons(self.t[:,:,::2]))
    @lru_cache(maxsize=100000)
    def at(self,x,z):
        hits=self.tree.query(Point(x,z).buffer(.00012),predicate='intersects')
        if not len(hits):return (88.659263,)
        a=self.t[hits,0];n=self.n[hits]
        return tuple(a[:,1]-(n[:,0]*(x-a[:,0])+n[:,2]*(z-a[:,2]))/n[:,1])
def cellvals(cells,ids,p):
    return np.array([cells[i][2]+(p-cells[i][1])@cells[i][3] for i in ids])
def stairgrades(cfg,roads,plans,spec,source):
    ids={v['stair']for v in spec.values()if v.get('stair')}
    mdl=importlib.util.spec_from_file_location('stair_authoring',source/'scripts/build-campus-steps132.py')
    mod=importlib.util.module_from_spec(mdl);mdl.loader.exec_module(mod)
    rects=[]
    for row in cfg['regions']:
        if row['id'] in {'outdoor-steps132-'+i for i in ids}|{'engineering-lane135-2','outdoor-steps132-457001560'}:
            bounds=np.asarray(row['bounds']);rects.append((bounds[:2]-.001,bounds[2:]+.001))
    native=UnderlyingGround(source/'dist/data',rects)
    halos=[];results={}
    for plan in plans:
        sid=plan['ids'][0]
        if sid not in ids:continue
        old=np.asarray(plan['offsets']);new=np.maximum(old,0.0)
        # Give the three formerly entirely below-grade stairs a raised upper
        # landing. Carry its height into the surrounding ground with a long
        # transition, avoiding a new step just beyond the last tread.
        high=int(np.argmax(old));halo=None
        if old[high]==0:
            new[high]=min(.4,-old.min()*.55)
            center=np.asarray(roads[plan['ids'][0 if high==0 else -1]]['p'][0 if high==0 else -1])
            halo=dict(key=sid,center=center,rise=new[high],inner=2.4,radius=8.5);halos.append(halo)
        origin=mod.build_plans(roads,[plan])[0];target=mod.build_plans(roads,[dict(plan,offsets=new.tolist())])[0]
        unit=mod.build_plans(roads,[dict(plan,offsets=[1,1])])[0] if halo else None
        tree=STRtree([c[0]for c in origin]);total=0;errs=[];cache={}
        for m in cfg['steps132']['meshes']:
            if m['area']!='outdoor-steps132-'+sid:continue
            points=np.asarray(m['v']).reshape(-1,3)/1e5
            for i,pt in enumerate(points):
                x,y,z=pt;p=pt[::2];key=tuple(pt)
                if key in cache:points[i,1]=cache[key];continue
                hits=tree.query(Point(p).buffer(.00013),predicate='intersects')
                if not len(hits):continue
                olds=cellvals(origin,hits,p);news=cellvals(target,hits,p)
                # Consult the original ground only to choose the correct side
                # of a riser. Preserve each vertex's actual underlying slope.
                d=np.min(np.abs(y-np.asarray(native.at(x,z))[:,None]-olds[None,:]),axis=0)
                k=int(np.argmin(d));dy=news[k]-olds[k]
                if halo:dy+=halov(p[None,:],halo)[0]*(1-cellvals(unit,hits,p)[k])
                points[i,1]=y+dy;cache[key]=y+dy;errs.append(d[k]);total+=int(abs(dy)>.00001)
            m['v']=np.rint(points*1e5).astype(np.int64).ravel().tolist()
        results[sid]=dict(source=old.tolist(),target=new.tolist(),treads=sum(plan['counts']),modified=total,
                          sourceDatumResidual=round(float(max(errs)),4))
    return halos,results,native
def fix_engineering(cfg,roads,plans,source,native):
    # The whole 64 m through-lane had previously been lowered to meet one
    # stair landing. Recover its pre-landing base, then retain each tread
    # at a continuously ascending grade anchored to the through street.
    sid='457001560';rid='456934305';plan=next(p for p in plans if p['ids']==[sid])
    from shapely.geometry import LineString
    mdl=importlib.util.spec_from_file_location('engineering_stair',source/'scripts/build-campus-steps132.py')
    mod=importlib.util.module_from_spec(mdl);mdl.loader.exec_module(mod)
    old=mod.build_plans(roads,[plan])[0];new=mod.build_plans(roads,[dict(plan,offsets=[.24,0])])[0]
    lookup=STRtree([k[0]for k in old]);lane=LineString(roads[rid]['p']);station=lane.project(Point(roads[sid]['p'][-1]))
    hw=roads[rid]['width']/2;off=-1.36;cache={}
    for m in cfg['steps132']['meshes']:
        if m['area'] not in ('engineering-lane135-2','outdoor-steps132-'+sid):continue
        pts=np.asarray(m['v']).reshape(-1,3)/1e5
        for v in pts:
            x,y,z=v;key=tuple(v)
            if key in cache:v[1]=cache[key];continue
            pt=Point(x,z);xy=v[::2];along=abs(station-lane.project(pt))
            w=(1-sm((lane.distance(pt)-hw-.15)/4.85))*(1-sm((along-3.5)/(32.06-3.5)))
            hits=lookup.query(pt.buffer(.00013),predicate='intersects')
            oh=cellvals(old,hits,xy);nh=cellvals(new,hits,xy)
            author_delta=w*(off-max(oh,default=0))
            base=y-author_delta
            if 'engineering-lane135' in m['area']:
                # Mesh boundaries follow the native in-game datum. Earlier
                # 3 m triangulation approximated the analytic curve, so pin
                # this flat source lane itself to its existing native datum.
                v[1]=min(native.at(x,z),key=lambda a:abs(a-base)) if w>.00001 else y
            elif len(hits):
                source_y,side=min(((by,j)for by in native.at(x,z)for j in range(len(oh))),key=lambda q:abs(base-q[0]-oh[q[1]]))
                v[1]=source_y+nh[side]
            cache[key]=v[1]
        m['v']=np.rint(pts*100000).astype(np.int64).ravel().tolist()
    entry=next(row for row in cfg['engineeringLandings135'] if row['stair']==sid)
    entry['offset']=0
def halov(p,h):return h['rise']*(1-sm((np.linalg.norm(p-h['center'],axis=1)-h['inner'])/(h['radius']-h['inner'])))
def box_overlap(mn,mx,q):
    c=q['center'];r=q['radius'];return np.all(mx>=c-r) and np.all(mn<=c+r)
def bank_fields(fs):
    # The planted slope behind the library has an uphill EW grade between
    # the path toe and the library precinct. On the main-library plaza the
    # lower access and upper terrace instead meet along NS. Reconstruct each
    # whole cross-section so a narrow transect cannot turn into a new ledge.
    for f in fs:
        if f['key']=='n22':
            f['center']=np.array([7.,-75.]);f['radius']=15;f['bank']='annex';f['innerLip']=False
        if f['key']=='h3-3':
            f['center']=np.array([20.,82.]);f['radius']=15;f['bank']='forecourt'
def bank_grade(p,y,site):
    x,z=p.T
    if site=='annex':
        left=88.65926
        right=np.interp(z,[-85,-82,-78,-74,-70,-66,-62],[95.7,95.7,95.55,94.8,93.2,92.05,91.75])
        # Both berms flatten at the toe/crest, for an earthwork profile
        # rather than a vertical retaining wall built from a grass polygon.
        mix=sm((x+1.5)/17.0)
        target=left+(right-left)*mix
        weight=sm((x+6)/5)*sm((20-x)/5)*sm((z+88)/5)*sm((-62-z)/6)
    else:
        lower=np.interp(x,[6,10,13,16,18,20,22,24,26,28,30,32,36],
                             [90.91,90.91,90.91,90.5,88.85,88.74,89.0,89.58,90.42,91.4,92.48,92.91,93.109])
        target=lower+(93.10926-lower)*sm((z-76)/7)
        weight=sm((x-7)/5)*sm((35-x)/5)*sm((z-73)/3)*sm((92-z)/5)
    return weight*(target-y)
def delta(verts,fs,halos):
    p=verts[:,::2];Y=verts[:,1];d=np.zeros(len(p))
    for h in halos:d=np.maximum(d,halov(p,h))
    banks=[]
    for f in fs:
        if f.get('bank'):
            banks.append(f);continue
        rel=p-f['a'];s=np.sum(rel*f['u'],axis=1);t=np.sum(rel*f['v'],axis=1)
        # Smoothly share a grade at the edges and continue uphill or
        # downhill according to BOTH endpoints of the transect.
        w=(1-sm((abs(t)-f['half'])/3.25))*sm((s+2.5)/2.5)*sm((f['s']+2.5-s)/2.5)
        if f['key'] in ('n15','n16','n21'):
            samples=f['points'];seg=np.diff(samples,axis=0);length=np.linalg.norm(seg,axis=1);unit=seg/length[:,None]
            nearest=np.full(len(p),np.inf);al=np.zeros(len(p));ac=np.zeros(len(p));at=0.0
            for i,((ux,uz),seglen) in enumerate(zip(unit,length)):
                dx=p[:,0]-samples[i,0];dz=p[:,1]-samples[i,1]
                fraction=dx*ux+dz*uz;clamped=np.clip(fraction,-2.5 if i==0 else 0,seglen+2.5 if i==len(seg)-1 else seglen)
                ds=(dx-clamped*ux)**2+(dz-clamped*uz)**2;better=ds<nearest
                nearest=np.where(better,ds,nearest);al=np.where(better,at+clamped,al);ac=np.where(better,-dx*uz+dz*ux,ac);at+=seglen
            s=al;t=ac
            w=(1-sm((np.sqrt(nearest)-f['half'])/3.25))*sm((s+2.5)/2.5)*sm((at+2.5-s)/2.5)
            # Midline carries the real approach gradient around the bend.
            # Taper the banking to retain the outer street and its kerb.
            target=f['ha']+s*(f['grade']*f['s']/at)
            d=np.maximum(d,w*np.maximum(0,target-Y));continue
        section=f['section'];begin,end=section['heights'];
        lateral=section['start']+np.arange(len(begin))*section['step']
        h0=np.interp(t,lateral,begin);h1=np.interp(t,lateral,end)
        proposed=h0+(h1-h0)*(s/f['s'])-Y
        # Restrict each positive grade change to the reviewed neighbourhood.
        d=np.maximum(d,w*np.clip(proposed,0,2.45))
    for f in banks:
        b=bank_grade(p,Y,f['bank']);d=np.where(abs(b)>1e-6,b,d)
    return d
def rebuild(ts,fs,hs):
    # Refine only original triangles which intersect a correction. A common
    # edge refinement gives adjoining triangles matching midpoint samples;
    # original vertices, XZ support, material and winding are preserved.
    out=[];affected=[];queue=ts
    while len(queue):
        ab=queue[:,1]-queue[:,0];bc=queue[:,2]-queue[:,1];ca=queue[:,0]-queue[:,2]
        lengths=np.array([np.linalg.norm(k[:,::2],axis=1)for k in (ab,bc,ca)]).T
        p=queue[:,:,::2];lo=p.min(1);hi=p.max(1)
        intersects=np.zeros(len(queue),bool)
        for f in (*fs,*hs):
            c=f['center'];r=f['radius'];intersects|=np.all(hi>=c-r,axis=1)&np.all(lo<=c+r,axis=1)
        k=np.argmax(lengths,axis=1);maxEdge=np.full(len(queue),1.15)
        for f in fs:
            if f.get('innerLip'):
                near=np.all(hi>=f['center']-f['radius'],axis=1)&np.all(lo<=f['center']+f['radius'],axis=1)
                maxEdge[near]=.85
        big=(np.max(lengths,axis=1)>maxEdge)&intersects
        if big.any():
            subt=queue[big];edge=k[big];row=np.arange(len(subt))
            a=subt[row,edge];b=subt[row,(edge+1)%3];c=subt[row,(edge+2)%3];mid=(a+b)/2
            kids=np.concatenate([np.stack([a,mid,c],axis=1),np.stack([mid,b,c],axis=1)])
        else:kids=[]
        t=queue[~big];loc=intersects[~big]
        if len(t):
            if np.any(loc):
                xyz=t[loc].copy();d=delta(xyz.reshape(-1,xyz.shape[-1]),fs,hs).reshape(-1,3)
                xyz[:,:,1]+=d;t[loc]=xyz
                sel=np.abs(d).max(1)>1e-5
                if sel.any():affected.append(xyz[sel])
            out.append(t)
        queue=kids
    return np.vstack(out),np.vstack(affected)if affected else np.empty((0,3,3))
def main():
    root=Path(__file__).resolve().parents[1];p=argparse.ArgumentParser(description=__doc__);p.add_argument('--root',type=Path,default=root);p.add_argument('--stats',type=Path);a=p.parse_args()
    data=a.root/'dist/data';source=a.root/'source-data';spec=load(source/'campus-grade136.json');cfg=load(data/'repair85.json')
    if cfg.get('nativeGrade136'):raise SystemExit('Grade already present')
    roads={r['id']:r for r in load(data/'walk.json')['roads']};plans=load(source/'campus-steps132.json')['plans']
    hs,stats,native=stairgrades(cfg,roads,plans,spec,a.root)
    fix_engineering(cfg,roads,plans,a.root,native);fs=fields(spec)
    for f in fs:
        if f['key'] in ('n15','n23'):
            f['radius']+=1;f['innerLip']=1.15
    bank_fields(fs)
    allp=[];alli=[];hits=[];counts={};offset=0;ioff=0
    for c,p,ix,meta in raw_meshes(data):
        q=(c['x'],c['z'],c['kind']);mn=p[:,::2].min(0);mx=p[:,::2].max(0)
        f=[x for x in fs if box_overlap(mn,mx,x)];h=[x for x in hs if box_overlap(mn,mx,x)]
        if f or h:
            tri=p[ix];lo=tri[:,:,::2].min(1);hi=tri[:,:,::2].max(1);watch=np.zeros(len(ix),bool)
            for z in (*f,*h):watch|=np.all(hi>=z['center']-z['radius'],axis=1)&np.all(lo<=z['center']+z['radius'],axis=1)
            if watch.any():
                new,changed=rebuild(tri[watch].astype(float),f,h)
                if len(changed):
                    hits.append(changed);keep=ix[~watch]
                    v,idx=np.unique(new.reshape(-1,3).astype('<f4'),axis=0,return_inverse=True)
                    ix=np.vstack([keep,idx.reshape(-1,3)+len(p)]);p=np.vstack([p,v]);counts[str(q)]=len(changed)
        c.update(offset=offset,count=len(p),indexOffset=ioff,indexCount=ix.size);offset+=p.size;ioff+=ix.size
        allp.append(p.ravel());alli.append(ix.ravel())
    np.concatenate(allp).astype('<f4').tofile(data/'ground.bin');np.concatenate(alli).astype('<u4').tofile(data/'ground-indices.bin')
    meta.update(vertices=offset//3,triangles=ioff//3,bytes=(offset+ioff)*4,gradeContinuity136='campus-grade136.json');dump(data/'ground.json',meta)
    # The custom humanities precinct has a separately stored walkable mesh.
    humanities=load(data/'humanities45.json')
    t=np.asarray(humanities['triangles']);nf=[f for f in fs if f['key'] in ('h3-3','h2-1','h2-5','h3-0')]
    new,changed=rebuild(t,nf,[]);humanities['triangles']=new.round(7).tolist();dump(data/'humanities45.json',humanities)
    # Existing engineering approach meshes include a narrow local pull-down
    # independent of the source terrain triangles. Refit that mesh as well.
    for m in cfg['steps132']['meshes']:
        p=np.asarray(m['v']).reshape(-1,3)/1e5
        if not len(p):continue
        f=[x for x in fs if box_overlap(p[:,::2].min(0),p[:,::2].max(0),x)]
        if not f:continue
        ix=np.asarray(m['ix']).reshape(-1,3);new,changed=rebuild(p[ix],f,[])
        if len(changed):
            v,idx=np.unique(np.rint(new.reshape(-1,3)*1e5).astype(np.int64),axis=0,return_inverse=True)
            m.update(v=v.ravel().tolist(),ix=idx.ravel().tolist())
    finish=load(data/'finish43.json')
    tops=np.asarray(finish['triangles']);update,changed=rebuild(tops,fs,hs)
    if len(changed):
        finish['triangles']=update.round(7).tolist();dump(data/'finish43.json',finish)
    # The original library-bank cutout is owned by Repair85 rather than
    # the tiled terrain. Its triangles touch the native grass at one shared
    # edge and must receive precisely the same continuous grade.
    for g in cfg['ground']:
        t=np.asarray(g['positions']).reshape(-1,3,3)
        if not len(t):continue
        new,changed=rebuild(t,fs,hs)
        if len(changed):g['positions']=new.round(6).ravel().tolist()
    native=np.vstack(hits);det=np.cross(native[:,1]-native[:,0],native[:,2]-native[:,0])[:,1]
    native=native[np.abs(det)>.00002]
    # Remove the same exclusive stair/approach footprints as Repair85.partition.
    # Underground native faces must never lift a walker on a visible stair.
    from shapely.geometry import Polygon
    import mapbox_earcut
    masks=[Polygon(row['p'])for row in cfg['regions']]
    atlas=STRtree(masks);clipped=[];keep=[]
    polys=sh.polygons(native[:,:,::2]);tri_ids,mask_ids=atlas.query(polys,predicate='intersects')
    affected=defaultdict(list)
    for k,j in zip(tri_ids,mask_ids):affected[k].append(j)
    for i,t in enumerate(native):
        if i not in affected:keep.append(t);continue
        remaining=polys[i].difference(sh.union_all([masks[j] for j in affected[i]]))
        if remaining.is_empty:continue
        basis=t[1:,::2]-t[0,::2];slope=np.linalg.solve(basis,t[1:,1]-t[0,1])
        for poly in sh.get_parts(remaining):
            if poly.geom_type!='Polygon' or poly.area<1e-8:continue
            rings=[np.asarray(r.coords)[:-1]for r in [poly.exterior,*poly.interiors]];xy=np.vstack(rings)
            order=mapbox_earcut.triangulate_float64(xy,np.cumsum(list(map(len,rings)),dtype='uint32'))
            height=t[0,1]+np.sum((xy-t[0,::2])*slope,axis=1)
            clipped.extend(np.column_stack([xy[:,0],height,xy[:,1]])[order.reshape(-1,3)])
    native=np.asarray(keep+clipped);v,ix=np.unique(np.rint(native.reshape(-1,3)*100000).astype(np.int64),axis=0,return_inverse=True)
    cfg['nativeGrade136']=dict(v=v.ravel().tolist(),ix=ix.ravel().tolist())
    dump(data/'repair85.json',cfg)
    out=dict(stairs=stats,nativeChunks=counts,collisionTriangles=len(native))
    if a.stats:dump(a.stats,out)
    print('Updated',len(stats),'stairs and',len(counts),'native pavement groups;',len(native),'collision triangles',flush=True)
if __name__=='__main__':main()
