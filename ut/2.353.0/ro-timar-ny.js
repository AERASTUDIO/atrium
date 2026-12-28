/* Nýtt útlit – Tímar › Vikan mín (Yfirferð Tíma 14.12.2026, atriði 1, 2, 3 og 5; Dagur: Já 15.12.2026).
   Tillaga: https://claude.ai/artifact/9VrLxmoyXcsq9koYd2ZgDz (skissa sk5.js). Aðeins þegar html hefur .n3; annars teiknar ro-timar.js eins og áður.
   1 Haus eins og Í dag og Dagatal: fyrirsögn og undirlína (vika, dagsetningar, fundir sem bíða skráningar), flipar, vikuval, „+ Skrá tíma“, Huginn.
     Dökki borðinn fer.
   2 Frá 1280 px tveir dálkar (ny-d2): dagarnir vinstra megin, mælaborðið hægra megin. Undir 1280 px fer mælaborðið upp fyrir dagana
     (Vikan þín, Núna, mánuðurinn hlið við hlið) og Vikan eftir verkefnum neðst.
   3 Dagurinn í dag efst og stærstur (dagsmark = vikumarkmið / 5), liðnir dagar léttari, nýjasti fyrst, „vantar X klst.“ á virkum dögum.
     Fundir sem eru ekki hafnir sjást daufir án hnapps; ókomnir fundir vikunnar í „Framundan í vikunni“.
   5 Mælaborðið: Vikan þín (lykilspjald með súlum), Núna (stimpilklukka og klukka á verkefni – sömu línur og ro-timar.js › nuna),
     mánuðurinn til dagsins á móti vinnuskyldu, Vikan eftir verkefnum.
   Sömu gögn, aðgerðir og reglur og áður (ro-timar.js › window.roTimarApi, faerslur(), calItems(), S.vidvera, klukka()). Engu breytt í gögnum.
   Ný klasanöfn (athuguð við eldri kóða): ny-tm og ny-tm-* (allt með forskeytinu). */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N3 = () => document.documentElement.classList.contains("n3");
  const A = () => window.roTimarApi;
  const DL = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];
  const DS = ["Mán", "Þri", "Mið", "Fim", "Fös", "Lau", "Sun"];
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const MNL = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
  const H = n => tr(() => num(Math.round((+n || 0) * 10) / 10), String(Math.round((+n || 0) * 10) / 10).replace(".", ","));
  const iso = x => tr(() => isoDay(x), "");
  const pad2 = n => String(n).padStart(2, "0");
  const HM = v => { const x = new Date(v); return isNaN(x) ? "" : pad2(x.getHours()) + ":" + pad2(x.getMinutes()); };
  const rk = t => { const m = String(t || "").match(/^(\d{1,2}):(\d{2})/); return m ? pad2(m[1]) + ":" + m[2] : "99:99"; };
  const IC = (p, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const CHL = IC('<path d="M15 6l-6 6 6 6"/>'), CHR = IC('<path d="M9 6l6 6-6 6"/>'), PLUS = IC('<path d="M12 5v14M5 12h14"/>', 14);
  const ARR = IC('<path d="M7 17L17 7M9 7h8v8"/>', 12);
  const IC_HUG = IC('<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/>', 18);
  const litur = p => tr(() => { const id = window.rlOf && p && rlOf(p); const r = id && window.RL && RL().find(x => x.id === id); return r && r.litur; }, "") || "var(--ny-k-gr)";
  const BREITT = window.matchMedia ? matchMedia("(min-width: 1280px)") : null;
  BREITT?.addEventListener?.("change", () => { if (document.querySelector(".ny-tm")) tr(() => render(), 0); });

  /* ---------- Gögn vikunnar ---------- */
  function gogn() {
    const api = A(), wk = api.st.wk, me = ME(), a = mondayOf(today); a.setDate(a.getDate() + 7 * wk);
    const days = [...Array(7)].map((_, i) => { const x = new Date(a); x.setDate(x.getDate() + i); return x; });
    const ents = tr(() => faerslur(), []).filter(e => (e.starfsmadur || me) === me), cal = tr(() => calItems(), new Map()), tIso = iso(today), nu = new Date();
    // Engar fundatillögur um helgar nema notandinn hafi sjálfur skráð helgartíma síðustu 4 vikur (sama regla og ro-timar.js)
    const c28 = new Date(today); c28.setDate(c28.getDate() - 28);
    const helg = ents.some(e => { const x = d(e.date); return x && x >= c28 && [0, 6].includes(x.getDay()); });
    let wTot = 0, nSug = 0; const verk = new Map();
    const D = days.map((x, i) => {
      const di = iso(x), es = ents.filter(e => e.date === di).sort((p, q) => String(p.fra || "").localeCompare(String(q.fra || "")));
      const tot = es.reduce((s, e) => s + (+e.timar || 0), 0); wTot += tot;
      es.forEach(e => { const k = e.verkefniId || ""; verk.set(k, (verk.get(k) || 0) + (+e.timar || 0)); });
      const sug = (i > 4 && !helg ? [] : cal.get(di) || []).filter(it => it.t === "fund").filter(it => !es.some(e => api.skrad(e, it)));
      // Atriði 4: aðeins fundir sem eru hafnir bjóða „Skrá“ og teljast í „bíða skráningar“
      const hafinn = it => di < tIso || (di === tIso && (!it.o?.date || !(new Date(it.o.date) > nu)));
      const hafnir = sug.filter(hafinn), fram = sug.filter(it => !hafinn(it));
      if (di <= tIso) nSug += hafnir.length;
      return { x, di, es, hafnir, fram, tot, helgi: i > 4, framtid: di > tIso, idag: di === tIso };
    });
    const m0 = new Date(today.getFullYear(), today.getMonth(), 1);
    const gert = ents.filter(e => { const x = d(e.date); return x && x >= m0 && x <= today; }).reduce((s, e) => s + (+e.timar || 0), 0);
    let vd = 0; for (let x = new Date(m0); x <= today; x.setDate(x.getDate() + 1)) if (x.getDay() % 6) vd++;
    return { wk, a, days, D, wTot, nSug, gert, skylda: api.markmid() / 5 * vd, verk };
  }

  /* ---------- Mælaborðið ---------- */
  function kVikan(g, lyk) {
    const api = A(), wk = g.wk, mk = api.markmid(), dm = mk / 5, ti = wk === 0 ? (today.getDay() + 6) % 7 : wk < 0 ? 7 : -1, pc = h => Math.max(0, Math.min(100, Math.round(h / dm * 100)));
    const aA = g.wTot >= mk * Math.min(1, (Math.min(ti, 4) + 1) / 5) * 0.8, eftir = Math.max(0, mk - g.wTot);
    return `<div class="ro-grp ny-w${lyk ? " ny-lyk" : ""}"><div class="ny-wh"><b>${wk === 0 ? "Vikan þín" : "Vika " + api.vikuNr(g.a)}</b>${wk === 0 && ti < 5 ? `<span class="ny-chip${aA ? " ny-upp" : ""}">${aA ? ARR + "á áætlun" : "undir áætlun"}</span>` : ""}</div>
      <div class="ny-big">${H(g.wTot)}<small>/ ${H(mk)} klst.</small></div>
      <div class="ny-bars" aria-hidden="true">${g.D.slice(0, 5).map((b, i) => `<i class="${i < ti ? "ny-on" : i === ti ? "ny-on ny-nu-d" : ""}" style="height:${Math.max(6, pc(b.tot))}%;--h:${pc(b.tot)}%"></i>`).join("")}</div>
      <div class="ny-bl ny-tm-bl" aria-hidden="true">${g.D.slice(0, 5).map((b, i) => `<span${i === ti ? ' class="ny-nu-l"' : ""}>${DS[i]}<em>${b.tot ? H(b.tot) : "–"}</em></span>`).join("")}</div>
      ${wk === 0 && eftir ? `<div class="ny-tm-lykf">${H(eftir)} klst. eftir af vikunni</div>` : ""}</div>`;
  }
  function kNuna(g) {
    if (g.wk !== 0) return "";
    const L = tr(() => A().nuna({ linur: 1 }), ""); if (!L) return "";
    const nu = new Date();
    return `<div class="ro-grp ny-w ny-tm-nuna"><div class="ny-wh"><b>Núna</b><span>kl. ${pad2(nu.getHours())}:${pad2(nu.getMinutes())}</span></div>${L}</div>`;
  }
  function kManudur(g) {
    const Mn = MNL[today.getMonth()], b = g.gert - g.skylda, pc = g.skylda ? Math.min(100, g.gert / g.skylda * 100) : 0;
    const chip = Math.abs(b) < .05 ? "á áætlun" : b > 0 ? H(b) + " klst. umfram" : H(-b) + " klst. undir";
    return `<div class="ro-grp ny-w ny-tm-man"><div class="ny-wh"><b>${E(Mn[0].toUpperCase() + Mn.slice(1))} til dagsins</b><span${b < -.05 ? ' class="ny-tm-undir"' : ""}>${chip}</span></div>
      <div class="ny-big">${H(g.gert)}<small>/ ${H(g.skylda)} klst.</small></div><div class="ny-tm-pb" aria-hidden="true"><i style="width:${pc}%"></i></div></div>`;
  }
  function kVerk(g) {
    const L = [...g.verk].filter(([, h]) => h > 0).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...L.map(x => x[1])); if (!L.length) return "";
    const S5 = L.slice(0, 5), rest = L.slice(5).reduce((s, x) => s + x[1], 0);
    return `<div class="ro-grp ny-w ny-tm-verk"><div class="ny-wh"><b>Vikan eftir verkefnum</b></div>
      ${S5.map(([k, h]) => { const p = k ? tr(() => findProj(k), null) : null;
        return `<div class="ny-tm-vr" ${p ? tr(() => tapAttr("verk", p.id), "") : ""}><span><i class="ny-dot" style="--c:${E(p ? litur(p) : "var(--ny-k-gr)")}"></i><b>${E(p ? (p.stutt || p.nafn || p.nr) : "Án verkefnis")}</b><em>${H(h)}</em></span><span class="ny-tm-vb"><i style="width:${Math.round(h / mx * 100)}%"></i></span></div>`; }).join("")}
      ${rest ? `<div class="ny-tm-vrest">+ ${L.length - 5} ${L.length - 5 === 1 ? "annað" : "önnur"} · ${H(rest)} klst.</div>` : ""}</div>`;
  }

  /* ---------- Dagarnir ---------- */
  function rod(e) {
    const p = tr(() => findProj(e.verkefniId), null), tmp = tr(() => isTmp(e.id), true);
    const t = tr(() => cleanLys(e.lysing), e.lysing) || p?.stutt || p?.nafn || "Tími";
    return `<!--${rk(e.fra)}--><div class="ny-tm-r" ${tmp ? "" : tr(() => tapAttr("time", e.id), "")}><span class="ny-tm-kl${e.live ? " ny-tm-live" : ""}">${E(e.fra || "")}${e.til ? `<small>${E(e.til)}</small>` : ""}</span><span class="ny-tm-t"><b>${E(t)}</b><small><i class="ny-dot" style="--c:${E(p ? litur(p) : "var(--ny-k-gr)")}"></i>${E(p ? [p.nr, p.stutt || p.nafn].filter(Boolean).join(" ") : "Án verkefnis")}${e.live ? " · klukka í gangi" : ""}</small></span><span class="ny-tm-h">${H(e.timar)}<small>klst.</small></span></div>`;
  }
  function sug(it, di, hafinn) {
    const kl = it.o?.date ? HM(it.o.date) : "", til = it.o?.end ? HM(it.o.end) : "", pid = it.o?.projectId || "";
    const h = it.o?.end && it.o?.date ? Math.max(.5, Math.round((new Date(it.o.end) - new Date(it.o.date)) / 18e5) / 2) : 1;
    if (!hafinn) return `<!--${rk(kl)}--><div class="ny-tm-r ny-tm-fram"><span class="ny-tm-kl">${E(kl)}</span><span class="ny-tm-t"><b>${E(it.title || "Fundur")}</b><small><i class="ny-dot" style="--c:var(--ny-k-fund)"></i>Fundur · á dagskrá</small></span><span class="ny-tm-h"></span></div>`;
    return `<!--${rk(kl)}--><div class="ny-tm-r ny-tm-sug"><span class="ny-tm-kl">${E(kl)}${til ? `<small>${E(til)}</small>` : ""}</span><span class="ny-tm-t"><b>${E(it.title || "Fundur")}</b><small><i class="ny-dot" style="--c:var(--ny-k-fund)"></i>Fundur úr dagatali · ekki skráður</small></span><span class="ny-tm-h"><button type="button" class="ro-btn" data-ro-t="skra" data-d="${E(di)}" data-p="${E(pid)}" data-desc="${E(it.title || "")}"${kl && til ? ` data-fra="${E(kl)}" data-til="${E(til)}"` : ""} aria-label="Skrá ${H(h)} klst. – ${E(it.title || "Fundur")}">Skrá ${H(h)} klst.</button></span></div>`;
  }
  const radir = (b, medFram) => [...b.es.map(rod), ...b.hafnir.map(it => sug(it, b.di, 1)), ...(medFram ? b.fram.map(it => sug(it, b.di, 0)) : [])].sort((p, q) => p.slice(4, 9).localeCompare(q.slice(4, 9)));
  const plusBtn = b => `<button type="button" class="ro-btn ro-t ny-tm-plus" data-ro-t="skra" data-d="${E(b.di)}" aria-label="Skrá tíma – ${E(DL[b.x.getDay()])} ${b.x.getDate()}. ${E(MN[b.x.getMonth()])}">${PLUS}Skrá</button>`;
  function dagur(b) {
    const dm = A().markmid() / 5, rows = radir(b, b.idag || b.framtid);
    if (b.idag) {
      const pc = Math.min(100, Math.round(b.tot / dm * 100));
      return `<section class="ro-grp ny-w ny-tm-dag ny-tm-idag" aria-label="Í dag"><div class="ny-tm-dh"><span class="ny-tm-dn" aria-hidden="true">${b.x.getDate()}</span><div><b>Í dag</b><small>${E(DL[b.x.getDay()].toLowerCase())} ${b.x.getDate()}. ${E(MNL[b.x.getMonth()])}</small></div><span class="ny-sp"></span><div class="ny-tm-dt"><b>${H(b.tot)}<small>/ ${H(dm)} klst.</small></b><span class="ny-tm-pb" aria-hidden="true"><i style="width:${pc}%"></i></span></div></div>
        ${rows.join("")}<button type="button" class="ny-tm-r ny-tm-add" data-ro-t="skra" data-d="${E(b.di)}"><span class="ny-tm-kl">${PLUS}</span><span class="ny-tm-t"><b>Skrá tíma</b></span><span class="ny-tm-h"></span></button></section>`;
    }
    const vantar = !b.helgi && !b.framtid && b.tot < dm - .01;
    if (!rows.length) return `<div class="ny-tm-d0${vantar ? " ny-tm-vantar" : ""}"><b>${E(DL[b.x.getDay()])}</b><span>${b.x.getDate()}. ${E(MN[b.x.getMonth()])}</span><em>ekkert skráð</em><span class="ny-sp"></span>${b.framtid ? "" : plusBtn(b)}</div>`;
    return `<section class="ny-tm-dag ny-tm-eldri" aria-label="${E(DL[b.x.getDay()])} ${b.x.getDate()}. ${E(MN[b.x.getMonth()])}"><div class="ny-tm-dh"><b>${E(DL[b.x.getDay()])}</b><small>${b.x.getDate()}. ${E(MN[b.x.getMonth()])}</small><span class="ny-sp"></span>${vantar ? `<em class="ny-tm-undir">vantar ${H(dm - b.tot)} klst.</em>` : ""}${b.tot ? `<span class="ny-tm-ds">${H(b.tot)} klst.</span>` : ""}${b.framtid ? "" : plusBtn(b)}</div><div class="ro-grp ny-w ny-tm-dl">${rows.join("")}</div></section>`;
  }
  // Ókomnir dagar vikunnar: dagur með færslum fær sitt spjald, fundir einir í einni línu
  function framundan(g) {
    const F = g.D.filter(b => b.framtid && (b.es.length || b.fram.length || b.hafnir.length)); if (!F.length) return "";
    const med = F.filter(b => b.es.length), adeins = F.filter(b => !b.es.length);
    return `${med.map(dagur).join("")}${adeins.length ? `<div class="ny-tm-fr"><b>Framundan í vikunni</b>${adeins.map(b => `<span>${E(DL[b.x.getDay()].toLowerCase())}: ${[...b.fram, ...b.hafnir].map(it => E((it.o?.date ? HM(it.o.date) + " " : "") + (it.title || "Fundur"))).join(" · ")}</span>`).join("")}<small>Fundir verða að tillögu um tímaskráningu þegar þeir eru hafnir.</small></div>` : ""}`;
  }

  /* ---------- Skjárinn ---------- */
  function skjar() {
    const api = A(), g = gogn(), e = g.days[6], SK = ["tskyr", "tfaer", "timyf"];
    const F = tr(() => api.flipar3(), [["timar", "Vikan mín"]]);
    const seg = F.length > 1 ? `<span class="ny-seg ny-tm-seg" role="tablist" aria-label="Tímar">${F.map(([k, l]) => `<button type="button" role="tab" data-act="tab:${E(SK.includes(k) ? "tskyr" : k)}" aria-pressed="${k === "timar"}" aria-selected="${k === "timar"}">${E(l)}</button>`).join("")}</span>` : "";
    const undir = [`Vika ${api.vikuNr(g.a)}`, `${g.a.getDate()}.${g.a.getMonth() !== e.getMonth() ? " " + MN[g.a.getMonth()] : ""}–${e.getDate()}. ${MNL[e.getMonth()]}`, g.nSug ? `${g.nSug} ${g.nSug === 1 ? "fundur bíður" : "fundir bíða"} skráningar` : ""].filter(Boolean).join(" · ");
    const nav = `<span class="ny-tm-nav"><button type="button" class="ro-btn ny-tm-ic" data-ro-t="wk:-1" aria-label="Fyrri vika">${CHL}</button><button type="button" class="ro-btn" data-ro-t="wk:0"${g.wk ? "" : ' aria-current="true"'}>Þessi vika</button><button type="button" class="ro-btn ny-tm-ic" data-ro-t="wk:1" aria-label="Næsta vika">${CHR}</button></span>`;
    const hug = document.getElementById("rohug") ? `<button type="button" class="ny-hug" data-ny-hug aria-label="Spyrja Hugin" title="Huginn">${IC_HUG}</button>` : "";
    const afrita = tr(() => MCP, null) && window.UI1V ? `<div class="ny-tm-fot"><button type="button" class="ro-btn ro-t ny-tm-afr" data-act="u1cpw:${E(iso(g.a))}">Afrita síðustu viku</button></div>` : "";
    // Í núverandi viku: í dag efst, svo liðnir dagar (nýjasti fyrst), svo ókomnir dagar. Liðnar vikur: nýjasti dagur fyrst. Ókomnar vikur: í tímaröð.
    const idag = g.D.find(b => b.idag), synd = b => !(b.helgi && !b.es.length && !b.hafnir.length);
    const lidnir = g.D.filter(b => !b.idag && !b.framtid && synd(b)).reverse();
    const dagar = `${idag ? dagur(idag) : ""}${lidnir.map(dagur).join("")}${framundan(g)}` || `<div class="ny-tm-fr"><b>Ekkert skráð</b><span>Tímar sem þú skráir birtast hér, flokkaðir eftir dögum.</span></div>`;
    const breitt = !!BREITT?.matches;
    const meginmal = breitt
      ? `<div class="ny-d2"><div class="ny-d2v ny-tm-v">${dagar}</div><aside class="ny-d2h" aria-label="Staðan">${kVikan(g, 1)}${kNuna(g)}${kManudur(g)}${kVerk(g)}${afrita}</aside></div>`
      : (() => { const bun = [kVikan(g, 0), kNuna(g), kManudur(g)].filter(Boolean); // Undir 1280 px (sími, iPad): dagurinn í dag efst, svo staðan, svo hinir dagarnir (Yfirferð 24.12)
        const efst = idag ? `<div class="ny-tm-v ny-tm-v1">${dagur(idag)}</div>` : "", hinir = idag ? `${lidnir.map(dagur).join("")}${framundan(g)}` : dagar;
        return `${efst}<div class="ny-bun ny-tm-bun" style="--n:${bun.length}">${bun.join("")}</div><div class="ny-tm-v">${hinir}${kVerk(g)}${afrita}</div>`; })();
    return `<div class="ro-skjar ny-idag ny-tm">
      <div class="ny-hd ny-tm-hd"><div><h1 class="ny-h1">Tímar</h1><p>${E(undir)}</p></div><span class="ny-sp"></span>
        ${seg}${nav}<button type="button" class="ro-btn ro-p ny-tm-ny" data-ro-t="skra">+ Skrá tíma</button>${hug}</div>
      ${meginmal}
    </div>`;
  }

  const fyrri = window.roSkjair?.timar;
  if (fyrri) window.roSkjair.timar = () => (N3() && A() ? tr(() => skjar(), null) : null) || fyrri();
})();
