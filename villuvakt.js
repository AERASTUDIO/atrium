/* Villuvakt (2.220.0) – villur í vafranum eru skráðar svo admin viti af þeim áður en einhver hringir.
   - window.onerror og unhandledrejection grípa villur. Sama villa er skráð einu sinni á dag á hvern notanda (skjal villur/<dagur>_<hash>),
     með fjölda. Aldrei efni skjala eða gagna – aðeins villuboð, skrá og lína, útgáfa, skjár og tæki.
   - Hámark 20 villur í hverri lotu, svo villa í lykkju fylli ekki safnið.
   - Admin: Bíður mín sýnir villur síðustu 2 sólarhringa og Villur-glugginn listar þær. Netþjónninn (functions: villaSkrad) sendir admin tilkynningu, í mesta lagi einu sinni á klst.
   - Sýniútgáfa (?demo): ekkert skrifað, aðeins console.
   Reglur: match /villur/{id} – virkir notendur skrifa sínar (af == netfang), aðeins admin les og eyðir. */
(function () {
  if (window.__villuvakt) return; window.__villuvakt = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MAX = 20, seen = new Map(), queue = [];
  let sent = 0;
  // Hávaði sem segir ekkert um appið: viðbætur í vafra, ResizeObserver, „Script error.“ frá öðrum lénum, netrof
  const IGN = /ResizeObserver loop|^Script error\.?$|chrome-extension:|moz-extension:|safari-extension:|Load failed$|Failed to fetch$|NetworkError when attempting|The operation was aborted|AbortError|Firebase: Error \(auth\/popup-closed|auth\/cancelled-popup|auth\/popup-blocked/i;
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
  const base = u => String(u || "").replace(/[?#].*$/, "").replace(/^.*\/atrium\//, "").replace(/^https?:\/\/[^/]+\//, "");
  const skjar = () => String(location.hash || "").replace(/^#/, "").split(/[&=:]/).find(x => x && x !== "t") || "idag";
  const taeki = () => { const u = navigator.userAgent || "", m = /Mobi|iPhone|Android/.test(u) ? "sími" : "tölva";
    const b = /Edg\//.test(u) ? "Edge" : /CriOS|Chrome\//.test(u) ? "Chrome" : /FxiOS|Firefox\//.test(u) ? "Firefox" : /Safari\//.test(u) ? "Safari" : "annað";
    return m + " · " + b + (matchMedia("(display-mode: standalone)").matches ? " · app" : ""); };
  const iso = () => new Date().toISOString();
  const em = () => String(tr(() => USER.email, "") || "").toLowerCase();

  function skra(msg, src, line, col, stack) {
    msg = String(msg || "Óþekkt villa").slice(0, 300);
    if (IGN.test(msg) || IGN.test(String(src || "")) || IGN.test(String(stack || ""))) return;
    const s = base(src) + (line ? ":" + line + (col ? ":" + col : "") : "");
    const k = hash(msg + "|" + s);
    const x = seen.get(k); if (x) { x.fjoldi++; return; }
    if (sent >= MAX) return;
    const v = { msg, src: s, stack: String(stack || "").split("\n").slice(0, 8).map(l => l.replace(/https?:\/\/[^\s)]+\/atrium\//g, "").replace(/\?[^\s:)]*/g, "")).join("\n").slice(0, 1200),
      ver: String(window.APP_VERSION || ""), upps: String(tr(() => ORG.lsForskeyti, "") || "").replace(/:$/, ""), skjar: skjar(), taeki: taeki(), t: iso(), fjoldi: 1, k };
    seen.set(k, v); sent++;
    console.warn("[villuvakt]", msg, s);
    if (window.AERA_DEMO) return;
    queue.push(v); flush();
  }
  function flush() {
    const db = window.__DB || tr(() => DB, null), e = em();
    if (!db || !e || !db.set) return void setTimeout(flush, 3000);
    while (queue.length) { const v = queue.shift(), id = v.t.slice(0, 10) + "_" + v.k + "_" + hash(e);
      tr(() => db.set("villur/" + id, { ...v, af: e, hlutverk: String(tr(() => USER.hlutverk, "") || "") }).catch(() => {}), 0); }
  }
  // Ef sama villa endurtekur sig er fjöldinn uppfærður einu sinni, 30 sek. síðar
  setInterval(() => { const db = window.__DB || tr(() => DB, null), e = em(); if (!db || !e || window.AERA_DEMO) return;
    seen.forEach(v => { if (v.fjoldi > (v._s || 1)) { v._s = v.fjoldi; tr(() => db.set("villur/" + v.t.slice(0, 10) + "_" + v.k + "_" + hash(e), { ...Object.fromEntries(Object.entries(v).filter(([q]) => q !== "_s")), af: e, hlutverk: String(tr(() => USER.hlutverk, "") || "") }).catch(() => {}), 0); } }); }, 30000);

  addEventListener("error", ev => { if (ev.target && ev.target !== window && (ev.target.src || ev.target.href)) return;   // mynd eða skrifta sem hlóðst ekki – ekki villa í kóða
    skra(ev.message, ev.filename, ev.lineno, ev.colno, ev.error && ev.error.stack); });
  addEventListener("unhandledrejection", ev => { const r = ev.reason; if (r && (r.code === "permission-denied" || r.code === "unavailable")) return;   // aðgangur og netrof eru meðhöndluð annars staðar
    skra("Promise: " + (r && (r.message || r.code) || String(r)), r && r.fileName, r && r.lineNumber, 0, r && r.stack); });
  window.villuvaktSkra = (e, hvar) => skra((hvar ? hvar + ": " : "") + (e && e.message || String(e)), "", 0, 0, e && e.stack);

  /* ---------- Admin: villur síðustu daga ---------- */
  let VL = [], watching = false;
  const isAdm = () => tr(() => USER.hlutverk === "admin", false);
  function vakta() {
    if (watching) return; const db = window.__DB; if (!db || !db.watchCol || !isAdm() || window.AERA_DEMO) return void setTimeout(vakta, 4000);
    watching = true;
    tr(() => db.watchCol("villur", null, s => { VL = (s.docs || []).sort((a, b) => String(b.t).localeCompare(String(a.t))); tr(() => window.renderData && S && renderData(), 0); }, () => { watching = false; }), 0);
  }
  setTimeout(vakta, 2000);
  const nyjar = () => { const c = new Date(Date.now() - 2 * 864e5).toISOString(); return VL.filter(v => v.t >= c && !v.lesid); };
  (window.BM_EXT = window.BM_EXT || []).push(() => {
    if (!isAdm()) return []; const n = nyjar(); if (!n.length) return [];
    const fj = n.reduce((t, v) => t + (v.fjoldi || 1), 0), folk = new Set(n.map(v => v.af)).size;
    return [{ grp: "Kerfi", k: "Villuvakt", title: n.length + (n.length === 1 ? " villa" : " villur") + " í appinu síðustu 2 daga", sub: fj + (fj === 1 ? " skipti" : " skipti") + " · " + folk + (folk === 1 ? " notandi" : " notendur") + " · nýjust: " + n[0].msg.slice(0, 60), date: n[0].t.slice(0, 10), pill: "Skoða", act: "villur:opna" }];
  });
  const dt = t => tr(() => new Date(t).toLocaleString("is-IS", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), t);
  function opna() {
    const grp = new Map(); VL.forEach(v => { const k = v.k || v.msg, g = grp.get(k) || { ...v, fjoldi: 0, folk: new Set(), ver: new Set(), n: 0 }; g.fjoldi += v.fjoldi || 1; g.folk.add(v.af); g.ver.add(v.ver); g.n++; if (v.t > g.t) g.t = v.t; if (!v.lesid) g.lesid = false; grp.set(k, g); });
    const L = [...grp.values()].sort((a, b) => String(b.t).localeCompare(String(a.t)));
    sheet.innerHTML = `<h3 id="sheet-h">Villuvakt</h3><p class="hint">Villur sem komu upp í vafra notenda. Engin gögn úr skjölum eru skráð, aðeins villuboðin, hvar þau komu upp og á hvaða útgáfu. Sendu Claude skjáskot eða afritaðu textann til að fá lagfæringu.</p>
      ${L.length ? `<div class="vvl">${L.map(g => `<details class="vvi${g.lesid === false ? " ny" : ""}"><summary><b>${E(g.msg)}</b><small>${E(g.src || "—")} · ${E(dt(g.t))} · ${g.fjoldi} skipti · ${g.folk.size} ${g.folk.size === 1 ? "notandi" : "notendur"} · ${E([...g.ver].filter(Boolean).join(", "))}</small></summary>
        <pre>${E(g.stack || "(engin rakning)")}</pre><small>Skjár: ${E(g.skjar || "")} · ${E(g.taeki || "")} · ${E(g.upps || "")}</small></details>`).join("")}</div>` : `<div class="empty">Engar villur skráðar. Gott mál.</div>`}
      <div id="f-msg"></div><div class="actions">${L.length ? `<button type="button" class="btn" id="vl-afr">Afrita allt</button><button type="button" class="btn" id="vl-les">Merkja lesið</button>` : ""}<button type="button" class="btn primary" id="vl-x">Loka</button></div>`;
    sheetwrap.hidden = false;
    document.getElementById("vl-x").onclick = closeSheet;
    const afr = document.getElementById("vl-afr"); if (afr) afr.onclick = () => { const t = L.map(g => `${g.msg}\n${g.src} · ${g.fjoldi} skipti · ${[...g.ver].join(", ")}\n${g.stack || ""}`).join("\n\n"); tr(() => navigator.clipboard.writeText(t).then(() => toast("Afritað")), 0); };
    const les = document.getElementById("vl-les"); if (les) les.onclick = async () => { const db = window.__DB; if (!db) return;
      try { await db.commit(VL.filter(v => !v.lesid).map(v => ({ path: "villur/" + v.t.slice(0, 10) + "_" + v.k + "_" + hash(v.af), data: { ...v, lesid: iso() } }))); toast("Merkt lesið"); closeSheet(); }
      catch (e) { const m = document.getElementById("f-msg"); if (m) m.innerHTML = `<div class="msg err">${E(tr(() => errText(e), "Villa"))}</div>`; } };
  }
  Object.assign(window.ACT_EXT = window.ACT_EXT || {}, { villur: () => opna() });
  window.villuvaktOpna = opna;
})();
