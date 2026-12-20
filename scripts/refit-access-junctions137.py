"""Reassign the seven reviewed access junctions on their original ground faces."""
import json
import sys
from pathlib import Path

SOURCE_DATA = Path(__file__).resolve().parent.parent / "source-data"
BEGIN_RULES = " // Seven surveyed building and road interfaces (BUILD137).\n"
END_RULES = " // End BUILD137 interface ownership.\n"


def install_once(source, previous, replacement):
    if replacement in source:
        return source
    if source.count(previous) != 1:
        raise ValueError(f"Expected one original generation path for {previous!r}")
    return source.replace(previous, replacement, 1)


def update(dist):
    surface = dist / "surface74.js"
    source = surface.read_text()
    rows = json.loads((SOURCE_DATA / "access-junctions137.json").read_bytes())
    rules = json.dumps([row["op"] for row in rows], separators=(",", ":"))
    block = (BEGIN_RULES + f" const mappedAccess137={rules};\n"
             + " const accessOwnership137=new Set(mappedAccess137);\n" + END_RULES)
    if BEGIN_RULES in source:
        start = source.index(BEGIN_RULES)
        end = source.index(END_RULES, start) + len(END_RULES)
        source = source[:start] + block + source[end:]
    else:
        start = source.index("function prepare(nav){")
        source = source[:start] + block + source[start:]

    source = install_once(source, "indexMappedTerminalEdges(mappedTerminalEdges);",
                          "indexMappedTerminalEdges(mappedAccess137.concat(mappedTerminalEdges));")
    source = install_once(source, "const item={to,yLow,yHigh,poly,bounds};",
                          "const item={to,yLow,yHigh,poly,bounds,access137:accessOwnership137.has(rule)};")
    # A triangle can enter an older rule's spatial cell first. Give the reviewed
    # edges precedence and retain the original traversal order within each group.
    source = install_once(source, "if(!near.size)return original;",
                          """if(!near.size)return original;
   let orderedNear137=near;
   for(const rule of near){
     if(rule.access137){
       orderedNear137=[...near].sort((a,b)=>Number(b.access137)-Number(a.access137));
       break;
     }
   }""")
    source = install_once(source, "for(const rule of near){\n       ",
                          "for(const rule of orderedNear137){\n       ")
    surface.write_text(source)
    field = dist / "data/field87.json"
    fields = json.loads(field.read_bytes())
    fields["entryPolygon"] = json.loads((SOURCE_DATA / "sports-gate137.json").read_bytes())
    field.write_text(json.dumps(fields, separators=(",", ":"), ensure_ascii=False))


if __name__ == "__main__":
    update(Path(sys.argv[1]))
