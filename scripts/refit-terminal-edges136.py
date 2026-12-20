from pathlib import Path
import sys,json
home=Path(__file__).resolve().parents[1]/'source-data'/'terminal-edges136'
dist=Path(sys.argv[1]);rules=json.loads((home/'rules.json').read_text())
def patch(file, before, after):
 p=dist/file;s=p.read_text()
 if after in s:return
 if s.count(before)!=1:raise ValueError('missing/surplus anchor in '+str(p)+' for '+before[:55])
 p.write_text(s.replace(before,after))
marker='// Registered terminal edge ownership.'
src=dist/'surface74.js';source=src.read_text()
start=' // Indexed finish ownership at mapped access ends.';end=' // End registered terminal edge ownership.'
payload=marker+'\n'+(home/'terminal.js').read_text()+'\n const mappedTerminalEdges='+json.dumps([r['op']for r in rules],separators=(',',':'))+';\n'+end+'\n'
if marker in source:
 a=source.index(marker);b=source.index(end,a)+len(end)+1;src.write_text(source[:a]+payload+source[b:])
else:patch('surface74.js','function prepare(nav){',payload+'function prepare(nav){')
patch('surface74.js','function prepare(nav){','function prepare(nav){indexMappedTerminalEdges(mappedTerminalEdges);')
# Match the existing export even if another local finish has already been added.
source=src.read_text()
if 'terminalFinish,' not in source:patch('surface74.js','return{prepare,partition,plazaFinish,entryFinish','return{terminalFinish,prepare,partition,plazaFinish,entryFinish')
patch('ground-surface.js','for(const finished of Surface74.plazaFinish(piece90.pos,piece90.indices,piece90.kind))','for(const originalEnd of Surface74.plazaFinish(piece90.pos,piece90.indices,piece90.kind))for(const finished of Surface74.terminalFinish(originalEnd.pos,originalEnd.indices,originalEnd.kind))')
patch('repair85.js','for(const piece of pieces){','for(const originalEnd of pieces)for(const piece of (g.risers?[originalEnd]:Surface74.terminalFinish(originalEnd.pos,originalEnd.indices,originalEnd.kind))){')
