/* Stimpilklukka – viðvera starfsfólks (2.212.0, eining „vidvera“, sjálfgefið óvirk).
   Tvískipt tímaskráning (Gunnar hjá Sonik 2.12.2026):
   - VIÐVERA (hér): hver starfsmaður stimplar sig inn og út í sínum eigin síma – grunnur launa.
   - VERKTÍMAR (timar/): tími á verkefni, tilboð eða pöntun – grunnur reikninga og kostnaðar.
   Gögn: vidvera/{id} (gogn.js › COLS, eigandi = netfang): { id, eigandi, sk, date: "ÁÁÁÁ-MM-DD", inn: ISO, ut: ISO|null,
     athugasemd?, lagfaert?: [{ t, af, texti }], handvirkt?: true }.
   Reglur: hver les og skrifar sínar færslur; admin (fjármál) les og leiðréttir allar (firestore.rules › vidvera).
   Forsendur þar til annað er ákveðið: engin dagvinnu-/yfirvinnuregla, matarhlé ekki dregið frá, launatímabil = almanaksmánuður
   nema admin velji annan upphafsdag (stillingar.vidvera.upphaf, 1–28). Útflutningur: CSV (semíkomma, íslenskar tugakommur). */
(function () {
  if (window.__vidvera) return; window.__vidvera = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => tr(() => esc(s), String(s ?? ""));
  const on = () => tr(() => ON("vidvera"), false);
  const VV = () => tr(() => S.vidvera, null) || [];
  const meEm = () => String(tr(() => (window.VIEWAS || USER).email, "") || "").toLowerCase();
  const isAdm = () => tr(() => can("fjarmal"), false);
  const pad2 = n => String(n).padStart(2, "0");
  const dISO = x => x.getFullYear() + "-" + pad2(x.getMonth() + 1) + "-" + pad2(x.getDate());
  const HM = iso => { const x = new Date(iso); return isNaN(x) ? "" : pad2(x.getHours()) + ":" + pad2(x.getMinutes()); };
  const klst = x => Math.max(0, ((x.ut ? new Date(x.ut) : new Date()) - new Date(x.inn)) / 36e5);
  const fH = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + " klst." + (m % 60 ? " " + (m % 60) + " mín." : ""); };
  const fD = h => tr(() => num(Math.round(h * 100) / 100), String(Math.round(h * 100) / 100).replace(".", ","));
  const notendur = () => tr(() => nuUsers(), []) || [];
  const nafnAf = em => { const u = notendur().find(u => String(u.email || "").toLowerCase() === em); return u?.nafn || tr(() => (STARFS().find(s => s.sk === u?.sk) || {}).nafn, "") || em; };
  const opin = (em = meEm()) => VV().find(x => x.eigandi === em && !x.ut);
  const MN = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
  const MNs = ["jan.", "feb.", "mar.", "apr.", "maí", "jún.", "júl.", "ágú.", "sep.", "okt.", "nóv.", "des."];
  const DN = ["sun", "mán", "þri", "mið", "fim", "fös", "lau"];
  const dTxt = ds => { const x = new Date(ds + "T12:00"); return DN[x.getDay()] + ". " + x.getDate() + ". " + MNs[x.getMonth()]; };
  const newId = () => "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const log = (x, texti) => { x.lagfaert = [...(x.lagfaert || []), { t: new Date().toISOString(), af: meEm(), texti }]; };

  /* ---------- Skráning í kjarnann ---------- */
  try {
    if (typeof EININGAR !== "undefined" && !EININGAR.vidvera) EININGAR.vidvera = ["Stimpilklukka", "Viðvera starfsfólks: hver stimplar sig inn og út í sínum síma; yfirlit og útflutningur fyrir laun", null, 1];
    if (typeof KJARNI_EIN !== "undefined" && !KJARNI_EIN.includes("vidvera")) KJARNI_EIN.push("vidvera");
    if (typeof SECTIONS_ALL !== "undefined") { const T = SECTIONS_ALL.find(x => x.k === "timar"); if (T && !T.tabs.some(t => t[0] === "vidvera")) T.tabs.splice(1, 0, ["vidvera", "Viðvera"]); }
    Object.assign(window.TAB_EIN = window.TAB_EIN || {}, { vidvera: "vidvera" });
  } catch (e) { console.warn("vidvera skráning", e); }

  /* ---------- Aðgerðir ---------- */
  async function inn() {
    if (opin()) return toast("Þú ert þegar stimplaður inn");
    const t = new Date(), x = { id: newId(), eigandi: meEm(), sk: tr(() => ME(), ""), date: dISO(t), inn: t.toISOString(), ut: null };
    try { await saveSnapshot(s => { (s.vidvera = s.vidvera || []).push(x); }); toast("Stimplaður inn kl. " + HM(x.inn)); }
    catch (e) { toast(tr(() => errText(e), "Villa – náði ekki að stimpla inn")); }
  }
  async function ut() {
    const o = opin(); if (!o) return toast("Þú ert ekki stimplaður inn");
    const t = new Date().toISOString();
    try { await saveSnapshot(s => { const x = (s.vidvera || []).find(y => y.id === o.id); if (x) x.ut = t; }); toast("Stimplaður út – " + fH(klst({ ...o, ut: t })) + " í dag"); }
    catch (e) { toast(tr(() => errText(e), "Villa – náði ekki að stimpla út")); }
  }

  /* ---------- Í dag: ein lína efst ---------- */
  const verkIdag = () => { const d = dISO(new Date()), me = tr(() => ME(), ""); return tr(() => faerslur().filter(e => !e.live && e.date === d && (e.starfsmadur || me) === me).reduce((s, e) => s + (+e.timar || 0), 0), 0); };
  function bar() {
    if (!on() || tr(() => USER.hlutverk === "vettvangur", false)) return "";   // 2.221.0: vettvangsnotendur án stimpilklukku í bili
    const o = opin(), d = dISO(new Date()), dag = VV().filter(x => x.eigandi === meEm() && (x.date === d || x === o)), alls = dag.reduce((s, x) => s + klst(x), 0), vk = verkIdag();
    const verk = tr(() => ON("timar"), false) && (alls || vk) ? ` · skráð á verk ${fD(vk)} klst.` : "";
    const lengi = o && klst(o) >= 10, igaer = o && o.date !== d;   // 2.214.0: gleymdist að stimpla út?
    if (o) return `<section class="card vvbar on${lengi ? " warn" : ""}" aria-label="Stimpilklukka"><div class="vvx"><small>${igaer ? "Inni síðan " + E(dTxt(o.date)) + " kl. " + E(HM(o.inn)) + " – gleymdist að stimpla út?" : lengi ? "Inni síðan kl. " + E(HM(o.inn)) + " – yfir 10 klst." : "Inni síðan kl. " + E(HM(o.inn))}</small><b class="vvt" data-inn="${E(o.inn)}" data-fyrr="${dag.filter(x => x.ut).reduce((s, x) => s + klst(x), 0)}">${fH(alls)}</b><span>${igaer ? "samfellt frá innstimplun" : "í vinnu í dag" + verk}</span></div>${igaer || lengi ? `<button type="button" class="btn" data-act="vidv:brt:${E(o.id)}">Leiðrétta</button>` : ""}<button type="button" class="btn" data-act="vidv:ut">Stimpla út</button></section>`;
    const sid = dag.filter(x => x.ut).sort((a, b) => String(a.inn).localeCompare(String(b.inn)));
    const txt = sid.length ? `Í dag: ${sid.map(x => HM(x.inn) + "–" + HM(x.ut)).join(", ")} · ${fH(alls)}${verk}` : "Þú ert ekki stimplaður inn";
    return `<section class="card vvbar" aria-label="Stimpilklukka"><div class="vvx"><small>Stimpilklukka · <a href="#" class="vvhj" data-act="vidv:hjalp">Hvernig virkar hún?</a></small><b>${E(txt)}</b></div><button type="button" class="btn primary" data-act="vidv:inn">Stimpla inn</button></section>`;
  }
  window.vidveraBar = bar;
  // Klukkan á línunni telur á hálfrar mínútu fresti (án þess að teikna skjáinn aftur)
  setInterval(() => document.querySelectorAll(".vvt[data-inn]").forEach(el => { el.textContent = fH(+el.dataset.fyrr + klst({ inn: el.dataset.inn })); }), 30000);

  /* ---------- Bíður mín (2.214.0): gleymd útstimplun ---------- */
  (window.BM_EXT = window.BM_EXT || []).push(() => {
    if (!on()) return []; const d = dISO(new Date()), R = [], o = opin();
    if (o && o.date !== d) R.push({ grp: "Tímar", k: "Stimpilklukka", title: "Þú ert enn stimplaður inn síðan " + dTxt(o.date), sub: "Gleymdist að stimpla út? Leiðréttu svo launin verði rétt.", date: o.date, pill: "Leiðrétta", dark: 1, act: "vidv:brt:" + o.id });
    if (isAdm()) { const gl = VV().filter(x => !x.ut && x.date !== d && x.eigandi !== meEm());
      if (gl.length) R.push({ grp: "Tímar", k: "Laun", title: gl.length + (gl.length === 1 ? " opin stimplun" : " opnar stimplanir") + " frá fyrri dögum", sub: [...new Set(gl.map(x => nafnAf(x.eigandi)))].join(", "), date: "", pill: "Skoða", act: "tab:vidvera" }); }
    return R;
  });

  /* ---------- Tímabil ---------- */
  const F = { m: null, em: null };
  const upphaf = () => Math.min(28, Math.max(1, +tr(() => S.stillingar.vidvera.upphaf, 21) || 21));   // 2.221.0: sjálfgefið 21.–20. (svar Dags)
  function timabil(m) {   // m = "ÁÁÁÁ-MM" (mánuðurinn sem tímabilið endar í)
    const [y, mo] = m.split("-").map(Number), u = upphaf();
    if (u === 1) { const a = new Date(y, mo - 1, 1), b = new Date(y, mo, 0); return { fra: dISO(a), til: dISO(b), heiti: MN[mo - 1] + " " + y }; }
    const a = new Date(y, mo - 2, u), b = new Date(y, mo - 1, u - 1);
    return { fra: dISO(a), til: dISO(b), heiti: `${a.getDate()}. ${MNs[a.getMonth()]} – ${b.getDate()}. ${MNs[b.getMonth()]} ${b.getFullYear()}` };
  }
  const nuM = () => { const t = new Date(), u = upphaf(); const x = u > 1 && t.getDate() >= u ? new Date(t.getFullYear(), t.getMonth() + 1, 1) : t; return x.getFullYear() + "-" + pad2(x.getMonth() + 1); };
  const fluttM = (m, k) => { const [y, mo] = m.split("-").map(Number), x = new Date(y, mo - 1 + k, 1); return x.getFullYear() + "-" + pad2(x.getMonth() + 1); };
  const iTimabili = (x, P) => x.date >= P.fra && x.date <= P.til;

  /* ---------- Skjár: Tímar › Viðvera ---------- */
  function rowsHTML(xs, ed) {
    const days = new Map(); xs.slice().sort((a, b) => String(b.inn).localeCompare(String(a.inn))).forEach(x => { if (!days.has(x.date)) days.set(x.date, []); days.get(x.date).push(x); });
    if (!days.size) return `<div class="uempty">Engin viðvera skráð á tímabilinu.</div>`;
    return [...days].map(([d, ys]) => { const h = ys.reduce((s, x) => s + klst(x), 0);
      return `<div class="vvday"><div class="vvdh"><b>${E(dTxt(d))}</b><span>${fH(h)}</span></div>${ys.sort((a, b) => String(a.inn).localeCompare(String(b.inn))).map(x =>
        `<div class="vvrow"><span class="vvtm">${E(HM(x.inn))}–${x.ut ? E(HM(x.ut)) : "<em>inni</em>"}</span><span class="vvnote">${x.lagfaert?.length ? "Leiðrétt" + (x.lagfaert.slice(-1)[0].texti ? ": " + E(x.lagfaert.slice(-1)[0].texti) : "") : x.athugasemd ? E(x.athugasemd) : ""}</span>${ed ? `<button type="button" class="btn vvb" data-act="vidv:brt:${E(x.id)}" aria-label="Leiðrétta">Leiðrétta</button>` : ""}</div>`).join("")}</div>`; }).join("");
  }
  /* 2.229.0 (G9): dagurinn sem hringur – ytri hringur er viðvera (grænn), innri hringur verktímar með klukkutíma (blár);
     bilið á milli er tími sem er ekki skráður á verk. Klukkan 0 efst, 24 klst. hringinn. */
  function dagshringur(em) {
    const d = dISO(new Date()), V = VV().filter(x => x.eigandi === em && (x.date === d || !x.ut)); if (!V.length) return "";
    const me = tr(() => ME(), ""), es = tr(() => faerslur().filter(e => !e.live && e.date === d && (e.starfsmadur || me) === me), []);
    const hh = t => { const x = new Date(t); return x.getHours() + x.getMinutes() / 60; }, hm = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ""); return m ? +m[1] + +m[2] / 60 : null; };
    const cx = 110, cy = 110, R = 84, r = 64, a = h => h / 24 * 2 * Math.PI - Math.PI / 2, pt = (h, q) => [cx + q * Math.cos(a(h)), cy + q * Math.sin(a(h))];
    const arc = (h1, h2, q) => { h2 = Math.max(h1 + .05, Math.min(h2, h1 + 23.9)); const [x1, y1] = pt(h1, q), [x2, y2] = pt(h2, q); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${q} ${q} 0 ${h2 - h1 > 12 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
    const nu = hh(new Date()), ytri = V.map(x => [Math.max(0, x.date === d ? hh(x.inn) : 0), x.ut ? hh(x.ut) : nu]).filter(([p, q]) => q > p);
    const innri = es.map(e => [hm(e.fra), hm(e.til)]).filter(([p, q]) => p != null && q != null && q > p);
    const inniH = V.reduce((s, x) => s + klst(x), 0), verkH = es.reduce((s, e) => s + (+e.timar || 0), 0), o = V.find(x => !x.ut);
    const tal = [0, 6, 12, 18].map(h => { const [x, y] = pt(h, R + 15); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${h}</text>`; }).join("");
    const [nx, ny] = pt(nu, R + 7), [nx2, ny2] = pt(nu, r - 7);
    return `<section class="card vvring"><svg viewBox="0 0 220 220" role="img" aria-label="${E("Dagurinn: " + fH(inniH) + " viðvera, " + fD(verkH) + " klst. á verkum")}">
      <circle cx="${cx}" cy="${cy}" r="${R}" class="vvr-bg" stroke-width="12"/><circle cx="${cx}" cy="${cy}" r="${r}" class="vvr-bg" stroke-width="7"/>
      ${ytri.map(([p, q]) => `<path d="${arc(p, q, R)}" class="vvr-in" stroke-width="12"/>`).join("")}${innri.map(([p, q]) => `<path d="${arc(p, q, r)}" class="vvr-vk" stroke-width="7"/>`).join("")}
      <line x1="${nx.toFixed(1)}" y1="${ny.toFixed(1)}" x2="${nx2.toFixed(1)}" y2="${ny2.toFixed(1)}" class="vvr-nu"/>
      <g class="vvr-t">${tal}</g><text x="${cx}" y="${cy - 2}" text-anchor="middle" class="vvr-c">${E((() => { const m = Math.round(inniH * 60); return Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"); })())}</text>
      <text x="${cx}" y="${cy + 17}" text-anchor="middle" class="vvr-s">${E(o ? "inni síðan " + HM(o.inn) : "út " + HM(V.slice().sort((p, q) => String(q.ut).localeCompare(String(p.ut)))[0].ut))}</text></svg>
      <div class="vvrl"><span><i class="in"></i>Viðvera · ${E(fH(inniH))}</span><span><i class="vk"></i>Á verkum · ${E(fH(verkH))}</span>${inniH - verkH >= .25 ? `<span><i></i>Óskráð · ${E(fH(Math.max(0, inniH - verkH)))}</span>` : ""}
      ${innri.length < es.length ? `<small>Verktímar án klukkutíma sjást í samtölunni en ekki á hringnum.</small>` : ""}</div></section>`;
  }
  /* 2.236.0 (F12): Launadagur með einum takka – farið yfir tímabilið (opnar stimplanir, leiðréttingar, virkir dagar án viðveru),
     því lokað (stillingar.vidvera.lokad[ÁÁÁÁ-MM] = { t, af }) og CSV sótt. Í lokuðu tímabili er ekki hægt að stimpla, skrá eða leiðrétta
     nema admin opni það aftur. */
  const lokad = m => tr(() => S.stillingar.vidvera.lokad[m], null);
  window.vvLokad = d => { const P = timabil(nuM()); for (const k of [nuM(), fluttM(nuM(), -1), fluttM(nuM(), -2)]) { const Q = timabil(k); if (d >= Q.fra && d <= Q.til) return !!lokad(k); } return false; };
  function launadagur() {
    const m = F.m || nuM(), P = timabil(m), L = lokad(m), xs = VV().filter(x => iTimabili(x, P)), us = notendur().filter(u => u.virkur !== false && u.email && u.hlutverk !== "vettvangur");
    const virkir = []; for (let d = new Date(P.fra + "T12:00"); dISO(d) <= P.til && dISO(d) <= dISO(new Date()); d.setDate(d.getDate() + 1)) if (d.getDay() % 6) virkir.push(dISO(d));
    const R = us.map(u => { const em = String(u.email).toLowerCase(), ys = xs.filter(x => x.eigandi === em), dd = new Set(ys.map(x => x.date));
      return { em, n: u.nafn || em, h: ys.reduce((s, x) => s + klst(x), 0), opn: ys.filter(x => !x.ut).length, lag: ys.filter(x => x.lagfaert?.length || x.handvirkt).length, vant: ys.length ? virkir.filter(d => !dd.has(d)).length : 0, ekkert: !ys.length }; })
      .sort((a, b) => (b.opn - a.opn) || a.n.localeCompare(b.n, "is"));
    const opnAlls = R.reduce((s, r) => s + r.opn, 0);
    sheet.innerHTML = `<h3 id="sheet-h">Launadagur · ${E(P.heiti)}</h3>${L ? `<p class="hint">Tímabilinu var lokað ${E(tr(() => new Date(L.t).toLocaleString("is-IS", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), ""))}. Engar breytingar eru leyfðar nema það sé opnað aftur.</p>` : `<p class="hint">Farðu yfir það sem er flaggað, lokaðu tímabilinu og sæktu skrána fyrir launin.</p>`}
      ${opnAlls ? `<div class="msg err" style="margin:0 0 10px">${opnAlls} ${opnAlls === 1 ? "opin stimplun" : "opnar stimplanir"} – lagaðu áður en tímabilinu er lokað.</div>` : ""}
      <div class="lgval">${R.map(r => `<div class="lgvr lgvk" data-em="${E(r.em)}"><b>${E(r.n)} · ${E(fH(r.h))}</b><small>${E([r.opn && r.opn + " opin", r.lag && r.lag + (r.lag === 1 ? " leiðrétting" : " leiðréttingar"), r.vant && r.vant + (r.vant === 1 ? " virkur dagur án viðveru" : " virkir dagar án viðveru"), r.ekkert && "engin viðvera á tímabilinu"].filter(Boolean).join(" · ") || "Í lagi")}</small>
        <span class="lgvb"><button type="button" class="btn sm" data-ld="${E(r.em)}">Skoða</button></span></div>`).join("")}</div>
      <div id="f-msg"></div><div class="actions"><button type="button" class="btn" id="ld-x">Loka</button>${L ? `<button type="button" class="btn" id="ld-opna">Opna tímabilið aftur</button>` : ""}<button type="button" class="btn primary" id="ld-ok"${opnAlls && !L ? " disabled" : ""}>${L ? "Sækja aftur (CSV)" : "Loka tímabili og sækja CSV"}</button></div>`;
    sheetwrap.hidden = false;
    document.getElementById("ld-x").onclick = closeSheet;
    sheet.querySelectorAll("[data-ld]").forEach(b => b.onclick = () => { closeSheet(); F.em = b.dataset.ld; F.m = m; render(); });
    const op = document.getElementById("ld-opna"); if (op) op.onclick = () => saveSnapshot(s => { s.stillingar = s.stillingar || {}; const v = { ...(s.stillingar.vidvera || {}) }, l = { ...(v.lokad || {}) }; delete l[m]; v.lokad = l; s.stillingar.vidvera = v; })
      .then(() => { toast("Tímabilið opnað aftur"); closeSheet(); }).catch(e => toast(tr(() => errText(e), "Villa")));
    document.getElementById("ld-ok").onclick = async () => { if (!L) { try { await saveSnapshot(s => { s.stillingar = s.stillingar || {}; const v = { ...(s.stillingar.vidvera || {}) }; v.lokad = { ...(v.lokad || {}), [m]: { t: new Date().toISOString(), af: meEm() } }; s.stillingar.vidvera = v; }); toast("Tímabilinu lokað"); } catch (e) { return toast(tr(() => errText(e), "Villa")); } }
      F.m = m; csv(); closeSheet(); };
  }
  function vVidvera() {
    if (!on()) return `<div class="empty">Stimpilklukkan er ekki virk. Admin kveikir á henni í Stillingar › Einingar.</div>`;
    F.m = F.m || nuM(); const P = timabil(F.m), adm = isAdm(), em = adm && F.em ? F.em : meEm(), o = opin();
    const nav = `<div class="vvnav"><button type="button" class="btn" data-act="vidv:m:-1" aria-label="Fyrra tímabil">‹</button><b>${E(P.heiti)}</b><button type="button" class="btn" data-act="vidv:m:1" aria-label="Næsta tímabil"${F.m >= nuM() ? " disabled" : ""}>›</button></div>`;
    let h = `<div class="vvhead">${nav}<div class="links">${!F.em || F.em === meEm() ? (o ? `<button type="button" class="btn" data-act="vidv:ut">Stimpla út</button>` : `<button type="button" class="btn primary" data-act="vidv:inn">Stimpla inn</button>`) : ""}<button type="button" class="btn" data-act="vidv:ny">+ Skrá viðveru</button><button type="button" class="btn" data-act="vidv:hjalp">Leiðbeiningar</button>${adm ? `<button type="button" class="btn${lokad(F.m) ? "" : " primary"}" data-act="vidv:launadagur">${lokad(F.m) ? "Tímabil lokað ✓" : "Launadagur"}</button><button type="button" class="btn" data-act="vidv:csv">Sækja fyrir laun (CSV)</button>` : ""}</div></div>`;
    if (adm && !F.em) {   // Admin: allt starfsfólk á tímabilinu
      const xs = VV().filter(x => iTimabili(x, P)), by = new Map();
      xs.forEach(x => { if (!by.has(x.eigandi)) by.set(x.eigandi, []); by.get(x.eigandi).push(x); });
      notendur().filter(u => u.virkur !== false && u.email).forEach(u => { const k = String(u.email).toLowerCase(); if (!by.has(k)) by.set(k, []); });
      const L = [...by].map(([k, ys]) => ({ k, n: nafnAf(k), h: ys.reduce((s, x) => s + klst(x), 0), d: new Set(ys.map(x => x.date)).size, inni: ys.some(x => !x.ut), lag: ys.some(x => x.lagfaert?.length || x.handvirkt) })).sort((a, b) => a.n.localeCompare(b.n, "is"));
      const inniN = VV().filter(x => !x.ut).sort((a, b) => String(a.inn).localeCompare(String(b.inn)));   // 2.214.0: hver er inni núna
      if (F.m === nuM()) h += `<section class="card vvsum vvnow"><div class="uhch"><h3>Inni núna</h3><span class="m">${inniN.length} af ${notendur().filter(u => u.virkur !== false && u.email).length}</span></div>${inniN.length ? inniN.map(x => `<div class="vvper" role="button" tabindex="0" data-act="vidv:p:${E(x.eigandi)}"><span class="vvpn"><b>${E(nafnAf(x.eigandi))}</b><small>síðan kl. ${E(HM(x.inn))}${x.date !== dISO(new Date()) ? " · " + E(dTxt(x.date)) : ""}</small></span><span class="vvph">${fH(klst(x))}</span></div>`).join("") : `<div class="uempty">Enginn stimplaður inn.</div>`}</section>`;
      h += `<section class="card vvsum"><div class="uhch"><h3>Starfsfólk</h3><span class="m">${fD(L.reduce((s, x) => s + x.h, 0))} klst. alls</span></div>` + L.map(x =>
        `<div class="vvper" role="button" tabindex="0" data-act="vidv:p:${E(x.k)}"><span class="vvpn"><b>${E(x.n)}</b><small>${x.d} ${x.d === 1 ? "dagur" : "dagar"}${x.inni ? " · inni núna" : ""}${x.lag ? " · leiðréttingar" : ""}</small></span><span class="vvph">${fD(x.h)} klst.</span></div>`).join("") + `</section>`;
      h += `<p class="hint">Upphaf launatímabils: <select class="fsel vvup" data-actsel aria-label="Upphaf launatímabils">${[1, 16, 20, 21, 25, 26].map(d => `<option value="vidv:up:${d}"${upphaf() === d ? " selected" : ""}>${d === 1 ? "1. hvers mánaðar (almanaksmánuður)" : d + ". hvers mánaðar"}</option>`).join("")}</select></p>`;
      return h;
    }
    const xs = VV().filter(x => x.eigandi === em && iTimabili(x, P)), tot = xs.reduce((s, x) => s + klst(x), 0);
    if (adm && F.em) h += `<p class="vvback"><a href="#" class="plink" data-act="vidv:p:">‹ Allt starfsfólk</a></p>`;
    if (em === meEm() && F.m === nuM()) { const a = new Date(); a.setHours(0, 0, 0, 0); a.setDate(a.getDate() - ((a.getDay() + 6) % 7)); const wa = dISO(a), wk = VV().filter(x => x.eigandi === em && x.date >= wa).reduce((t, x) => t + klst(x), 0);   // 2.218.0
      h += `<p class="hint vvwk">Þessi vika: <b>${fH(wk)}</b> · síðan mánudag ${E(a.getDate() + ". " + MNs[a.getMonth()])}</p>`; h += dagshringur(em); }
    h += `<section class="card vvlist"><div class="uhch"><h3>${E(adm && F.em ? nafnAf(em) : "Mín viðvera")}</h3><span class="m">${fH(tot)} · ${new Set(xs.map(x => x.date)).size} dagar</span></div>${rowsHTML(xs, adm || em === meEm())}</section>`;
    return h;
  }
  Object.assign(window.VIEWS_EXT = window.VIEWS_EXT || {}, { vidvera: vVidvera });
  // Nýja útlitið (ro-vidvera-ny.js, Yfirferð Tíma 14.12 atriði 7) teiknar sama skjá úr sömu gögnum og reglum
  window.vvApi = { on, F, VV, klst, fH, notendur, nafnAf, opin, isAdm, meEm, timabil, nuM, iTimabili, lokad, upphaf, rowsHTML, dagshringur, HM, dTxt, dISO };
  // Tölva: teiknað eins og aðrir Tíma-skjáir (UI1V) – flipar Tíma eru þá aðeins í hausnum, ekki tvisvar
  Object.assign(window.UI1V = window.UI1V || {}, { vidvera: () => `<div class="uhead"><div><div class="spsup">Tímar</div><h2 class="ptitle">Viðvera</h2></div><div class="uhr"></div></div>` + vVidvera() });
  // 2.218.0: + í síma og „Nýtt“ á Viðveru opnar Skrá viðveru
  Object.assign(window.FAB_EXT = window.FAB_EXT || {}, { vidvera: () => form(null) });

  /* ---------- 2.247.0 (nr. 99): stuttar leiðbeiningar – sama efni og í Notkunarleiðbeiningum ---------- */
  function hjalp() {
    const adm = isAdm(), st = (n, t, x) => `<li class="vvhs"><span class="vvhn" aria-hidden="true">${n}</span><div><b>${t}</b><span>${x}</span></div></li>`;
    sheet.innerHTML = `<h3 id="sheet-h">Stimpilklukkan</h3>
      <p class="hint" style="margin:0 0 12px">Stimpilklukkan skráir hvenær þú ert í vinnunni. Hún er grunnur launanna. Tímar á verk, pantanir og tilboð eru skráðir sér og fara á reikninga.</p>
      <ol class="vvhl">
        ${st(1, "Stimpla inn þegar þú mætir", "Ýttu á <em>Stimpla inn</em> á Í dag í símanum. Klukkan byrjar að telja og sést efst á skjánum.")}
        ${st(2, "Stimpla út þegar þú ferð", "Ýttu á <em>Stimpla út</em>. Ef þú ferð og kemur aftur sama dag stimplarðu bara aftur inn. Dagurinn leggst saman.")}
        ${st(3, "Gleymdirðu að stimpla út?", "Þá færðu áminningu í Bíður mín. Opnaðu Tímar › Viðvera, smelltu á daginn og leiðréttu tímann. Leiðréttingin er skráð með nafni þínu og tíma.")}
        ${st(4, "Gleymdirðu að stimpla inn?", "Notaðu <em>+ Skrá viðveru</em> í Tímar › Viðvera og skráðu inn- og úttíma. Skrifaðu stutta athugasemd svo sá sem sér um laun viti hvað gerðist.")}
        ${st(5, "Hvað sérðu?", "Í Tímar › Viðvera sérðu daga launatímabilsins og samtals klukkustundir. Launatímabilið byrjar " + E(String(upphaf())) + ". hvers mánaðar.")}
        ${adm ? st(6, "Fyrir þann sem sér um laun", "Í Viðveru sérðu allt starfsfólk og hver er inni núna. <em>Launadagur</em> fer yfir opnar stimplanir og leiðréttingar, lokar tímabilinu og sækir skrá fyrir launakerfið. Eftir lokun er ekki hægt að breyta tímabilinu nema opna það aftur.") : st(6, "Eftir launadag", "Þegar launatímabili er lokað er ekki lengur hægt að breyta því. Talaðu við þann sem sér um laun ef eitthvað er rangt.")}
      </ol>
      <p class="hint">Matarhlé er ekki dregið sjálfkrafa frá. Stimplaðu út í hléinu ef reglur fyrirtækisins segja svo.</p>
      <div class="actions"><button type="button" class="btn primary" onclick="closeSheet()">Skilið</button></div>`;
    sheetwrap.hidden = false;
  }
  /* ---------- Leiðrétting og handvirk skráning ---------- */
  function form(x) {
    const ny = !x, d = x?.date || dISO(new Date()), adm = isAdm(), em = x?.eigandi || (adm && F.em) || meEm();
    sheet.innerHTML = `<h3 id="sheet-h">${ny ? "Skrá viðveru" : "Leiðrétta viðveru"}</h3><form id="vvf" novalidate>
      ${adm && ny ? `<label>Starfsmaður<select id="vv-em">${notendur().filter(u => u.email && u.virkur !== false).map(u => `<option value="${E(String(u.email).toLowerCase())}"${String(u.email).toLowerCase() === em ? " selected" : ""}>${E(u.nafn || u.email)}</option>`).join("")}</select></label>` : `<p class="hint" style="margin:0 0 10px">${E(nafnAf(em))}</p>`}
      <div class="two"><label>Dagur<input id="vv-d" type="date" value="${E(d)}"></label><span></span></div>
      <div class="two"><label>Inn<input id="vv-inn" type="time" value="${E(x ? HM(x.inn) : "08:00")}"></label><label>Út<input id="vv-ut" type="time" value="${E(x?.ut ? HM(x.ut) : x ? "" : "16:00")}"></label></div>
      <label>${ny ? "Athugasemd" : "Ástæða leiðréttingar"}<input id="vv-ast" placeholder="${ny ? "T.d. gleymdi að stimpla mig inn" : "T.d. gleymdi að stimpla mig út"}"></label>
      <p class="hint" style="margin:-2px 0 8px">Leiðréttingar eru skráðar með nafni og tíma og sjást þeim sem sér um launin.</p>
      <div id="f-msg"></div><div class="actions">${!ny ? `<button type="button" class="btn danger" id="vv-del">Eyða</button>` : ""}<button type="button" class="btn" id="vv-cancel">Hætta við</button><button class="btn primary">Vista</button></div></form>`;
    sheetwrap.hidden = false;
    document.getElementById("vv-cancel").onclick = closeSheet;
    const del = document.getElementById("vv-del");
    if (del) del.onclick = () => tr(() => atrJa("Eyða þessari viðveru?"), Promise.resolve(confirm("Eyða þessari viðveru?"))).then(ok => { if (!ok) return;
      saveSnapshot(s => { s.vidvera = (s.vidvera || []).filter(y => y.id !== x.id); }).then(() => { toast("Viðveru eytt"); closeSheet(); }).catch(e => toast(tr(() => errText(e), "Villa"))); });
    document.getElementById("vvf").onsubmit = async ev => { ev.preventDefault();
      const g = id => document.getElementById(id)?.value || "", dd = g("vv-d"), a = g("vv-inn"), b = g("vv-ut"), ast = g("vv-ast").trim();
      const m = (t, c) => { const el = document.getElementById("f-msg"); if (el) el.innerHTML = `<div class="msg ${c || ""}">${E(t)}</div>`; };
      if (!/^\d{4}-\d\d-\d\d$/.test(dd) || !/^\d\d:\d\d$/.test(a)) return m("Veldu dag og hvenær þú komst inn.", "err");
      if (window.vvLokad && (vvLokad(dd) || (!ny && vvLokad(x.date)))) return m("Launatímabilinu hefur verið lokað. Admin þarf að opna það aftur (Viðvera › Launadagur).", "err");   // 2.236.0
      const innI = new Date(dd + "T" + a), utI = b ? new Date(dd + "T" + b) : null;
      if (utI && utI <= innI) utI.setDate(utI.getDate() + 1);   // næturvakt: út eftir miðnætti
      if (utI && (utI - innI) / 36e5 > 24) return m("Viðvera getur ekki verið lengri en sólarhringur.", "err");
      if (!ny && !ast) return m("Skrifaðu stutta ástæðu fyrir leiðréttingunni.", "err");
      const eig = ny ? (g("vv-em") || em) : x.eigandi;
      if (!utI && opin(eig) && (ny || opin(eig).id !== x.id)) return m("Það er þegar opin viðvera – stimplaðu út fyrst eða settu útstimplun.", "err");
      try {
        await saveSnapshot(s => { s.vidvera = s.vidvera || [];
          if (ny) { const y = { id: newId(), eigandi: eig, sk: tr(() => notendur().find(u => String(u.email).toLowerCase() === eig).sk, ""), date: dd, inn: innI.toISOString(), ut: utI ? utI.toISOString() : null, handvirkt: true };
            if (ast) y.athugasemd = ast; log(y, "Skráð handvirkt" + (ast ? " – " + ast : "")); s.vidvera.push(y); }
          else { const y = s.vidvera.find(z => z.id === x.id); if (!y) return; const fyrir = HM(y.inn) + "–" + (y.ut ? HM(y.ut) : "inni");
            y.date = dd; y.inn = innI.toISOString(); y.ut = utI ? utI.toISOString() : null; log(y, ast + " (var " + fyrir + ")"); } });
        toast(ny ? "Viðvera skráð" : "Viðvera leiðrétt"); closeSheet();
      } catch (e) { m(tr(() => errText(e), "Villa"), "err"); } };
  }

  /* ---------- Útflutningur fyrir laun ---------- */
  function csv() {
    const P = timabil(F.m || nuM()), xs = VV().filter(x => iTimabili(x, P)).sort((a, b) => nafnAf(a.eigandi).localeCompare(nafnAf(b.eigandi), "is") || String(a.inn).localeCompare(String(b.inn)));
    const q = v => { const s = String(v ?? ""); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const L = [["Starfsmaður", "Netfang", "Dagur", "Inn", "Út", "Klst.", "Athugasemd", "Leiðrétt"].join(";")];
    xs.forEach(x => L.push([nafnAf(x.eigandi), x.eigandi, x.date, HM(x.inn), x.ut ? HM(x.ut) : "", x.ut ? String(Math.round(klst(x) * 100) / 100).replace(".", ",") : "", x.athugasemd || "",
      (x.lagfaert || []).map(l => l.texti).join(" | ")].map(q).join(";")));
    // 2.215.0: samtölur á hvern starfsmann neðst (það sem launafulltrúinn les fyrst)
    const tot = new Map(); xs.forEach(x => { if (!x.ut) return; const k = x.eigandi, t = tot.get(k) || { h: 0, d: new Set() }; t.h += klst(x); t.d.add(x.date); tot.set(k, t); });
    if (tot.size) { L.push("", ["Samtals", "Netfang", "Dagar", "", "", "Klst.", "", ""].join(";")); [...tot].sort((a, b) => nafnAf(a[0]).localeCompare(nafnAf(b[0]), "is")).forEach(([k, t]) => L.push([nafnAf(k), k, t.d.size, "", "", String(Math.round(t.h * 100) / 100).replace(".", ","), "", ""].map(q).join(";"))); }
    const blob = new Blob(["\ufeff" + L.join("\r\n")], { type: "text/csv;charset=utf-8" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `Vidvera ${P.fra} til ${P.til}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    if (xs.some(x => !x.ut)) toast("Athugið: einhver er enn inni – sú viðvera er án útstimplunar í skránni");
  }

  Object.assign(window.ACT_EXT = window.ACT_EXT || {}, { vidv: (k, r) => {
    const [a, ...rr] = r || [], v = rr.join(":");
    if (a === "inn") return inn();
    if (a === "ut") return ut();
    if (a === "m") { F.m = fluttM(F.m || nuM(), +v); return render(); }
    if (a === "p") { F.em = v || null; return render(); }
    if (a === "ny") return form(null);
    if (a === "brt") { const x = VV().find(y => y.id === v); return x ? form(x) : null; }
    if (a === "csv") return csv();
    if (a === "launadagur") return launadagur();   // 2.236.0 (F12)
    if (a === "hjalp") return hjalp();   // 2.247.0 (nr. 99)
    if (a === "up") return saveSnapshot(s => { s.stillingar = s.stillingar || {}; s.stillingar.vidvera = { ...(s.stillingar.vidvera || {}), upphaf: +v || 1 }; }).then(() => { F.m = null; render(); }).catch(e => toast(tr(() => errText(e), "Villa")));
  } });

  /* ---------- 2.213.0: Verktímar á tilboði eða pöntun (t.d. tilboðsgerð) ---------- */
  function tbTimar(id) {
    if (!tr(() => ON("timar"), false)) return "";
    const es = tr(() => faerslur().filter(e => !e.live && e.tbId === id), []), h = es.reduce((s, e) => s + (+e.timar || 0), 0);
    const rows = es.slice(0, 8).map(e => `<div class="vvrow"><span class="vvtm">${E(tr(() => fmtDate(e.date), e.date))}</span><span class="vvnote">${E(tr(() => starfName(e.starfsmadur), e.starfsmadur || ""))}${e.lysing ? " · " + E(tr(() => cleanLys(e.lysing), e.lysing)) : ""}</span><span class="vvph">${fD(+e.timar || 0)} klst.</span></div>`).join("");
    return `<section class="card vvtbt"><div class="uhch"><h3>Tímar</h3><span class="m">${es.length ? fD(h) + " klst." : "Engir tímar skráðir"}</span></div>${rows}${tr(() => MCP, false) ? `<div class="links" style="margin-top:10px"><button type="button" class="btn" onclick="vvTbTimi('${E(id)}')">+ Skrá tíma</button></div>` : ""}</section>`;
  }
  window.tbTimarHTML = tbTimar;
  // Opnar Skrá tíma með tilboðinu/pöntuninni valinni – og verkefni hennar (eða „Ekkert verkefni“), ekki síðasta verkefni notandans
  window.vvTbTimi = id => { const T = tr(() => [...salaAPI.TB(), ...salaAPI.PN()].find(x => x.id === id), null);
    window.kind = "tima"; tr(() => { kind = "tima"; PREFILL = { tbId: id }; }, 0); openSheet();
    setTimeout(() => { const s = document.getElementById("f-proj"); if (!s) return; const v = T?.verkefniId && [...s.options].some(o => o.value === T.verkefniId) ? T.verkefniId : ""; if (s.value !== v) { s.value = v; s.dispatchEvent(new Event("change", { bubbles: true })); } }, 60); };
  const wrapTb = () => { const D = window.DETAIL_EXT; if (!D?.tb || D.tb.__vv) return; const o = D.tb; D.tb = id => { const h = o(id); return h ? h + tbTimar(id) : h; }; D.tb.__vv = 1; };
  // 2.222.0: Tímar-spjald á tilboðum og pöntunum tekið út (svar Dags, nr. 14) – wrapTb ekki lengur kallað

  /* ---------- Sýniútgáfan ---------- */
  window.vidveraPrufa = st => {
    const us = (st.notendur ? Object.entries(st.notendur).map(([e, u]) => ({ email: e, ...u })) : []).slice(0, 4), out = [], t = new Date();
    const em = us.map(u => u.email).filter(Boolean); if (!em.length) em.push("jona@demo.example");
    for (let i = 13; i >= 0; i--) { const d = new Date(t); d.setDate(d.getDate() - i); if ([0, 6].includes(d.getDay())) continue;
      em.forEach((e, j) => { const a = new Date(d); a.setHours(8, [0, 5, 12, 20][j % 4] + (i % 3) * 4, 0, 0); const b = new Date(d); b.setHours(16, [0, 10, 30, 5][j % 4], 0, 0);
        if (i === 0) { if (j === 0) return; out.push({ id: "vp" + i + "_" + j, eigandi: e, date: dISO(d), inn: a.toISOString(), ut: null }); return; }
        const y = { id: "vp" + i + "_" + j, eigandi: e, date: dISO(d), inn: a.toISOString(), ut: b.toISOString() };
        if (i === 4 && j === 1) { y.lagfaert = [{ t: b.toISOString(), af: em[0], texti: "Gleymdi að stimpla út (var 08:05–inni)" }]; }
        out.push(y); }); }
    return out;
  };
})();
