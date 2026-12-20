"""Retessellate confirmed shared road/footway nodes on the existing ground planes.
Run from the repository root with Python and numpy. The output directory receives
only changed assets and their manifests, for review before local integration.
"""
import argparse
import gzip
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET
import numpy as np

# Source road, receiving footway, shared OSM node, selected model endpoint.
# The student's cross-path has paving on both sides. Others meet a grass verge.
JOINS = [
    ('167609801', '167609802', '1789933618', (-115.121, 336.387)),
    ('167658426', '456144029', '2044015730', (-105.428, -15.674)),
    ('167663929', '456922944', '1790450430', (74.103, 642.161)),
    ('424949443', '483828705', '4243052992', (138.503, -475.915)),
    ('456487333', '456356735', '4526181575', (-111.613, 456.924)),
    ('456534589', '168003063', '1793248045', (125.981, 319.667)),
]
TYPES = dict(Float32Array='<f4', Uint16Array='<u2', Uint32Array='<u4')
DATA = Path('dist/data')

def load(p):
    return json.loads(p.read_bytes())

def save(p, obj):
    p.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')))

def unit(v):
    return v / np.linalg.norm(v)

def left(v):
    return np.array([-v[1], v[0]])

def cross(a, b):
    return a[0]*b[1]-a[1]*b[0]

def area(poly):
    if len(poly) < 3:
        return 0
    return abs(sum(cross(v[0:3:2]-poly[0][0:3:2], w[0:3:2]-poly[0][0:3:2]) for v,w in zip(poly[1:],poly[2:])))/2

def lines(points):
    if cross(points[1]-points[0], points[2]-points[1]) < 0:
        points = points[::-1]
    return [(a, left(b-a)) for a,b in zip(points, points[1:] + points[:1])]

def partition(poly, planes):
    outside = []
    for start, norm in planes:
        pos, neg = [], []
        for a,b in zip(poly, poly[1:] + poly[:1]):
            da, db = (a[0:3:2]-start)@norm, (b[0:3:2]-start)@norm
            if da >= 0:
                pos.append(a)
            if da <= 0:
                neg.append(a)
            if da*db < 0:
                p = a+(b-a)*(da/(da-db))
                pos.append(p)
                neg.append(p)
        if area(neg)>1e-11:
            outside.append(neg)
        poly=pos
        if area(poly)<1e-11:
            return [],outside
    return poly,outside

def geometry():
    roads = load(DATA/'walk.json')['roads']
    osm = ET.parse(DATA/'source.osm')
    ways = {w.get('id'):{n.get('ref') for n in w.iter('nd')} for w in osm.iter('way')}
    nodes = {n.get('id'):n for n in osm.iter('node')}
    result = []
    for rid,pid,node,xy in JOINS:
        assert node in ways[rid]&ways[pid]
        assert all(t.get('v') not in ('turning_circle','turning_loop') for t in nodes[node].iter('tag'))
        q = np.array(xy)
        lon,lat=map(float,(nodes[node].get('lon'),nodes[node].get('lat')))
        actual=np.array([(lon-126.952)*111320*math.cos(math.radians(37.459)),(lat-37.459)*111320])
        assert np.linalg.norm(actual-q)<.01, f'OSM node mismatch at {rid}'
        road = next(r for r in roads if r['id']==rid and xy in (tuple(r['p'][0]),tuple(r['p'][-1])))
        path = next(r for r in roads if r['id']==pid and list(xy) in r['p'])
        assert road['layer']==path['layer']=='0:no:no'
        prev = road['p'][1 if road['p'][0]==list(xy) else -2]
        u=unit(q-prev)
        side=left(u)
        radius=road['width']/2
        h=path['width']/2
        index=path['p'].index(list(xy))
        dirs=[unit(np.array(path['p'][i])-q) for i in (index-1,index+1) if 0<=i<len(path['p'])]
        p=lambda f,s: q+f*u+s*side
        box=lines([p(-4.5,-radius-.15),p(radius+.25,-radius-.15),p(radius+.25,radius+.15),p(-4.5,radius+.15)])
        rules = []
        if len(dirs)==2:
            # Carry the cross-path through its shared node, with a mitred bend.
            d1,d2=-dirs[0],dirs[1]
            bisector=unit(left(d1)+left(d2))
            corner=bisector*h/(bisector@left(d1))
            for a,b,c,d in [(q-10*d1-left(d1)*h,q-corner,q+corner,q-10*d1+left(d1)*h),
                             (q-corner,q+10*d2-left(d2)*h,q+10*d2+left(d2)*h,q+corner)]:
                rules.append(('path',lines([a,b,c,d])))
            rules.append(('road',[(q,-u)]))
            background='plaza'
        else:
            v=dirs[0]
            assert v@u > .85
            normal=left(v)*h
            rules.append(('road',lines([p(-4.5,-radius-.15),q-normal,q+normal,p(-4.5,radius+.15)])))
            rules.append(('path',lines([q-normal,q+v*10-normal,q+v*10+normal,q+normal])))
            background='grass'
        result.append((rid,q,box,rules,background))
    return result

