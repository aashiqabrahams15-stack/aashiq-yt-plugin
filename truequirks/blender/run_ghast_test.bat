@echo off
rem True Quirks: build + render the Blender Ghast test scene.
rem Double-click = 3 stills. "run_ghast_test.bat anim" = all 30 frames + mp4.
set "B="
for %%R in ("C:\Program Files\Blender Foundation" "E:\Program Files\Blender Foundation" "E:\Blender Foundation" "E:\Programs\Blender Foundation" "E:\Programs") do for /d %%D in ("%%~R\Blender*") do if exist "%%D\blender.exe" set "B=%%D\blender.exe"
if exist "E:\Blender\blender.exe" set "B=E:\Blender\blender.exe"
for /d %%D in ("E:\fl studio\adlibs\blender*") do for /d %%E in ("%%D\blender*") do if exist "%%E\blender.exe" set "B=%%E\blender.exe"
if not defined B ( echo Blender not found. Install it from blender.org, then run this again. & pause & exit /b 1 )
set "MODE=--still"
if /i "%1"=="anim" set "MODE=--anim"
"%B%" -b -P "%~dp0ghast_test.py" -- %MODE%
echo Done. Look in truequirks\videos\ghast\blender_test
pause
