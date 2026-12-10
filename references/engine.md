# The timeline page (assets/template-page.html)

One HTML file is the whole video. Everything is a pure function of time `t`, so rendering is
deterministic: `render.js` calls `window.__seek(t)` for each frame and screenshots it. Open the page
without `?render=1` for a live preview (Space pauses, `?t=40` starts at 40 s).

Copy `assets/template-page.html` into the working folder (next to `capHD/`, `vo/`, `demo/`) and edit:
`CONFIG` (brand name, logo mark SVG, intro line, voice file, capture folder, end URL, optional wordmark
image, demo app clip), `CONTENT` (diagram cards, checklist, rule cards, code card, terminal title), the
`SECT` list and `build()`. The example `build()` matches `assets/example-script.json`.

## Sections and timing

```js
const SECT=[['s00',lead,tail], ...];   // one per narration line, in order
```

`T[id] = {s, v, e}`: section start `s`, voice start `v = s + lead`, end `e = v + speech + 0.15 + tail`.
Use `lead ≈ 1.0–1.3` when the section opens with a step caption (window small on the right, caption on the
left), and `0.1–0.3` when it continues straight from the previous shot. `tail` is the pause after the line.

`w(id, word, n=1)` gives the absolute time of the n-th occurrence of `word` in that line. Words are
lower-cased with punctuation stripped (`"app."` → `app`, `"v1.2"` → `v12`, `"we'll"` stays). Anchor every
motion to a word, so the picture moves exactly when the voice says it. A `missing` console warning
means a word isn't in the line: fix it before rendering.

## Tracks (filled in build())

| Track | Entry | Meaning |
|---|---|---|
| `W` | `[t, state]` | Window state, eased between keyframes. `RT` = small on the right (caption space), `C` = centered, `F(cx,cy,z)` = full screen focused on capture point (cx,cy). Zoom is capped at 1.5 (sharp 1:1); higher `z` just means "as tight as possible". |
| `WOP` | `[t, opacity]` | Window fade. |
| `IMG` | `[t, 'name']` | Switch to `capHD/name.png` (0.28 s crossfade). Switch on the word that changes the state. |
| `CUR` | `{a,z,path:[[t,[x,y]],...],clicks:[t]}` | Cursor path in capture px (`stage:true` → stage px; a CSS selector string → that element's center). Click = press + ripple. |
| `TYPES` | `{a,until,b:[x1,y1,x2,y2],tx,text,cps,fs,from?}` | Typing overlay that covers a field (bg `#1a1b1a`, matches the dark inputs). Use for names, URLs, `/health`, and dots `••••` for secrets. `from` shows the empty overlay early when the capture already has the value. |
| `RINGS` via `ring(img,box,a,z,label)` | | Lime ring + label on a capture-px box, only while that image is shown. In full-screen shots the first ring also dims everything else (spotlight). Up to 3 at once. |
| `cap(k, title, a, z)` | | Big step caption on the left (e.g. "Step 3", "Port & health check"), while the window sits at `RT`. |
| `window.MARKS` | | Word times used by scenes outside the window (intro diagram, checklist, cards). |

Rules of thumb:
- Keep zooms ≤ 1.5 on text-heavy captures. Move the window to `F(...)` whose visible area (1280x720
  capture px at 1.5) contains both the ring box and its label (the label sits 64 px above the box).
- Rings near the top get their label below the box. If that covers something, pick a lower `cy` so
  the box sits lower on screen.
- One idea per ring; label in 2–5 words ("Fixed once created", "Used once · never stored").
- Crossfade captures while the window is still or moving only slightly.

## Scenes outside the window

Beige full-screen scenes, all switched on by `window.MARKS` (leave an entry `null` to skip it):

| Mark | Scene |
|---|---|
| `intro`, `intro_out`, `g1–g4` | Intro line + logo, which then slides up for the 3-card diagram (cards at g1, g2, g4; lines/chips at g2, g3) |
| `check`, `k:[t…]` | "Before you start" checklist, one tick per spoken item |
| `cards`, `cardMarks:[[row,chip]…]` | Rule cards (e.g. which tags deploy), each row + its status chip |
| `dock:[show, highlight, hide]` | Code card beside the window, with one highlighted line and a tag (e.g. a port that must match) |
| `term:{a,z,tag,lines}` | Drawn terminal typing commands with output lines at given times |
| `window.VISIT` | The result: URL underline, then a browser grows full screen with the demo clip |
| `end` | Logo + URL, then the optional wordmark |

Reveal helpers: `revWords`, `revEl`, `revLetters` (blur + rise).

## Drawn app UI

When a screen can't be filmed, draw it as HTML inside a browser-like element (chrome bar + 1440-wide
viewport scaled by 4/3, so text reads at 1080p), grow it from the button that opens it, and drive its
states (sign-in → working → done) from word times inside `seek`. Compute rings from live DOM rects
(`getBoundingClientRect` relative to `#stage`) and give cursor targets as CSS selectors. Keep labels and
statuses identical to the product's docs, and tell the user it's illustrated.

## Checklist before rendering

1. `node scripts/snap.js page.html` → duration and section starts, no `missing` warnings.
2. `node scripts/snap.js page.html <20–30 times across the video>`, then read `snaps/sheet-*.jpg`.
   Check: every ring is on the right element with a readable label, no label covers what it points at,
   typers line up with fields, no stale state (e.g. "Not deployed" chip in a "Live" moment),
   secrets blurred or dotted.
3. Fix, re-snap the changed moments, then render.
