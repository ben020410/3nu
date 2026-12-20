"""Reconcile the original 43-dong ground vertices and the 42-1 stair/through path."""
import json,math,sys,importlib.util
from collections import defaultdict
from pathlib import Path
import numpy as np
from shapely.geometry import Point,Polygon,LineString
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely import get_parts
import mapbox_earcut
def js(p):return json.loads(p.read_bytes())
def dump(p,c):p.write_text(json.dumps(c,ensure_ascii=False,separators=(',',':')))
def smooth(t):
    t=max(0,min(1,t));return t*t*(3-2*t)
def joint43(data,cfg):
    # The retired corridor's grass kept its vehicle grade along a strip of
    # bank while the grass on the other side kept its original ground level.
    campus=js(data/'campus.json')
    building=next(b for b in campus['buildings'] if b['id']=='vw/106')
    poly=Polygon(building['p']);base=building['siteDatum']
    meta=js(data/'ground.json');raw=np.fromfile(data/'ground.bin','<f4')
    source_ix=np.fromfile(data/'ground-indices.bin','<u4')
    refs=defaultdict(list);parts=[];triangles=[];all_fixes={}
    lane=next(s['heightProfile']for s in js(data/'walk.json')['surfaces'] if s['id']=='upper-connection26-edge32-0')
    for q in meta['chunks']:
        if (q['x'],q['z'])!=(160,200) or q['kind'] not in ('grass','road','path','plaza'): continue
        p=raw[q['offset']:q['offset']+3*q['count']].reshape(-1,3)
        ix=source_ix[q['indexOffset']:q['indexOffset']+q['indexCount']].reshape(-1,3)
        parts.append((q,p,ix))
        for i in np.flatnonzero((p[:,0]>-38)&(p[:,0]<2)&(p[:,2]>-204)&(p[:,2]<-157)):
            x,y,z=p[i];key=round(float(x),3),round(float(z),3)
            refs[key].append((q['kind'],q['offset']+3*i+1,float(y)))
    for (x,z),rows in refs.items():
        # The surrounding ground supports a continuous uphill road. Adopt
        # the model's existing approach datums as one planar cross-section
        # through both sides, including T-junctions from the former strip.
        # Fade to the outer, unchanged terrain rather than forming a platform
        # around the small building on its western side.
        q0,q1=lane[0],lane[2]
        grade=q0[2]+(z-q0[1])*(q1[2]-q0[2])/(q1[1]-q0[1])
        xmid=-15.7-(max(-196.8,min(-160,z))+172.7)*.13
        w=(1-smooth((abs(x-xmid)-7)/7))*smooth((z+204)/7)*smooth((-157-z)/6)
        if not w:continue
        for _,index,old in rows:
            target=old+(grade-old)*w
            if abs(target-old)>1e-5:
                raw[index]=target;all_fixes[index]=target
    assert all_fixes
    for q,p,ix in parts:
        ids=np.array([(q['offset']+i*3+1) in all_fixes for i in range(len(p))])
        for tri in p[ix[np.any(ids[ix],axis=1)]]:
            pts=tri.astype(float)
            orient=np.linalg.det(pts[1:,::2]-pts[0,::2])
            if abs(orient)<.00002:continue
            triangles.extend(pts.round(6).ravel().tolist())
    raw.tofile(data/'ground.bin')
    cfg.setdefault('heightOnly135',{})['engineering43']=triangles
    return len(all_fixes),len(triangles)//9
def setout(m,tri):
    # Keep integer encoding and preserve the original winding of source faces.
    pts=np.rint(np.asarray(tri).reshape(-1,3)*100000).astype(np.int64);v,ix=np.unique(pts,axis=0,return_inverse=True);m['v']=v.ravel().tolist();m['ix']=ix.ravel().tolist()
