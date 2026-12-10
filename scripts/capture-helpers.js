// Paste into the page with javascript_tool after every page load (helpers don't survive navigation).
// Gives a "capture frame" of 1920x889 device px at a fixed layout, and renders the body at 1.5x density
// so zoom tiles come out sharp. See references/capture.md for the full procedure.
const __s = document.createElement('style');
__s.textContent = 'html,body{scrollbar-width:none!important}::-webkit-scrollbar{display:none!important}';
document.head.appendChild(__s);

// Fixed layout whatever the user's browser zoom is: html zoom compensates devicePixelRatio.
window.__fix = () => { document.documentElement.style.zoom = String(1.45 / devicePixelRatio); };

// K=1: normal view (use for clicking/typing). K=1.5,x0,y0: show the region starting at (x0,y0) in
// 1x capture px, rendered at 1.5x, ready for a zoom tile.
window.__hd = (K, x0, y0) => { window.__fix(); const b = document.body; const S = scrollY * devicePixelRatio;
  b.style.transformOrigin = '0 0';
  b.style.transform = K === 1 ? '' : `translate(${-K * x0 / 1.45}px,${-(K * y0 + (K - 1) * S) / 1.45}px) scale(${K})`;
  return [innerWidth, innerHeight, devicePixelRatio, S]; };

// Sticky elements (header, summary aside) misplace under the body transform: freeze them as
// position:relative at their current visual offset. __restick() undoes it before you scroll again.
window.__unstick = () => { const out = []; document.querySelectorAll('*').forEach(el => { if (getComputedStyle(el).position === 'sticky') {
  const r1 = el.getBoundingClientRect(); el.style.position = 'static'; const r0 = el.getBoundingClientRect();
  const d = (r1.top - r0.top) * devicePixelRatio / 1.45; el.style.position = 'relative'; el.style.top = d + 'px'; out.push([el.tagName, Math.round(d)]); } }); return out; };
window.__restick = () => { document.querySelectorAll('*').forEach(el => { if (el.style.position === 'relative' && el.style.top) { el.style.position = ''; el.style.top = ''; } }); };

// After __unstick, put a sticky side card (found by its heading text) at a target device y (e.g. 110).
window.__fixAside = (target, heading = 'Summary') => { const s = [...document.querySelectorAll('h2,h3,div,span,p')].find(e => e.childElementCount === 0 && e.textContent.trim() === heading);
  let el = s; while (el && !(el.style.position === 'relative' && el.style.top)) el = el.parentElement; if (!el) return 'none';
  for (let i = 0; i < 4; i++) { const card = s.closest('section,div.rounded-2xl') || s.parentElement; const r = card.getBoundingClientRect();
    el.style.top = (parseFloat(el.style.top) + (target - r.top * devicePixelRatio) / 1.45) + 'px'; } return el.style.top; };

// Fixed elements (real Radix dialogs) misplace too: convert them to absolute at the same spot.
window.__unfix = () => { const out = []; const S = scrollY * devicePixelRatio; document.querySelectorAll('*').forEach(el => { if (getComputedStyle(el).position === 'fixed') {
  const r = el.getBoundingClientRect(); Object.assign(el.style, { position: 'absolute', top: ((r.top * devicePixelRatio + S) / 1.45) + 'px', left: (r.left * devicePixelRatio / 1.45) + 'px',
    width: (r.width * devicePixelRatio / 1.45) + 'px', height: (r.height * devicePixelRatio / 1.45) + 'px', right: 'auto', bottom: 'auto', margin: '0', transform: 'none', translate: 'none', animation: 'none' }); out.push(el.tagName); } }); return out; };

// Replace text in every text node (relabel an app for the demo, refresh "23h ago" → "just now").
// pairs: [[string|RegExp, replacement], ...]. Only changes this tab's DOM; nothing is saved.
window.__patch = (pairs) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n, c = 0;
  while (n = w.nextNode()) { for (const [a, b] of pairs) { if (typeof a === 'string' ? n.textContent.includes(a) : a.test(n.textContent)) { n.textContent = n.textContent.replace(a, b); c++; } } } return c; };

// Center an injected dialog (position:absolute element) in the capture frame.
window.__center = (el, cx = 960, cy = 444.5) => { el.style.left = '0px'; el.style.top = '0px';
  for (let i = 0; i < 3; i++) { const r = el.getBoundingClientRect(); el.style.left = (parseFloat(el.style.left) + (cx - (r.left + r.width / 2) * devicePixelRatio) / 1.45) + 'px';
    el.style.top = (parseFloat(el.style.top) + (cy - (r.top + r.height / 2) * devicePixelRatio) / 1.45) + 'px'; } };

window.__hd(1, 0, 0);
