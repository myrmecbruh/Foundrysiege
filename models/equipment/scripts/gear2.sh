#!/bin/sh
# stills of the second set: sh gear2.sh <px> <samples> [winch glide rack welds arcs harp range fault tap heat decoy patch mineb flareb], pictures land in models/drone/look (not kept in git)
cd "$(dirname "$0")/../../drone/scripts" || exit 1; px=${1:-600}; spp=${2:-24}; shift 2; [ $# = 0 ] && set -- winch glide rack welds arcs harp range fault tap heat decoy patch mineb flareb
printf '%s\n' "$@" | xargs -P 3 -I{} sh -c "python3 zt.py -- designs=../../equipment/scripts/gear2.py extra=walker_look.py gear={} px=$px spp=$spp dn=1 > /tmp/gear_{}.log 2>&1"; for g in "$@"; do grep -h RES /tmp/gear_$g.log | cut -c1-700 || true; grep -h -A3 -E 'Error|Traceback' /tmp/gear_$g.log | tail -4; done
