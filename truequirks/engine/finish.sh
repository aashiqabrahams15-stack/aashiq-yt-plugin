#!/bin/bash
# engine/finish.sh <name> [cuts,comma,separated]  (run from truequirks/engine): join parts, add mix, run every check, make the every-10th sheet
n=$1; cd "$(dirname "$0")"; o=out/$n; in=(); fc=""; i=0
for p in $(ls $o/part_*.mp4 | sort -t_ -k2 -V); do in+=(-i $p); fc+="[$i:v]"; i=$((i+1)); done
ffmpeg -v error -y "${in[@]}" -i app/public/$n/mix.wav -filter_complex "${fc}concat=n=$i:v=1:a=0,setpts=N/30/TB[v]" -map "[v]" -map $i:a:0 -r 30 -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart $o/final.mp4
python3 loopcheck.py $o/final.mp4
python3 qa.py $o/final.mp4 $o/qa $2 2>&1 | tail -12
