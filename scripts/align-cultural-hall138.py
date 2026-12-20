"""Align the five outdoor waypoints at the Culture Center to the walking surface."""
import argparse
import json
from pathlib import Path

# Original OSM stair alignment 453963026. Retain the X/Z positions, nearby
# doors and graph edges when deriving heights from the existing surface.
WAYPOINTS = {
    4127: (0.792, 238.394),
    4128: (-3.349, 240.783),
    4129: (-7.491, 243.172),
    4130: (-11.632, 245.561),
    4131: (-15.773, 247.95),
}


def surface_height(triangles, x, z):
    heights = []
    for a, b, c in triangles:
        dx, dz = b[0] - a[0], b[2] - a[2]
        ex, ez = c[0] - a[0], c[2] - a[2]
        determinant = dx * ez - dz * ex
        if abs(determinant) < 1e-10:
            continue
        u = ((x - a[0]) * ez - (z - a[2]) * ex) / determinant
        v = (dx * (z - a[2]) - dz * (x - a[0])) / determinant
        if min(u, v) >= -1e-6 and u + v <= 1.000001:
            heights.append(a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]))
    if not heights or max(heights) - min(heights) > 0.001:
        raise ValueError(f"Missing or ambiguous walking level at {(x, z)}")
    return round(heights[0], 8)


def update(root):
    directory = root / "dist/data"
    path = directory / "walk.json"
    nav = json.loads(path.read_bytes())
    surface = json.loads((directory / "finish43.json").read_bytes())
    stair = next(road for road in nav["roads"] if road["id"] == "453963026")
    if (stair["category"] != "steps" or stair["p"][0] != [9.075, 233.616]
            or stair["p"][-1] != list(WAYPOINTS[4131])):
        raise ValueError("Review the changed Culture Center approach")
    edges = {tuple(sorted(edge[:2])) for edge in nav["edges"]}
    for index, (x, z) in WAYPOINTS.items():
        point = nav["points"][index]
        if point[:2] != [x, z] or (index - 1, index) not in edges:
            raise ValueError(f"Review the approach at waypoint {index}")
        point[2] = surface_height(surface["triangles"], x, z)
    path.write_text(json.dumps(nav, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="3NU project root")
    update(parser.parse_args().root)
