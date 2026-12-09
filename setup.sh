#!/usr/bin/env bash
# Installs the toolchain for automated video editing.
# Requires: Node.js >= 18, Python >= 3.9, ffmpeg.
set -euo pipefail
cd "$(dirname "$0")"

command -v ffmpeg >/dev/null || { echo "ffmpeg missing: install it (e.g. apt-get install -y ffmpeg)"; exit 1; }

# Remotion + React (60fps motion graphics and rendering)
npm ci || npm install

# yt-dlp (reference video analysis) + faster-whisper (word-level captions)
python3 -m venv .venv
.venv/bin/pip install -q --upgrade pip
.venv/bin/pip install -q -U -r requirements.txt

echo "Done. Activate Python tools with: source .venv/bin/activate"
