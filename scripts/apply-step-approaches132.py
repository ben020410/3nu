"""Align two reviewed approach polylines and their private graph turn points."""
import argparse,json
from pathlib import Path
from collections import Counter
p=argparse.ArgumentParser(description=__doc__);p.add_argument('walk',type=Path);p.add_argument('--spec',type=Path,default=Path(__file__).resolve().parents[1]/'source-data/step-approaches132.json');a=p.parse_args();nav=json.loads(a.walk.read_text());spec=json.loads(a.spec.read_text());degree=Counter(n for p,q,*unused in nav['edges'] for n in (p,q));changed=False
for case in spec:
    road=next(r for r in nav['roads'] if r['id']==case['id']);points=case['points'];ids=case['ids'];new=[p[:2] for p in points]
    if road['p']==new:continue
    if road['p']!=case['originalLine']:raise ValueError(f"Source geometry changed for {case['id']}")
    for n,p in zip(ids,points):
        if nav['points'][n][:2]!=p[:2] and degree[n]!=2:raise ValueError(f"Shared junction {n} would move")
        nav['points'][n]=p
    road.update(p=new,startFeet=points[0][2],endFeet=points[-1][2]);changed=True
if changed:a.walk.write_text(json.dumps(nav,ensure_ascii=False,separators=(',',':')))
