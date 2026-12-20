#!/bin/sh
set -e
F="${FFMPEG:-ffmpeg}"
"$F" -y -hide_banner -loglevel error -i Gwanak.wav -c:a aac -b:a 128k -ar 44100 -ac 2 -movflags +faststart -metadata title="High on Gwanak" -metadata artist="3NU" tour-gwanak144.m4a
"$F" -y -hide_banner -loglevel error -i Gwanak.wav -c:a libmp3lame -b:a 192k -metadata title="High on Gwanak" -metadata artist="3NU" Gwanak-preview.mp3
"$F" -hide_banner -i tour-gwanak144.m4a -af ebur128=peak=true -f null - 2> levels.log
