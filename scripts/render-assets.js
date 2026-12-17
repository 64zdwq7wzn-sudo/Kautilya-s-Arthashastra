// Renders the social card and the raster icons from build/logo.svg with Chromium (Playwright).
// Writes site/og.png (1200x630), site/apple-touch-icon.png (180x180) and site/favicon.ico (48px PNG in an ICO).
// Usage: node scripts/render-assets.js [outDir]   (default: site/)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'site'));
const logo = fs.readFileSync(path.join(ROOT, 'build/logo.svg'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'orig/style.css'), 'utf8').split('\n');
const fonts = css.slice(0, css.findIndex(l => l.startsWith(':root'))).join('\n');

const og = `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}
html,body{margin:0}
body{width:1200px;height:630px;background:radial-gradient(900px 500px at 85% 0%,rgba(217,169,78,.18),transparent 60%),linear-gradient(180deg,#141831,#10132A);color:#F2EADA;font-family:Mukta;display:flex;align-items:center;gap:64px;padding:0 90px;box-sizing:border-box;position:relative;overflow:hidden}
body::after{content:"";position:absolute;left:0;right:0;bottom:0;height:14px;background:repeating-linear-gradient(90deg,#D9A94E 0 3px,transparent 3px 28px),repeating-linear-gradient(180deg,rgba(217,169,78,.55) 0 2px,transparent 2px 5px);opacity:.6}
svg{width:330px;height:330px;flex:none;filter:drop-shadow(0 20px 40px rgba(0,0,0,.5))}
.d{font:400 34px "Tiro Devanagari Sanskrit";color:#E9C77B;margin:0 0 6px}
h1{font:400 86px/1 "Tiro Devanagari Sanskrit";margin:0 0 22px;letter-spacing:-.01em}
p{font:400 30px/1.35 "Source Serif 4";color:#C9C0AD;margin:0 0 26px;max-width:640px}
.tags{display:flex;gap:12px;flex-wrap:wrap}
.tags span{font:600 21px Mukta;color:#E9C77B;border:1.5px solid rgba(233,199,123,.45);border-radius:99px;padding:8px 18px}
</style></head><body>${logo}
<div><p class="d">कौटिलीयम् अर्थशास्त्रम् · २.५–२.१२</p><h1>Kautilya's Treasury</h1><p>Follow one payment through the treasury, and try the forty ways to steal it.</p><div class="tags"><span>Book II · Ch. V–XII</span><span>40 methods</span><span>199 verses</span></div></div></body></html>`;

const touch = `<!doctype html><html><head><style>html,body{margin:0;background:#F2EAD8}body{width:180px;height:180px;display:grid;place-items:center}svg{width:156px;height:156px}</style></head><body>${logo}</body></html>`;

// An ICO file whose single entry is a PNG (supported by every current browser).
function pngToIco(png, size) {
  const h = Buffer.alloc(22);
  h.writeUInt16LE(0, 0); h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4);
  h.writeUInt8(size, 6); h.writeUInt8(size, 7); h.writeUInt8(0, 8); h.writeUInt8(0, 9);
  h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(png.length, 14); h.writeUInt32LE(22, 18);
  return Buffer.concat([h, png]);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  let p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(og); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, 'og.png') });
  p = await b.newPage({ viewport: { width: 180, height: 180 } });
  await p.setContent(touch);
  await p.screenshot({ path: path.join(OUT, 'apple-touch-icon.png') });
  p = await b.newPage({ viewport: { width: 48, height: 48 } });
  await p.setContent(`<style>html,body{margin:0;background:transparent}svg{width:48px;height:48px;display:block}</style>${logo}`);
  const png = await p.screenshot({ omitBackground: true });
  fs.writeFileSync(path.join(OUT, 'favicon.ico'), pngToIco(png, 48));
  await b.close();
  console.log('wrote og.png, apple-touch-icon.png, favicon.ico to', OUT);
})();
