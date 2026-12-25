#!/bin/sh
# sh run.sh name name .. : builds these people, at most three at the same time
cd "$(dirname "$0")"; export PYTHONDONTWRITEBYTECODE=1; B="/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe"
printf '%s\n' "$@" | xargs -P 3 -I{} "$B" -b --factory-startup -P people.py -- {} 2>&1 | grep -v -E "^$|^Blender|HIPEW|Saved|Read prefs"
