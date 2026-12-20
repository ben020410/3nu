"""Apply only the five reviewed, same-level route height corrections from BUILD136."""
import argparse,json
from pathlib import Path
P=argparse.ArgumentParser(description=__doc__);P.add_argument('root',type=Path);a=P.parse_args();data=a.root/'dist/data/walk.json';js=a.root/'dist/walk-core.js'
rows=json.loads(((Path(__file__).resolve().parents[1]/'source-data/walk-grade136.json')).read_bytes())
nav=json.loads(data.read_bytes());src=js.read_text()
# Adjust the expected approach height together with its existing exterior node,
# preserving the guard that prevents this entrance from joining a different floor.
old='["167595745","등록 출입 지점","4562091892",1804,[-72.628,-155.302,88.65926],[-70.868,-156.65],[[-72.02419,-156.19629,88.65926]]]'
new=old.replace('-155.302,88.65926','-155.302,'+format(rows['1804']['newY'],'.8f')).replace('-156.19629,88.65926','-156.19629,'+format(rows['20768']['newY'],'.8f'))
if src.count(old)+src.count(new)!=1:raise SystemExit('Original exterior link changed; its current floor must be reviewed.')
for k,r in rows.items():
 if k=='20768':continue
 p=nav['points'][int(k)]
 assert max(abs(p[i]-r['point'][i]) for i in (0,1))<.000005 and min(abs(p[2]-r['point'][2]),abs(p[2]-r['newY']))<.000005, (k,p)
 p[2]=r['newY']
data.write_text(json.dumps(nav,ensure_ascii=False,separators=(',',':')))
js.write_text(src.replace(old,new))
print('Four graph nodes and one exterior waypoint reconciled.')
