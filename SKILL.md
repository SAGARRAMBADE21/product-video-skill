---
name: product-video
description: Make narrated product videos for any web product, such as how-to walkthroughs, feature explainers, onboarding and launch videos. It uses one proven video structure (hook, prerequisites, numbered steps on real UI, concept cards, the result, what comes next, close), sharp screen captures taken with Claude in Chrome, a neural voiceover, and zooms, rings, labels, typing and clicks timed to the spoken words, rendered to MP4 + WebM. Use this whenever the user wants a video that shows how to use an app, a feature, a template or a flow, or wants an existing product video shortened, re-voiced, re-timed or stripped of subtitles, or says "make a similar video for X", even if they don't mention a skill, a tool or video software.
---
<div align="justify">

# Product videos

Turn "show people how to use X" into a short narrated video: crisp real UI in a floating window
that zooms to whatever the voice is talking about, lime rings and labels, typed input and cursor
clicks, small illustrated cards for ideas the UI can't show, and a clean end card. It works for any
site the user can open in Chrome.

If the working folder has a `VIDEO-NOTES.md` (paths, earlier captures, demo app, lessons for that
product), read it first and reuse what's there.

## The video structure

Every video follows this spine. It works because each beat answers the viewer's next question:
what is this, what do I need, how do I do it, did it work, what now. Drop beats that don't apply,
but keep the order.

| # | Beat | Picture | Voice (1–2 short sentences) |
|---|---|---|---|
| 1 | **Hook** | Small line + product logo, then a 3-card flow diagram (input → product → result) | What you get, in one breath |
| 2 | **How it works** *(optional)* | Same diagram, or the app's main screen beside the diagram | The mechanism in one sentence |
| 3 | **Before you start** | Beige checklist, items tick in as they're named | What the viewer needs ready |
| 4–N | **Steps** | "Step N · Title" caption beside the small window, then zoom into the real UI: typing, clicks, rings with 2–5-word labels | One action per step, plus the one thing that's easy to get wrong |
| + | **Concept cards** where needed | A card over the beige canvas: code file, rules table, slots, terminal | Ideas the UI can't show (a port must match a file, which tags deploy, limits) |
| N+1 | **The result** | Status changes to success, cursor clicks the link, a browser grows full screen with the working app | "And there it is" |
| N+2 | **What comes next** | Day-2 screen: updates, releases, rollback, settings | How life continues after setup |
| last | **Close** | Logo + URL, then the brand wordmark | One-line recap of the whole flow |

Pacing: 10–14 lines, one idea per line, about 1–1.5 minutes in total (3 minutes is the hard ceiling).
Each zoom, ring, click and keystroke starts on the word that names it.

## Rules the user cares about

- **Script first.** Show the narration as a table (beat | screen | voice line) and wait for an OK
  before recording anything. Revise on request.
- **Short and plain.** No filler ("Let's…", "Start by…"), no fine print, no speed claims ("in 5
  minutes"), and don't call it a "tutorial". When asked to shorten, keep every point and cut words.
- **No subtitles.** Voice only.
- **Sharp footage.** Blurry UI was the top complaint. Capture at 1.5x density (`references/capture.md`),
  never zoom past 1:1, and render supersampled (`DSF=2`).
- **Fake the demo, don't do the real thing.** Build states in your own browser tab (fill unsaved forms,
  relabel an existing record, inject a dialog from the app's own markup) instead of creating, deploying,
  paying or deleting in the user's account. Use one friendly demo app throughout, and record a short clip of it
  running (frames `demo/f0000.jpg…`) for the result beat.
- **Look:** font Inter Tight, beige canvas `#e9e3dc`, ink `#1c1b19`, lime accents `#83d63a` / `#6cc72e`,
  the product's own UI inside the window. Swap the accent and logo for another brand.
- **Deliver** `<name>.mp4` (players, sharing) and `<name>.webm` (VS Code can't play AAC, so the MP4
  seems silent there), both with full paths. Never overwrite an older version: bump `-vN`.

## Safety while capturing in the user's account

The user is signed in to their own Chrome. Browsing, reading and typing harmless demo values into
unsaved forms are fine. Don't click buttons that create, save, deploy, pay, delete, rotate or confirm;
open a dialog only to look at it, then cancel. Don't type secrets (API keys, tokens, passwords, real
or made up) into fields: leave them empty, and the video draws dots over them. Blur any token, secret or IP
that appears. Changes made with the DOM helpers affect only your tab: say so at the end, then
navigate the tab back to a neutral page.

