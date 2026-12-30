// Þjónustuskrifta (service worker): geymir appið á tækinu svo það opnist hratt og virki án nets.
// Hækkaðu VERSION þegar eitthvað breytist, þá sækja tækin nýju útgáfuna.
const VERSION = "atrium-2.368.0"; // sama og APP_VERSION í app.html
const SHELL = ["./", "index.html", "app.css", "app-grunnur.js", "app-listar.js", "app-skyrslur.js", "app-sidur.js", "app-stillingar.js", "app-form.js", "app-breyta.js", "fyrstuskref.js", "u2fall.js", "samraemi.js", "u2sel.js", "verkyfir.js", "u2rada.js", "u2fleiri.js", "fonts/Manrope-Regular.ttf", "fonts/Manrope-Medium.ttf", "fonts/Manrope-SemiBold.ttf", "hjalp.js", "firebase.js", "firebase-config.js", "xlsx.js", "skjalagerd.js", "icons/doc-logo.png", "ms.js", "ms-app.js", "fundabod.js", "rlinur.js", "vettvangur.js", "vett-ui.js", "velja.js", "folk.js", "hausflipar.js", "askrift.js", "verdskra.js", "reikn.js", "spurn.js", "sala.js", "bunadarlisti.js", "prufugogn.js", "deildir.js", "heim2.js", "skjol.js", "postur.js", "spjall.js", "heim.js", "skjalasafn.js", "adgangur.js", "notendur.js", "vista.js", "personuvernd.js", "utlit-i.js", "ui1-skjair.js", "dagteymi.js", "gogn.js", "kjarni.js", "demo.js", "qr.js", "qr.css", "simi.js", "simi2.js", "simi2.css", "simi/skel.js", "simi/rammi.js", "simi/dagatal.js", "claude-adstod.js", "simi/simi.css", "snjall.js", "pantanir2.js", "innflutningur.js", "lif.js", "tilkynningar.js", "verkplus.js", "simi.css", "simi-ui1.css", "kerfi.css", "fagun.css", "u2d.css", "u4.css", "ro.css", "ro-n3.css", "ro-nytt.css", "ro.js", "ro-timar.js", "ro-timar-ny.js", "ro-vidvera-ny.js", "ro-skyrslur-ny.js", "ro-idag.js", "ro-idag-ny.js", "ro-huginn.js", "ro-skra.js", "ro-pantanir.js", "ro-pantanir-ny.js", "ro-afpontun.js", "ro-seg.js", "ro-tilbod.js", "ro-tilbod-ny.js", "ro-dagatal.js", "ro-dagatal-ny.js", "ro-verkdagatal-ny.js", "ro-simi-ny.js", "ro-reikningar.js", "ro-verkefni.js", "ro-verkefni-ny.js", "ro-vidskiptavinir.js", "ro-vidskiptavinir-ny.js", "ro-vidskiptavinur-ny.js", "ro-vorulisti.js", "ro-vorulisti-ny.js", "ro-stillingar.js", "ro-meira.js", "ro-erindi.js", "ro-postur.js", "ro-spjall.js", "ro-starfsfolk.js", "ro-skjol.js", "ro-faerslur.js", "ro-skyrslur.js", "ro-yfirlit.js", "ro-utleiga.js", "ro-undirverk.js", "ro-heimlistar.js", "ro-leit.js", "ro-listaleit.js", "fonts/web/Manrope-400.woff2", "fonts/web/Manrope-500.woff2", "fonts/web/Manrope-600.woff2", "fonts/web/Manrope-700.woff2", "fagun.js", "dagval.js", "fjolval.js", "snidmat.js", "stadur.js", "lib/jsqr.js", "lib/zxing.js",
  "aera/index.html", "aera/fyrirtaeki.js", "aera/manifest.webmanifest", "sonik/index.html", "sonik/fyrirtaeki.js", "sonik/manifest.webmanifest", "sonik/utlit.css", "sonik/merki-ljos.svg", "sonik/merki-dokk.svg", "aera/icon-192.png?v=2", "aera/apple-touch-icon.png?v=2", "sonik/icon-192.png?v=2", "sonik/apple-touch-icon.png?v=2", "party/index.html", "demo/index.html", "demo/fyrirtaeki.js", "demo/manifest.webmanifest", "dev/index.html", "dev/fyrirtaeki.js", "dev/manifest.webmanifest", "party/fyrirtaeki.js", "party/manifest.webmanifest", "party/utlit.css", "party/merki.png", "party/icon-192.png?v=2", "party/apple-touch-icon.png?v=2",
  "icons/atrium-icon-192.png", "icons/atrium-icon-512.png", "icons/atrium-icon-maskable-512.png", "icons/atrium-apple-touch-icon.png", "icons/atrium-favicon.svg", "icons/atrium-haus-ljos.svg", "icons/atrium-haus-dokk.svg", "icons/atrium-ordmerki-dokk.svg", "icons/atrium-ordmerki-ljos.svg", "icons/sig-logo.png", "icons/atrium-merki-ljos.svg", "icons/atrium-merki-dokk.svg", "icons/atrium-merki-lina.svg",
  "brand.css", "fonts/web/Manrope-400.woff2", "fonts/web/Manrope-500.woff2", "fonts/web/Manrope-600.woff2", "fonts/web/Manrope-700.woff2", "lib/qrcode.js", "icons/logo-ljos.svg", "icons/logo-dokk.svg", "icons/ordmerki-dokk.svg"];

