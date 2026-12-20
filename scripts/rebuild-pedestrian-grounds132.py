"""Apply surveyed recreational ground uses and mapped footway materials.
Input must precede grounds132. Uses the original triangulated ground elevations;
no overlapping top surfaces, new navigation edges or sports-field shortcuts.
The palette and material textures already exist in the normal and mobile build.
Dependencies: NumPy, Shapely 2, mapbox-earcut (same as road-junctions131).
"""
import argparse
from collections import Counter, defaultdict
import importlib.util
import json
import math
from pathlib import Path
import random
import xml.etree.ElementTree as ET

import numpy as np
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import unary_union

spec = importlib.util.spec_from_file_location('road131', Path(__file__).with_name('rebuild-road-junctions131.py'))
road131 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(road131)

def read(path):
    return json.loads(path.read_bytes())

def save(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')))

def ways_at(data):
    doc=ET.parse(data/'source.osm')
    lon,lat=read(data/'campus.json')['origin']
    scale=111320*math.cos(math.radians(lat))
    nodes={n.get('id'):[round((float(n.get('lon'))-lon)*scale,3),round((float(n.get('lat'))-lat)*111320,3)] for n in doc.findall('node')}
    return {w.get('id'):([nodes[n.get('ref')] for n in w.findall('nd') if n.get('ref') in nodes],
                         {t.get('k'):t.get('v') for t in w.findall('tag')}) for w in doc.findall('way')}

def rules_for(data, nav, ways):
    rules=[]
    def add(label, src, dst, shape):
        if not shape.is_empty and shape.area>.001:
            rules.append((label,set(src.split()),dst,shape))
    roads=[LineString(r['p']).buffer(r['width']/2,cap_style='flat') for r in nav['roads'] if r.get('layer','0:no:no')=='0:no:no' and r['category']=='road' and len(r['p'])>=2]
    drive=unary_union(roads)
    for way, sport, color in [('482220677','soccer','turf'),('386890950','basketball','courtGreen')]:
        vertices,tags=ways[way]
        assert tags['sport']==sport
        pitch=Polygon(vertices)
        # Derive the pitch axes from mapped boundaries rather than tracing imagery.
        corners=np.array(pitch.minimum_rotated_rectangle.exterior.coords)[:4]
        sides=np.roll(corners,-1,axis=0)-corners
        lens=np.linalg.norm(sides,axis=1)
        axis=sides[np.argmax(lens)]/lens.max()
        if sport=='basketball':axis=sides[np.argmin(lens)]/lens.min()
        across=np.array([-axis[1],axis[0]])
        center=np.array(pitch.centroid.coords[0]); half=(lens.max()/2,lens.min()/2) if sport=='soccer' else (lens.min()/2,lens.max()/2)
        length,width=half
        def xy(a,b):return center+a*axis+b*across
        def line(pairs):
            return LineString([xy(a,b) for a,b in pairs]).buffer(.115,cap_style='flat',join_style='mitre')
        marks=[]
        for middle,half_width in ([(0,width-2.4)] if sport=='soccer' else [(-width/2,width/2-1.7),(width/2,width/2-1.7)]):
            end=length-(3 if sport=='soccer' else 4.4)
            lo,hi=middle-half_width,middle+half_width
            marks.extend([line([(-end,lo),(end,lo),(end,hi),(-end,hi),(-end,lo)]),line([(0,lo),(0,hi)])])
            radius=4.5 if sport=='soccer' else 1.65
            marks.append(Point(*xy(0,middle)).buffer(radius,quad_segs=18).boundary.buffer(.095))
            for sign in (-1,1):
                depth=8 if sport=='soccer' else 3.65
                span=8.5 if sport=='soccer' else 2.2
                marks.append(line([(sign*end,middle-span),(sign*(end-depth),middle-span),(sign*(end-depth),middle+span),(sign*end,middle+span)]))
        accessible=pitch.difference(drive)
        add(way+'-line','grass lawn path wood sportApron','parkingLine41',unary_union(marks).intersection(accessible))
        add(way+'-field','grass lawn path wood sportApron',color,accessible.buffer(-1.4))
        add(way+'-perimeter','grass lawn path wood sportApron','sportApron',accessible)
        if sport=='soccer':
            # Two OSM access nodes are shared with the adjoining footway/stairs.
            # Ease the last 4.5 model metres into the apron without changing a
            # road lane or constructing an undocumented through-route or gate.
            for access_id in ('482456392','482456410'):
                route=next(r for r in nav['roads'] if r['id']==access_id)
                ps=route['p']
                if pitch.boundary.distance(Point(ps[-1]))<pitch.boundary.distance(Point(ps[0])):ps=list(reversed(ps))
                edge=np.array(ps[0][:2]);outward=np.array(ps[1][:2])-edge
                outward/=np.linalg.norm(outward);normal=np.array([-outward[1],outward[0]])
                w=route['width']/2
                taper=Polygon([edge-normal*(w+.65),edge+normal*(w+.65),
                               edge+4.5*outward+normal*w,edge+4.5*outward-normal*w])
                add(access_id+'-apron','grass lawn','path',taper.difference(pitch).difference(drive))
        if sport=='basketball':
            # Photograph and mapped edge show the path along the dining-hall side.
            dining_edge=LineString([vertices[0],vertices[-2]])
            add(way+'-dining-side','grass lawn','path',dining_edge.buffer(1.8,cap_style='flat').difference(pitch).difference(drive))
    # A narrow pedestrian axis links the engineering buildings through planting.
    # Imagery shows the strip and OSM records stairs, but neither source resolves
    # the rise. Preserve the current floor and stairs, changing only the planting.
    east_stair=next(r for r in nav['roads'] if r['id']=='481917516')
    add(east_stair['id'],'planting','path',LineString(east_stair['p']).buffer(east_stair['width']/2,cap_style='flat').difference(drive))
    shared_deck=unary_union([Polygon(f['p']) for f in nav['landmarks30']['volumes'] if f['id'].startswith('engineering-deck-')])
    for road in nav['roads']:
        id=road['id'].split('/')[0]
        tags=ways.get(id,([],{}))[1]
        if road['category']!='path' or road.get('layer','0:no:no')!='0:no:no' or len(road['p'])<2:continue
        line=LineString(road['p'])
        if id=='777628879':
            add(id,'grass lawn soil wood','path',line.buffer(road['width']/2,cap_style='flat',join_style='round').difference(drive).difference(shared_deck))
        if road['kind']=='path' and tags.get('surface') in ('earth','dirt','unpaved','ground'):
            add(id,'path','soil',line.buffer(road['width']/2+.035,cap_style='flat').difference(drive))
        if id=='1485374568':
            assert float(tags['width'])==road['width']==1.5 and tags.get('surface')=='wood'
            # Surface tag is documented. Keep any hard-surfaced road crossing intact.
            add(id,'path','plazaWood72',line.buffer(.75,cap_style='flat',join_style='round').difference(drive))
    # Only recover the short flares where the mapped pedestrian area contains a
    # walkable aisle ending on its edge. Other surfaces inside the polygon survive.
    for way in ('436660530','436661321','432377532','482456391'):
        vs,tags=ways[way]; assert tags.get('area')=='yes' and tags['highway']=='pedestrian'
        area=Polygon(vs)
        ends=[]
        for r in nav['roads']:
            if r['category']!='path' or r.get('layer','0:no:no')!='0:no:no':continue
            for pt in (r['p'][0],r['p'][-1]):
                p=Point(pt[0],pt[1])
                if p.distance(area.boundary)<1 and p.distance(area)<.5:ends.append(p.buffer(min(3.1,r['width']/2+1.15)))
        if ends:add(way,'grass lawn','path',unary_union(ends).intersection(area).difference(drive))
    return rules

def trees_for(data, nav, ways):
    # Only mapped continuous woodland crossing the simulated campus edge.
    # A fixed candidate grid preserves the trees (and random stream) already in play.
    boundary=Polygon(nav['campusBoundary']).buffer(0)
    band=boundary.buffer(216).difference(boundary.buffer(-28)).intersection(box(*nav['bounds']).buffer(-18))
    source=read(Path(__file__).resolve().parents[1]/'source-data/woodland132.json')
    woods=[shape(f['geometry']) for f in source['features']]
    for vertices,tags in ways.values():
        if len(vertices)>3 and vertices[0]==vertices[-1] and (tags.get('natural')=='wood' or tags.get('landuse')=='forest'):
            g=Polygon(vertices).buffer(0)
            if g.intersects(band):woods.append(g)
    cover=unary_union(woods).intersection(band)
    reserved=[]
    for r in nav['roads']:
        if len(r['p'])>=2:reserved.append(LineString(r['p']).buffer(r['width']/2+5.1))
    reserved.extend(Polygon(b['p']).buffer(6) for b in read(data/'campus.json')['buildings'] if len(b['p'])>2)
    reserved.extend(Polygon(p).buffer(5) for p,t in ways.values() if len(p)>3 and p[0]==p[-1] and (t.get('leisure') in ('pitch','playground','park') or t.get('natural')=='water'))
    # Avoid creating trees within nine metres of the existing landscaping.
    cover=cover.difference(unary_union(reserved)).difference(unary_union([Point(*p[:2]).buffer(8.5,quad_segs=3) for p in nav['trees'] if band.distance(Point(*p[:2]))<10]))
    rng=random.Random(132);out=[]
    minx,minz,maxx,maxz=map(math.floor,cover.bounds)
    for x in range(minx,maxx+1,32):
        for z in range(minz,maxz+1,32):
            a,b=x+rng.uniform(-3,3),z+rng.uniform(-3,3)
            p=Point(a,b)
            # Thin the decorative fringe gradually near the far draw boundary.
            if cover.contains(p) and rng.random()<max(.08,1-(p.distance(boundary)/216)**2):
                out.append([round(a,3),round(b,3),round(rng.uniform(.72,1.02),3)])
    return out

def build(data, out):
    if out.exists() and any(out.iterdir()):raise ValueError('Empty staging directory required')
    out.mkdir(parents=True,exist_ok=True)
    meta=read(data/'ground.json');nav=read(data/'walk.json');ways=ways_at(data)
    if 'pedestrianGrounds132' in meta or 'pedestrianGrounds132' in nav:raise ValueError('Grounds132 already applied')
    rules=rules_for(data,nav,ways)
    report=split_ground(data,out,meta,rules)
    meta['pedestrianGrounds132']=report
    trees=trees_for(data,nav,ways)
    assert len(nav['trees'])==len(nav['acro39']['forestBlocked38'])
    nav['trees'].extend(trees);nav['acro39']['forestBlocked38'].extend([False]*len(trees))
    nav['pedestrianGrounds132']={'woodlandFringeTrees':len(trees),'treePlacement':'Decorative positions inside mapped woods; paths and buildings buffered, positions are not field-surveyed.'}
    save(out/'ground.json',meta);save(out/'walk.json',nav)
    print(json.dumps(dict(cuts=len(report),treeCount=len(trees),byTarget={kind:round(sum(x['squareMetres'] for x in report if x['target']==kind),2) for kind in {x['target'] for x in report}})))


def split_ground(data,out,meta,rules):
    """Assign each existing ground face once while preserving its elevation plane."""
    pos=np.fromfile(data/'ground.bin','<f4')
    faces=np.fromfile(data/'ground-indices.bin','<u4')
    rows=[]
    for c in meta['chunks']:
        a=pos[c['offset']:c['offset']+3*c['count']].reshape(-1,3)
        b=faces[c['indexOffset']:c['indexOffset']+c['indexCount']].reshape(-1,3)
        rows.append([c,a,b])
    report,added=cut_rows(rows,rules)
    chunks=[];po=io=0
    with (out/'ground.bin').open('wb') as pf,(out/'ground-indices.bin').open('wb') as fi:
        for i,(c,a,b) in enumerate(rows):
            if i in added and added[i]:
                v,ix=np.unique(np.asarray(added[i],'<f4'),axis=0,return_inverse=True)
                b=np.vstack([b,ix.reshape(-1,3)+len(a)]);a=np.vstack([a,v])
            b=b.astype('<u4',copy=False);a.tofile(pf);b.tofile(fi)
            chunks.append(dict(c,offset=po,count=len(a),indexOffset=io,indexCount=b.size));po+=a.size;io+=b.size
    meta.update(chunks=chunks,vertices=po//3,triangles=io//3,bytes=4*(po+io))
    return report

def cut_rows(rows,rules):
    """Retriangulate exclusive material boundaries on each input face's own plane."""
    kinds={s for _,src,_,_ in rules for s in src}
    idx=STRtree([r[3] for r in rules])
    owners={}
    for i,(c,_,_) in enumerate(rows):
        owners.setdefault((c['x'],c['z'],c['kind']),i)
    added=defaultdict(list)
    stats=Counter()
    for row in rows[:]:
        c,a,b=row;src=c['kind']
        if src not in kinds or not b.size:continue
        raw=a[b];xz=raw[:,:,::2];low=xz.min(axis=1);high=xz.max(axis=1);affected=defaultdict(list)
        for k in sorted(idx.query(box(*low.min(axis=0),*high.max(axis=0)))):
            _,sources,dest,mask=rules[k]
            if src not in sources:continue
            l,z,r,t=mask.bounds
            for n in np.flatnonzero((low[:,0]<r)&(high[:,0]>l)&(low[:,1]<t)&(high[:,1]>z)):affected[n].append(k)
        removed=[]
        for n,overlap in affected.items():
            tri=raw[n].astype(float);original=Polygon(tri[:,::2]);rest=original;parts=[]
            for k in overlap:
                label,_,dest,mask=rules[k];cut=rest.intersection(mask)
                if cut.area<=1e-8:continue
                rest=rest.difference(mask);stats[(label,src,dest)]+=cut.area;parts.append((dest,cut))
            if not parts:continue
            removed.append(n);parts.append((src,rest))
            edges=tri[1:]-tri[0];grade=np.linalg.solve(edges[:,::2],edges[:,1]);sign=np.linalg.det(edges[:,::2]);area=0
            for dest,shape in parts:
                key=(c['x'],c['z'],dest)
                if key not in owners:owners[key]=len(rows);rows.append([dict(c,kind=dest),np.empty((0,3),'<f4'),np.empty((0,3),'<u4')])
                outpts=added[owners[key]]
                for v in road131.triangles(shape):
                    area+=abs(np.linalg.det(v[1:]-v[0]))/2
                    v=v.astype('<f4').astype(float);det=np.linalg.det(v[1:]-v[0])
                    if abs(det)<1e-11:continue
                    if det*sign<0:v=v[::-1]
                    y=tri[0,1]+(v-tri[0,::2])@grade;outpts.extend(np.column_stack((v[:,0],y,v[:,1])))
            if abs(original.area-area)>1e-6:raise ValueError(f'Area mismatch in {key} at face {n}')
        if removed:row[2]=np.delete(b,removed,axis=0)
    report=[dict(id=k[0],source=k[1],target=k[2],squareMetres=round(v,4)) for k,v in stats.items()]
    return report,added

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__);cli.add_argument('--data',type=Path,required=True);cli.add_argument('--out',type=Path,required=True);args=cli.parse_args();build(args.data,args.out)
