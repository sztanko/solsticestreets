"""Copy a city's sacred.json into the site, smaller: drop null fields, round coordinates.

Usage: python compact.py <in.sacred.json> <out.sacred.json>
"""
import json, sys


def clean(o):
    if isinstance(o, dict):
        return {k: clean(v) for k, v in o.items() if v is not None}
    if isinstance(o, list):
        return [clean(v) for v in o]
    if isinstance(o, float):
        return round(o, 6)
    return o


d = json.load(open(sys.argv[1]))
if not (d.get("places") or d.get("cemeteries") or d.get("sites")):
    # Nothing measurable: write no file, so the site shows no Old & sacred tab.
    print(f"compact: nothing to install for {sys.argv[1]}", file=sys.stderr)
    sys.exit(0)
json.dump(clean(d), open(sys.argv[2], "w"), separators=(",", ":"), ensure_ascii=False)
