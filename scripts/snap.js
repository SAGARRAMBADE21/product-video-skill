// Preview frames of a timeline page, and export its timeline.
// Usage: node snap.js <page.html> [t1 t2 ...]
//   Prints duration + section start times, writes timeline.json ({duration, vo:[[id, start_s],...]}),
//   saves snaps/<t>.jpg for each time and snaps/sheet-<n>.jpg contact sheets (6 per sheet) to look at.
// Env: BASE, CHROME, PUPPETEER (same as render.js)
const tryReq = p => { try { return require(p); } catch { return null; } };
const puppeteer = tryReq(process.env.PUPPETEER || 'puppeteer-core') || tryReq('puppeteer')
;
if (!puppeteer) { console.error('puppeteer-core not found: run "npm install puppeteer-core" in the skill folder, or set PUPPETEER'); process.exit(1); }
const fs = require('fs'); const { execSync } = require('child_process');
(async () => {
  const [pageName, ...ts] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--hide-scrollbars'] });
  const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 });
  p.on('console', m => { if (/missing|error/i.test(m.text())) console.log('PAGE:', m.text()); });
  p.on('pageerror', e => console.log('ERR:', e.message));
  await p.goto((process.env.BASE || 'http://127.0.0.1:8766/') + pageName + '?render=1', { waitUntil: 'networkidle0' });
  await p.evaluate(async () => { await window.__init; await document.fonts.ready; });
  const tl = await p.evaluate(() => ({ duration: window.__duration, vo: window.__timeline }));
  fs.writeFileSync('timeline.json', JSON.stringify(tl));
  console.log('duration', tl.duration, JSON.stringify(tl.vo));
  if (ts.length) {
    fs.rmSync('snaps', { recursive: true, force: true }); fs.mkdirSync('snaps');
    for (const t of ts) { await p.evaluate(async t => { window.__seek(t); await window.__ready(); }, +t); await p.screenshot({ path: `snaps/${t}.jpg`, quality: 70 }); }
    console.log(execSync(`python "${require('path').join(__dirname,'sheet.py')}" snaps`).toString().trim());
    
  }
  await b.close();
})();
