import { readdirSync } from "node:fs";
import path from "node:path";
import { loadSacred, placeId } from "../../concept-d/metrics";

// One GeoJSON per city that has sacred-orientation data: footprints, plus a
// ray along each building's axis toward the sunrise it faces.
export function getStaticPaths() {
  return readdirSync(path.resolve("sacred"))
    .filter((f) => f.endsWith(".sacred.json"))
    .map((f) => ({ params: { key: f.replace(".sacred.json", "") } }));
}

export function GET({ params }: { params: { key: string } }) {
  const s = loadSacred(params.key)!;
  const features: object[] = [];
  s.places.forEach((p, i) => {
    const props = { i, pid: placeId(p), name: p.name, sol: p.solstice, which: p.which, arc: p.sunrise_days.length > 0, days: p.sunrise_days.join(" & "), bearing: p.bearing };
    features.push({ type: "Feature", properties: { ...props, role: "outline" }, geometry: p.outline });
    features.push({ type: "Feature", properties: { ...props, role: "point" }, geometry: { type: "Point", coordinates: [p.lon, p.lat] } });
    if (!p.sunrise_days.length) return;
    // Ray from the centroid toward the east-facing end, long enough to read at street zoom.
    const len = Math.max(p.length * 1.2, p.solstice ? 260 : 120);
    const k = Math.cos((p.lat * Math.PI) / 180);
    const b = (p.bearing * Math.PI) / 180;
    const end = [p.lon + (Math.sin(b) * len) / (111320 * k), p.lat + (Math.cos(b) * len) / 110540];
    features.push({ type: "Feature", properties: { ...props, role: "ray" }, geometry: { type: "LineString", coordinates: [[p.lon, p.lat], end] } });
  });
  for (const site of s.sites) {
    features.push({ type: "Feature", properties: { role: "site", name: site.name, period: site.period }, geometry: { type: "Point", coordinates: [site.lon, site.lat] } });
  }
  return new Response(JSON.stringify({ type: "FeatureCollection", features }), { headers: { "Content-Type": "application/geo+json" } });
}
