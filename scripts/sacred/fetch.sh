#!/bin/bash
# Polite, sequential Overpass download of sacred/historic features for each city key.
# Usage: scripts/sacred/fetch.sh <city_key>...
# Env: SACRED_WORK (default ./sacred-work), OVERPASS_URL (default overpass-api.de;
#      https://maps.mail.ru/osm/tools/overpass/api/interpreter is a mirror).
set -u
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
CITIES=$ROOT/config/cities.json
WORK=${SACRED_WORK:-$ROOT/sacred-work}
URL=${OVERPASS_URL:-https://overpass-api.de/api/interpreter}
mkdir -p "$WORK/raw"
for k in "$@"; do
  f=$WORK/raw/$k.json
  if [ -s "$f" ] && jq -e '.elements' "$f" >/dev/null 2>&1; then echo "skip $k"; continue; fi
  bb=$(jq -r --arg k "$k" '.[]|select(.key==$k)|"\(.bb[0][1]),\(.bb[0][0]),\(.bb[1][1]),\(.bb[1][0])"' "$CITIES")
  [ -n "$bb" ] || { echo "unknown city $k" >&2; continue; }
  q="[out:json][timeout:180][maxsize:1073741824][bbox:$bb];(nwr[amenity=place_of_worship];nwr[historic];nwr[landuse=cemetery];nwr[amenity=grave_yard];way[cemetery=grave];);out geom;"
  wait=60
  for attempt in 1 2 3 4; do
    code=$(curl -s -m 400 -o "$f.tmp" -w '%{http_code}' -A 'solsticestreets-sacred/1.0' --data-urlencode "data=$q" "$URL")
    echo "$(date +%T) $k attempt $attempt http $code"
    if [ "$code" = 200 ] && jq -e '.elements' "$f.tmp" >/dev/null 2>&1; then mv "$f.tmp" "$f"; break; fi
    [ $attempt = 4 ] || { sleep $wait; wait=$((wait*2)); }
  done
  rm -f "$f.tmp"
  sleep 10
done
