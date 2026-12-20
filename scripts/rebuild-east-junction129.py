"""Refine two curb returns at Nakseongdae-ro and its mapped eastern branch.

Input is any complete raw data directory already carrying eastCrossings129.
Writes three raw ground assets to an empty staging directory, preserving other edits.
Requires NumPy and Shapely >= 2.1. Dimensions are model geometry, not a site survey.
"""
import argparse
from collections import defaultdict
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

import numpy as np
from shapely import constrained_delaunay_triangles, union_all
from shapely.geometry import Polygon


def read(p):
    return json.loads(p.read_bytes())


def unit(p):
    return p / np.linalg.norm(p)


def fillet(corner, outgoing1, outgoing2, radius):
    corner, outgoing1, outgoing2 = map(np.array, (corner, outgoing1, outgoing2))
    u, v = unit(outgoing1-corner), unit(outgoing2-corner)
    theta = math.acos(u @ v)
    tangent = radius / math.tan(theta/2)
    center = corner + unit(u+v)*radius/math.sin(theta/2)
    a, b = (corner+d*tangent-center for d in (u,v))
    angle = math.atan2(a[1],a[0])
    rotation = math.atan2(a[0]*b[1]-a[1]*b[0],a@b)
    arc = [center + radius*np.array([math.cos(t),math.sin(t)]) for t in np.linspace(angle,angle+rotation,14)]
    return Polygon([corner,*arc])


def masks(data):
    osm = ET.parse(data/'source.osm')
    nodes = {n.get('id'):n for n in osm.iter('node')}
    ways = {w.get('id'):w for w in osm.iter('way')}
    refs = lambda w:[n.get('ref') for n in w.iter('nd')]
    tags = lambda elm:{t.get('k'):t.get('v') for t in elm.iter('tag')}
    shared = '14191105196'
    branch, trunk = '1560095918', '1544574907'
    assert shared in refs(ways[branch]) and shared in refs(ways[trunk])
    assert tags(ways[branch])['highway'] == tags(ways[trunk])['highway'] == 'residential'
    roads = {r['id']:r for r in read(data/'walk.json')['roads']}
    crossing = '1544574884'
    n0, n1, n2 = refs(ways[crossing])
    assert n0 in refs(ways['1544574885']) and n2 in refs(ways['1544574883']) and n1 in refs(ways[branch])
    assert tags(ways[crossing])['crossing:markings'] == tags(nodes[n1])['crossing:markings'] == 'zebra'
    assert all(roads[k]['layer']=='0:no:no' for k in (trunk, branch, crossing,'1544574883','1544574885'))
    assert roads[trunk]['width'] == roads[branch]['width'] == 6
    # Exact raw asphalt corners and tangent samples. The model corner radius, 3.2 m,
    # fits the existing verge under the two curved sidewalk turns; neither enters a sidewalk.
    returns = union_all([fillet([514.657,849.892],[514.128,843.769],[518.376,849.057],3.2),
                         fillet([515.174,855.923],[515.756,863.0],[519.852,854.872],3.2)])
    # Both aprons follow the mapped sidewalk centers on their outside, then taper
    # from the full-width branch crossing to the existing road/grass boundary.
    south = Polygon([(517.04,839.22),(517.01,843.02),(517.78,844.62),(519.68,845.62),
                     (524.89,844.26),(530.3,841.45),(528.4,844.25),(525.5,845.96),
                     (522.1,848.77),(514.1,850.55),(514.28,845.8),(515.43,842.5)])
    north = Polygon([(518.47,866.),(518.32,862.21),(519.14,858.42),(520.56,857.18),
                     (530.2,853.2),(528.8,852.05),(526.9,852.4),(522.3,853.65),
                     (515.0,855.35),(515.49,860.22),(516.8,863.5)])
    assert north.is_valid and south.is_valid
    a,c,b = np.asarray(roads[crossing]['p'])
    axis = unit(b-a)
    across = np.array([-axis[1],axis[0]])
    branch_dir = unit(np.asarray(roads[branch]['p'][3])-np.asarray(roads[branch]['p'][1]))
    # Stripe stations are measured normal to the branch. This leaves an even
    # curb clearance on both edges of this oblique crossing.
    if branch_dir @ across < 0: branch_dir = -branch_dir
    perp = np.array([-branch_dir[1],branch_dir[0]])
    if perp @ axis < 0: perp *= -1
    # Marks follow the traffic direction and are clipped to the mapped footway
    # corridor, so their ends stay flush with the skew landing on both sides.
    footway = Polygon([a-1.6*across, a+1.6*across, b+1.6*across,b-1.6*across])
    marks=[]
    for j in range(6):
        ctr=c+perp*((j-2.5)*.88)
        m=Polygon([ctr+perp*s+branch_dir*t for s,t in ((-.23,-4),(.23,-4),(.23,4),(-.23,4))])
        marks.append(m.intersection(footway))
    return {'grass':[('road',returns),('path',north.union(south))],
            'road':[('parkingLine41',union_all(marks))]}


