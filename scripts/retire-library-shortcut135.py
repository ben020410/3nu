"""Disconnect an old lateral shortcut from the library stair side above the lower path."""
import json
from pathlib import Path
import sys
p=Path(sys.argv[1])/'data'/'walk.json'
data=json.loads(p.read_text())
edge=[15379,15380]
assert max(abs(i-j) for i,j in zip(data['points'][15379],[-34.81861,-21.22749,93.10926]))<.001
assert max(abs(i-j) for i,j in zip(data['points'][15380],[-33.02822,-19.53399,93.10926]))<.001
assert data['edges'].count(edge)==1
data['edges'].remove(edge)
p.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
