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
