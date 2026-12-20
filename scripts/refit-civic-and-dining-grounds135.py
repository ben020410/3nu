"""Fit the culture hall apron to the top of its adjoining pavement. Remove the
isolated remnant of a woodland boundary between the dining court and steps."""
import argparse
import importlib.util
from pathlib import Path
import numpy as np
from shapely.geometry import Polygon

source = Path(__file__).with_name('rebuild-pedestrian-grounds132.py')
module = importlib.util.spec_from_file_location('paving', source)
paving = importlib.util.module_from_spec(module)
module.loader.exec_module(paving)

def build(data, out):
    if out.exists() and any(out.iterdir()): raise ValueError('Output must be empty.')
    out.mkdir(exist_ok=True, parents=True)
    nav = paving.read(data / 'walk.json')
    meta = paving.read(data / 'ground.json')
    assert 'courtJoins135' not in meta
    woodland = next(s for s in nav['surfaces'] if s['id']=='landuse31-eng-west-forest-8-edge32-0-cut34-0')
    island = Polygon(woodland['outer'], woodland.get('holes', []))
    assert 12 < island.area < 13 and island.is_valid
    # The old, detached “eng-west-forest” sliver has no tree and lies between
    # the mapped stair and the forecourt. Keep the main woodland and all treads.
    cuts = paving.split_ground(data, out, meta, [('751-dining-court', {'wood'}, 'plaza', island.buffer(.001))])
    assert len(cuts)==1 and abs(cuts[0]['squareMetres']-island.area)<.015
    woodland['kind']='plaza'
    xyz = np.fromfile(out/'ground.bin','<f4')
    ix = np.fromfile(out/'ground-indices.bin','<u4')
    lawn=nav['outdoor']['lawn']
    top=lawn['base']+lawn['rise']; u0=lawn['innerU'];u1=lawn['halfU'];v0=-lawn['halfV']
    changed=0;faces=[]
    for row in meta['chunks']:
        if row['kind'] not in {'plaza','civicStone42','path'}: continue
        lo=row['offset'];v=xyz[lo:lo+3*row['count']].reshape(-1,3)
        dx=v[:,0].astype(float)-lawn['center'][0];dz=v[:,2].astype(float)-lawn['center'][1]
        u=dx*lawn['u'][0]+dz*lawn['u'][1];w=dx*lawn['v'][0]+dz*lawn['v'][1]
        # Match the two surveyed sides of the L-shaped joint. Exclude the
        # lower parking level, stairs, and the side beyond the stone landing.
        joint=((abs(w-v0)<.001)&(u>=u0-.001)&(u<=u1+.001))|((abs(u-u1)<.001)&(w>=v0-.001)&(w<=-28.6))
        selected=joint&(v[:,1]<top-.00008)&(v[:,1]>top-.30)
        if not np.any(selected):continue
        inds=ix[row['indexOffset']:row['indexOffset']+row['indexCount']].reshape(-1,3)
        triangles=inds[np.any(selected[inds],axis=1)]
        old=v[triangles,1].copy()
        v[selected,1]=top
        for ids,previous in zip(triangles,old):
            tri=v[ids]
            if abs((tri[1,0]-tri[0,0])*(tri[2,2]-tri[0,2])-(tri[2,0]-tri[0,0])*(tri[1,2]-tri[0,2]))<.000005:continue
            faces.append([[float(x),float(z),float(y),float(prev)] for (x,y,z),prev in zip(tri,previous)])
        changed+=int(selected.sum())
    assert 10<=changed<=220 and faces
    flat=[pt for tri in faces for pt in tri];xs=[p[0] for p in flat];zs=[p[1] for p in flat]
    nav['courtApron135']={'bounds':[min(xs),min(zs),max(xs),max(zs)],'faces':faces}
    meta['courtJoins135']={'cut':cuts,'weldedVertices':changed,'changedApronFaces':len(faces)}
    xyz.tofile(out/'ground.bin');paving.save(out/'ground.json',meta);paving.save(out/'walk.json',nav)
    print(meta['courtJoins135'])

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data',type=Path,required=True);parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args();build(args.data,args.out)
