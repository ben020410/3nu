"""Repartition the ten BUILD136 entry/junction sites on the supplied cumulative terrain.

Run against the current integrator's data, never restore a four-file snapshot.
The caller provides an empty staging directory; no input file is modified.
"""
import argparse
import json
from pathlib import Path
from collections import defaultdict
import os
import tempfile
import numpy as np
from shapely.geometry import Polygon,box
from shapely import union_all
import mapbox_earcut

def read(p):return json.loads(p.read_bytes())
def dump(p,v):p.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')))
def polygons(g):
    if g.geom_type=='Polygon':
        if g.area>1e-9:yield g
    elif hasattr(g,'geoms'):
        for part in g.geoms:yield from polygons(part)
def coords(p):
    return dict(outer=list(p.exterior.coords)[:-1],holes=[list(r.coords)[:-1] for r in p.interiors])
def triangulate(g,original):
    xz=original[:,[0,2]]
    # Use local coordinates so narrow cuts far from the world origin keep their plane.
    edges=xz[1:]-xz[0];slope=np.linalg.solve(edges,original[1:,1]-original[0,1])
    orientation=np.linalg.det(edges)
    for p in polygons(g):
        rings=[np.array(r.coords)[:-1] for r in (p.exterior,*p.interiors)]
        v=np.vstack(rings)
        ix=mapbox_earcut.triangulate_float64(v,np.cumsum([len(r) for r in rings],dtype=np.uint32))
        for a in v[ix].reshape(-1,3,2):
            det=np.linalg.det(a[1:]-a[0])
            if abs(det)<1e-11:continue
            if det*orientation<0:a=a[::-1]
            yield np.c_[a[:,0],(a-xz[0])@slope+original[0,1],a[:,1]]
def append(block,triangles):
    if not triangles:return block
    v,i=block;new=np.asarray(triangles,'<f4').reshape(-1,3)
    return np.concatenate((v,new)),np.concatenate((i,np.arange(len(v),len(v)+len(new),dtype='<u4').reshape(-1,3)))
def fix_stair_owner(src,out,mask):
    # BUILD132 replaces a patch crossing the humanities entrance with indexed
    # stair-surround terrain. Split only its grass top; preserve its graded plane.
    cfg=read(src/'repair85.json');meshes=cfg['steps132']['meshes'];area=0
    for m in list(meshes):
        if m['area']!='outdoor-steps132-456540175' or m['kind']!='grass' or m.get('risers'):continue
        v=np.asarray(m['v'],dtype=float).reshape(-1,3)/100000.;ix=np.asarray(m['ix']).reshape(-1,3)
        keep=[];kept=[];new=[]
        for tri in ix:
            t=v[tri];p=Polygon(t[:,[0,2]]);part=p.intersection(mask)
            if part.area<1e-8:keep.append(tri);continue
            area+=part.area;new.extend(triangulate(part,t));kept.extend(triangulate(p.difference(mask),t))
        if not new:continue
        def pack(mesh,triangles):
            # Weld on the existing 1e-5 source grid so lighting stays continuous.
            points=[tuple(mesh['v'][j:j+3]) for j in range(0,len(mesh['v']),3)];ids={q:i for i,q in enumerate(points)}
            for a in np.rint(np.asarray(triangles).reshape(-1,3)*100000).astype(int).tolist():
                q=tuple(a)
                if q not in ids:ids[q]=len(points);points.append(q)
                mesh['ix'].append(ids[q])
            mesh['v']=[x for q in points for x in q]
        m['ix']=np.asarray(keep,dtype=int).reshape(-1).tolist();pack(m,kept)
        dst=next((q for q in meshes if q['area']==m['area'] and q['tile']==m['tile'] and q['kind']=='path' and not q.get('risers')),None)
        if dst is None:dst={**m,'kind':'path','v':[],'ix':[]};meshes.append(dst)
        pack(dst,new)
    if not 1.5<area<5:raise ValueError(('unexpected stair surround',area))
    dump(out/'repair85.json',cfg);return area