self.addEventListener("install", e => {
  // 2.145.15: sótt framhjá HTTP-skyndiminni vafrans svo ný útgáfa fái örugglega nýjar skrár
  e.waitUntil(caches.open(VERSION).then(c => c.addAll([...new Set(SHELL)].map(u => new Request(u, { cache: "reload" })))   /* 2.145.15: tvítekningar í SHELL (letrið) létu uppsetninguna mistakast – þjónustuskriftan settist aldrei upp */).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // 2.168.0: skrár festra útgáfa (ut/<útgáfa>/…) breytast aldrei – fluttar í nýja skyndiminnið svo AERA/Sonik opnist án nets eftir uppfærslu á dev
  const flytja = async () => { const ny = await caches.open(VERSION); for (const k of await caches.keys()) { if (k === VERSION) continue; const c = await caches.open(k);
    for (const r of await c.keys()) if (r.url.includes("/ut/") && !(await ny.match(r))) { const x = await c.match(r); if (x) await ny.put(r, x); } } };
  e.waitUntil(flytja().catch(() => {}).then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  const own = url.origin === location.origin;
  const lib = url.hostname === "www.gstatic.com"; // Firebase-söfnin (letrið er hýst í appinu frá 2.44.0)
  if (!own && !lib) return; // Firebase-gögn og innskráning fara alltaf beint á netið
  if (own) {
    // 2.145.15: geymda útgáfan fyrst (appið opnast strax, líka á hægu neti) – ný útgáfa kemur með nýrri sw.js (VERSION), sem sækir allt upp á nýtt og endurhleður appið.
    // Áður: netið fyrst fyrir hverja skrá (~80 fyrirspurnir við hverja opnun), sem gerði opnun hæga á farsímaneti.
    // sw.js sjálf, fyrirtaeki.js og manifest eru alltaf sótt af netinu fyrst.
    const net = () => fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; });
    const cached = () => caches.open(VERSION).then(c => c.match(req, { ignoreSearch: true })).then(r => r || (req.mode === "navigate" ? caches.open(VERSION).then(c => c.match(new URL("index.html", req.url).href)) : null));
    if (/\/(sw\.js|fyrirtaeki\.js|manifest\.webmanifest)$/.test(url.pathname) || url.pathname.includes("/__")) e.respondWith(net().catch(() => cached()));
    // 2.168.0: síðan sjálf (index.html) netið fyrst – hún segir hvaða útgáfu (ut/<útgáfa>/) uppsetningin notar. Bíður mest 3 s, annars geymda útgáfan.
    else if (req.mode === "navigate" || /\/(index\.html)?$/.test(url.pathname)) e.respondWith(new Promise(res => { let b = false; const t = setTimeout(() => { b = true; cached().then(r => r ? res(r) : net().then(res, () => res(Response.error()))); }, 3000);
      net().then(r => { clearTimeout(t); if (!b) res(r); }, () => { clearTimeout(t); if (!b) cached().then(r => res(r || Response.error())); }); }));
    else e.respondWith(cached().then(r => r || net()).catch(() => net()));
  } else {
    // Söfn og letur breytast ekki: geymda útgáfan fyrst
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { if (n.ok) { const c = n.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return n; })));
  }
});

// Ýtitilkynningar (2.64.0): „data“-skilaboð frá Cloud Functions (functions/index.js) í gegnum Firebase Cloud Messaging.
// Allar uppsetningar deila þessari skriftu; reiturinn o segir hvaða uppsetningu (aera, sonik, dev …) tilkynningin á við.
self.addEventListener("push", e => {
  let m = {}; try { const j = e.data ? e.data.json() : {}; m = j.data || j; } catch (x) { m = { title: "Atrium", body: e.data ? e.data.text() : "" }; }
  const o = String(m.o || "").replace(/[^a-z0-9_-]/gi, ""), base = new URL(o ? o + "/" : "./", self.registration.scope).href;
  const opts = { body: m.body || "", tag: (o || "a") + ":" + (m.tag || m.kind || "atrium"), renotify: true, icon: new URL("icons/atrium-icon-192.png", self.registration.scope).href,
    badge: new URL("icons/atrium-icon-192.png", self.registration.scope).href, data: { url: base + (m.link || "") } };
  const n = +m.badge;
  e.waitUntil(Promise.all([
    self.registration.showNotification(m.title || "Atrium", opts),
    (n > 0 && self.navigator.setAppBadge) ? self.navigator.setAppBadge(n).catch(() => {}) : Promise.resolve()
  ]));
});
self.addEventListener("notificationclick", e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const path = new URL(url).pathname, c = cs.find(x => new URL(x.url).pathname === path);
    if (c) { return c.focus().then(w => (w && w.navigate ? w.navigate(url).catch(() => w) : w)); }
    return self.clients.openWindow(url);
  }));
});
