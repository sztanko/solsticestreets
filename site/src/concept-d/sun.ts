// Sun geometry for the Concept D graphics. Flat horizon, refraction and the
// sun's semi-diameter included (sun centre at -0.833°), obliquity 23.44° —
// the same assumptions as the research brief's tables.
const RAD = Math.PI / 180;
const H0 = -0.833 * RAD;
export const OBLIQUITY = 23.44;

/** Solar declination (degrees) for a day of a non-leap year, good to ~0.5°. */
export const declination = (doy: number) => OBLIQUITY * Math.sin(((2 * Math.PI) / 365) * (doy - 81));

/** Sunrise azimuth in degrees from north (east = 90), or null if the sun doesn't rise/set. */
export function sunriseAzimuth(decl: number, lat: number): number | null {
  const c = (Math.sin(decl * RAD) - Math.sin(lat * RAD) * Math.sin(H0)) / (Math.cos(lat * RAD) * Math.cos(H0));
  return Math.abs(c) > 1 ? null : Math.acos(c) / RAD;
}

/** Hours between sunrise and sunset (24 or 0 under midnight sun / polar night). */
export function dayLength(lat: number, decl: number): number {
  const c = (Math.sin(H0) - Math.sin(lat * RAD) * Math.sin(decl * RAD)) / (Math.cos(lat * RAD) * Math.cos(decl * RAD));
  if (c <= -1) return 24;
  if (c >= 1) return 0;
  return (2 * Math.acos(c)) / RAD / 15;
}

/** The two solstice sunrise azimuths [June, December] at a latitude (clamped near the poles). */
export function solsticeSunrises(lat: number): [number, number] {
  const l = Math.max(-64, Math.min(64, lat));
  return [sunriseAzimuth(OBLIQUITY, l)!, sunriseAzimuth(-OBLIQUITY, l)!];
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const a =
    Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

const MONTH_STARTS = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
const f = (n: number) => n.toFixed(1);

/** A compact, static horizon for one city: the sunrise arc and its two standstills. */
export function miniHorizonSvg(lat: number, id = "mh"): string {
  const W = 360;
  const H = 150;
  const HY = 104;
  const [june, dec] = solsticeSunrises(lat);
  const lo = Math.min(june, 90) - 14;
  const hi = Math.max(dec, 90) + 14;
  const x = (az: number) => 16 + ((az - lo) / (hi - lo)) * (W - 32);
  const days = Array.from({ length: 365 }, (_, i) => sunriseAzimuth(declination(i + 1), lat) ?? 90);
  const ticks = MONTH_STARTS.map((d) => `<line x1="${f(x(days[d - 1]))}" x2="${f(x(days[d - 1]))}" y1="${HY - 7}" y2="${HY}" stroke="#a4520c" stroke-width="1.2"/>`).join("");
  const south = lat < 0;
  return `<svg class="mh" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}-t" xmlns="http://www.w3.org/2000/svg">
<title id="${id}-t">Sunrise moves between ${june.toFixed(0)}° in June and ${dec.toFixed(0)}° in December here</title>
<defs><linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f2e8" stop-opacity="0"/><stop offset="1" stop-color="#f3c38f" stop-opacity=".55"/></linearGradient></defs>
<rect x="0" y="0" width="${W}" height="${HY}" fill="url(#${id}-g)"/>
<line x1="0" x2="${W}" y1="${HY}" y2="${HY}" stroke="#5d5447" stroke-width="1.2"/>
<line x1="${f(x(june))}" x2="${f(x(dec))}" y1="${HY - 3}" y2="${HY - 3}" stroke="#a4520c" stroke-dasharray="2 4"/>
${ticks}
<circle cx="${f(x(dec))}" cy="${HY}" r="11" fill="#d9731a"/>
<circle cx="${f(x(june))}" cy="${HY}" r="8" fill="none" stroke="#d9731a" stroke-width="2"/>
<text x="${f(x(june))}" y="${HY - 34}" text-anchor="middle" font-size="12" font-family="Inter Variable,system-ui,sans-serif" fill="#2a241c">21 Jun${south ? " (winter)" : ""}</text>
<text x="${f(x(june))}" y="${HY - 19}" text-anchor="middle" font-size="12" font-family="Inter Variable,system-ui,sans-serif" fill="#877c6c">${june.toFixed(0)}°</text>
<text x="${f(x(dec))}" y="${HY - 34}" text-anchor="middle" font-size="12" font-family="Inter Variable,system-ui,sans-serif" fill="#2a241c">21 Dec${south ? " (summer)" : ""}</text>
<text x="${f(x(dec))}" y="${HY - 19}" text-anchor="middle" font-size="12" font-family="Inter Variable,system-ui,sans-serif" fill="#877c6c">${dec.toFixed(0)}°</text>
<text x="${f(x(90))}" y="${HY + 20}" text-anchor="middle" font-size="11" font-family="Inter Variable,system-ui,sans-serif" fill="#877c6c">E</text>
<text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="11" font-family="Inter Variable,system-ui,sans-serif" fill="#877c6c">Sunrise swings ${(dec - june).toFixed(0)}° along the horizon each year</text>
</svg>`;
}
