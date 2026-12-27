#!/bin/sh
# stills of the three looks: sh mates.sh <px> <samples> [A B C], pictures land in models/drone/look (not kept in git). PY=python with bpy
cd "$(dirname "$0")/../../drone/scripts" || exit 1; px=${1:-600}; spp=${2:-24}; shift 2; [ $# = 0 ] && set -- A B C
printf '%s\n' "$@" | xargs -P 3 -I{} sh -c "${PY:-python3} zt.py -- designs=../../mates/scripts/mates.py extra=walker_look.py looks={} px=$px spp=$spp dn=1 > /tmp/mate_{}.log 2>&1"; for g in "$@"; do grep -h RES /tmp/mate_$g.log | cut -c1-300 || true; grep -h -A9 -E 'Error|Traceback' /tmp/mate_$g.log | tail -6; done
