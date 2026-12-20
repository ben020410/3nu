"""Apply surveyed single-carriageway zebra crossings on the raw terrain.

Expects the checked survey result and writes a complete local staging bundle.
For --preview, pass the IDs of the crossings to show before running all sites.
"""
import argparse,collections,importlib.util,json
from pathlib import Path

import numpy as np
from shapely import union_all
from shapely.geometry import LineString,Polygon

helper=importlib.util.spec_from_file_location('joins',Path(__file__).with_name('rebuild-road-joins128.py'))
joins=importlib.util.module_from_spec(helper);helper.loader.exec_module(joins)

REVIEWED={'456509809','1544364781','1544364782','1544364805','1544364832','1544364836',
          '1544364838','1544364843','1544364844','1544364847','1544364848','1544574875','1544574880',
          '1544574881','1544574887','1544574888','1544574889','1544574892','1544574900','1544714434',
          '1544714437','1544714444','1544714446','1544714465','1544778669','1544778672'}
MARK='parkingLine41'

def rectangles(row):
    center=np.asarray(row['asphaltCenter']);axis=np.asarray(row['axis']);along=np.asarray(row['roadAxis'])
    across=joins.left(along);side=joins.left(axis);width=row['width'];half=row['footwidth']/2
    step=.94 if width==6 else .99
    if across@axis<0:across=-across
    def quad(lower,upper):
        points=[]
        for t,n in [(lower,-half),(upper,-half),(upper,half),(lower,half)]:
            point=center+across*t
            points.append(point+along*((n-(point-np.asarray(row['ends'][0]))@side)/(along@side)))
        return points
    bars=[quad((j-(width-1)/2)*step-.24,(j-(width-1)/2)*step+.24) for j in range(width)]
    return bars,Polygon(quad(-width/2-.12,width/2+.12)).buffer(.36,join_style='mitre')

def mark_gaps(nav,footprints):
    ring=nav['ring33'];result={}
    offsets=[-ring['edgeMark']['offset'],-ring['laneWidth'],-ring['centerMark']['offset'],
              ring['centerMark']['offset'],ring['laneWidth'],ring['edgeMark']['offset']]
    for name in ['route','approach']:
        p=np.asarray(ring[name]);closed=name=='route'
        stations=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
        tangent=np.array([joins.unit(p[(1 if closed else len(p)-1) if j==len(p)-1 else j+1]-
                                    p[(len(p)-2 if closed else 0) if j==0 else j-1]) for j in range(len(p))])
        d=np.linspace(0,stations[-1],int(np.ceil(stations[-1]/.22))+1)
        seg=np.searchsorted(stations[1:],d).clip(0,len(p)-2);mix=((d-stations[seg])/(stations[seg+1]-stations[seg]))[:,None]
        centers=p[seg]+mix*(p[seg+1]-p[seg]);v=tangent[seg]+mix*(tangent[seg+1]-tangent[seg])
        normals=np.column_stack((-v[:,1],v[:,0]))/np.linalg.norm(v,axis=1)[:,None]
        gaps={}
        for off in offsets:
            path=centers+normals*off;intervals=[]
            for poly in footprints:
                x0,z0,x1,z1=poly.bounds
                candidates=np.flatnonzero((path[:,0]>x0-1)&(path[:,0]<x1+1)&(path[:,1]>z0-1)&(path[:,1]<z1+1))
                for ids in np.split(candidates,np.nonzero(np.diff(candidates)>1)[0]+1):
                    if len(ids)<2:continue
                    line=LineString(path[ids]);cut=line.intersection(poly)
                    for part in getattr(cut,'geoms',[cut]):
                        if part.geom_type!='LineString' or part.is_empty or part.length<.02:continue
                        # Convert the intersected offset polyline distances to
                        # centerline stations, matching RingRoad33.alignment.
                        ls=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path[ids],axis=0),axis=1))]
                        from shapely.geometry import Point
                        lo,hi=sorted(np.interp(line.project(Point(pt)),ls,d[ids]) for pt in [part.coords[0],part.coords[-1]])
                        intervals.append([round(lo,3),round(hi,3)])
            gaps[str(off)]=sorted(intervals)
        result[name]=gaps
    return result

