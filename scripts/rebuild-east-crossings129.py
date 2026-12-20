"""Partition six mapped zebra crossings into existing road triangles.

Run with the repository's scripts/rebuild-road-joins128.py alongside this script.
Read only --data; write the three raw ground files into a new staging directory.
The receiving material is the existing painted-line material. No mobile bake here.
"""
import argparse
from collections import defaultdict
import importlib.util
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

import numpy as np

spec = importlib.util.spec_from_file_location("joins128", Path(__file__).with_name("rebuild-road-joins128.py"))
joins = importlib.util.module_from_spec(spec)
spec.loader.exec_module(joins)

CROSSINGS = ("1544574873", "1544574874", "1544574876", "1544574877", "1544574878", "1544574899")
CARRIAGEWAYS = {"1544574893", "1544574907"}
MARK = "parkingLine41"


def geometry(data):
    osm = ET.parse(data / "source.osm")
    ways = {w.get("id"): w for w in osm.iter("way")}
    nodes = {n.get("id"): n for n in osm.iter("node")}
    roads = {r["id"]: r for r in joins.load(data / "walk.json")["roads"]}
    refs = {wid: [n.get("ref") for n in w.iter("nd")] for wid, w in ways.items()}

    def tags(element):
        return {t.get("k"): t.get("v") for t in element.iter("tag")}

    result = []
    for wid in CROSSINGS:
        tags_w = tags(ways[wid])
        assert tags_w["footway"] == "crossing" and tags_w["crossing:markings"] == "zebra"
        ns = refs[wid]
        route = roads[wid]
        pts = np.asarray(route["p"])
        assert len(ns) == len(pts) == 4 and route["layer"] == "0:no:no"
        for nid, point in zip(ns, pts):
            n = nodes[nid]
            measured = [(float(n.get("lon")) - 126.952) * 111320 * math.cos(math.radians(37.459)),
                        (float(n.get("lat")) - 37.459) * 111320]
            assert np.linalg.norm(point - measured) < .01
        for end in (ns[0], ns[-1]):
            assert any(end in values and tags(ways[side]).get("footway") == "sidewalk"
                       and roads.get(side, {}).get("layer") == route["layer"] for side, values in refs.items())
        side = joins.unit(pts[-1] - pts[0])
        normal = joins.left(side)
        checked = set()
        for j in (1, 2):
            nid = ns[j]
            n = nodes[nid]
            assert tags(n).get("highway") == "crossing" and tags(n).get("crossing:markings") == "zebra"
            rid, = [rid for rid in CARRIAGEWAYS if nid in refs[rid]]
            checked.add(rid)
            r = roads[rid]
            assert tags(ways[rid]).get("oneway") == "yes" and r["layer"] == route["layer"]
            ctr = pts[j]
            k = refs[rid].index(nid)
            prev, nxt = [np.asarray(r["p"][i]) for i in (k-1, k+1)]
            assert abs(joins.unit(nxt-prev) @ normal) > .98
            # Model six bars in each 6 m carriageway, centered within its width.
            # The 3.2 m crosswalk width comes from the project's footway model.
            assert r["width"] == 6 and route["width"] == 3.2
            for i in range(6):
                center = ctr + (i - 2.5) * .94 * side
                across = .24 * side
                half = route["width"] / 2 * normal
                corners = [center - across - half, center + across - half,
                           center + across + half, center - across + half]
                result.append((wid, rid, i, np.min(corners, axis=0), np.max(corners, axis=0), joins.lines(corners)))
        assert checked == CARRIAGEWAYS
    return result


