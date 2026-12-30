/* Nýtt útlit – Tímar › Viðvera (Yfirferð Tíma 14.12.2026, atriði 7; Dagur: Já 15.12.2026).
   Tillaga: https://claude.ai/artifact/9VrLxmoyXcsq9koYd2ZgDz (skissa sk5b.js). Aðeins þegar html hefur .n3; annars teiknar vidvera.js eins og áður.
   - Sami haus og Vikan mín: „Tímar“, undirlína með launatímabilinu, flipar, ‹ Þetta tímabil ›, „+ Skrá viðveru“ og Stimpla inn/út.
   - Admin: Starfsfólk á tímabilinu (með stiku) vinstra megin; hægra megin Inni núna sem lykilspjald og Laun í einu spjaldi
     (upphaf launatímabils, Launadagur, Sækja fyrir laun (CSV), Leiðbeiningar).
   - Starfsmaður (og admin sem opnar einn starfsmann): Mín viðvera vinstra megin; hægra megin tímabilið og vikan sem lykilspjald og dagshringurinn.
   - Klukkustundir og mínútur á skjánum („77 klst. 19 mín.“); tugabrot aðeins í CSV (vidvera.js › csv, óbreytt).
   Sömu gögn, aðgerðir og reglur og áður (vidvera.js › window.vvApi, data-act="vidv:…"). Engu breytt í gögnum.
   Ný klasanöfn (athuguð við eldri kóða): ny-vv og ny-vv-*. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N3 = () => document.documentElement.classList.contains("n3");
  const V = () => window.vvApi;
  const pad2 = n => String(n).padStart(2, "0");
  const IC = (p, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const CHL = IC('<path d="M15 6l-6 6 6 6"/>'), CHR = IC('<path d="M9 6l6 6-6 6"/>');
  const IC_HUG = IC('<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/>', 18);
  const BREITT = window.matchMedia ? matchMedia("(min-width: 1280px)") : null;
  BREITT?.addEventListener?.("change", () => { if (document.querySelector(".ny-vv")) tr(() => render(), 0); });
  const ini = n => { const w = String(n || "").trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : String(n || "").slice(0, 2)).toUpperCase(); };
  const hm = h => { const m = Math.max(0, Math.round(h * 60)); return Math.floor(m / 60) + ":" + pad2(m % 60); };   // lengd sem klukka (5:06)

  // Flipar Tíma (sömu þrír og í ro-timar.js), sem pillur í hausnum
  const SK = ["tskyr", "tfaer", "timyf"];
  function flipar(virkur) {
    const sec = tr(() => secOf("timar"), null), vis = sec ? sec.tabs.filter(t => !t[2]) : [], has = k => vis.some(t => t[0] === k);
    const F = [["timar", "Vikan mín"], ["vidvera", "Viðvera"], [SK.find(has) || "tskyr", "Skýrslur"]].filter(([k]) => has(k)); if (F.length < 2) return "";
    return `<span class="ny-seg ny-tm-seg" role="tablist" aria-label="Tímar">${F.map(([k, l]) => { const on = k === virkur || (SK.includes(k) && SK.includes(virkur));
      return `<button type="button" role="tab" data-act="tab:${E(SK.includes(k) ? "tskyr" : k)}" aria-pressed="${on}" aria-selected="${on}">${E(l)}</button>`; }).join("")}</span>`;
  }
  window.roTimarFlipar = flipar;   // ro-skyrslur-ny.js notar sömu flipa

  function skjar() {
    const v = V(); if (!v || !v.on()) return null;
    const F = v.F; F.m = F.m || v.nuM();
    const P = v.timabil(F.m), adm = v.isAdm(), em = adm && F.em ? F.em : v.meEm(), o = v.opin(), nuT = F.m === v.nuM();
    const stimpla = !F.em || F.em === v.meEm() ? (o ? `<button type="button" class="ro-btn" data-act="vidv:ut">Stimpla út</button>` : `<button type="button" class="ro-btn ro-p" data-act="vidv:inn">Stimpla inn</button>`) : "";
    const nav = `<span class="ny-tm-nav"><button type="button" class="ro-btn ny-tm-ic" data-act="vidv:m:-1" aria-label="Fyrra tímabil">${CHL}</button><button type="button" class="ro-btn" data-ny-vv="nu"${nuT ? ' aria-current="true"' : ""}>Þetta tímabil</button><button type="button" class="ro-btn ny-tm-ic" data-act="vidv:m:1" aria-label="Næsta tímabil"${nuT ? " disabled" : ""}>${CHR}</button></span>`;
    const hug = document.getElementById("rohug") ? `<button type="button" class="ny-hug" data-ny-hug aria-label="Spyrja Hugin" title="Huginn">${IC_HUG}</button>` : "";
    const hver = adm && F.em ? " · " + v.nafnAf(F.em) : "";
    const haus = `<div class="ny-hd ny-tm-hd"><div><h1 class="ny-h1">Tímar</h1><p>${E("Viðvera" + hver + " · launatímabil " + P.heiti)}</p></div><span class="ny-sp"></span>
      ${flipar("vidvera")}${nav}<button type="button" class="ro-btn ny-vv-ny" data-act="vidv:ny">+ Skrá viðveru</button>${stimpla}${hug}</div>`;
    const breitt = !!BREITT?.matches;
    const uppr = (vinstri, haegri, fyrst) => breitt
      ? `<div class="ny-d2"><div class="ny-d2v">${vinstri}</div><aside class="ny-d2h" aria-label="Staðan">${haegri.join("")}</aside></div>`
      : `<div class="ny-tm-v">${fyrst ? haegri[0] : ""}${vinstri}${haegri.slice(fyrst ? 1 : 0).join("")}</div>`;
    return `<div class="ro-skjar ny-idag ny-tm ny-vv">${haus}${adm && !F.em ? allir(v, P, nuT, breitt, uppr) : einn(v, P, em, adm, nuT, breitt, uppr)}</div>`;
  }

  /* Admin: allt starfsfólk á tímabilinu */
  function allir(v, P, nuT, breitt, uppr) {
    const xs = v.VV().filter(x => v.iTimabili(x, P)), by = new Map();
    xs.forEach(x => { if (!by.has(x.eigandi)) by.set(x.eigandi, []); by.get(x.eigandi).push(x); });
    const virkir = v.notendur().filter(u => u.virkur !== false && u.email);
    virkir.forEach(u => { const k = String(u.email).toLowerCase(); if (!by.has(k)) by.set(k, []); });
    const L = [...by].map(([k, ys]) => ({ k, n: v.nafnAf(k), h: ys.reduce((s, x) => s + v.klst(x), 0), d: new Set(ys.map(x => x.date)).size, inni: ys.some(x => !x.ut), lag: ys.some(x => x.lagfaert?.length || x.handvirkt) })).sort((a, b) => a.n.localeCompare(b.n, "is"));
    const mx = Math.max(1, ...L.map(x => x.h)), alls = L.reduce((s, x) => s + x.h, 0);
    const listi = `<section class="ro-grp ny-w ny-vv-listi"><div class="ny-wh"><b>Starfsfólk á tímabilinu</b><span>${E(v.fH(alls))} alls</span></div>
      ${L.map(x => `<div class="ny-vv-p" role="button" tabindex="0" data-act="vidv:p:${E(x.k)}"><span class="ny-vv-av" aria-hidden="true">${E(ini(x.n))}</span><span class="ny-vv-pn"><b>${E(x.n)}</b><small>${x.d} ${x.d === 1 ? "dagur" : "dagar"}${x.inni ? " · inni núna" : ""}${x.lag ? " · leiðréttingar" : ""}</small></span><span class="ny-tm-pb ny-vv-pb" aria-hidden="true"><i style="width:${Math.round(x.h / mx * 100)}%"></i></span><span class="ny-vv-ph">${E(v.fH(x.h))}</span></div>`).join("") || `<div class="ny-vv-tom">Enginn starfsmaður skráður.</div>`}</section>`;
    const inniN = v.VV().filter(x => !x.ut).sort((a, b) => String(a.inn).localeCompare(String(b.inn))), nu = new Date();
    const inni = nuT ? `<div class="ro-grp ny-w${breitt ? " ny-lyk" : ""} ny-vv-inni"><div class="ny-wh"><b>Inni núna</b><span class="ny-chip">kl. ${pad2(nu.getHours())}:${pad2(nu.getMinutes())}</span></div>
      <div class="ny-big">${inniN.length}<small>/ ${virkir.length} ${virkir.length === 1 ? "starfsmaður" : "starfsmenn"}</small></div>
      ${inniN.length ? `<div class="ny-vv-il">${inniN.map(x => `<div role="button" tabindex="0" data-act="vidv:p:${E(x.eigandi)}"><i aria-hidden="true"></i><span><b>${E(v.nafnAf(x.eigandi))}</b><small>síðan kl. ${E(v.HM(x.inn))}${x.date !== v.dISO(new Date()) ? " · " + E(v.dTxt(x.date)) : ""}</small></span><em class="ny-vv-kl" data-inn="${E(x.inn)}">${hm(v.klst(x))}</em></div>`).join("")}</div>` : `<div class="ny-vv-tom">Enginn stimplaður inn.</div>`}</div>` : "";
    return uppr(listi, [inni, laun(v, P)].filter(Boolean), 1);
  }
  function laun(v, P) {
    const lok = v.lokad(v.F.m);
    return `<div class="ro-grp ny-w ny-vv-laun"><div class="ny-wh"><b>Laun</b><span>${E(P.heiti)}</span></div>
      <label class="ny-vv-ll"><span>Tímabil hefst</span><select class="ny-vv-sel" data-actsel aria-label="Upphaf launatímabils">${[1, 16, 20, 21, 25, 26].map(d => `<option value="vidv:up:${d}"${v.upphaf() === d ? " selected" : ""}>${d === 1 ? "1. hvers mánaðar" : d + ". hvers mánaðar"}</option>`).join("")}</select></label>
      <div class="ny-vv-lb"><button type="button" class="ro-btn" data-act="vidv:launadagur">${lok ? "Tímabil lokað ✓" : "Launadagur"}</button><button type="button" class="ro-btn" data-act="vidv:csv">Sækja fyrir laun (CSV)</button></div>
      <button type="button" class="ro-btn ro-t ny-vv-hj" data-act="vidv:hjalp">Leiðbeiningar um viðveru og laun</button></div>`;
  }

  /* Einn starfsmaður: ég sjálfur, eða sá sem admin opnaði */
  function einn(v, P, em, adm, nuT, breitt, uppr) {
    const xs = v.VV().filter(x => x.eigandi === em && v.iTimabili(x, P)), tot = xs.reduce((s, x) => s + v.klst(x), 0), dagar = new Set(xs.map(x => x.date)).size;
    const a = new Date(); a.setHours(0, 0, 0, 0); a.setDate(a.getDate() - ((a.getDay() + 6) % 7)); const wa = v.dISO(a);
    const wk = v.VV().filter(x => x.eigandi === em && x.date >= wa).reduce((t, x) => t + v.klst(x), 0);
    const o = v.VV().find(x => x.eigandi === em && !x.ut);
    const til = adm && v.F.em ? `<button type="button" class="ro-btn ro-t ny-vv-til" data-act="vidv:p:">‹ Allt starfsfólk</button>` : "";
    const listi = `<section class="ro-grp ny-w ny-vv-min"><div class="ny-wh"><b>${E(adm && v.F.em ? v.nafnAf(em) : "Mín viðvera")}</b><span>${E(v.fH(tot))} · ${dagar} ${dagar === 1 ? "dagur" : "dagar"}</span></div>${tr(() => v.rowsHTML(xs, adm || em === v.meEm()), "")}</section>`;
    const lyk = `<div class="ro-grp ny-w${breitt ? " ny-lyk" : ""} ny-vv-tb"><div class="ny-wh"><b>Tímabilið</b>${o ? `<span class="ny-chip ny-upp">inni síðan kl. ${E(v.HM(o.inn))}</span>` : ""}</div>
      <div class="ny-big">${E(hm(tot))}<small>klst. · ${dagar} ${dagar === 1 ? "dagur" : "dagar"}</small></div>
      ${nuT ? `<div class="ny-tm-lykf">Þessi vika: ${E(v.fH(wk))} · síðan mánudag ${a.getDate()}. ${E(["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."][a.getMonth()])}</div>` : ""}</div>`;
    const hringur = nuT ? tr(() => v.dagshringur(em), "") : "";
    const haegri = [lyk, hringur ? `<div class="ro-grp ny-w ny-vv-hr">${hringur}</div>` : "", adm && !v.F.em ? laun(v, P) : ""].filter(Boolean);
    return (til ? `<div class="ny-vv-tilr">${til}</div>` : "") + uppr(listi, haegri, 1);
  }

  // „Þetta tímabil“ (vidvera.js hefur aðeins ‹ og ›)
  document.addEventListener("click", e => { const b = e.target.closest?.("[data-ny-vv]"); if (!b || !V()) return; e.preventDefault(); V().F.m = null; render(); });
  // Lengd á Inni núna telur á hálfrar mínútu fresti án þess að teikna skjáinn aftur
  setInterval(() => document.querySelectorAll(".ny-vv-kl[data-inn]").forEach(el => { el.textContent = hm((Date.now() - new Date(el.dataset.inn)) / 36e5); }), 30000);

  const fyrri = window.roSkjair?.vidvera;
  const vidvera = () => (N3() ? tr(() => skjar(), null) : null) || (fyrri ? fyrri() : "");
  vidvera.nota = () => N3() && !!tr(() => V().on(), false);
  window.roSkjair = Object.assign(window.roSkjair || {}, { vidvera });
})();
