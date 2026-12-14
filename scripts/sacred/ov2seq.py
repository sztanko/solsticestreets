"""Convert Overpass JSON (`out geom`) to the geojsonseq shape osmium export produces.

Usage: python ov2seq.py <overpass.json> <out.geojsonseq>
nodes -> Point; ways -> LineString (closed ways stay LineString; sacred.py closes them);
multipolygon relations -> (Multi)Polygon assembled from member ways. Other relations skipped.
Properties are the OSM tags plus "@id" (n123 / w123 / r123).
"""
import json, sys
from shapely.geometry import LineString, MultiPolygon, Polygon, mapping
from shapely.ops import polygonize, unary_union


def rel_geom(el):
    outer, inner = [], []
    for m in el.get("members", []):
        if m.get("type") != "way" or not m.get("geometry"):
            continue
        pts = [(p["lon"], p["lat"]) for p in m["geometry"] if p]
        if len(pts) < 2:
            continue
        (inner if m.get("role") == "inner" else outer).append(LineString(pts))
    if not outer:
        return None
    polys = list(polygonize(unary_union(outer)))
    if not polys:
        return None
    g = unary_union(polys)
    if inner:
        holes = list(polygonize(unary_union(inner)))
        if holes:
            g = g.difference(unary_union(holes))
    if g.is_empty:
        return None
    return g


def main(src, dst):
    els = json.load(open(src))["elements"]
    n = 0
    with open(dst, "w") as out:
        for el in els:
            tags = el.get("tags") or {}
            if not tags:
                continue
            t = el["type"]
            if t == "node":
                geom = {"type": "Point", "coordinates": [el["lon"], el["lat"]]}
            elif t == "way":
                pts = [[p["lon"], p["lat"]] for p in el.get("geometry", []) if p]
                if len(pts) < 2:
                    continue
                geom = {"type": "LineString", "coordinates": pts}
            elif t == "relation" and tags.get("type") in ("multipolygon", "boundary"):
                g = rel_geom(el)
                if g is None:
                    continue
                if isinstance(g, Polygon):
                    g = MultiPolygon([g])
                elif not isinstance(g, MultiPolygon):
                    g = MultiPolygon([x for x in getattr(g, "geoms", []) if isinstance(x, Polygon)])
                    if g.is_empty:
                        continue
                geom = mapping(g)
            else:
                continue
            props = dict(tags)
            props["@id"] = t[0] + str(el["id"])
            out.write(json.dumps({"type": "Feature", "geometry": geom, "properties": props}) + "\n")
            n += 1
    print(f"{dst}: {n} features")


if __name__ == "__main__":
    main(*sys.argv[1:3])
