#!/bin/bash
# engine/render4k.sh <Comp> <name> <frames> [part]: true 4K parts (2160x3840) into out/<name>4k/, skips parts already done; then finish.sh <name>4k
cd "$(dirname "$0")/app"; O=../out/${2}4k; mkdir -p $O ../app/public; P=${4:-60}
for ((a=0;a<$3;a+=P)); do b=$((a+P-1)); ((b>=$3)) && b=$(($3-1)); r=$a-$b; grep -q "^$r 0" $O/done.txt 2>/dev/null && continue
  s=$SECONDS; npx remotion render src/index.ts $1 $O/part_$r.mp4 --props='{"silent":true,"q":2}' --scale=2 --frames=$r --gl=swangle --codec=h264 --crf=12 --jpeg-quality=100 --concurrency=4 --timeout=240000 --log=error > $O/r_$r.log 2>&1; echo "$r $? $((SECONDS-s))s" >> $O/done.txt; done; echo finished >> $O/done.txt
