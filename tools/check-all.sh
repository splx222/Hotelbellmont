#!/bin/sh
# every floor's rooms at once, four at a time
cd "$(dirname "$0")/.." && printf '%s\n' out f1 f2 f3 f4 f5 f6 f7 f8 f9 f10 f11 f0 | xargs -P 6 -I{} node --no-warnings tools/check-rooms.mjs {}
