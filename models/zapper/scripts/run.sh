cd "$(dirname "$0")"
timeout ${TMO:-580} "/z/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup --python-exit-code 3 --python zt.py -- "$@" > ../wip_log.txt 2>&1; echo "exit $?"; grep -E '^RES' ../wip_log.txt; grep -A14 Traceback ../wip_log.txt | tail -16