def triangulate(poly,y):
    out=[]
    for p in get_parts(poly):
        if p.geom_type!='Polygon' or p.area<1e-8:continue
        rings=[np.array(r.coords)[:-1] for r in [p.exterior,*p.interiors]]
        v=np.vstack(rings);ix=mapbox_earcut.triangulate_float64(v,np.cumsum([len(r)for r in rings],dtype='uint32'))
        for t in v[ix].reshape(-1,3,2):
            if np.linalg.det(t[1:]-t[0])<0:t=t[::-1]
            out.append(np.column_stack((t[:,0],np.repeat(y,3),t[:,1])))
    return out
def stair42(data,cfg,source,scripts):
    fun=importlib.util.spec_from_file_location('steps_source',scripts/'build-campus-steps132.py');mod=importlib.util.module_from_spec(fun);fun.loader.exec_module(mod)
    nav=js(data/'walk.json');roads={r['id']:r for r in nav['roads']};spec=js(source/'campus-steps132.json');plan=next(q for q in spec['plans']if q['ids']==['460919055']);p=roads['460919055']['p'];base=88.65926
    # The first endpoint is dedicated to the stair. The opposite one lies
    # in the middle of a continuous cycleway. Keep the first level and the
    # number of treads, let the upper landing meet the existing through street.
    original=plan.copy();original['offsets']=[-.5,.5]
    final=dict(original,offsets=[-.5,0])
    oc=mod.build_plans(roads,[original])[0];nc=mod.build_plans(roads,[final])[0]
    shapes=[q[0]for q in oc];tree=STRtree(shapes)
    def change(t):
        xyz=np.asarray(t,dtype=float).reshape(-1,3).copy()
        for v in xyz:
            pv=v[::2]; hits=tree.query(Point(pv).buffer(.00011),predicate='intersects')
            assert len(hits)
            values=[]
            for i in hits:
                old=oc[i][2]+(pv-oc[i][1])@oc[i][3]
                new=nc[i][2]+(pv-nc[i][1])@nc[i][3]
                values.append((abs(v[1]-base-old),new-old))
            err,dy=min(values)
            assert err<.001,(v,err)
            v[1]+=dy
        return np.rint(xyz*100000).astype(np.int64).ravel().tolist()
    ms=cfg['steps132']['meshes'];chosen=[]
    for m in ms:
        if m['tile']!=['160','160']:continue
        v=np.asarray(m['v']).reshape(-1,3)/1e5
        if v[:,0].min()<6 or v[:,0].max()>40 or v[:,2].min()<-479 or v[:,2].max()>-450:continue
        m['v']=change(v);chosen.append(m)
    assert len(chosen)==4,len(chosen)
    # Split the stair terminal's existing circular fill at the near edge of
    # the through path. The round arc used to read as an island in the lane.
    street=LineString(roads['230089461']['p']).buffer(roads['230089461']['width']/2,join_style='mitre')
    tread=next(m for m in chosen if m['kind']=='steps' and not m['risers'])
    path=next(m for m in chosen if m['kind']=='path')
    v=np.asarray(tread['v']).reshape(-1,3)/1e5
    remain=[];newpath=list((np.asarray(path['v']).reshape(-1,3)/1e5)[np.asarray(path['ix']).reshape(-1,3)]);switched=0
    for t in v[np.asarray(tread['ix']).reshape(-1,3)]:
        sh=Polygon(t[:,::2]);over=sh.intersection(street)
        if over.area<1e-8:remain.append(t);continue
        assert abs(t[:,1]-base).max()<.001
        newpath+=triangulate(over,base);remain+=triangulate(sh.difference(street),base);switched+=over.area
    setout(path,newpath);setout(tread,remain)
    return len(chosen),switched
def run(data,source,scripts):
    cfg=js(data/'repair85.json')
    if 'engineering43' in cfg.get('heightOnly135',{}):return
    print('43 original vertices and height triangles',joint43(data,cfg))
    print('42-1 regraded batches and transferred area',stair42(data,cfg,source,scripts))
    dump(data/'repair85.json',cfg)
if __name__=='__main__':run(*(Path(v)for v in sys.argv[1:]))
