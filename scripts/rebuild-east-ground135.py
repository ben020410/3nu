"""Recut existing floor faces at checked mapped stair landings and pedestrian links.

Requires the BUILD134 data or a later composite which contains it.
The evidence-backed stair endpoint list is in source-data/east-ground135.json.
"""
import argparse
import importlib.util
from pathlib import Path
import numpy as np
from shapely.geometry import Point, LineString, Polygon
from shapely.ops import unary_union, substring

here=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('walk133',here/'resolve-pedestrian-joins133.py')
walk=importlib.util.module_from_spec(spec)
spec.loader.exec_module(walk)
ground=walk.ground

def stair_cuts(nav,selected):
    result=[]
    for row in selected:
        tip=np.array(row['endpoint'])
        r=next(r for r in nav['roads'] if r['id']==row['step'] and list(tip) in [r['p'][0],r['p'][-1]])
        end=0 if r['p'][0]==list(tip) else -1
        inside=np.array(r['p'][1 if end==0 else -2])-tip
        inside/=np.linalg.norm(inside)
        walkr=next(t for t in nav['roads'] if t['id']==row['walk'] and list(tip) in t['p'])
        away=np.array(row['toward'])-tip
        away/=np.linalg.norm(away)
        a=r['width']/2;b=walkr['width']/2
        perp=np.array([-inside[1],inside[0]])
        tangent=away-inside;tangent/=np.linalg.norm(tangent)
        cutnormal=np.array([-tangent[1],tangent[0]])
        receiver=Polygon([tip-cutnormal*4,tip+cutnormal*4,tip+cutnormal*4+4*tangent,tip-cutnormal*4+4*tangent])
        key=r['id']+'@'+str(end)
        result.append((key+'-landing',{'steps'},'path',receiver.intersection(Point(tip).buffer(a+.16))))
        # On the stair side a 3.2m path usually has a wide round toe against a
        # 2.2m stair. Taper the existing two boundaries to the tread width.
        # A flank without a consistent surveyed neighbour retains its own face.
        for sign,mat in zip((-1,1),row['flanks']):
            if not mat or b<=a+.02:continue
            outer= max(a,b)+.35
            q=Polygon([tip+sign*perp*a,tip+sign*perp*outer,
                       tip+inside*(b+.16)+sign*perp*outer,
                       tip+inside*(b+.16)+sign*perp*a])
            n_away=np.array([away[1],-away[0]])
            lead=tip+away*max(2.2,2*(b-a))
            taper=Polygon([tip+sign*perp*a,lead+sign*n_away*b,
                           lead+sign*n_away*outer,tip+sign*perp*outer])
            result.append((key+'-verge',{'path'},mat,q.union(taper)))
    return result

def crossing_stair_cuts(nav,connections):
    rules=[]
    for join in connections:
        tip=Point(join['endpoint'])
        receiver=[]
        for ref in set(join['receivers']):
            road=next(r for r in nav['roads'] if r['id']==ref and join['endpoint'] in r['p'])
            receiver.append(LineString(road['p']).buffer(road['width']/2,cap_style='flat'))
        # Stair ink inherited a round cap into a walk running across its end.
        # The connected walk owns that landing up to its actual width. Narrow
        # vertical riser faces are excluded by repair_stair_materials.
        footprint=unary_union(receiver).intersection(tip.buffer(3.7))
        rules.append((join['step']+'-crossing-'+str(join['endpoint'][0]),{'steps'},'path',footprint))
    return rules

def building1(data):
    layout=ground.read(data/'humanities45.json');F=layout['frame']
    origin=np.array(F['origin']);u=np.array(F['u']);v=np.array(F['v'])
    w=lambda a,d:origin+u*a+v*d
    node=layout['anchor']['point'][:2];patch=Point(node).buffer(3.65,quad_segs=24)
    roads=ground.read(data/'walk.json')['roads']
    entrance=next(r for r in roads if r['id']=='167982833')
    floor=LineString(entrance['p']).buffer(entrance['width']/2,cap_style='flat')
    spur=LineString([w(144,102),node]).buffer(2.0,cap_style='flat')
    cross=np.array([.9431455155904007,-.33238010834241694])
    along=np.array([.33238010834241694,.9431455155904007])
    mouth=np.array(entrance['p'][-1])
    def pt(side,depth):return mouth+side*cross+depth*along
    # Tunnel80 is a confirmed passage. Its jambs and flare determine the
    # opening. Keep the university humanities path into the same entrance.
    tunnel=Polygon([pt(-1.6,0),pt(1.6,0),pt(3.4,1.2),pt(3.4,8),pt(-3.4,8),pt(-3.4,1.2)])
    # Both public approaches meet the straight portal. Keep the outdoor stone
    # intact up to the actual threshold; the tunnel owns the indoor brick.
    apron=Polygon([pt(-2.35,-2.35),pt(1.75,-2.35),pt(3.4,1.2),pt(3.4,8),
                   pt(-3.4,8),pt(-3.4,1.2)])
    corridor=floor.union(spur).union(apron).union(tunnel)
    return [('humanities1-stone-continuity',{'finishGrass45','grass'},'finishStone45',corridor.intersection(patch)),
            ('humanities1-trim-pad',{'finishStone45'},'finishGrass45',patch.difference(corridor))]
