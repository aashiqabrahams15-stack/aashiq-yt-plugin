// Channel art (banner 2560x1440, avatar 800x800) drawn with the same character code as the videos.
// Usage: node shorts/brand.js <out_dir> "<CHANNEL NAME>" "<tagline>"
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [out = 'out/brand', NAME = 'PITCH TALES', TAG = "FOOTBALL'S CRAZIEST STORIES — CARTOONED"] = process.argv.slice(2);

(async () => {
  const b = await chromium.launch(), pg = await b.newPage();
  pg.on('pageerror', e => { console.error(e); process.exit(1); });
  await pg.goto('file://' + path.join(__dirname, 'renderer.html'));
  await pg.evaluate(() => document.fonts.load('100px Anton'));
  fs.mkdirSync(out, { recursive: true });
  for (const kind of ['banner', 'avatar']) {
    const url = await pg.evaluate(([kind, NAME, TAG]) => {
      // made-up players in made-up kits: no real person or club in the branding
      const kits = { k1: { base: '#ff7a00', pattern: 'none', num: '#fff', shorts: '#1d1410', socks: '#ff7a00', crest: '#fff', collar: '#fff' },
        k2: { base: '#00b8d4', stripe: '#006064', pattern: 'stripes', num: '#ffd21f', shorts: '#006064', socks: '#00b8d4', crest: '#ffd21f' },
        k3: { base: '#8e24aa', pattern: 'none', num: '#ffd21f', shorts: '#4a148c', socks: '#8e24aa', crest: '#ffd21f', collar: '#ffd21f' },
        k4: { base: '#e53935', stripe: '#ffffff', pattern: 'stripes', num: '#1d1410', shorts: '#ffffff', socks: '#e53935', crest: '#ffd21f' } };
      const roster = { a: { kit: 'k1', num: 7, skin: '#8a5a3c', hair: 'curlytop', hairColor: '#140e0a' },
        b: { kit: 'k2', num: 10, skin: '#f1c7a1', hair: 'long', hairColor: '#e0a030', beard: 'stubble' },
        c: { kit: 'k3', num: 9, skin: '#c68a5e', hair: 'buzz', hairColor: '#1d1410', glasses: true },
        d: { kit: 'k4', num: 11, skin: '#f6d2b5', hair: 'fringe', hairColor: '#5b3a22', beard: 'full' } };
      window.setup({ scenes: [], chunks: [], kits, roster }); TL.now = 1;
      const cv = Object.assign(document.createElement('canvas'), kind === 'banner' ? { width: 2560, height: 1440 } : { width: 800, height: 800 });
      ctx = cv.getContext('2d');
      const w = cv.width, h = cv.height, cx = w / 2, cy = kind === 'banner' ? 720 : 400;
      const g = ctx.createRadialGradient(cx, cy, 50, cx, cy, w * 0.7);
      g.addColorStop(0, kind === 'banner' ? '#4fc3f7' : '#ffe066'); g.addColorStop(1, kind === 'banner' ? '#0d47a1' : '#ff8f00');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = 'rgba(255,255,255,.14)';
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 3000, a, a + Math.PI / 24); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      const ball = (x, y, r) => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = r * 0.09;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK;
        for (let i = 0; i < 5; i++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.arc(r * 0.68, 0, r * 0.2, 0, Math.PI * 2); ctx.fill(); }
        ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
      const text = (s, x, y, size, fill, lw) => { ctx.font = `${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.strokeText(s, x, y); ctx.fillStyle = fill; ctx.fillText(s, x, y); };
      const r = rng(7), conf = ['#ffd21f', '#ff3d7f', '#00e676', '#fff', '#ff7a00'];
      for (let i = 0; i < (kind === 'banner' ? 140 : 40); i++) { ctx.save(); ctx.translate(r() * w, r() * h); ctx.rotate(r() * 6); ctx.fillStyle = conf[i % 5]; ctx.fillRect(-9, -5, 18, 10); ctx.restore(); }
      if (kind === 'banner') {
        // desktop shows only the middle 1546x423 strip: title + heads live there
        ctx.fillStyle = '#2e9e3e'; ctx.fillRect(0, 1000, w, 440); ctx.fillStyle = '#38b54a'; for (let x = 0; x < w; x += 320) ctx.fillRect(x, 1000, 160, 440);
        [['a', 560, 'celebrate'], ['b', 720, 'celebrate'], ['c', 1840, 'celebrate'], ['d', 2000, 'celebrate']].forEach(([who, x, pose], i) => {
          ctx.save(); ctx.translate(x, 1090); ctx.scale(0.6, 0.6); drawPlayer({ who, x: 0, y: 0, s: 1, pose, expr: 'happy', delay: -9, back: false, look: i < 2 ? 1 : -1 }, 1 + i * 0.2, 9, null); ctx.restore(); });
        text(NAME, cx, 672, 200, YEL, 26); text(TAG, cx, 838, 48, '#fff', 12); ball(cx + 560, 560, 46);
      } else {
        // mascot: plain white ball with a few seams at the rim, so the face reads at small sizes
        ctx.save(); ctx.translate(cx, 350); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, 250, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.clip(); ctx.fillStyle = INK; [[-0.8, 0], [2.3, 0], [0.75, 0], [3.9, 0]].forEach(([a]) => { ctx.beginPath(); ctx.arc(Math.cos(a) * 250, Math.sin(a) * 250, 70, 0, Math.PI * 2); ctx.fill(); }); ctx.restore();
        ctx.fillStyle = INK; [-1, 1].forEach(d => { ctx.beginPath(); ctx.ellipse(cx + d * 80, 300, 34, 46, 0, 0, Math.PI * 2); ctx.fill(); });
        ctx.fillStyle = '#fff'; [-1, 1].forEach(d => { ctx.beginPath(); ctx.arc(cx + d * 80 + 10, 285, 12, 0, Math.PI * 2); ctx.fill(); });
        ctx.fillStyle = '#c62828'; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(cx, 395, 95, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        text(NAME, cx, 700, 110, YEL, 18);
      }
      return cv.toDataURL('image/png');
    }, [kind, NAME, TAG]);
    fs.writeFileSync(path.join(out, kind + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
  console.log('wrote', out + '/banner.png', out + '/avatar.png');
})();
