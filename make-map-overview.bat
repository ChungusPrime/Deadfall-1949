@echo off
setlocal
set "PROJECT_ROOT=%~dp0"

echo Creating simplified map images...
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command ^
  "$inputPath = Join-Path $env:PROJECT_ROOT 'src\maps'; $outputPath = Join-Path $env:PROJECT_ROOT 'src\maps\overview'; New-Item -ItemType Directory -Force -Path $outputPath | Out-Null; Get-ChildItem -Path $inputPath -Filter 'map*.png' -File | Where-Object { -not $_.BaseName.EndsWith('-export') } | ForEach-Object { $destination = Join-Path $outputPath $_.Name; magick $_.FullName -resize '6.25%%' -colors 12 -dither None -scale '1600%%' $destination }"

if errorlevel 1 (
    echo Image generation failed.
    pause
    exit /b 1
)

echo Done. Images written to src\maps\overview.
pause