def rules(data,selected):
    nav=ground.read(data/'walk.json')
    out=stair_cuts(nav,selected['inline'])+crossing_stair_cuts(nav,selected['crossing'])
    out+=building1(data)
    for ident,q,n,mat in [('248012354',[206.243,55.549],5.1,'steps'),('300587511',[105.861,8.171],5,'plaza'),('456358910',[-237.347,842.024],3,'path'),('453963026',[9.075,233.616],8,'path')]:
        road=next(r for r in nav['roads'] if r['id']==ident and q in [r['p'][0],r['p'][-1]])
        line=LineString(road['p'] if road['p'][0]==q else road['p'][::-1])
        mask=substring(line,0,n).buffer(road['width']/2,cap_style='flat')
        out.append((ident+'-join',{'grass'},mat,mask))
    road=next(r for r in nav['roads'] if r['id']=='456922946')
    car=unary_union([walk.carriageway(r) for r in nav['roads'] if r['category']=='road'
                     and r.get('layer','0:no:no')=='0:no:no' and r['kind']!='pedestrian' and len(r['p'])>1])
    out.append(('456922946-follow-bends',{'road'},'path',walk.carriageway(road).buffer(.012).difference(car)))
    return out

def repair_stair_materials(repair,cuts):
    meshes=repair['steps132']['meshes'];rows=[]
    affected={k for _,s,_,_ in cuts for k in s}
    for i,m in enumerate(meshes):
        if m['risers'] or m['kind'] not in affected:continue
        v=np.asarray(m['v'],dtype=float).reshape(-1,3)/100000
        faces=np.asarray(m['ix'],dtype=int).reshape(-1,3)
        rows.append([dict(x=i,z=0,kind=m['kind']),v,faces])
    base=len(rows)
    stats,added=ground.cut_rows(rows,cuts)
    for i,(ref,xyz,ix) in enumerate(rows):
        owner=meshes[ref['x']];extra=added.get(i)
        if i<base and not extra and ix.size==len(owner['ix']):continue
        if extra:
            points,inverse=np.unique(np.rint(np.asarray(extra)*100000).astype('int64'),axis=0,return_inverse=True)
            ix=np.vstack([ix,inverse.reshape(-1,3)+len(xyz)])
            vertices=np.vstack([np.rint(xyz*100000).astype('int64'),points]).ravel().tolist()
        else:vertices=owner['v'] if i<base else []
        if i<base:owner.update(v=vertices,ix=ix.ravel().tolist())
        else:meshes.append(dict(owner,kind=ref['kind'],v=vertices,ix=ix.ravel().tolist()))
    return stats
def run(data,out,source):
    meta=ground.read(data/'ground.json')
    if meta.get('eastGround135') or (out.exists() and any(out.iterdir())):raise ValueError('Requires unapplied data and an empty output')
    out.mkdir(parents=True,exist_ok=True)
    cuts=rules(data,ground.read(source))
    areas=ground.split_ground(data,out,meta,cuts)
    repair=ground.read(data/'repair85.json')
    aprons=repair_stair_materials(repair,cuts)
    meta['eastGround135']=dict(ground=areas,stairFloors=aprons)
    ground.save(out/'ground.json',meta);ground.save(out/'repair85.json',repair)
    return meta['eastGround135']
if __name__=='__main__':
    import json
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--data',required=True,type=Path);cli.add_argument('--out',required=True,type=Path)
    cli.add_argument('--spec',type=Path,default=here.parent/'source-data/east-ground135.json')
    args=cli.parse_args();print(json.dumps(run(args.data,args.out,args.spec),indent=2))
