"""Orientation of places of worship, old ruins, cemeteries and graves in a city, vs. the sun.

Usage: python sacred.py <features.geojsonseq> <cities.json> <city_key> <out.json>
Input: geojsonseq (osmium export shape) of nwr/amenity=place_of_worship + nwr/historic
       + nwr/landuse=cemetery + nwr/amenity=grave_yard + way/cemetery=grave.

Same schema as sacred.py (summary / places / sites) plus:
  places[*]   + osm_id, historic, start_date
  cemeteries  one record per cemetery/graveyard polygon, kind="cemetery". The outline's long
              axis is WEAK evidence (it follows plot boundaries, roads, terrain), so where
              individual graves are mapped we also report their axial mean bearing.
  graves      compact records for individual graves (cemetery=grave, or historic=tomb ways
              lying inside a cemetery).
  summary     + cemeteries/graves counts, chance baselines and shares.
"""
import json, math, sys, datetime as dt
from shapely import transform as shp_transform, STRtree
from shapely.geometry import shape, Polygon, box, mapping

H = math.radians(-0.833)  # sunrise: refraction + solar semi-diameter, flat horizon
HISTORIC = {"archaeological_site", "ruins", "church", "chapel", "temple", "monastery", "tomb", "megalith"}
TOL = 3.0
CHANCE_SOLSTICE = 2 * 2 * TOL / 180  # two lines, +-3 deg, axial bearings uniform on [0,180)
CHANCE_EAST = 2 * TOL / 180


def declination(doy):  # degrees, good to ~0.5 deg; enough for "which day"
    return 23.44 * math.sin(math.radians(360 / 365 * (doy - 81)))


def sunrise_az(decl, lat):
    d, p = math.radians(decl), math.radians(lat)
    c = (math.sin(d) - math.sin(p) * math.sin(H)) / (math.cos(p) * math.cos(H))
    return math.degrees(math.acos(max(-1, min(1, c))))


def days_for_azimuth(az, lat):
    """Days of the (non-leap) year whose sunrise azimuth is closest to az, if within range."""
    azs = [sunrise_az(declination(d), lat) for d in range(1, 366)]
    lo, hi = min(azs), max(azs)
    if not lo - 3 <= az <= hi + 3:
        return []  # outside the sun's range: no sunrise ever lines up
    days = [d for d in range(1, 366)
            if (azs[d - 1] - az) * (azs[d % 365] - az) <= 0]  # crossings
    if not days:  # at an extreme: the solstice itself
        days = [min(range(1, 366), key=lambda d: abs(azs[d - 1] - az))]
    fmt = lambda d: (dt.date(2001, 1, 1) + dt.timedelta(d - 1)).strftime("%d %b").lstrip("0")
    return [fmt(d) for d in sorted(set(days))][:2]


def axis(geom, lat0):
    """Axis of a building from its walls, not from its bounding box.

    Wall directions are folded modulo 90 deg and averaged (weighted by wall
    length) to find the building's rectangular frame; the long axis is the
    frame direction along which the footprint extends furthest. Returns
    (bearing 0..180, elongation, length m, rectilinearity 0..1).
    """
    k = math.cos(math.radians(lat0))
    xy = [((x * k * 111320), (y * 110540)) for x, y in geom.exterior.coords]
    sx = sy = total = 0.0
    edges = []
    for (x0, y0), (x1, y1) in zip(xy, xy[1:]):
        dx, dy = x1 - x0, y1 - y0
        L = math.hypot(dx, dy)
        if L < 0.5:
            continue
        b = math.degrees(math.atan2(dx, dy)) % 180
        edges.append((b, L))
        a = math.radians(4 * b)  # period 90 deg
        sx += L * math.cos(a); sy += L * math.sin(a); total += L
    if not total:
        return 0, 1, 0, 0
    frame = (math.degrees(math.atan2(sy, sx)) / 4) % 90
    near = sum(L for b, L in edges if min((b - frame) % 90, 90 - (b - frame) % 90) <= 10)
    def extent(deg):
        r = math.radians(deg)
        proj = [x * math.sin(r) + y * math.cos(r) for x, y in xy]
        return max(proj) - min(proj)
    e1, e2 = extent(frame), extent(frame + 90)
    brg, long_, short = (frame, e1, e2) if e1 >= e2 else ((frame + 90) % 180, e2, e1)
    return brg % 180, long_ / max(short, 1e-9), long_, near / total


