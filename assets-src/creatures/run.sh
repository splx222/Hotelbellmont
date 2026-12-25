#!/bin/sh
# sh run.sh guest listener mother : builds these creatures into src/creatures/models. QUICK=1: rough, for looking at while building
cd "$(dirname "$0")"; export PYTHONDONTWRITEBYTECODE=1; B="/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe"
printf '%s\n' "$@" | xargs -P 3 -I{} "$B" -b --factory-startup -P {}.py 2>&1 | grep -v -E "^$|^Blender|HIPEW|Saved|Read prefs"
