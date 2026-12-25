#!/bin/sh
# sh look.sh out.jpg guest "x,y,z,w,h,yaw" ... : one picture of several views
D="$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)"; O="$1"; shift; "/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe" -b --factory-startup -P "$D/look.py" -- "${O%.jpg}.png" "$@" 2>&1 | grep -E "Error|Traceback"
python - "$O" <<'PY'
import sys, os; from PIL import Image
o = sys.argv[1]; L = open(o[:-4] + '.txt').read().split('\n'); i = [Image.open(f).convert('RGB') for f in L]; w = Image.new('RGB', (sum(x.width for x in i), i[0].height)); x0 = 0
for x in i: w.paste(x, (x0, 0)); x0 += x.width
w.save(o, quality=90); [os.remove(f) for f in L]; os.remove(o[:-4] + '.txt'); print(w.size)
PY
