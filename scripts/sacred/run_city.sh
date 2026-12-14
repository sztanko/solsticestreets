#!/bin/bash
# Compute sacred-orientation data for downloaded cities and install it into the site.
# Usage: scripts/sacred/run_city.sh <city_key>...   (after fetch.sh)
# Env: SACRED_WORK (default ./sacred-work), PYTHON (default .venv/bin/python)
set -eu
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
WORK=${SACRED_WORK:-$ROOT/sacred-work}
PY=${PYTHON:-$ROOT/.venv/bin/python}
mkdir -p "$WORK/seq" "$WORK/out"
for k in "$@"; do
  "$PY" -I "$ROOT/scripts/sacred/ov2seq.py" "$WORK/raw/$k.json" "$WORK/seq/$k.geojsonseq"
  "$PY" -I "$ROOT/python/sacred.py" "$WORK/seq/$k.geojsonseq" "$ROOT/config/cities.json" "$k" "$WORK/out/$k.sacred.json"
  "$PY" -I "$ROOT/scripts/sacred/compact.py" "$WORK/out/$k.sacred.json" "$ROOT/site/sacred/$k.sacred.json"
done
