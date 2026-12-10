# Sharp real-UI captures with Claude in Chrome

Why this exists: normal screenshots of the app are ~1x and look blurry once the video zooms in.
This procedure renders the page at 1.5x density and captures it in 6 tiles, giving a 2880x1334
image of a 1920x889 "capture frame". The video page then shows it at up to 1.5x zoom, pixel for pixel.

## Setup (once per tab)

1. `tabs_context_mcp`, then work in the user's tab for the product (they are signed in). Use a 1920x1080
   window. Screenshot coordinates come back in a 1568x726 frame (1 frame px = 1.2245 capture px).
2. Navigate, wait ~3 s, then run `scripts/capture-helpers.js` with `javascript_tool`. Re-run it after every
   navigation, because helpers live in the page.
3. Check `[innerWidth, devicePixelRatio]`. The helpers compensate any browser zoom the user set.

## Capture one state (6 tiles)

Hover the mouse somewhere neutral first (e.g. `[1566, 600]`) so no hover state shows. Then, in ONE
`browser_batch`:

```
js  window.__hd(1.5,0,0)
zoom region [0,0,784,726]      save_to_disk:true scale:1   -> tile at x0=0,   y0=0
zoom region [784,0,1568,726]   save_to_disk:true scale:1   -> tile at x0=640, y0=0
js  window.__hd(1.5,640,0)
zoom region [784,0,1568,726]   save_to_disk:true scale:1   -> tile at x0=1280,y0=0
js  window.__hd(1.5,0,296.333)
zoom region [0,0,784,726]      ...                          -> x0=0,   y0=296.333
zoom region [784,0,1568,726]   ...                          -> x0=640, y0=296.333
js  window.__hd(1.5,640,296.333)
zoom region [784,0,1568,726]   ...                          -> x0=1280,y0=296.333
js  window.__hd(1,0,0)
```

`scale:1` matters: a smaller scale also shrinks the saved file. Each tile is 960x889. The tool result
gives the saved paths (`screenshot-<stamp>-<idx>.png`). Stitch with:

`python scripts/stitch_hd.py <name> <tile_dir> <idx1> ... <idx6>`

Then `python scripts/grid.py capHD/<name>.png preview.png`, look at it, and read element boxes
(1x capture px) for rings, cursor targets and typer fields.

## Scrolled states (form sections further down)

Sticky headers and sticky side panels break under the transform. Sequence:

```
__hd(1,0,0); __restick(); document.body.style.paddingBottom='800px';   // room to scroll to the end
el.scrollIntoView({block:'start'}); scrollBy(0,-150)                      // heading just under the header
__unstick(); __fixAside(110, 'Summary')                                   // sticky side card (found by its heading) back in view
```

Take a normal screenshot to check, then capture the 6 tiles.

## Typing and clicking for a capture

Click and type only with `__hd(1,0,0)` active (normal layout). Blur the field afterwards
(`document.activeElement.blur()`) so no focus ring shows. Type only harmless demo values (an app
name, a path like `/health`). Leave secret fields (API keys, tokens, passwords) empty: the video
draws dots over them with a typer overlay.

## States that don't exist: build them in the DOM

The user prefers an illustrated demo over really deploying. So don't create apps or push images; recreate
the state in your own tab:

- **Relabel a real record.** Open an existing item's page and use `__patch([['old-name','demo-name'], ...])`;
  swap icons or sections by editing elements. Never click Save, Deploy, Delete, Rotate or similar.
- **Inject a dialog.** Build it from the frontend source's markup and Tailwind classes. The app's
  CSS bundle already contains every class the source uses. Make it `position:absolute`, add an
  overlay div (`z-50 bg-black/50`, full document height), then `__center(dialog)`.
- **Real dialogs** (opened then cancelled) need `__unfix()` before capturing.
- **Blur secrets** that appear in a capture (CSS `filter:blur(3.5px)` on the value) and blur IPs/tokens.
- Afterwards, navigate the tab back to a neutral page so no relabelled view is left open.

If the product's frontend source is available, read the real component for exact titles, descriptions,
labels and classes before illustrating.

## Fixing small capture mistakes

Edit the stitched PNG with PIL: copy a correct strip from another capture with the same layout, e.g.
a status chip, a label or a code line. Check the background color first
(`getpixel`). This is often cheaper than re-capturing six tiles.
