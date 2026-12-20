"""Refit the junction of the three existing footways beside Jahayeon."""
import argparse
import json
from pathlib import Path

from shapely.geometry import shape
from surface_owners136 import reassign_surface_owners


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def update(root):
    source = root / "source-data"
    recipe = json.loads((source / "jahayeon-junction138.json").read_bytes())
    survey_file = source / "stair-landings137.json"
    old = json.loads(survey_file.read_bytes())
    selected = [index for index, row in enumerate(old) if row["uid"] == "n8"]
    if not selected or selected != list(range(selected[0], selected[-1] + 1)):
        raise ValueError("Expected one continuous set of Jahayeon junction rules")
    if any(rule["uid"] != "n8" for rule in recipe["rules"]):
        raise ValueError("Cannot change another junction")
    rows = old[:selected[0]] + recipe["rules"] + old[selected[-1] + 1:]

    generator = root / "dist/surface74.js"
    js = generator.read_text()
    marker = "const stairLandingRules137="
    if js.count(marker) != 1:
        raise ValueError("Cannot locate the existing stair landing rules")
    start = js.index(marker) + len(marker)
    end = js.index(";\n", start)
    if json.loads(js[start:end]) != [row["op"] for row in old]:
        raise ValueError("Stored rules and runtime rules do not match")

    nav_file = root / "dist/data/walk.json"
    nav = json.loads(nav_file.read_bytes())
    if "jahayeonJunction138" not in nav:
        owners = [("n8", [change["from"]], change["to"], shape(change["shape"]))
                  for change in recipe["changes"]]
        count = reassign_surface_owners(nav, owners, "jahayeon138")
        nav["jahayeonJunction138"] = {"reassignedNativeSurfaces": count}
        nav_file.write_text(encode(nav))
    generator.write_text(js[:start] + encode([row["op"] for row in rows]) + js[end:])
    survey_file.write_text(encode(rows))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="3NU project root")
    update(parser.parse_args().root)
