#!/bin/bash
set -e
P=/tmp/claude-0/-home-user/a464bcef-ed15-50a1-b669-cf8aec1424b5/scratchpad/proj
cd /home/user/vasa-short/src/videos
rm -rf bsh && cp -r jor bsh && cp $P/bshkeep/*.ts bsh/
python3 $P/apply.py bsh $P/bsh.py
cd bsh && rm -f jorset.ts fxjor.ts && mv Jor.tsx Bsh.tsx && sed -i 's/JOR_FRAMES/BSH_FRAMES/g; s/JorShort/BshShort/g' Bsh.tsx
cd /home/user/vasa-short && npx tsc --noEmit 2>&1 | grep "videos/bsh/" || echo TSC_OK
