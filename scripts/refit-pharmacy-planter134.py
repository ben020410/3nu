"""Clip the free end of the original planter kerb to its registered planting bed."""
import json,sys
from pathlib import Path
def run(data):
    path=data/'walk.json'
    nav=json.loads(path.read_bytes())
    spec=nav['precinct29']['library']
    wall=next(q for q in spec['volumes'] if q['id']=='retaining-planting23')
    a,d,w,depth=wall['local']
    if a==-5:return
    assert wall['local']==[-12,-34,21,.6]
    # World coordinates of a=-5 coincide with the grade mesh at the west
    # face of this raised bed. Retain its full back and both original levels.
    start=-5
    wall['local']=[start,d,a+w-start,depth]
    def point(u,v):
        return [spec['origin'][i]+u*spec['u'][i]+v*spec['v'][i] for i in range(2)]
    wall['p']=[point(start,d),point(a+w,d),point(a+w,d+depth),point(start,d+depth)]
    path.write_text(json.dumps(nav,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':run(Path(sys.argv[1]))
