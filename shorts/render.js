// Renders timeline.json through renderer.html in headless Chromium, frame by frame, into an MP4 with the voiceover.
// Usage: node shorts/render.js timeline.json voice.mp3 out.mp4 [still_seconds]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');

(async () => {
  const [tlPath, audio, out, still] = process.argv.slice(2);
  const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.resolve(__dirname, 'renderer.html'));
  await page.evaluate(tl => window.setup(tl), tl);
  await page.evaluate(() => document.fonts.load('800 100px Inter'));
  const frame = async t => Buffer.from((await page.evaluate(t => { window.draw(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, t)).split(',')[1], 'base64');

  if (still !== undefined) { // preview stills: comma-separated seconds -> out_<t>.jpg
    for (const s of still.split(',')) fs.writeFileSync(out.replace(/\.\w+$/, `_${s}.jpg`), await frame(+s));
    return browser.close();
  }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-i', audio,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', '-preset', 'veryfast', '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-shortest', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.ceil(tl.total * 30);
  for (let i = 0; i < n; i++) {
    if (!ff.stdin.write(await frame(i / 30))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  const code = await new Promise(r => ff.on('close', r));
  await browser.close();
  if (code) throw new Error('ffmpeg failed: ' + code);
})().catch(e => { console.error(e); process.exit(1); });
