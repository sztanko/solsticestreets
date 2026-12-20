// Bakes the hero plan's parchment texture (paper colour, soft blotches, grain)
// into a small tiling WebP, so the page needs no live SVG filters: feTurbulence
// over a full-width hero made scrolling lag on phones. Re-run only if the
// texture should change:  node scripts/make-parchment.mjs
import sharp from "sharp";

const S = 600; // tile size, user units = px; stitchTiles makes the edges seamless
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">
  <filter id="blot" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="3" stitchTiles="stitch"/>
    <feColorMatrix type="matrix" values="0 0 0 0 .55  0 0 0 0 .38  0 0 0 0 .18  0 0 0 1.6 -.9"/>
  </filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .16  0 0 0 -1.1 .62"/>
  </filter>
  <rect width="${S}" height="${S}" fill="#ead9b3"/>
  <rect width="${S}" height="${S}" filter="url(#blot)" opacity=".5"/>
  <rect width="${S}" height="${S}" filter="url(#grain)" opacity=".55"/>
</svg>`;

await sharp(Buffer.from(svg)).webp({ quality: 72 }).toFile("public/parchment.webp");
const { size } = await sharp("public/parchment.webp").metadata().then(async (m) => ({ ...m, size: (await import("node:fs")).statSync("public/parchment.webp").size }));
console.log(`public/parchment.webp: ${S}x${S}, ${(size / 1024).toFixed(1)} KB`);