def run(data,selection,out,preview):
    if out.exists() and any(out.iterdir()) or out.resolve().is_relative_to(data.resolve()):
        raise ValueError('Select an empty external staging path')
    meta=joins.load(data/'ground.json');nav=joins.load(data/'walk.json')
    assert meta.get('eastJunction129') and not meta.get('campusCrossings129')
    rows=joins.load(selection);ids=REVIEWED if not preview else set(preview.split(','))
    assert ids <= REVIEWED and ids <= {r['id'] for r in rows}
    rows=[r for r in rows if r['id'] in ids]
    rules=[];envelopes=[];nominal={};actual=collections.Counter();changed=collections.Counter()
    for r in rows:
        bars,env=rectangles(r);envelopes.append(env)
        for j,bar in enumerate(bars):
            key=(r['id'],j);poly=Polygon(bar);nominal[key]=poly.area
            rules.append((key,np.min(bar,axis=0),np.max(bar,axis=0),joins.lines(bar)))
    existing=np.fromfile(data/'ground.bin','<f4');indices=np.fromfile(data/'ground-indices.bin','<u4')
    entries=[];receivers=collections.defaultdict(list);add=collections.defaultdict(list);new=collections.defaultdict(list)
    for c in meta['chunks']:
        m=dict(c=c,p=existing[c['offset']:c['offset']+3*c['count']].reshape(-1,3),i=indices[c['indexOffset']:c['indexOffset']+c['indexCount']].reshape(-1,3))
        entries.append(m);receivers[c['x'],c['z'],c['kind']].append(m)
    for m in entries:
        c=m['c'];kind=c['kind']
        if kind!='road':continue
        triangles=m['p'][m['i']];xz=triangles[:,:,::2];lo=xz.min(1);hi=xz.max(1)
        tilelo, tilehi=lo.min(0),hi.max(0);near=collections.defaultdict(list)
        for key,mn,mx,planes in rules:
            if np.any(mn>=tilehi) or np.any(mx<=tilelo):continue
            for idx in np.flatnonzero(((lo<mx)&(hi>mn)).all(1)):near[idx].append((key,planes))
        drop=[]
        for j,masks in near.items():
            tri=list(triangles[j].astype(float));remain=[tri];paint=[]
            for key,planes in masks:
                nextpolys=[]
                for face in remain:
                    inn,rest=joins.partition(face,planes)
                    if inn:
                        paint.append(inn);actual[key]+=joins.area(inn);nextpolys.extend(rest)
                    else:nextpolys.append(face)
                remain=nextpolys
            if not paint:continue
            assert abs(sum(joins.area(f) for f in remain+paint)-joins.area(tri))<1e-7
            drop.append(j)
            target=c['x'],c['z'],MARK
            if not receivers[target]:
                copy={k:v for k,v in c.items() if k not in ('count','offset','indexCount','indexOffset')};copy['kind']=MARK
                rec=dict(c=copy,p=np.empty((0,3),'<f4'),i=np.empty((0,3),'<u4'))
                receivers[target].append(rec);new[id(m)].append(rec)
            receiver,=receivers[target]
            for obj,faces in [(m,remain),(receiver,paint)]:
                for face in faces:
                    for b,cc in zip(face[1:],face[2:]):
                        if joins.area([face[0],b,cc])>1e-10:add[id(obj)].extend((face[0],b,cc))
        if drop:
            m['i']=np.delete(m['i'],drop,axis=0);changed['sourceTriangles']+=len(drop)
    assert all(.95 <=actual[key]/area<=1.00015 for key,area in nominal.items()), [(k,actual[k]/n) for k,n in nominal.items() if not .95<=actual[k]/n<=1.00015]
    out.mkdir(exist_ok=True,parents=True);po=io=0;final=[]
    with (out/'ground.bin').open('wb') as pf,(out/'ground-indices.bin').open('wb') as ix:
        for orig in entries:
            for m in [orig,*new[id(orig)]]:
                if id(m) in add:
                    a,ids2=np.unique(np.asarray(add[id(m)],'<f4'),axis=0,return_inverse=True)
                    m['i']=np.vstack([m['i'],ids2.reshape(-1,3)+len(m['p'])]);m['p']=np.vstack([m['p'],a])
                p=m['p'];ii=m['i'].astype('<u4',copy=False);c=m['c'];c.update(offset=po,count=len(p),indexOffset=io,indexCount=ii.size)
                p.tofile(pf);ii.tofile(ix);po+=p.size;io+=ii.size;final.append(c)
    meta.update(chunks=final,vertices=po//3,triangles=io//3,bytes=4*(po+io),campusCrossings129=sorted(ids))
    joins.save(out/'ground.json',meta)
    nav['ring33']['crossingGaps129']=mark_gaps(nav,envelopes)
    joins.save(out/'walk.json',nav)
    print(json.dumps(dict(crossings=len(rows),bars=len(nominal),areaM2=sum(actual.values()),minimumAsphaltRatio=min(actual[k]/v for k,v in nominal.items()),**changed),indent=2))

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    for k in ('data','selection','out'):ap.add_argument('--'+k,type=Path,required=True)
    ap.add_argument('--preview');args=ap.parse_args();run(args.data,args.selection,args.out,args.preview)
