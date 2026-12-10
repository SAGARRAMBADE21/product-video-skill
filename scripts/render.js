// Renders a timeline page frame by frame to an MP4 (1920x1080), via local Chrome + ffmpeg.
// Usage: node render.js <out.mp4> <fps> <page.html>
// Env: DSF=2 (supersample, then Lanczos down to 1080p: use it for sharp UI text)
//      FMT=png|jpeg  Q=96 (jpeg quality)  CRF=15
//      BASE=http://127.0.0.1:8766/   CHROME=<path to chrome.exe>   PUPPETEER=<module path>
// The page must expose window.__init (Promise), __seek(t), __ready() and __duration.
const { spawn, execSync } = require('child_process');
const tryReq = p => { try { return require(p); } catch { return null; } };
const puppeteer = tryReq(process.env.PUPPETEER || 'puppeteer-core') || tryReq('puppeteer');
if (!puppeteer) { console.error('puppeteer-core not found: npm i puppeteer-core, or set PUPPETEER'); process.exit(1); }

const OUT = process.argv[2] || 'video-silent.mp4';
const FPS = +(process.argv[3] || 30);
const URL = (process.env.BASE || 'http://127.0.0.1:8766/') + (process.argv[4] || 'index.html') + '?render=1';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FFMPEG = execSync('python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"').toString().trim();
const DSF = +(process.env.DSF || 1);

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new',
    args: ['--hide-scrollbars', '--force-color-profile=srgb', '--disable-lcd-text'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: DSF });
  page.on('console', m => { if (/missing|error/i.test(m.text())) console.log('PAGE:', m.text()); });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await page.evaluate(async () => {
    if (window.__init) await window.__init; await document.fonts.ready; window.__seek(0);
    await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  });
  const duration = await page.evaluate(() => window.__duration);
  const total = Math.round(duration * FPS);
  const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS),
    '-c:v', process.env.FMT === 'png' ? 'png' : 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', process.env.CRF || '17',
    '-vf', (DSF > 1 ? 'scale=1920:1080:flags=lanczos,' : '') + 'scale=in_range=pc:out_range=tv,format=yuv420p',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const cdp = await page.target().createCDPSession();
  const t0 = Date.now();
  for (let i = 0; i < total; i++) {
    await page.evaluate(async t => { window.__seek(t); await window.__ready(); }, i / FPS);
    const { data } = await cdp.send('Page.captureScreenshot', process.env.FMT === 'png'
      ? { format: 'png', captureBeyondViewport: false }
      : { format: 'jpeg', quality: +(process.env.Q || 95), captureBeyondViewport: false });
    if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
  console.log('done ->', OUT);
})().catch(e => { console.error(e); process.exit(1); });