## Workflow

1. **Research the flow.** Read the product docs for the topic, the frontend source if there is one
   (exact labels, dialog titles, statuses), and the live screens (read-only, `get_page_text`).
2. **Script.** Map the flow onto the structure above, write the lines, show the table, get an OK.
3. **Voice.** Put the lines in `script.json` (`{"s00": "...", ...}`, playback order), then
   `python <skill>/scripts/record_vo.py script.json vo<N>` (en-US-AndrewNeural, +4%). It prints word timings
   and total speech time; re-record a single line with `--only s04`.
4. **Capture** each state the steps need, at 1.5x density: see `references/capture.md`. Usually that's the
   entry screen, each form section filled with demo values, the result dialog, in-progress and success
   states, and a day-2 screen. If a screen can't be filmed (no access, or it would need a real action),
   build it in the DOM, or draw it in the page as HTML (see "Drawn app UI" in `references/engine.md`)
   and tell the user which parts are illustrated.
5. **Build the page** from `assets/template-page.html`: set `CONFIG` (brand, logo mark, voice folder, demo
   app, end card) and `CONTENT` (diagram, checklist, cards, code card). See `references/engine.md`: one `SECT` entry per line, then the window moves, image switches,
   cursor, typing, rings, captions and scene cards, each anchored to a spoken word with `w(id, word)`.
6. **Preview.** Serve the folder (`python -m http.server 8766 --bind 127.0.0.1`, in the background), run
   `node <skill>/scripts/snap.js page.html <times…>`, and look at `snaps/sheet-*.jpg`. Check that each ring
   sits on the right element with a readable label, typers line up with fields, there are no stale states,
   and secrets are hidden. Fix and re-snap. This is cheap; a render is not.
7. **Render** in the background (about 1 s per video second at DSF=2):
   `DSF=2 Q=96 CRF=15 node <skill>/scripts/render.js <name>-silent.mp4 30 page.html`
8. **Finish.** `node <skill>/scripts/snap.js page.html` (refreshes `timeline.json`), then
   `python <skill>/scripts/finish.py <name>-silent.mp4 vo<N> <name>`. Confirm there is an audio stream with mean
   volume around −19 dB, and grab one frame with ffmpeg to check sharpness.
9. **Report.** Give both paths, the length, the beats in order, and what is real, relabelled or drawn.

## Variations

- **Shorten or re-voice:** new lines (table first) → new `vo<N>/` → copy the page → re-pick every
  `w()` anchor (`missing` console warnings point at stale ones) → re-snap → render.
- **Remove burned-in subtitles from an old page:** hide `#subs`, raise the ring safe area (`SAFE`) so
  shots use the full frame, re-render, and reuse the old audio stream (`-map 1:a -c:a copy`).
- **New product or brand:** same structure and engine. Swap the logo SVG, accent color, demo app,
  captures and docs.

## Files

- `references/capture.md`: sharp captures and faking states in Chrome (read before step 4)
- `references/engine.md`: the timeline page, tracks and checks (read before step 5)
- `assets/template-page.html`: starting page with the whole structure wired; brand, demo app and scene
  text live in `CONFIG` / `CONTENT` at the top of its script
- `assets/example-script.json`: a 9-line script matching the template's example `build()`
- `scripts/`: `record_vo.py`, `capture-helpers.js`, `stitch_hd.py`, `grid.py`, `snap.js` (+ `sheet.py`), `render.js`, `finish.py`

</div>
