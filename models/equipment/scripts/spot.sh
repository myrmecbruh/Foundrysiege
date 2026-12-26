#!/bin/sh
# stills of the Spotter's looks: sh spot.sh <px> <samples> [A B C], pictures land in models/drone/look (not kept in git)
cd "$(dirname "$0")/../../drone/scripts" || exit 1; px=${1:-600}; spp=${2:-24}; shift 2
for q in "${@:-A}"; do python3 zt.py -- designs=../../equipment/scripts/spotter.py extra=walker_look.py looks=$q px=$px spp=$spp > /tmp/spot_$q.log 2>&1 & done; wait; tail -n 3 /tmp/spot_?.log
