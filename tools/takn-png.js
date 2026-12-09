// PNG-tákn úr SVG frá tools/takn.py. Keyrt: node tools/takn-png.js (krefst Playwright).
// <m>/takn.svg -> <m>/icon-192.png, icon-512.png, apple-touch-icon.png; takn-maskable.svg -> icon-maskable-512.png
// icons/atrium-frost.svg -> icons/atrium-frost-192.png, -512.png, -maskable-512.png, -apple-touch.png (alltaf)
// Uppsetningar aðeins ef þær eru nefndar: node tools/takn-png.js aera sonik
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const ROT = path.join(__dirname, ".."), M = process.argv.slice(2);
const VERK = [];
for (const m of M) VERK.push([m + "/takn.svg", m + "/icon-192.png", 192], [m + "/takn.svg", m + "/icon-512.png", 512], [m + "/takn-maskable.svg", m + "/icon-maskable-512.png", 512], [m + "/takn.svg", m + "/apple-touch-icon.png", 180]);
VERK.push(["icons/atrium-frost.svg", "icons/atrium-frost-192.png", 192], ["icons/atrium-frost.svg", "icons/atrium-frost-512.png", 512], ["icons/atrium-frost-maskable.svg", "icons/atrium-frost-maskable-512.png", 512], ["icons/atrium-frost.svg", "icons/atrium-frost-apple-touch.png", 180]);
(async () => { const b = await chromium.launch();
  for (const [src, out, s] of VERK) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<html><body style="margin:0">${fs.readFileSync(path.join(ROT, src), "utf8").replace('width="512" height="512"', `width="${s}" height="${s}"`)}</body></html>`);
    await p.screenshot({ path: path.join(ROT, out), omitBackground: false }); await p.close(); console.log(out); }
  await b.close(); })();
