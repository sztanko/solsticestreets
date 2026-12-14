// Standalone street-bearing rose (inline styles), for the press downloads.
import type { CityStats } from "../lib/cities";

export function roseSvg(stats: CityStats, size = 600): string {
  const r = size / 2 - 60;
  const hist = stats.street_histogram;
  const max = Math.max(...hist, 1);
  const step = Math.PI / 180;
  const f = (n: number) => n.toFixed(1);
  const xy = (radius: number, az: number): [number, number] => [radius * Math.sin(az), -radius * Math.cos(az)];
  const R = (len: number) => Math.sqrt(len / max) * r;
  const wedges = hist
    .map((len, i) => {
      if (len <= 0) return "";
      const rr = R(len);
      const [x0, y0] = xy(rr, i * step);
      const [x1, y1] = xy(rr, (i + 1) * step);
      return `M0,0L${f(x0)},${f(y0)}A${f(rr)},${f(rr)} 0 0 1 ${f(x1)},${f(y1)}ZM0,0L${f(-x0)},${f(-y0)}A${f(rr)},${f(rr)} 0 0 1 ${f(-x1)},${f(-y1)}Z`;
    })
    .join("");
  const [rise, setFolded] = stats.sun_azimuths;
  const axis = (az: number, color: string) => {
    const [x, y] = xy(r + 20, (az * Math.PI) / 180);
    return `<line x1="${f(-x)}" y1="${f(-y)}" x2="${f(x)}" y2="${f(y)}" stroke="${color}" stroke-width="3" stroke-dasharray="10 6"/>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-size / 2} ${-size / 2} ${size} ${size}" width="${size}" height="${size}">
<rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" fill="#f7f2e8"/>
<circle r="${r}" fill="none" stroke="#dccfba"/><circle r="${r / 2}" fill="none" stroke="#dccfba"/>
<path d="${wedges}" fill="#9a8776"/>
${rise != null ? axis(rise, "#d9731a") : ""}${setFolded != null ? axis(setFolded, "#a8322d") : ""}
<text y="${-r - 22}" text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="#5d5447">N</text>
</svg>`;
}
