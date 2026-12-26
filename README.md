[![Gitpod ready-to-code](https://img.shields.io/badge/Gitpod-ready--to--code-blue?logo=gitpod)](https://gitpod.io/#https://github.com/sztanko/solsticestreets)

solstreets
==========

Map of all streets pointing to the direction of the sun at first sunrise after winter solstice


## Adding new cities

To add new city, just add it in config/cities.json 
You only need to add name and country:
```
{
    "name": "Athens",
    "country": "United States",
}
```

Then run 
`python ./python/one_offs.py enrich-cities config/cities.json`

It will enrich the json with coordinates and everythign else.
Then commit.

## Website

The site in `site/` is a static [Astro](https://astro.build) build with
[MapLibre GL](https://maplibre.org) maps on the free, key-less
[OpenFreeMap](https://openfreemap.org) Positron basemap.

```
cd site
nvm use          # Node 24, see site/.nvmrc
npm ci
npm run dev      # http://localhost:4321/solsticestreets/
npm run build    # -> site/dist, what CI deploys to gh-pages2
```

`npm run build` first runs `scripts/prepare-data.mjs`, which copies the pipeline
output in `site/cities/*.geojson` into `site/public/data/` minified; city pages
fetch it from there at runtime. Pages are generated from `config/cities.json`.

## Old & sacred places

`python/sacred.py` measures, for places of worship, historic buildings,
cemeteries and mapped graves in a city, the axis of each footprint (from its
walls) and the days of the year the sun rises along it. Results live in
`site/sacred/<city_key>.sacred.json`; a city gets an "Old & sacred" tab on the
site only when that file exists. The monthly pipeline (`run.sh`) produces it
for every city from the planet file, alongside the streets, and the automatic
data PR commits it. To add or refresh a single city by hand between runs
(needs `jq`, `curl` and the `.venv`):

```
scripts/sacred/fetch.sh rome__italy        # Overpass download into ./sacred-work (gitignored)
scripts/sacred/run_city.sh rome__italy     # compute + install into site/sacred/
```

Set `OVERPASS_URL` to use a mirror if overpass-api.de is overloaded.

## Home-page illustration

The hero is drawn in code (`site/art/scene.js`, `site/art/places.js`) with the
Rune kit from [Inkloop](https://github.com/kevintngo/inkloop) (MIT, vendored in
`site/art/rune/`). The site serves only the exported images. After changing the
drawing, re-export them (needs Playwright with Chromium):

```
cd site && PLAYWRIGHT=/path/to/node_modules/playwright node art/render.mjs
```
