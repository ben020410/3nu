"""Apply reviewed BUILD137 stair landings to a complete game work tree."""
import sys,json,shutil
from pathlib import Path
d=Path(__file__).resolve().parent;w=Path(sys.argv[1]);src=w/'dist/surface74.js'
rules=json.loads((d.parent/'source-data/stair-landings137.json').read_bytes());source=src.read_text()
def sub(s,b,a):
 if s.count(b)!=1:raise ValueError('Unexpected generation path: '+b)
 return s.replace(b,a)
if 'function stairLandingFinish137' in source:
 a=source.index(' const stairLandingRules137=');b=source.index(';\n',a)
 source=source[:a]+' const stairLandingRules137='+json.dumps([r['op'] for r in rules],separators=(',',':'))+source[b:]
else:
 source=sub(source,'function indexMappedTerminalEdges(rules){\n   endCells=new Map();','function indexMappedTerminalEdges(rules,registry=endCells){\n   registry.clear();')
 source=sub(source,'let cells=endCells.get(material);if(!cells)endCells.set(material,cells=new Map());','let cells=registry.get(material);if(!cells)registry.set(material,cells=new Map());')
 source=sub(source,'function terminalFinish(pos,indices,kind){\n   const original=[{pos,indices,kind}],cells=endCells.get(kind);','function terminalFinish(pos,indices,kind,registry=endCells){\n   const original=[{pos,indices,kind}],cells=registry.get(kind);')
 source=sub(source,'function prepare(nav){','''// Refit the four pedestrian junctions on their existing terrain triangles.
 const stairLandingRules137='''+json.dumps([r['op'] for r in rules],separators=(',',':'))+''';
 const stairLandingCells137=new Map();
 function stairLandingFinish137(pos,indices,kind){
   const original=terminalFinish(pos,indices,kind);
   if(!stairLandingCells137.size)return original;
   return original.flatMap(piece=>terminalFinish(piece.pos,piece.indices,piece.kind,stairLandingCells137));
 }
function prepare(nav){indexMappedTerminalEdges(stairLandingRules137,stairLandingCells137);''')
 source=sub(source,'return{terminalFinish,prepare,partition,plazaFinish,entryFinish','return{terminalFinish:stairLandingFinish137,prepare,partition,plazaFinish,entryFinish')
src.write_text(source)
(w/'source-data/stair-landings137.json').write_text(json.dumps(rules,separators=(',',':')))
# The geometry is already split on the native tile and stair paths. Keep
# raw walk-surface ownership aligned for offline tools as well.
if len(sys.argv)<3 or sys.argv[2]!='--skip-nav':
 import shapely as sh
 from shapely.geometry import Polygon
 sys.path.insert(0,str(w/'scripts'))
 from surface_owners136 import reassign_surface_owners
 p=w/'dist/data/walk.json';meta=json.loads(p.read_bytes())
 if not meta.get('stairLanding137'):
  rr=[(r['uid'],r['op'][0],r['op'][1],Polygon(r['op'][4]))for r in rules]
  count=reassign_surface_owners(meta,rr,'landing137');meta['stairLanding137']={'locations':['n8','n19','n20','E01'],'splitExistingSurfaceOwners':count}
  p.write_text(json.dumps(meta,ensure_ascii=False,separators=(',',':')))
from fit_street_steps137 import fit
fit(w/'dist/data/repair85.json')
print('Applied',len(rules),'convex face partitions')
