"""Collect OSM two-lane, two-way sections on the authored shuttle-ring alignment."""
import argparse
import json
from pathlib import Path
import xml.etree.ElementTree as ET


def two_lane_ranges(data):
    ways = {w.get("id"): w for w in ET.parse(data / "source.osm").iter("way")}
    mapping = json.loads((data / "ring-lanes33.json").read_bytes())["sourceMapping"]
    ranges = []
    for section in mapping:
        way = ways[section["currentId"]]
        tags = {tag.get("k"): tag.get("v") for tag in way.iter("tag")}
        if tags.get("lanes") != "2" or tags.get("oneway", "no") not in ("no", "0", "false"):
            continue
        start, end = section["chainage"]
        if ranges and abs(ranges[-1][1] - start) < 0.001:
            ranges[-1][1] = end
        else:
            ranges.append([start, end])
    return ranges


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("data", type=Path, help="dist/data folder")
    args = parser.parse_args()
    target = args.data / "walk.json"
    content = target.read_bytes()
    nav = json.loads(content)
    ranges = two_lane_ranges(args.data)
    if nav["ring33"].get("twoLaneRanges131") != ranges:
        nav["ring33"]["twoLaneRanges131"] = ranges
        target.write_text(json.dumps(nav, separators=(",", ":"), ensure_ascii=False))
    print(json.dumps(ranges))
