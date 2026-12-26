// Exports the hero scene (scene.js) to public/hero/ as WebP, plus a JPEG for the press page.
// The site only ever serves these images; nothing here runs in a visitor's browser.
//
//   PLAYWRIGHT=/path/to/node_modules/playwright node art/render.mjs [--preview out.png layout]
import http from "node:http";
import { readFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "../public/hero");
const pw = process.env.PLAYWRIGHT ? pathToFileURL(path.join(process.env.PLAYWRIGHT, "index.mjs")).href : "playwright";
const { chromium } = await import(pw);

const server = http
  .createServer(async (req, res) => {
    const file = path.join(here, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (req.url === "/") return res.setHeader("content-type", "text/html").end("<!doctype html><canvas></canvas>");
    try {
      res.setHeader("content-type", "text/javascript").end(await readFile(file));
    } catch {
      res.writeHead(404).end();
    }
  })
  .listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));

const browser = await chromium.launch();
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
const shot = async (layout, layer, scale) => {
  const url = await page.evaluate(
    async ([layout, layer, scale]) => {
      const { paint } = await import("/scene.js");
      const c = document.querySelector("canvas");
      paint(c, layout, layer, scale);
      return c.toDataURL("image/png");
    },
    [layout, layer, scale],
  );
  return sharp(Buffer.from(url.split(",")[1], "base64"));
};

try {
  const i = process.argv.indexOf("--preview");
  if (i > 0) {
    await (await shot(process.argv[i + 2] ?? "wide", process.argv[i + 3] ?? "all", 1)).toFile(process.argv[i + 1]);
  } else {
    await mkdir(out, { recursive: true });
    const avif = (s) => s.avif({ quality: 50, effort: 6 });
    const webp = (s) => s.webp({ quality: 70, effort: 6 });
    const jobs = [
      ["wide", "all", 1.5, "street-wide.avif", avif],
      ["wide", "all", 1.5, "street-wide.webp", webp],
      ["wide", "all", 0.8, "street-wide-1280.avif", avif],
      ["wide", "all", 0.8, "street-wide-1280.webp", webp],
      ["tall", "all", 0.96, "street-tall.avif", avif],
      ["tall", "all", 0.96, "street-tall.webp", webp],
      ["wide", "all", 2, "solstice-street-press.jpg", (s) => s.jpeg({ quality: 88, mozjpeg: true })],
    ];
    for (const [layout, layer, scale, name, encode] of jobs) {
      const file = path.join(out, name);
      const { width, height } = await encode(await shot(layout, layer, scale)).toFile(file);
      console.log(`${name}  ${width}x${height}  ${((await stat(file)).size / 1024).toFixed(0)} KB`);
    }
  }
} finally {
  await browser.close();
  server.close();
}
