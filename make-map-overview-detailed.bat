@echo off
setlocal
set "PROJECT_ROOT=%~dp0"

echo Creating detailed simplified map images...
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command ^
  "$inputPath = Join-Path $env:PROJECT_ROOT 'src\maps'; $outputPath = Join-Path $env:PROJECT_ROOT 'src\maps\overview-detailed'; New-Item -ItemType Directory -Force -Path $outputPath | Out-Null; Get-ChildItem -Path $inputPath -Filter 'map*.png' -File | Where-Object { -not $_.BaseName.EndsWith('-export') } | ForEach-Object { $destination = Join-Path $outputPath $_.Name; magick $_.FullName -resize '12.5%%' -colors 16 -dither None -scale '800%%' $destination }"

if errorlevel 1 (
    echo Image generation failed.
    pause
    exit /b 1
)

echo Done. Images written to src\maps\overview-detailed.
pause
