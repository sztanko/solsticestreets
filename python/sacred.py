"""Orientation of places of worship (and old ruins) in a city, vs. the sun.

Usage: python sacred.py <features.geojsonseq> <cities.json> <city_key> <out.json>
Input: `osmium export -f geojsonseq` of nwr/amenity=place_of_worship + nwr/historic.
For each building with a clear long axis we report the bearing of its
east-facing end and the days of the year when the sun rises on that line.
"""
import json, math, sys, datetime as dt
from shapely import transform as shp_transform
from shapely.geometry import shape, Polygon, box, mapping

H = math.radians(-0.833)  # sunrise: refraction + solar semi-diameter, flat horizon
HISTORIC = {"archaeological_site", "ruins", "church", "chapel", "temple", "monastery", "tomb", "megalith"}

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
    k = math.cos(math.radians(lat0))
    g = shp_transform(geom, lambda xy: xy * [k * 111320, 110540])
    r = g.minimum_rotated_rectangle
    p = list(r.exterior.coords)
    e = [(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) for i in (0, 1)]
    e.sort(key=lambda v: -math.hypot(*v))
    (ax, ay), (bx, by) = e
    return math.degrees(math.atan2(ax, ay)) % 180, math.hypot(ax, ay) / max(math.hypot(bx, by), 1e-9), math.hypot(ax, ay)

def main(src, cities, key, out):
    city = next(c for c in json.load(open(cities)) if c["key"] == key)
    (w, s), (e, n) = city["bb"]
    bbox = box(w, s, e, n)
    lat_c = (s + n) / 2
    winter = sunrise_az(-23.44, lat_c); summer = sunrise_az(23.44, lat_c)
    seen, places, sites = set(), [], []
    for line in open(src):
        f = json.loads(line); p = f["properties"]; g = f["geometry"]
        is_pow = p.get("amenity") == "place_of_worship"
        hist = p.get("historic")
        if not is_pow and hist not in HISTORIC:
            continue
        if g["type"] == "Point":
            if hist in ("archaeological_site", "megalith", "tomb") and p.get("name") and bbox.contains(shape(g)):
                sites.append(dict(name=p["name"], kind=p.get("site_type") or hist, lon=g["coordinates"][0], lat=g["coordinates"][1],
                                  wikipedia=p.get("wikipedia"), wikidata=p.get("wikidata"), period=p.get("historic:period") or p.get("start_date")))
            continue
        if g["type"] == "LineString":
            c = g["coordinates"]
            if len(c) < 4 or c[0] != c[-1]:
                continue
            geom = Polygon(c)
        elif g["type"] in ("Polygon", "MultiPolygon"):
            geom = shape(g)
            if g["type"] == "MultiPolygon":
                geom = max(geom.geoms, key=lambda x: x.area)
        else:
            continue
        cen = geom.centroid
        if not bbox.contains(cen):
            continue
        k = (round(cen.x, 5), round(cen.y, 5))
        if k in seen:
            continue
        seen.add(k)
        brg, elong, length = axis(geom, cen.y)
        if elong < 1.3 or length < 8:
            continue
        east_end = brg  # 0..180 already runs N -> E -> S
        sol = min(abs(east_end - winter), abs(east_end - summer))
        rec = dict(
            name=p.get("name"), kind="worship" if is_pow else hist, religion=p.get("religion"),
            denomination=p.get("denomination"), lon=round(cen.x, 6), lat=round(cen.y, 6),
            bearing=round(east_end, 1), length=round(length),
            solstice=sol <= 3, which=("winter" if abs(east_end - winter) <= 3 else "summer") if sol <= 3 else None,
            equinox=abs(east_end - 90) <= 3,
            sunrise_days=days_for_azimuth(east_end, cen.y),
            wikipedia=p.get("wikipedia"), wikidata=p.get("wikidata"),
            built=p.get("start_date") or p.get("building:start_date"), heritage=p.get("heritage"),
            outline=mapping(geom.simplify(0.00001)),
        )
        places.append(rec)
    named = [r for r in places if r["name"]]
    summary = dict(
        city=key, lat=round(lat_c, 3), winter_sunrise=round(winter, 1), summer_sunrise=round(summer, 1),
        buildings=len(places), named=len(named),
        solstice=sum(r["solstice"] for r in places), equinox=sum(r["equinox"] for r in places),
        in_solar_arc=sum(bool(r["sunrise_days"]) for r in places),
    )
    json.dump(dict(summary=summary, places=places, sites=sites), open(out, "w"))
    print(json.dumps(summary))

if __name__ == "__main__":
    main(*sys.argv[1:5])
