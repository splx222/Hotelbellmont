#!/bin/sh
# sh run.sh name name .. : paints these pictures, at most three at the same time
cd "$(dirname "$0")"; export PYTHONDONTWRITEBYTECODE=1; B="/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe"
printf '%s\n' "$@" | xargs -P 3 -I{} timeout 100 "$B" -b --factory-startup -P "${FILE:-paintings.py}" -- {} 2>&1 | grep -v -E "^$|^Blender|HIPEW|Saved|Read prefs|^Fra:|Rendered|Time:"
