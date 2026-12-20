@echo off
setlocal

set "TRACKS_DIR=%~dp0src\audio\tracks"

where ffmpeg >nul 2>nul
if errorlevel 1 (
    echo ERROR: FFmpeg was not found on your PATH.
    echo.
    echo Install it with:
    echo     winget install Gyan.FFmpeg
    echo.
    echo Then open a new terminal and run this file again.
    pause
    exit /b 1
)

if not exist "%TRACKS_DIR%\" (
    echo ERROR: Track directory not found:
    echo     %TRACKS_DIR%
    pause
    exit /b 1
)

echo Converting soundtrack WAV files to high-quality VBR MP3...
echo Source: "%TRACKS_DIR%"
echo.

set "FOUND_WAV="
set "FAILED="

for %%F in ("%TRACKS_DIR%\*.wav") do (
    if exist "%%~fF" (
        set "FOUND_WAV=1"
        if exist "%%~dpnF.mp3" (
            echo Skipping existing file: "%%~nxF"
        ) else (
            echo Converting: "%%~nxF"
            ffmpeg -hide_banner -loglevel warning -i "%%~fF" -vn -c:a libmp3lame -q:a 2 "%%~dpnF.mp3"
            if errorlevel 1 (
                echo ERROR: Failed to convert "%%~nxF"
                set "FAILED=1"
            )
        )
    )
)

echo.
if not defined FOUND_WAV (
    echo No WAV files were found.
) else if defined FAILED (
    echo Conversion finished with one or more errors.
    pause
    exit /b 1
) else (
    echo Conversion complete.
    echo The original WAV files have been kept.
)

pause
exit /b 0
