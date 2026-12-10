
<div align="justify">

# product-video (skill)

Make narrated product videos for any web product: sharp real-UI footage captured with Claude in
Chrome, a neural voiceover, word-synced zooms, rings, labels, typing and cursor clicks, rendered to
MP4 + WebM. This folder is the full toolkit, and also a Claude skill (`SKILL.md`).

## Contents

| Path | What it is |
|---|---|
| `SKILL.md` | The workflow and the user's style rules, for Claude |
| `references/capture.md` | How to capture sharp 1.5x-density screens in Chrome, and fake app states safely |
| `references/engine.md` | How the timeline page works (sections, word anchors, tracks, scenes, checks) |
| `assets/template-page.html` | Starting page: edit `CONFIG` + `CONTENT`, then `build()` |
| `assets/example-script.json` | Example narration that matches the template |
| `scripts/record_vo.py` | Record narration with edge-tts and save word timings |
| `scripts/capture-helpers.js` | Paste into the page in Chrome before capturing |
| `scripts/stitch_hd.py` | Stitch 6 zoom tiles into one 2880x1334 capture |
| `scripts/grid.py` | Gridded preview to read coordinates |
| `scripts/snap.js` | Export the timeline and preview frames (`sheet.py` makes contact sheets) |
| `scripts/render.js` | Render the page frame by frame to a silent MP4 |
| `scripts/finish.py` | Build the voice track, mux, and make the WebM copy |

## Setup

```
npm install puppeteer-core                      # in this folder; uses your installed Chrome
pip install edge-tts imageio-ffmpeg numpy pillow
```

Needs Google Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe` (or set `CHROME`).

## Use it as a Claude skill

Copy (or move) this folder to one of:
- `~/.claude/skills/product-video/` (all projects), or
- `<project>/.claude/skills/product-video/` (one project)

Then ask Claude for a video, e.g. "make a video showing how to use X".

## Run by hand

From a project folder that holds `capHD/` (captures), `demo/` (clip of the app running) and your page:

```
python ../<skill-folder>/scripts/record_vo.py script.json vo1
python -m http.server 8766 --bind 127.0.0.1        # keep running
node ../<skill-folder>/scripts/snap.js page.html 5 20 40      # preview
DSF=2 Q=96 CRF=15 node ../<skill-folder>/scripts/render.js out-silent.mp4 30 page.html
node ../<skill-folder>/scripts/snap.js page.html              # refresh timeline.json
python ../<skill-folder>/scripts/finish.py out-silent.mp4 vo1 my-video
```

</div>