def to_poly(g):
    if g["type"] == "LineString":
        c = g["coordinates"]
        if len(c) < 4 or c[0] != c[-1]:
            return None
        geom = Polygon(c)
    elif g["type"] in ("Polygon", "MultiPolygon"):
        geom = shape(g)
        if g["type"] == "MultiPolygon":
            geom = max(geom.geoms, key=lambda x: x.area)
    else:
        return None
    if not geom.is_valid:
        geom = geom.buffer(0)
        if geom.geom_type == "MultiPolygon":
            geom = max(geom.geoms, key=lambda x: x.area)
    return None if geom.is_empty or geom.geom_type != "Polygon" else geom


def sun_fields(east_end, lat, winter, summer):
    sol = min(abs(east_end - winter), abs(east_end - summer))
    return dict(bearing=round(east_end, 1), solstice=sol <= TOL,
                which=("winter" if abs(east_end - winter) <= TOL else "summer") if sol <= TOL else None,
                equinox=abs(east_end - 90) <= TOL)


def axial_mean(bearings):
    """Mean of axial (mod-180) bearings; returns (mean, R) where R in [0,1] is concentration."""
    if not bearings:
        return None, None
    c = sum(math.cos(math.radians(2 * b)) for b in bearings) / len(bearings)
    s = sum(math.sin(math.radians(2 * b)) for b in bearings) / len(bearings)
    return round(math.degrees(math.atan2(s, c)) / 2 % 180, 1), round(math.hypot(c, s), 3)


def tagged(p):
    return dict(wikipedia=p.get("wikipedia"), wikidata=p.get("wikidata"),
                built=p.get("start_date") or p.get("building:start_date"), heritage=p.get("heritage"),
                historic=p.get("historic"), start_date=p.get("start_date"), osm_id=p.get("@id"))


def is_cemetery(p):
    return p.get("landuse") == "cemetery" or p.get("amenity") == "grave_yard"