def cut_tri(tri, site):
    _,q,box,rules,background=site
    whole=list(tri)
    inside, untouched=partition(whole,box)
    if not inside:
        return None
    pieces=[('road',poly) for poly in untouched]
    pending=[inside]
    for kind,planes in rules:
        remaining=[]
        for poly in pending:
            inn,rest=partition(poly,planes)
            if inn:
                pieces.append((kind,inn))
            remaining.extend(rest)
        pending=remaining
    pieces.extend((background,p) for p in pending)
    if all(k=='road' for k,p in pieces):
        return None
    # Every piece keeps the original triangle's height, winding and UV plane.
    assert abs(sum(area(p) for _,p in pieces)-area(whole)) < max(1e-7,area(whole)*1e-9)
    return pieces

def process(meshes, sites):
    from collections import defaultdict
    extra=defaultdict(list)
    counts=defaultdict(lambda:[0,0.,0])
    # Resolve material receivers by tile and by the already-existing material.
    for key,m in meshes.items():
        if key[2]!='road':
            continue
        fields,indices=m['a'],m['i']
        pos=fields['position']; tris=pos[indices][:,:,[0,2]]
        low,high=tris.min(1),tris.max(1)
        drop=[]
        for site in sites:
            rid,q=site[:2]
            near=np.where(((low<q+7)&(high>q-7)).all(1))[0]
            for j in near:
                corners=np.column_stack([a[indices[j]] for a in fields.values()]).astype(float)
                pieces=cut_tri(corners,site)
                if pieces is None:
                    continue
                assert j not in drop
                drop.append(j);counts[rid][0]+=1
                for kind,poly in pieces:
                    dest=(key[0],key[1],kind)
                    assert dest in meshes and list(fields)==list(meshes[dest]['a'])
                    if kind!='road':
                        counts[rid][1]+=area(poly)
                    for a,b in zip(poly[1:],poly[2:]):
                        t=[poly[0],a,b]
                        if area(t)>1e-10:
                            extra[dest].extend(t);counts[rid][2]+=1
        if drop:
            keep=np.ones(len(indices),dtype=bool);keep[drop]=False
            m['i']=indices[keep];m['changed']=True
    for key,verts in extra.items():
        m=meshes[key];a=np.asarray(verts,dtype='<f4')
        # Deduplicate new shared vertices including all material attributes.
        a,ix=np.unique(a,axis=0,return_inverse=True)
        base=len(m['a']['position']);m['i']=np.vstack((m['i'],ix.reshape(-1,3)+base));off=0
        for name,orig in m['a'].items():
            dim=orig.shape[1];m['a'][name]=np.vstack((orig,a[:,off:off+dim]));off+=dim
        m['changed']=True
    assert set(counts)=={s[0] for s in sites}
    return dict(counts)

