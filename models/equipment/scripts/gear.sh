#!/bin/sh
# stills of the other pieces: sh gear.sh <px> <samples> [drill stride prosp shield lift], pictures land in models/drone/look (not kept in git)
cd "$(dirname "$0")/../../drone/scripts" || exit 1; px=${1:-600}; spp=${2:-24}; shift 2; [ $# = 0 ] && set -- drill stride prosp shield lift
printf '%s\n' "$@" | xargs -P 4 -I{} sh -c "python3 zt.py -- designs=../../equipment/scripts/gear.py extra=walker_look.py gear={} px=$px spp=$spp > /tmp/gear_{}.log 2>&1"; for g in "$@"; do grep -h RES /tmp/gear_$g.log | cut -c1-700 || true; grep -h -A3 -E 'Error|Traceback' /tmp/gear_$g.log | tail -4; done
