// PNG-tákn úr SVG frá tools/takn.py. Keyrt: node tools/takn-png.js (krefst Playwright).
// <m>/takn.svg -> <m>/takn-192.png, takn-512.png, takn-maskable-512.png, takn-apple-touch.png (í notkun) og gömlu <m>/icon-192.png, icon-512.png, apple-touch-icon.png; takn-maskable.svg -> icon-maskable-512.png
// icons/atrium-takn.svg -> icons/atrium-takn-192.png, -512.png, -maskable-512.png, -apple-touch.png (alltaf)

const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const ROT = path.join(__dirname, ".."), M = ["aera", "sonik", "party"];
const VERK = [];
for (const m of M) VERK.push([m + "/takn.svg", m + "/takn-192.png", 192], [m + "/takn.svg", m + "/takn-512.png", 512], [m + "/takn-maskable.svg", m + "/takn-maskable-512.png", 512], [m + "/takn.svg", m + "/takn-apple-touch.png", 180],
  [m + "/takn.svg", m + "/icon-192.png", 192], [m + "/takn.svg", m + "/icon-512.png", 512], [m + "/takn-maskable.svg", m + "/icon-maskable-512.png", 512], [m + "/takn.svg", m + "/apple-touch-icon.png", 180]);
VERK.push(["icons/atrium-takn.svg", "icons/atrium-takn-192.png", 192], ["icons/atrium-takn.svg", "icons/atrium-takn-512.png", 512], ["icons/atrium-takn-maskable.svg", "icons/atrium-takn-maskable-512.png", 512], ["icons/atrium-takn.svg", "icons/atrium-takn-apple-touch.png", 180]);
(async () => { const b = await chromium.launch();
  for (const [src, out, s] of VERK) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<html><body style="margin:0">${fs.readFileSync(path.join(ROT, src), "utf8").replace('width="512" height="512"', `width="${s}" height="${s}"`)}</body></html>`);
    await p.screenshot({ path: path.join(ROT, out), omitBackground: false }); await p.close(); console.log(out); }
  await b.close(); })();