def candidates(objects,sites):
    result={}
    for key,m in objects:
        if key[2] not in ('road','grass','plaza','path'):continue
        p=m['a']['position'][:,[0,2]]
        if not any(np.all(p.min(0)<s[1]+7) and np.all(p.max(0)>s[1]-7) for s in sites):continue
        t=p[m['i']];low,high=t.min(1),t.max(1)
        if not any((((low<s[1]+7)&(high>s[1]-7)).all(1)).any() for s in sites):continue
        if key in result:raise ValueError(f'ambiguous nearby tile {key}')
        result[key]=m
    return result

def raw(out,sites):
    meta=load(DATA/'ground.json')
    pos=np.fromfile(DATA/'ground.bin','<f4')
    idx=np.fromfile(DATA/'ground-indices.bin','<u4')
    entries=[]
    for c in meta['chunks']:
        key=(c['x'],c['z'],c['kind'])
        m={'a':{'position':pos[c['offset']:c['offset']+3*c['count']].reshape(-1,3)},'i':idx[c['indexOffset']:c['indexOffset']+c['indexCount']].reshape(-1,3)}
        entries.append((key,m))
    counts=process(candidates(entries,sites),sites)
    po=io=0
    with (out/'ground.bin').open('wb') as pf,(out/'ground-indices.bin').open('wb') as ix:
        for c,(_,m) in zip(meta['chunks'],entries):
            p=m['a']['position'];i=m['i'].astype('<u4')
            c.update(offset=po,count=len(p),indexOffset=io,indexCount=i.size)
            p.tofile(pf);i.tofile(ix);po+=p.size;io+=i.size
    meta.update(vertices=po//3,triangles=io//3,bytes=(po+io)*4)
    meta['roadJoins128']={'nodes':[row[2] for row in JOINS]}
    save(out/'ground.json',meta)
    return counts

def cached(out,sites):
    static=DATA/'static119';target=out/'static119';target.mkdir(exist_ok=True)
    manifest=load(static/'ground.json')
    meshes=[];objects={}
    for chunk in manifest['chunks']:
        buf=gzip.decompress((static/chunk['file']).read_bytes())
        for item in chunk['meshes']:
            def unpack(f):
                return np.frombuffer(buf,dtype=TYPES[f['type']],offset=f['offset'],count=f['count'])
            key=tuple(item['name'].split('-',3)[1:3])+(item['material'].removeprefix('ground-'),)
            fields={name:unpack(f).reshape(-1,2 if name=='uv' else 3) for name,f in item['fields'].items()}
            obj={'a':fields,'i':unpack(item['indices']).reshape(-1,3)}
            objects[id(item)]=obj
            meshes.append((key,obj))
    counts=process(candidates(meshes,sites),sites)
    for chunk in manifest['chunks']:
        if not any(objects[id(i)].get('changed') for i in chunk['meshes']):
            continue
        buf=bytearray()
        def pack(a,t):
            a=a.astype(TYPES[t],copy=False);f=dict(offset=len(buf),count=a.size,type=t);buf.extend(a.tobytes());buf.extend(bytes(-len(buf)%4));return f
        for item in chunk['meshes']:
            m=objects[id(item)]
            for name,a in m['a'].items():item['fields'][name]=pack(a,'Float32Array')
            item['indices']=pack(m['i'],'Uint16Array' if len(m['a']['position'])<65536 else 'Uint32Array')
        chunk['bytes']=len(buf);(target/chunk['file']).write_bytes(gzip.compress(buf,compresslevel=9,mtime=0))
    save(target/'ground.json',manifest)
    return counts

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path);args=parser.parse_args()
    if 'roadJoins128' in load(DATA/'ground.json'):
        raise SystemExit('These ground assets already include BUILD128 road joins.')
    if args.output.resolve().is_relative_to(DATA.resolve()) or (args.output.exists() and any(args.output.iterdir())):
        raise SystemExit('Choose a new or empty staging directory outside dist/data.')
    args.output.mkdir(parents=True,exist_ok=True);sites=geometry()
    a=raw(args.output,sites);b=cached(args.output,sites)
    print(json.dumps({'desktop':a,'mobile':b},indent=2))