def triangles(poly):
    if poly.is_empty: return []
    return [list(g.exterior.coords)[:3] for g in constrained_delaunay_triangles(poly).geoms if g.area>1e-10]


def build(data, out):
    if out.resolve().is_relative_to(data.resolve()) or (out.exists() and any(out.iterdir())):
        raise ValueError('Choose an empty staging directory outside input')
    meta=read(data/'ground.json')
    assert meta.get('eastCrossings129') and not meta.get('eastJunction129')
    rules=masks(data)
    p=np.fromfile(data/'ground.bin','<f4');idx=np.fromfile(data/'ground-indices.bin','<u4')
    pieces=[];receivers=defaultdict(list);new=defaultdict(list);added=defaultdict(list)
    tally=defaultdict(float);cut=defaultdict(int);worst=0.
    for c in meta['chunks']:
        m=dict(c=c,p=p[c['offset']:c['offset']+3*c['count']].reshape(-1,3),
               i=idx[c['indexOffset']:c['indexOffset']+c['indexCount']].reshape(-1,3))
        pieces.append(m);receivers[c['x'],c['z'],c['kind']].append(m)
    for m in pieces:
        c=m['c'];kind=c['kind']
        if kind not in rules:continue
        raw=m['p'][m['i']];xz=raw[:,:,::2];lo,hi=xz.min(1),xz.max(1)
        candidates=np.flatnonzero(((lo < [531,867]) & (hi > [512,839])).all(axis=1))
        drop=[]
        for j in candidates:
            face=Polygon(xz[j]);rem=face
            result=[]
            for dest,mask in rules[kind]:
                inside=rem.intersection(mask)
                if inside.area < 1e-9:continue
                result.append((dest,inside));tally[kind+'->'+dest]+=inside.area
                rem=rem.difference(mask)
            if not result:continue
            drop.append(j);cut[kind]+=1
            result.append((kind,rem))
            # Evaluate the original plane at every new vertex.
            pts=raw[j].astype(float);edges=pts[1:]-pts[0]
            gradient=np.linalg.solve(edges[:,::2],edges[:,1]); total=0.
            handed=np.linalg.det(edges[:,::2])
            for dest,geom in result:
                key=c['x'],c['z'],dest
                if key not in receivers:
                    copy={k:v for k,v in c.items() if k not in ('offset','count','indexOffset','indexCount')}
                    copy['kind']=dest
                    rec=dict(c=copy,p=np.empty((0,3),'<f4'),i=np.empty((0,3),'<u4'))
                    receivers[key].append(rec);new[id(m)].append(rec)
                receiver,=receivers[key]
                for verts in triangles(geom):
                    vv=np.asarray(verts);sign=np.linalg.det(vv[1:]-vv[0]); total+=abs(sign)/2
                    if handed*sign<0:vv=vv[::-1]
                    yy=pts[0,1]+(vv-pts[0,::2])@gradient
                    added[id(receiver)].extend(np.column_stack((vv[:,0],yy,vv[:,1])))
            worst=max(worst,abs(total-face.area));assert abs(total-face.area)<1e-7
        if drop:m['i']=np.delete(m['i'],drop,axis=0)
    assert 2<tally['grass->road']<9 and 12<tally['grass->path']<90 and 8<tally['road->parkingLine41']<13, tally
    out.mkdir(exist_ok=True,parents=True);po=io=0;final=[]
    with (out/'ground.bin').open('wb') as pf,(out/'ground-indices.bin').open('wb') as ix:
        for old in pieces:
            for m in [old,*new[id(old)]]:
                if id(m) in added:
                    a,ids=np.unique(np.asarray(added[id(m)],'<f4'),axis=0,return_inverse=True)
                    m['i']=np.vstack([m['i'],ids.reshape(-1,3)+len(m['p'])]);m['p']=np.vstack([m['p'],a])
                vs=m['p'];ind=m['i'].astype('<u4',copy=False);c=m['c'];c.update(offset=po,count=len(vs),indexOffset=io,indexCount=ind.size)
                vs.tofile(pf);ind.tofile(ix);po+=vs.size;io+=ind.size;final.append(c)
    meta.update(chunks=final, vertices=po//3,triangles=io//3,bytes=4*(po+io),
                eastJunction129={'branch':'1560095918','trunk':'1544574907','crossing':'1544574884'})
    (out/'ground.json').write_text(json.dumps(meta,ensure_ascii=False,separators=(',',':')))
    print(json.dumps(dict(areasM2=dict(tally),sourceFaces=dict(cut),maxAreaError=worst),indent=2))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--data',type=Path,required=True)
    parser.add_argument('--out',type=Path,required=True);args=parser.parse_args();build(args.data,args.out)