def run(src,out,plan):
    out.mkdir(exist_ok=True,parents=True)
    if any(out.iterdir()):raise ValueError('Use an empty staging directory')
    rows=read(plan);meta=read(src/'ground.json');nav=read(src/'walk.json')
    if 'entry136'in meta:raise ValueError('These ten partitions were already applied')
    masks={r['id']:Polygon(r['mask']) for r in rows}
    verts=np.fromfile(src/'ground.bin','<f4');inds=np.fromfile(src/'ground-indices.bin','<u4')
    blocks=[]; targets={};extras=defaultdict(list);touched=defaultdict(list);mesharea=defaultdict(float)
    for ci,ch in enumerate(meta['chunks']):
        v=verts[ch['offset']:ch['offset']+3*ch['count']].reshape(-1,3);ix=inds[ch['indexOffset']:ch['indexOffset']+ch['indexCount']].reshape(-1,3)
        blocks.append((v,ix))
        tile=(ch['x'],ch['z'],bool(ch.get('baked46')));targets.setdefault((*tile,ch['kind']),ci)
        if not len(v):continue
        bounds=box(v[:,0].min(),v[:,2].min(),v[:,0].max(),v[:,2].max())
        todo=[r for r in rows if ch['kind']==r['source'] and bounds.intersects(masks[r['id']])]
        if not todo:continue
        xyz=v[ix].astype(float);xy=xyz[:,:,[0,2]];lo=xy.min(1);hi=xy.max(1);keep=np.ones(len(ix),dtype=bool);rest=[]
        for r in todo:
            k=r['id'];m=masks[k];a,b,c,d=m.bounds
            for j in np.flatnonzero((hi[:,0]>a)&(lo[:,0]<c)&(hi[:,1]>b)&(lo[:,1]<d)):
                p=Polygon(xy[j])
                if p.area<1e-10:continue
                part=p.intersection(m)
                if part.area<1e-8:continue
                if not keep[j]:raise ValueError('Overlapping operations on the same triangle; recombine masks')
                inside=list(triangulate(part,xyz[j]));outside=list(triangulate(p.difference(m),xyz[j]))
                # Newly placed vertices must account for the full original face before packing.
                got=sum(abs(np.linalg.det(t[1:,[0,2]]-t[0,[0,2]]))/2 for t in inside+outside)
                if abs(got-p.area)>1e-5:raise ValueError(('area mismatch',k,got,p.area))
                keep[j]=False;rest.extend(outside);extras[(*tile,r['dest'])].extend(inside)
                touched[k].append(part);mesharea[k]+=part.area
        if not keep.all():blocks[ci]=append((v,ix[keep]),rest)
    for key,ts in extras.items():
        if key not in targets:
            x,z,baked,kind=key;targets[key]=len(blocks)
            ch=dict(x=x,z=z,kind=kind)
            if baked:ch['baked46']=True
            meta['chunks'].append(ch);blocks.append((np.empty((0,3),'<f4'),np.empty((0,3),'<u4')))
        ci=targets[key];blocks[ci]=append(blocks[ci],ts)
    changes=[]
    for r in rows:
        k=r['id'];g=union_all(touched[k])
        if g.area<.025 or abs(mesharea[k]-g.area)>.005:raise ValueError(('missing or stacked input',k,mesharea[k],g.area))
        if not .75<=g.area/r['expectedArea']<=1.25:raise ValueError(('source has changed; inspect this site',k,g.area,r['expectedArea']))
        faces=[]
        for f in nav['surfaces']:
            if f.get('kind')!=r['source'] or not f.get('outer'):faces.append(f);continue
            pts=np.asarray(f['outer']);a,b,c,d=g.bounds
            if pts[:,0].min()>c or pts[:,0].max()<a or pts[:,1].min()>d or pts[:,1].max()<b:faces.append(f);continue
            p=Polygon(f['outer'],f.get('holes',[])).buffer(0)
            if p.intersection(g).area<1e-7:faces.append(f);continue
            for i,piece in enumerate(sorted(polygons(p.difference(g)),key=lambda p:-p.area)):
                faces.append({**f,'id':f['id']+(f'-entry136-{k}-{i}' if i else ''),**coords(piece)})
        for i,p in enumerate(polygons(g)):faces.append(dict(kind=r['dest'],id=f'entry136-{k}-{i}',**coords(p)))
        nav['surfaces']=faces;changes.append(dict(uid=r['uid'],source=r['source'],dest=r['dest'],area=g.area,sourceTriangles=len(touched[k])))
    po=io=0
    with (out/'ground.bin').open('wb') as pf,(out/'ground-indices.bin').open('wb') as ind:
        for ch,(v,ix) in zip(meta['chunks'],blocks):
            v.astype('<f4',copy=False).tofile(pf);ix.astype('<u4',copy=False).tofile(ind)
            ch.update(offset=po,count=len(v),indexOffset=io,indexCount=ix.size);po+=v.size;io+=ix.size
    changes[0]['stairSurroundArea']=fix_stair_owner(src,out,masks['n1'])
    meta.update(vertices=po//3,triangles=io//3,bytes=(po+io)*4,entry136=changes)
    dump(out/'ground.json',meta);dump(out/'walk.json',nav)
    print(json.dumps(changes,ensure_ascii=False,indent=1))
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--data',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);ap.add_argument('--plan',type=Path,default=Path(__file__).resolve().parent.parent/'source-data/entry136.json')
    a=ap.parse_args()
    if a.out.exists() and (not a.out.is_dir() or any(a.out.iterdir())):
        raise SystemExit('Destination must be empty')
    a.out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=a.out.parent) as temporary:
        result=Path(temporary)/'complete'
        run(a.data,result,a.plan)
        os.replace(result,a.out)
