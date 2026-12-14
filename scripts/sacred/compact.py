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
json.dump(clean(d), open(sys.argv[2], "w"), separators=(",", ":"), ensure_ascii=False)
