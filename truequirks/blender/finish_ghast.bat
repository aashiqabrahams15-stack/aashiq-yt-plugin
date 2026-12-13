@echo off
rem True Quirks: finish the Ghast video after Blender has rendered all 750 frames into E:\TrueQuirks\ghast_video\frames
rem Makes E:\TrueQuirks\ghast_video\GHAST_FINAL.mp4 (Blender pictures + stickmen + captions + sound)
set "TEMP=E:\TrueQuirks\tmp"
set "TMP=E:\TrueQuirks\tmp"
set "npm_config_cache=E:\TrueQuirks\npm-cache"
cd /d "%~dp0..\engine\app"
if not exist "E:\TrueQuirks\ghast_video\frames\f_0750.png" ( echo Blender is not finished yet: frame 750 is missing. Wait and try again. & pause & exit /b 1 )
ffmpeg -v error -y -framerate 30 -i "E:\TrueQuirks\ghast_video\frames\f_%%04d.png" -c:v libx264 -crf 14 -pix_fmt yuv420p public\ghast\plate.mp4
copy /y "E:\TrueQuirks\ghast_video\mix.wav" public\ghast\mix.wav >nul
call npx remotion render Ghast "E:\TrueQuirks\ghast_video\GHAST_FINAL.mp4" --codec=h264 --crf=16
echo.
echo Done: E:\TrueQuirks\ghast_video\GHAST_FINAL.mp4
pause