def generate(data, output):
    meta = joins.load(data / "ground.json")
    if meta.get("eastCrossings129"):
        raise ValueError("Input already includes eastCrossings129")
    marks = geometry(data)
    pos = np.fromfile(data / "ground.bin", "<f4")
    idx = np.fromfile(data / "ground-indices.bin", "<u4")
    entries = []
    by_key = {}
    for c in meta["chunks"]:
        vertices = pos[c["offset"]:c["offset"] + 3*c["count"]].reshape(-1, 3)
        triangles = idx[c["indexOffset"]:c["indexOffset"] + c["indexCount"]].reshape(-1, 3)
        key = (c["x"], c["z"], c["kind"])
        m = dict(meta=c, p=vertices, i=triangles)
        entries.append(m)
        by_key.setdefault(key, []).append(m)

    coverage = defaultdict(float)
    inserted = defaultdict(list)
    new_chunks = {}
    originals_cut = 0
    max_area_error = 0.
    for m in entries:
        c = m["meta"]
        if c["kind"] != "road":
            continue
        triangles = m["p"][m["i"]]
        xz = triangles[:, :, ::2]
        lo, hi = xz.min(axis=1), xz.max(axis=1)
        possible = defaultdict(list)
        for mark in marks:
            for j in np.flatnonzero(((lo < mark[4]) & (hi > mark[3])).all(axis=1)):
                possible[j].append(mark)
        drop = []
        for j, rules in possible.items():
            triangle = list(triangles[j].astype(float))
            remaining = [triangle]
            painted = []
            for wid, rid, i, _, _, planes in rules:
                pending = []
                for face in remaining:
                    inside, outside = joins.partition(face, planes)
                    if inside:
                        painted.append(inside)
                        coverage[wid, rid, i] += joins.area(inside)
                        pending.extend(outside)
                    else:
                        pending.append(face)
                remaining = pending
            if not painted:
                continue
            drop.append(j)
            error = abs(sum(joins.area(f) for f in painted + remaining) - joins.area(triangle))
            assert error < 1e-6
            max_area_error = max(max_area_error, error)
            key = c["x"], c["z"], MARK
            if key not in by_key:
                template = {k:v for k,v in c.items() if k not in ("count", "offset", "indexCount", "indexOffset")}
                template["kind"] = MARK
                receiver = dict(meta=template, p=np.empty((0,3), "<f4"), i=np.empty((0,3), "<u4"))
                by_key[key] = [receiver]
                new_chunks.setdefault(id(m), []).append(receiver)
            receiver, = by_key[key]
            for target, faces in [(m, remaining), (receiver, painted)]:
                for face in faces:
                    for b,d in zip(face[1:],face[2:]):
                        if joins.area([face[0], b, d]) > 1e-10:
                            inserted[id(target)].extend((face[0], b, d))
        if drop:
            m["i"] = np.delete(m["i"], drop, axis=0)
            originals_cut += len(drop)
    assert len(coverage) == 72
    for key, a in coverage.items():
        # All markings are fully inside the modeled asphalt, including outer bars.
        assert abs(a - 3.2*.48) < .004, (key, a)
    final = []
    for m in entries:
        final.append(m)
        final.extend(new_chunks.get(id(m), []))
    output.mkdir(parents=True, exist_ok=True)
    if any(output.iterdir()) or output.resolve().is_relative_to(data.resolve()):
        raise ValueError("Choose an empty staging directory outside the input")
    po = io = 0
    with (output / "ground.bin").open("wb") as pf, (output / "ground-indices.bin").open("wb") as ix:
        for m in final:
            if id(m) in inserted:
                v, indices = np.unique(np.asarray(inserted[id(m)], "<f4"), axis=0, return_inverse=True)
                m["i"] = np.vstack([m["i"], indices.reshape(-1,3) + len(m["p"])])
                m["p"] = np.vstack([m["p"],v])
            p, i, c = m["p"], m["i"].astype("<u4",copy=False), m["meta"]
            c.update(offset=po, count=len(p), indexOffset=io, indexCount=i.size)
            p.tofile(pf)
            i.tofile(ix)
            po += p.size
            io += i.size
    meta.update(chunks=[m["meta"] for m in final], vertices=po//3, triangles=io//3, bytes=4*(po+io))
    meta["eastCrossings129"] = dict(ways=list(CROSSINGS), material=MARK, carriageways=sorted(CARRIAGEWAYS))
    joins.save(output / "ground.json", meta)
    print(json.dumps(dict(crossings=len(CROSSINGS), bars=len(coverage), sourceTrianglesCut=originals_cut,
                          convertedRoadM2=sum(coverage.values()), maxTrianglePartitionErrorM2=max_area_error,
                          addedChunks=len(final)-len(entries)), indent=2))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--data", type=Path, required=True)
    ap.add_argument("--out", type=Path, required=True)
    args = ap.parse_args()
    generate(args.data, args.out)
