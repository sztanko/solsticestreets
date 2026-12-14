// Copies the pipeline output in ./cities into ./public/data, minified, so the
// city pages can fetch it at runtime instead of inlining it into the HTML.
// Coordinates are rounded to 6 decimals (~10 cm) and street attributes to 2,
// which roughly halves the size of what gets published.
import { promises as fs } from "node:fs";
import path from "node:path";

const src = path.resolve("cities");
const dst = path.resolve("public/data");
await fs.mkdir(dst, { recursive: true });

const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;
const roundCoords = (c) =>
  typeof c[0] === "number" ? c.map((n) => round(n, 6)) : c.map(roundCoords);

const files = (await fs.readdir(src)).filter((f) => f.endsWith(".geojson"));
let written = 0;
for (const f of files) {
  const from = path.join(src, f);
  const to = path.join(dst, f);
  const [s, d] = await Promise.all([fs.stat(from), fs.stat(to).catch(() => null)]);
  if (d && d.mtimeMs >= s.mtimeMs) continue;
  const gj = JSON.parse(await fs.readFile(from, "utf8"));
  for (const feat of gj.features ?? []) {
    feat.geometry.coordinates = roundCoords(feat.geometry.coordinates);
    for (const [k, v] of Object.entries(feat.properties ?? {})) {
      if (typeof v === "number") feat.properties[k] = round(v, 2);
    }
  }
  await fs.writeFile(to, JSON.stringify(gj));
  written++;
}
console.log(`prepare-data: ${files.length} geojson files, ${written} rewritten`);
