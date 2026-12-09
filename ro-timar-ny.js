/* Nýtt útlit – Tímar (Vikan mín, Viðvera, Skýrslur) eftir umferð 2 (https://claude.ai/artifact/5txTVAuQS2RVJtbzc321HQ).
   Aðeins þegar html hefur .n3 (dev); annars teiknar ro-timar.js eins og áður.
   Vikan mín: haus eins og Í dag og Dagatal (fyrirsögn, flipar, vikuval, „+ Skrá tíma“, Huginn) í stað dökka borðans;
     búnaður: Vikan (súlur) · Í dag (skráð + stimpilklukka og klukka á verkefni) · mánuðurinn til dagsins (vinnuskylda);
     dagarnir sem spjöld með færslum og fundum úr dagatali sem bíða skráningar; hægra megin vikan eftir verkefnum.
   Viðvera og Skýrslur: eldri skjáirnir teikna áfram öll gögn og aðgerðir; hér fá þeir sama haus og glugga,
     aukahnappar Viðveru fara í valmyndina „Fleira“ og skýrsluvalið verður hliðarspjald (Skýrslur · Færslur · Yfirlit tíma).
   Sömu gögn, aðgerðir og reglur og áður (ro-timar.js › window.roTimarApi, faerslur(), calItems(), S.vidvera). Engu breytt í gögnum. */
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
  const dagur = x => x.getDate() + ". " + MN[x.getMonth()];
  const rk = t => { const m = String(t || "").match(/^(\d{1,2}):(\d{2})/); return m ? String(m[1]).padStart(2, "0") + ":" + m[2] : "99:99"; };
  const IC = (p, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const CHL = IC('<path d="M15 6l-6 6 6 6"/>'), CHR = IC('<path d="M9 6l6 6-6 6"/>'), PLUS = IC('<path d="M12 5v14M5 12h14"/>', 14);
  const ARR = IC('<path d="M7 17L17 7M9 7h8v8"/>', 12);
  const IC_HUG = IC('<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/>', 18);
  const hug = () => document.getElementById("rohug") ? `<button type="button" class="ny-hug" data-ny-hug aria-label="Spyrja Hugin" title="Huginn">${IC_HUG}</button>` : "";
  const flokkLitur = p => tr(() => { const id = window.rlOf && p && rlOf(p); const r = id && window.RL && RL().find(x => x.id === id); return r && r.litur; }, "") || "";
  const simiNu = () => tr(() => !matchMedia("(min-width:1024px)").matches, false);

  /* Flipar Tíma (sömu þrír og í ro-timar.js) sem pillur í hausnum */
  function flipar(virkur) {
    const F = tr(() => A().flipar3(), []); if (F.length < 2) return "";
    const SK = ["tskyr", "tfaer", "timyf"];
    return `<span class="ny-seg ny-tmseg" role="tablist" aria-label="Tímar">${F.map(([k, l]) => { const on = k === virkur || (SK.includes(k) && SK.includes(virkur));
      return `<button type="button" role="tab" data-act="tab:${E(SK.includes(k) ? "tskyr" : k)}" aria-pressed="${on}" aria-selected="${on}">${E(l)}</button>`; }).join("")}</span>`;
  }

  /* ---------- Vikan mín: gögn ---------- */
  function gogn() {
    const api = A(), me = ME(), a = mondayOf(today); a.setDate(a.getDate() + 7 * api.st.wk);
    const days = [...Array(7)].map((_, i) => { const x = new Date(a); x.setDate(x.getDate() + i); return x; });
    const ents = tr(() => faerslur(), []).filter(e => (e.starfsmadur || me) === me), cal = tr(() => calItems(), new Map()), tIso = iso(today);
    const c28 = new Date(today); c28.setDate(c28.getDate() - 28);
    const helg = ents.some(e => { const x = d(e.date); return x && x >= c28 && [0, 6].includes(x.getDay()); });
    let wTot = 0, nSug = 0, idagH = 0; const verk = new Map();
    const D = days.map((x, i) => {
      const di = iso(x), es = ents.filter(e => e.date === di).sort((p, q) => String(p.fra || "").localeCompare(String(q.fra || "")));
      const tot = es.reduce((s, e) => s + (+e.timar || 0), 0); wTot += tot; if (di === tIso) idagH = tot;
      es.forEach(e => { const k = e.verkefniId || ""; verk.set(k, (verk.get(k) || 0) + (+e.timar || 0)); });
      const sug = (i > 4 && !helg ? [] : cal.get(di) || []).filter(it => it.t === "fund").filter(it => !es.some(e => api.skrad(e, it)));
      if (di <= tIso) nSug += sug.filter(it => !it.o?.date || new Date(it.o.date) <= new Date()).length;   // aðeins fundir sem eru hafnir
      return { x, di, es, sug, tot, helgi: i > 4, framtid: di > tIso, idag: di === tIso };
    });
    // Mánuðurinn til dagsins á móti vinnuskyldu (sama regla og ro-timar.js)
    const m0 = new Date(today.getFullYear(), today.getMonth(), 1);
    const gert = ents.filter(e => { const x = d(e.date); return x && x >= m0 && x <= today; }).reduce((s, e) => s + (+e.timar || 0), 0);
    let vd = 0; for (let x = new Date(m0); x <= today; x.setDate(x.getDate() + 1)) if (x.getDay() % 6) vd++;
    const skylda = api.markmid() / 5 * vd;
    return { a, days, D, wTot, nSug, idagH, gert, skylda, bank: gert - skylda, verk };
  }

  /* ---------- Búnaður ---------- */
  function wVikan(g) {
    const mk = A().markmid(), wk0 = A().st.wk === 0, ti = wk0 ? (today.getDay() + 6) % 7 : 7;
    const syn = g.D.filter((b, i) => i < 5 || b.tot), mx = Math.max(8, ...syn.map(b => b.tot));
    const aAaetlun = g.wTot >= mk * Math.min(1, (Math.min(ti, 4) + 1) / 5) * 0.8;
    const chip = wk0 && ti < 5 ? `<span class="ny-chip${aAaetlun ? " ny-upp" : ""}">${aAaetlun ? ARR + "á áætlun" : "undir áætlun"}</span>` : "";
    return `<div class="ro-grp ny-w"><div class="ny-wh"><b>Vikan</b>${chip}</div>
      <div class="ny-big">${H(g.wTot)}<small>/ ${H(mk)} klst.</small></div>
      <div class="ny-bars" style="--n:${syn.length}" aria-hidden="true">${syn.map(b => { const i = g.D.indexOf(b); return `<i class="${i <= ti ? "ny-on" : ""}${b.idag ? " ny-nu-d" : ""}" style="height:${Math.max(6, Math.round(b.tot / mx * 100))}%"></i>`; }).join("")}</div>
      <div class="ny-bl" style="--n:${syn.length}" aria-hidden="true">${syn.map(b => `<span>${DS[g.D.indexOf(b)]}</span>`).join("")}</div></div>`;
  }
  function wIdag(g) {
    if (A().st.wk !== 0) {   // önnur vika: fundir úr dagatali sem bíða skráningar
      return `<div class="ro-grp ny-w"><div class="ny-wh"><b>Fundir úr dagatali</b></div><div class="ny-big">${g.nSug}<small>${g.nSug === 1 ? "bíður skráningar" : "bíða skráningar"}</small></div>
        <div class="ny-wsub">${g.nSug ? "Skráðu þá á deginum hér fyrir neðan." : "Allir fundir vikunnar eru skráðir."}</div></div>`;
    }
    const nu = tr(() => window.roNuna ? roNuna() : "", "");
    return `<div class="ro-grp ny-w ny-tmnu"><div class="ny-wh"><b>Í dag</b><span>${E(DL[today.getDay()].toLowerCase())} ${today.getDate()}. ${E(MN[today.getMonth()])}</span></div>
      <div class="ny-big">${H(g.idagH)}<small>klst. skráðar</small></div>
      ${nu ? `<div class="ny-tmnu-l">${nu}</div>` : ""}</div>`;
  }
  function wManudur(g) {
    const Mn = MNL[today.getMonth()], b = g.bank, mk = A().markmid(), pc = g.skylda ? Math.min(100, g.gert / g.skylda * 100) : 0;
    const chip = Math.abs(b) < .05 ? `<span class="ny-chip ny-upp">${ARR}á áætlun</span>` : b > 0 ? `<span class="ny-chip ny-upp">${ARR}${H(b)} klst. umfram</span>` : `<span class="ny-chip ny-undir">${H(-b)} klst. undir</span>`;
    return `<div class="ro-grp ny-w"><div class="ny-wh"><b>${E(Mn[0].toUpperCase() + Mn.slice(1))} til dagsins</b>${chip}</div>
      <div class="ny-big">${H(g.gert)}<small>/ ${H(g.skylda)} klst.</small></div>
      <div class="ny-tmpb" aria-hidden="true"><i style="width:${pc}%"></i></div>
      <div class="ny-wsub">Vinnuskylda miðað við ${H(mk)} klst. viku</div></div>`;
  }

  /* ---------- Dagarnir ---------- */
  function rod(e) {
    const p = tr(() => findProj(e.verkefniId), null), tmp = tr(() => isTmp(e.id), true), c = flokkLitur(p);
    const titill = tr(() => cleanLys(e.lysing), e.lysing) || p?.stutt || p?.nafn || "Tími";
    const undir = [p ? [p.nr, p.stutt || p.nafn].filter(Boolean).join(" ") : "Án verkefnis", e.live ? "klukka í gangi" : ""].filter(Boolean).join(" · ");
    const til = e.fra && e.til ? `<span class="ny-tmtil"> · til ${E(e.til)}</span>` : "";
    return `<!--${rk(e.fra)}--><div class="ny-tmr${e.live ? " ny-live" : ""}" ${tmp ? "" : tr(() => tapAttr("time", e.id), "")}><span class="ny-kl">${E(e.fra || "")}</span>
      <span class="ny-tmr-t"><b>${E(titill)}</b><small><i class="ny-dot" style="--c:${E(c || "var(--ny-k-gr)")}"></i><span>${E(undir)}${til}</span></small></span><span class="ny-tmr-h">${H(e.timar)} klst.</span></div>`;
  }
  function sugRod(it, di) {
    const pid = it.o?.projectId || "", h = it.o?.end && it.o?.date ? Math.max(.5, Math.round((new Date(it.o.end) - new Date(it.o.date)) / 18e5) / 2) : 1, kl = it.o?.date ? A().HM(it.o.date) : "";
    // Fundur sem er ekki hafinn: á dagskrá, daufur og án „Skrá“ (tillaga 9.12 – skráning eftir á, ekki fyrir fram)
    const hafinn = it.o?.date ? new Date(it.o.date) <= new Date() : di <= iso(today);
    if (!hafinn) return `<!--${rk(kl)}--><div class="ny-tmr ny-tmr-fram"><span class="ny-kl">${E(kl)}</span><span class="ny-tmr-t"><b>${E(it.title || "Fundur")}</b><small><i class="ny-dot" style="--c:var(--ny-k-fund)"></i>Fundur úr dagatali · á dagskrá</small></span><span class="ny-tmr-h"></span></div>`;
    return `<!--${rk(kl)}--><div class="ny-tmr ny-tmr-sug"><span class="ny-kl">${E(kl)}</span><span class="ny-tmr-t"><b>${E(it.title || "Fundur")}</b><small><i class="ny-dot" style="--c:var(--ny-k-fund)"></i>Fundur úr dagatali · ekki skráður</small></span>
      <span class="ny-tmr-h"><button type="button" class="ro-btn" data-ro-t="skra" data-d="${E(di)}" data-p="${E(pid)}" data-desc="${E(it.title || "")}"${it.o?.date && it.o?.end ? ` data-fra="${E(A().HM(it.o.date))}" data-til="${E(A().HM(it.o.end))}"` : ""} aria-label="Skrá ${H(h)} klst. – ${E(it.title || "Fundur")}">Skrá ${H(h)} klst.</button></span></div>`;
  }
  function dagspjald(b) {
    const heiti = b.idag ? "Í dag" : DL[b.x.getDay()];
    if (b.helgi && !b.es.length && !b.sug.length) return "";
    if (b.framtid && !b.es.length && !b.sug.length) return "";
    const plus = !b.framtid ? `<button type="button" class="ro-btn ro-t ny-tmplus" data-ro-t="skra" data-d="${E(b.di)}" aria-label="Skrá tíma – ${E(heiti)} ${E(dagur(b.x))}">${PLUS}<span>Skrá</span></button>` : "";
    if (!b.es.length && !b.sug.length && !b.idag) return `<div class="ny-tmd0"><span class="ny-tmd-n">${b.x.getDate()}</span><b>${E(heiti)}</b><span>ekkert skráð</span><span class="ny-sp"></span>${plus}</div>`;
    const rows = [...b.es.map(rod), ...b.sug.map(it => sugRod(it, b.di))].sort((p, q) => p.slice(4, 9).localeCompare(q.slice(4, 9)));
    return `<section class="ro-grp ny-w ny-tmd${b.idag ? " ny-td" : ""}" aria-label="${E(heiti)} ${E(dagur(b.x))}"><div class="ny-tmd-h"><span class="ny-tmd-n">${b.x.getDate()}</span><b>${E(heiti)}</b>${b.idag ? `<span>${E(DL[b.x.getDay()].toLowerCase())}</span>` : ""}<span class="ny-sp"></span>${b.tot ? `<span class="ny-tmd-s">${H(b.tot)} klst.</span>` : ""}${plus}</div>
      ${rows.join("") || `<div class="ny-tmr-0">Ekkert skráð enn í dag</div>`}</section>`;
  }
  function eftirVerkefnum(g) {
    const L = [...g.verk].filter(([, h]) => h > 0).sort((a, b) => b[1] - a[1]);
    const mx = Math.max(1, ...L.map(x => x[1]));
    const afrita = tr(() => MCP, null) && window.UI1V ? `<button type="button" class="ro-btn ro-t ny-lnk" data-act="u1cpw:${E(iso(g.a))}">Afrita síðustu viku</button>` : "";
    return `<div class="ro-grp ny-w ny-tmv"><div class="ny-wh"><b>Vikan eftir verkefnum</b><span>${H(g.wTot)} klst.</span></div>
      ${L.map(([k, h]) => { const p = k ? tr(() => findProj(k), null) : null, c = flokkLitur(p) || "var(--ny-k-gr)";
        return `<div class="ny-tmv-r"${p ? " " + tr(() => tapAttr("verk", p.id), "") : ""}><span class="ny-tmv-t"><i class="ny-dot" style="--c:${E(c)}"></i><b>${E(p ? [p.nr, p.stutt || p.nafn].filter(Boolean).join(" ") : "Án verkefnis")}</b><span>${H(h)} klst.</span></span>
          <span class="ny-tmv-b"><i style="width:${Math.round(h / mx * 100)}%;--c:${E(c)}"></i></span></div>`; }).join("") || `<div class="ny-wsub">Ekkert skráð í vikunni.</div>`}
      ${afrita ? `<div class="ny-tmv-f">${afrita}</div>` : ""}</div>`;
  }

  /* ---------- Vikan mín ---------- */
  function vikanMin() {
    const api = A(), g = gogn(), e = g.days[6], wk0 = api.st.wk === 0;
    const undir = [`Vika ${api.vikuNr(g.a)} · ${g.a.getDate()}.${g.a.getMonth() !== e.getMonth() ? " " + MN[g.a.getMonth()] : ""}–${e.getDate()}. ${MN[e.getMonth()]}`,
      g.nSug ? `${g.nSug} ${g.nSug === 1 ? "fundur bíður" : "fundir bíða"} skráningar` : ""].filter(Boolean).join(" · ");
    const nav = `<span class="ny-nav"><button type="button" class="ro-btn ny-ic" data-ro-t="wk:-1" aria-label="Fyrri vika">${CHL}</button><button type="button" class="ro-btn" data-ro-t="wk:0"${wk0 ? ' aria-pressed="true"' : ""}>Þessi vika</button><button type="button" class="ro-btn ny-ic" data-ro-t="wk:1" aria-label="Næsta vika">${CHR}</button></span>`;
    const bell = simiNu() ? document.querySelector("#view .smbell")?.outerHTML || "" : "";
    const dagar = g.D.map(dagspjald).filter(Boolean);
    return `<div class="ro-skjar ny-tm">
      <div class="ny-hd ny-tm-hd"><div><h1 class="ny-h1">Tímar</h1><p>${E(undir)}</p></div><span class="ny-sp"></span>
        ${simiNu() ? "" : flipar("timar") + nav}${bell}<button type="button" class="ro-btn ro-p ny-tmskra" data-ro-t="skra" aria-label="Skrá tíma">+ Skrá tíma</button>${simiNu() ? "" : hug()}</div>
      ${simiNu() ? `<div class="ny-tm-sr">${flipar("timar")}${nav}</div>` : ""}
      <div class="ny-bun" style="--n:3">${wVikan(g)}${wIdag(g)}${wManudur(g)}</div>
      <div class="ny-tm-g"><div class="ny-tm-dagar">${dagar.join("") || `<div class="ro-grp ny-w"><div class="ro-empty"><b>Ekkert skráð</b>Tímar sem þú skráir birtast hér, flokkaðir eftir dögum.</div></div>`}</div>
        ${eftirVerkefnum(g)}</div>
    </div>`;
  }
  const fyrri = window.roSkjair?.timar;
  if (fyrri) {
    const timar = () => N3() && A() ? vikanMin() : fyrri();
    window.roSkjair = Object.assign(window.roSkjair || {}, { timar });
  }

  /* ---------- Viðvera og Skýrslur: eldri skjáir í nýja hausnum og glugganum ---------- */
  function haus(v, virkur, undir, aukalega) {
    const gamli = v.querySelector(":scope > .uhead"); if (!gamli || v.querySelector(":scope > .ny-tm-hd")) return;
    gamli.classList.add("ny-tm-gamli");
    gamli.insertAdjacentHTML("beforebegin", `<div class="ny-hd ny-tm-hd"><div><h1 class="ny-h1">Tímar</h1><p>${E(undir)}</p></div><span class="ny-sp"></span>${simiNu() ? "" : flipar(virkur)}${aukalega || ""}${simiNu() ? "" : hug()}</div>${simiNu() ? `<div class="ny-tm-sr">${flipar(virkur)}</div>` : ""}`);
  }
  function vidvera(v) {
    if (!N3() || !v.querySelector(".vvhead")) return;
    const inni = v.querySelector(".vvnow .uhch .m")?.textContent || "";
    haus(v, "vidvera", "Viðvera" + (inni ? " · " + inni + " inni núna" : ""));
    // Aukahnappar í „Fleira“ (sömu data-act); stimpilklukkan og tímabilið halda sér
    const L = v.querySelector(".vvhead .links"); if (!L || L.dataset.ny) return; L.dataset.ny = "1";
    const adal = [...L.querySelectorAll("[data-act='vidv:inn'],[data-act='vidv:ut']")], aukar = [...L.children].filter(b => !adal.includes(b));
    if (aukar.length > 1) {
      const m = document.createElement("details"); m.className = "ny-fleira";
      m.innerHTML = `<summary class="ro-btn">Fleira ${IC('<path d="M6 9l6 6 6-6"/>', 14)}</summary><div class="ny-fleira-m" role="menu"></div>`;
      aukar.forEach(b => { b.className = "ny-fleira-i"; b.setAttribute("role", "menuitem"); m.lastElementChild.append(b); });
      L.prepend(m);
    }
    adal.forEach(b => { b.className = "ro-btn"; L.append(b); });
  }
  document.addEventListener("click", e => { document.querySelectorAll("details.ny-fleira[open]").forEach(m => { if (!m.contains(e.target) || e.target.closest(".ny-fleira-i")) m.removeAttribute("open"); }); });

  const SKYR = [["tskyr", "Skýrslur"], ["tfaer", "Færslur"], ["timyf", "Yfirlit tíma"]];
  function skyrslur(v) {
    if (!N3()) return;
    let t = ""; try { t = tab; } catch (e) { return; }
    const per = v.querySelector(":scope > .uhead .uhr select");
    const perTxt = per ? per.options[per.selectedIndex]?.text || "" : "";
    haus(v, t, (SKYR.find(x => x[0] === t)?.[1] || "Skýrslur") + (perTxt ? " · " + perTxt : ""), per && !simiNu() ? `<span class="ny-tm-per"></span>` : "");
    const slot = v.querySelector(".ny-tm-per"); if (per && slot) slot.append(per.closest("label") || per);
    v.querySelector(".ro-tundir")?.remove();
    // Hliðarspjald: skýrslurnar (úr .utiles) og undirsýnirnar Færslur og Yfirlit tíma
    if (simiNu() || v.querySelector(":scope > .ny-tm-sk")) return;
    const sec = tr(() => secOf("timar"), null), vis = sec ? sec.tabs.filter(x => !x[2]).map(x => x[0]) : [];
    const tiles = [...v.querySelectorAll(":scope > .utiles > .utile")];
    const rep = tiles.map(b => `<button type="button" class="ny-dgp-n" data-act="${E(b.dataset.act)}"${t === "tskyr" && b.classList.contains("on") ? ' aria-current="page"' : ""}><span>${E(b.querySelector("b")?.textContent || "")}</span></button>`).join("");
    const und = SKYR.slice(1).filter(([k]) => vis.includes(k)).map(([k, l]) => `<button type="button" class="ny-dgp-n" data-act="tab:${k}"${k === t ? ' aria-current="page"' : ""}><span>${E(l)}</span></button>`).join("");
    const hd = v.querySelector(":scope > .ny-tm-hd"), sr = v.querySelector(":scope > .ny-tm-sr");
    const box = document.createElement("div"); box.className = "ny-tm-sk";
    box.innerHTML = `<aside class="ny-dgp" aria-label="Skýrslur"><div class="ny-dgp-t">Skýrslur</div>${rep || (vis.includes("tskyr") ? `<button type="button" class="ny-dgp-n" data-act="tab:tskyr"><span>Allar skýrslur</span></button>` : "")}${und ? `<div class="ny-dgp-h">Gögn</div>${und}` : ""}</aside><section class="ny-tm-skm"></section>`;
    const main = box.lastElementChild;
    [...v.children].filter(c => c !== hd && c !== sr && !c.classList.contains("ny-tm-gamli")).forEach(c => main.append(c));
    v.append(box);
    main.prepend(hd); if (sr) main.insertBefore(sr, hd.nextSibling);
    main.querySelector(":scope > .utiles")?.classList.add("ny-fela-t");
  }
  const kedja = (k, f) => { const g = window.roEldri?.[k]; window.roEldri = Object.assign(window.roEldri || {}, { [k]: (v, det) => { if (g) tr(() => g(v, det), 0); f(v); } }); };
  kedja("vidvera", vidvera);
  SKYR.forEach(([k]) => kedja(k, skyrslur));
})();
