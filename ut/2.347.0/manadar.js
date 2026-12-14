/* Mánuðurinn í Atrium (2.245.0, tillaga F20) – mánaðarleg ávinningsskýrsla fyrir admin.
   Síðasti heili mánuður borinn saman við mánuðinn á undan: erindi og svartími, tilboð send og samþykkt, rukkað,
   og áætlaðar vinnustundir sem Atrium sparaði (sjá SPAR – hófleg föst gildi á hverja sjálfvirka aðgerð, merkt sem áætlun).
   Spjald á Í dag fyrstu 10 daga hvers mánaðar (IDAG_EXT „manudur“); allan mánuðinn ef kveikt er á því í Sérsníða. Les aðeins gögn – vistar ekkert. */
(function () {
  if (window.__manadar) return; window.__manadar = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const d10 = x => String(x || "").slice(0, 10), kom = n => String(n).replace(".", ",");
  const MN = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
  // Undir 1.000 kr. (t.d. 0) í krónum – „0 þ.kr.“ las sem villa (útgáfuþráður 8.12.2026)
  const mkr = n => n >= 1e6 ? kom((Math.round(n / 1e5) / 10).toFixed(1)) + " m.kr." : n >= 1e3 ? Math.round(n / 1e3).toLocaleString("de-DE") + " þ.kr." : Math.round(n || 0).toLocaleString("de-DE") + " kr.";
  // Mínútur sem hver sjálfvirk aðgerð sparar (hófleg áætlun)
  const SPAR = { erindi: 3, tillaga: 20, pontunUrTilbodi: 10, samthykktUti: 5, reikningsdrog: 5 };
  const rng = k => { const n = new Date(); const a = new Date(n.getFullYear(), n.getMonth() - k, 1), b = new Date(n.getFullYear(), n.getMonth() - k + 1, 0);
    const f = x => x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); return { a: f(a), b: f(b), m: a.getMonth() }; };
  const inn = (d, r) => { d = d10(d); return d && d >= r.a && d <= r.b; };
  const median = xs => { if (!xs.length) return null; const s = xs.slice().sort((a, b) => a - b), i = s.length >> 1; return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
  function tolur(r) {
    const ER = tr(() => erindiAPI.ER(), []).filter(x => !x.sia), TB = tr(() => salaAPI.TB(), []), PN = tr(() => salaAPI.PN(), []), RK = tr(() => S.reikningar, []) || [];
    const er = ER.filter(x => inn(x.barst || x.stofnad_t, r));
    // Svartími: frá því erindi barst þar til fyrst var svarað (skráning sem nefnir svar, eða sidastUt)
    const sv = er.map(x => { const t0 = Date.parse(x.barst || x.stofnad_t); if (!t0) return null;
      const s = (x.skraning || []).filter(k => /svar/i.test(k.texti || "") && Date.parse(k.t) > t0).map(k => Date.parse(k.t)).sort()[0] || (x.sidastUt ? Date.parse(x.sidastUt) : 0);
      return s && s > t0 ? (s - t0) / 6e4 : null; }).filter(v => v != null);
    const sent = TB.filter(T => inn(T.sent, r)), sam = TB.filter(T => inn(T.samthykkt?.dags || (T.stada === "Samþykkt" ? T.breytt_t : ""), r));
    const net = T => tr(() => salaAPI.totals(T).net, 0) || 0;
    const rk = RK.filter(R => R.stada !== "Ógilt" && inn(R.dags || R.stofnad_t, r));
    const spar = er.length * SPAR.erindi + TB.filter(T => T.huginn && inn(T.stofnad_t || T.dags, r)).length * SPAR.tillaga
      + PN.filter(P => P.tilbodId && inn(P.dags || P.stofnad_t, r)).length * SPAR.pontunUrTilbodi + sam.filter(T => T.samthykkt?.vidsk || T.samthykkt?.nafn).length * SPAR.samthykktUti
      + rk.length * SPAR.reikningsdrog;
    return { er: er.length, svar: median(sv), nSvar: sv.length, sent: sent.length, sam: sam.length, samKr: sam.reduce((a, T) => a + net(T), 0),
      hlut: sent.length ? Math.round(sam.filter(T => sent.includes(T)).length / sent.length * 100) : null, rk: rk.reduce((a, R) => a + (+R.tot || +R.samtals || 0), 0), rkNet: rk.every(R => R.net != null) ? rk.reduce((a, R) => a + (+R.net || 0), 0) : null, nRk: rk.length, spar: Math.round(spar / 60) };
  }
  window.manadarTolur = k => tolur(rng(k || 1));
  const svTxt = m => m == null ? "–" : m < 60 ? Math.round(m) + " mín." : m < 1440 ? kom(Math.round(m / 6) / 10) + " klst." : kom(Math.round(m / 144) / 10) + " dagar";
  // Samanburður aðeins þegar hann segir eitthvað: bæði tímabil með minnst 3 (annars verður t.d. 0 á móti 2 „−100 %“ í rauðu)
  function br(nu, adur, minna, lagm) { if (nu == null || adur == null || !adur) return ""; if (lagm && (nu < lagm || adur < lagm)) return ""; const p = Math.round((nu - adur) / adur * 100); if (!p) return `<small>sama og áður</small>`;
    const gott = minna ? p < 0 : p > 0; return `<small class="${gott ? "up" : "dn"}">${p > 0 ? "+" : "−"}${Math.abs(p)} %</small>`; }
  function spjald(allt) {
    if (!tr(() => !window.can || can("fjarmal"), false) || !window.salaAPI) return "";
    if (!allt && new Date().getDate() > 10 && !tr(() => JSON.parse(localStorage.getItem("idag5:" + (window.ORG?.lsForskeyti || "") + ME()) || "{}").on?.manudur === true, false)) return "";
    const r = rng(1), A = tolur(r), B = tolur(rng(2));
    if (!A.er && !A.sent && !A.nRk) return "";
    const k = (v, l, s) => `<div class="mnk"><b style="font-size:var(--mnb,26px);font-weight:500;line-height:1.15">${v}</b><span>${E(l)}</span>${s || ""}</div>`;
    return `<section class="card ucard mncard"><div class="uhch"><h3>${E(MN[r.m].replace(/^./, c => c.toUpperCase()))} í Atrium</h3><span class="m">borið saman við ${E(MN[rng(2).m])}</span></div>
      <div class="mngrid">${A.er || B.er ? k(String(A.er), "erindi", br(A.er, B.er, 0, 3)) : ""}${A.svar != null ? k(svTxt(A.svar), "svartími (miðgildi)", A.nSvar >= 3 ? br(A.svar, B.svar, 1) : "") : ""}
      ${k(String(A.sent), A.sent === 1 ? "tilboð sent" : "tilboð send", br(A.sent, B.sent, 0, 3))}${A.hlut != null ? k(A.hlut + " %", "tilboða samþykkt", "") : ""}
      ${k(E(mkr(A.samKr)), "samþykkt án VSK", br(A.samKr, B.samKr))}${k(E(mkr(A.rk)), "rukkað", br(A.rk, B.rk))}</div>
      ${A.spar > 0 ? `<p class="mnspar"><b>Um ${A.spar} klst.</b> sparaðar í ${E(MN[r.m])} – áætlun út frá sjálfvirkri flokkun erinda, tillögum Hugins, pöntunum úr tilboðum, samþykki á netinu og reikningsdrögum.</p>` : ""}</section>`;
  }
  window.manadarSkyrsla = () => spjald(1);
  // Yfirferð 8.12 (atriði 2): fjármál eiga ekki heima á Í dag – spjaldið er efst á Reikningum hjá admin fyrstu 10 daga mánaðar
  // (ro-reikningar.js) og á Í dag aðeins ef notandinn kveikir á því í Sérsníða (sjálfgefið slökkt).
  // Á Reikningum í Ró-útliti: einn hópur með fjórum tölum. Breyting í % aðeins þar sem bæði tímabil eru marktæk (sama regla og br()).
  window.manadarReikn = () => {
    if (new Date().getDate() > 10 || !tr(() => can("fjarmal"), false) || !window.salaAPI) return "";
    const r = rng(1), A = tolur(r), B = tolur(rng(2)); if (!A.er && !A.sent && !A.nRk) return "";
    const kr = A.rkNet != null ? [A.rkNet, B.rkNet, "Reikningsfært án VSK"] : [A.rk, B.rk, "Reikningsfært með VSK"];
    const st = (l, v, s) => `<div class="ro-stat"><small>${E(l)}</small><b>${v}</b>${s ? `<span class="ro-af">${s}</span>` : ""}</div>`;
    const pr = (a, b, lagm) => { if (a == null || !b || (lagm && (a < lagm || b < lagm))) return ""; const p = Math.round((a - b) / b * 100); return p ? (p > 0 ? "+" : "−") + Math.abs(p) + " % frá " + E(MN[rng(2).m]) : "sama og í " + E(MN[rng(2).m]); };
    return `<div class="ro-gh"><span><b>${E(MN[r.m].replace(/^./, c => c.toUpperCase()))}</b> · síðasti mánuður</span></div><div class="ro-stats ro-mnst">`
      + st(kr[2], E(mkr(kr[0])), pr(kr[0], kr[1], 1e5))   // ekki „+512 %“ af litlum grunni
      + st("Samþykkt tilboð án VSK", E(mkr(A.samKr)), A.hlut != null ? A.hlut + " % send tilboða samþykkt" : "")
      + st(A.sent === 1 ? "Tilboð sent" : "Tilboð send", String(A.sent), pr(A.sent, B.sent, 3))
      + (A.er || B.er ? st("Erindi", String(A.er), A.svar != null ? "svartími " + E(svTxt(A.svar)) : "") : "")
      + `</div>`;
  };
  Object.assign(window.IDAG_EXT = window.IDAG_EXT || {}, { manudur: ["Mánuðurinn í Atrium", "Erindi, svartími, tilboð og rukkað í síðasta mánuði (aðeins admin). Er líka efst á Reikningum fyrstu 10 daga mánaðar", 3, () => spjald(0), 0] });
})();
