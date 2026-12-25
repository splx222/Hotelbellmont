#!/bin/sh
# SHOTS=folder sh look.sh "face face34 body" name name .. : pictures of the finished models in one look.jpg (ROWS=1: one view below the other)
cd "$(dirname "$0")"; B="/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe"; V="$1"; shift
"$B" -b --factory-startup -P preview.py -- "$SHOTS" "$V" "$@" 2>&1 | grep -E "Error|error|Traceback"
python - "$SHOTS" "${ROWS:-0}" $V <<'PY'
import sys; from PIL import Image
i=[Image.open(f"{sys.argv[1]}/v{j}.png").convert('RGB') for j in range(len(sys.argv)-3)]
if sys.argv[2]=='1': W=max(x.width for x in i); w=Image.new('RGB',(W,sum(x.height for x in i))); y=0; [(w.paste(x,(0,y)),y:=y+x.height) for x in i]
else: h=max(x.height for x in i); i=[x.resize((x.width*h//x.height,h)) for x in i]; w=Image.new('RGB',(sum(x.width for x in i),h)); x0=0; [(w.paste(x,(x0,0)),x0:=x0+x.width) for x in i]
w.save(sys.argv[1]+'/look.jpg',quality=90); print(w.size)
PY
