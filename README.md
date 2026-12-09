# AI-Video-Editor

Workspace for automated video editing. Style rules live in `style_guide.md`.

## Toolchain

| Tool | Purpose | Where |
| --- | --- | --- |
| Node.js 22 + Remotion 4 | Motion graphics and rendering at 60fps | `src/`, `remotion.config.ts` |
| yt-dlp | Download and analyze reference videos | `.venv/bin/yt-dlp` |
| faster-whisper | Word-by-word caption timestamps (Whisper models) | `.venv` |
| ffmpeg | Encoding, audio extraction, probing | system |

## Setup

```bash
./setup.sh
source .venv/bin/activate
```

## Usage

- Preview: `npm run studio`
- Render: `npm run render -- Main Exports/main.mp4` (compositions `Main` 1920x1080 and `Vertical` 1080x1920, both 60fps)
- Reference video: `yt-dlp -o "References/%(title)s.%(ext)s" <url>`
- Word-level captions:

```python
from faster_whisper import WhisperModel
model = WhisperModel("small.en", device="cpu", compute_type="int8")
segments, _ = model.transcribe("Raw/clip.mp4", word_timestamps=True)
words = [(w.start, w.end, w.word) for s in segments for w in s.words]
```

Whisper model weights download from huggingface.co on first use.