def main(src, cities, key, out):
    city = next(c for c in json.load(open(cities)) if c["key"] == key)
    (w, s), (e, n) = city["bb"]
    bbox = box(w, s, e, n)
    lat_c = (s + n) / 2
    winter = sunrise_az(-23.44, lat_c); summer = sunrise_az(23.44, lat_c)
    feats = [json.loads(line) for line in open(src) if line.strip()]

    # pass 1: cemeteries
    cemeteries, cem_geoms, cseen = [], [], set()
    for f in feats:
        p, g = f["properties"], f["geometry"]
        if not is_cemetery(p):
            continue
        geom = to_poly(g)
        if geom is None:
            continue
        cen = geom.centroid
        if not bbox.contains(cen):
            continue
        k = (round(cen.x, 5), round(cen.y, 5))
        if k in cseen:
            continue
        cseen.add(k)
        brg, elong, length, rect = axis(geom, cen.y)
        k0 = math.cos(math.radians(cen.y))
        area = shp_transform(geom, lambda xy: xy * [k0 * 111320, 110540]).area
        rec = dict(name=p.get("name"), kind="cemetery", tag=("grave_yard" if p.get("amenity") == "grave_yard" else "cemetery"),
                   religion=p.get("religion"), denomination=p.get("denomination"),
                   lon=round(cen.x, 6), lat=round(cen.y, 6), length=round(length), area_m2=round(area),
                   elongation=round(elong, 2), evidence="weak: outline of a plot, not a designed axis",
                   **sun_fields(brg, cen.y, winter, summer),
                   sunrise_days=days_for_azimuth(brg, cen.y), **tagged(p),
                   outline=mapping(geom.simplify(0.00002)))
        # an outline barely longer than wide has no meaningful axis
        rec["rectilinearity"] = round(rect, 2)
        rec["axis_meaningful"] = elong >= 1.3 and length >= 20 and rect >= 0.6
        cemeteries.append(rec); cem_geoms.append(geom)
    tree = STRtree(cem_geoms) if cem_geoms else None

    def cemetery_of(pt):
        if tree is None:
            return None
        for i in tree.query(pt, predicate="within"):
            return int(i)
        return None

    seen, places, sites, graves = set(), [], [], []
    per_cem = {}
    for f in feats:
        p = f["properties"]; g = f["geometry"]
        if is_cemetery(p):
            continue
        is_pow = p.get("amenity") == "place_of_worship"
        hist = p.get("historic")
        is_grave = p.get("cemetery") == "grave"
        if not is_pow and hist not in HISTORIC and not is_grave:
            continue
        if g["type"] == "Point":
            if hist in ("archaeological_site", "megalith", "tomb") and p.get("name") and bbox.contains(shape(g)):
                sites.append(dict(name=p["name"], kind=p.get("site_type") or hist, lon=g["coordinates"][0], lat=g["coordinates"][1],
                                  wikipedia=p.get("wikipedia"), wikidata=p.get("wikidata"), period=p.get("historic:period") or p.get("start_date"),
                                  heritage=p.get("heritage"), osm_id=p.get("@id")))
            continue
        geom = to_poly(g)
        if geom is None:
            continue
        cen = geom.centroid
        if not bbox.contains(cen):
            continue
        k = (round(cen.x, 5), round(cen.y, 5))
        if k in seen:
            continue
        seen.add(k)
        brg, elong, length, rect = axis(geom, cen.y)
        ci = cemetery_of(cen) if (is_grave or hist == "tomb") else None
        if is_grave or (hist == "tomb" and ci is not None and length < 15):
            if elong < 1.3 or length < 1.0 or rect < 0.6:
                continue
            graves.append(dict(name=p.get("name"), lon=round(cen.x, 6), lat=round(cen.y, 6), length=round(length, 1),
                               cemetery=ci, historic=hist, osm_id=p.get("@id"), **sun_fields(brg, cen.y, winter, summer)))
            if ci is not None:
                per_cem.setdefault(ci, []).append(brg)
            continue
        if elong < 1.3 or length < 8 or rect < 0.6:
            continue  # no clear long axis, or walls too irregular to trust
        east_end = brg  # 0..180 already runs N -> E -> S
        rec = dict(
            name=p.get("name"), kind="worship" if is_pow else hist, religion=p.get("religion"),
            denomination=p.get("denomination"), lon=round(cen.x, 6), lat=round(cen.y, 6),
            length=round(length), **sun_fields(east_end, cen.y, winter, summer),
            sunrise_days=days_for_azimuth(east_end, cen.y), **tagged(p),
            outline=mapping(geom.simplify(0.00001)),
        )
        places.append(rec)

    for i, c in enumerate(cemeteries):
        bs = per_cem.get(i, [])
        if bs:
            m, R = axial_mean(bs)
            c["graves"] = dict(n=len(bs), mean_bearing=m, concentration=R,
                               solstice_share=round(sum(min(abs(b - winter), abs(b - summer)) <= TOL for b in bs) / len(bs), 3),
                               east_share=round(sum(abs(b - 90) <= TOL for b in bs) / len(bs), 3),
                               **({"mean_" + k2: v for k2, v in sun_fields(m, c["lat"], winter, summer).items() if k2 != "bearing"}))
        else:
            c["graves"] = None

    named = [r for r in places if r["name"]]
    nb = len(places)
    cm = [c for c in cemeteries if c["axis_meaningful"]]
    summary = dict(
        city=key, lat=round(lat_c, 3), winter_sunrise=round(winter, 1), summer_sunrise=round(summer, 1),
        buildings=nb, named=len(named),
        solstice=sum(r["solstice"] for r in places), equinox=sum(r["equinox"] for r in places),
        in_solar_arc=sum(bool(r["sunrise_days"]) for r in places),
        chance_solstice=round(CHANCE_SOLSTICE, 3), chance_east=round(CHANCE_EAST, 3),
        solstice_share=round(sum(r["solstice"] for r in places) / nb, 3) if nb else None,
        east_share=round(sum(r["equinox"] for r in places) / nb, 3) if nb else None,
        worship=sum(r["kind"] == "worship" for r in places),
        cemeteries=len(cemeteries), cemeteries_with_axis=len(cm),
        cemetery_solstice=sum(c["solstice"] for c in cm), cemetery_equinox=sum(c["equinox"] for c in cm),
        graves=len(graves), graves_solstice=sum(g["solstice"] for g in graves), graves_equinox=sum(g["equinox"] for g in graves),
    )
    json.dump(dict(summary=summary, places=places, sites=sites, cemeteries=cemeteries, graves=graves), open(out, "w"))
    print(json.dumps(summary))


if __name__ == "__main__":
    main(*sys.argv[1:5])
