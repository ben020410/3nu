"""Retessellate the four verified service-road transitions against their mapped walkways.

Only original asphalt triangles change material. This operation preserves their planes
and the centerlines used by navigation. Run on the complete BUILD129 terrain in staging.
"""
import argparse
import importlib.util
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

import numpy as np

helper = importlib.util.spec_from_file_location("road_joins", Path(__file__).with_name("rebuild-road-joins128.py"))
joins = importlib.util.module_from_spec(helper)
helper.loader.exec_module(joins)

# Original OSM carriageway, walking/cycle way, shared node, selected carriageway end.
SITES = (
    ("456509807", "456356705", "1793248075", 0),
    ("457001543", "1544714454", "1083241315", -1),
    ("483828698", "230089461", "2386177313", 0),
    ("618387105", "482456402", "4752760639", -1),
)


def sites(data):
    nav = joins.load(data / "walk.json")
    roads = nav["roads"]
    osm = ET.parse(data / "source.osm")
    ways = {w.get("id"): w for w in osm.iter("way")}
    nodes = {n.get("id"): n for n in osm.iter("node")}
    lon0, lat0 = joins.load(data / "campus.json")["origin"]
    result = []
    for way, footway, node, end in SITES:
        assert all(node in {p.get("ref") for p in ways[key].findall("nd")} for key in (way, footway))
        tags = {t.get("k"): t.get("v") for t in nodes[node].findall("tag")}
        assert not {"turning_circle", "turning_loop"} & set(tags.values())
        n = nodes[node]
        expected = np.array([(float(n.get("lon")) - lon0) * 111320 * math.cos(math.radians(lat0)),
                             (float(n.get("lat")) - lat0) * 111320])
        road, = [r for r in roads if r["id"] == way and np.linalg.norm(expected-r["p"][end]) < .02]
        path, = [r for r in roads if r["id"] == footway and min(np.linalg.norm(expected-p) for p in r["p"]) < .02]
        assert road["category"] == "road" and path["category"] == "path"
        assert road["layer"] == path["layer"] == "0:no:no"
        q = np.array(road["p"][end])
        u = joins.unit(q-road["p"][1 if end == 0 else -2])
        side = joins.left(u)
        r, h = road["width"]/2, path["width"]/2
        index = path["p"].index(list(q))
        dirs = [joins.unit(np.asarray(path["p"][k])-q) for k in (index-1,index+1) if 0 <= k < len(path["p"])]
        def at(along, across):
            return q + u*along + side*across
        extent = r + .3
        box = joins.lines([at(-r-1,-extent),at(extent,-extent),at(extent,extent),at(-r-1,extent)])
        rules = []
        if len(dirs) == 1:
            # The mitre splits the bend between the actual two source tangents.
            v, = dirs
            corner = (side + joins.left(v)) * h/(1+u@v)
            rules.append(("road", joins.lines([at(-r-1,-r-.1), q-corner, q+corner, at(-r-1,r+.1)])))
            rules.append(("path", joins.lines([q-corner,q+v*12-joins.left(v)*h,q+v*12+joins.left(v)*h,q+corner])))
        else:
            inward, outward = -dirs[0], dirs[1]
            normal1, normal2 = joins.left(inward), joins.left(outward)
            corner = (normal1+normal2)*h/(1+inward@outward)
            rules.extend([
                ("path", joins.lines([q-inward*12-normal1*h,q-corner,q+corner,q-inward*12+normal1*h])),
                ("path", joins.lines([q-corner,q+outward*12-normal2*h,q+outward*12+normal2*h,q+corner])),
                ("road", [(q, -u)]),
            ])
        result.append((way,q,box,rules,"grass"))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    if args.out.resolve().is_relative_to(args.data.resolve()) or args.out.exists() and any(args.out.iterdir()):
        parser.error("--out must be an empty staging directory outside --data")
    original = joins.load(args.data/"ground.json")
    if not original.get("campusCrossings129") or original.get("roadEnds130"):
        parser.error("expected the existing BUILD129 ground before these four corrections")
    args.out.mkdir(parents=True,exist_ok=True)
    joins.DATA = args.data
    stats = joins.raw(args.out,sites(args.data))
    manifest = joins.load(args.out/"ground.json")
    assert manifest["roadJoins128"] == original["roadJoins128"]
    manifest["roadEnds130"] = {"pairs": [list(row[:3]) for row in SITES]}
    joins.save(args.out/"ground.json",manifest)
    print(json.dumps(stats,indent=2))


if __name__ == "__main__":
    main()
