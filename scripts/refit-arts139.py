"""Rebuild arts courtyard finishes from the BUILD138 ground and walk data.

Run on a staging copy with --data <dist/data>, then bake the mobile ground.
The runtime courtyard outline and the shared brick materials live in dist.
"""
import argparse
import importlib.util
import json
from pathlib import Path
import shutil
import tempfile

from shapely.geometry import shape


scripts = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("arts138", scripts / "refit-arts-court138.py")
arts = importlib.util.module_from_spec(spec)
spec.loader.exec_module(arts)
terrain = arts.east(scripts)


def build(data):
    meta = arts.read(data / "ground.json")
    if "artsCourt139" in meta:
        return meta["artsCourt139"]
    if "artsCourt138" not in meta:
        raise ValueError("Expected the previous arts courtyard surface data")

    plan = arts.read(scripts.parent / "source-data/arts-court139.json")
    nav = arts.read(data / "walk.json")
    stairs = arts.read(data / "repair85.json")
    results = {}
    # Later passes use the actual faces emitted by the previous pass. Never
    # paint a coplanar cover or alter the source walking network.
    with tempfile.TemporaryDirectory(dir=data.parent) as tmp:
        source = data
        for name, rows in plan["passes"].items():
            dest = Path(tmp) / name
            dest.mkdir()
            cuts = [(row["id"], set(row["src"]), row["to"], shape(row["shape"]))
                    for row in rows]
            faces = terrain.ground.split_ground(source, dest, meta, cuts)
            if not faces:
                raise ValueError(f"No ground matched {name}")
            # Repair85 stores material names, while terrain uses its lookup keys.
            stair_cuts = [(label, kinds, "arts-brick84" if finish == "brick84" else finish, mask)
                          for label, kinds, finish, mask in cuts]
            landings = terrain.repair_stair_materials(stairs, stair_cuts)
            owners = arts.update_owners(nav, [cut[1:] for cut in cuts], suffix=name)
            results[name] = dict(ground=faces, stairFloors=landings, surfaceOwners=owners)
            source = dest

        meta["artsCourt139"] = results
        arts.write(source / "ground.json", meta)
        arts.write(source / "walk.json", nav)
        arts.write(source / "repair85.json", stairs)
        for f in source.iterdir():
            shutil.copyfile(f, data / f.name)
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", required=True, type=Path)
    print(json.dumps(build(parser.parse_args().data), indent=2))
