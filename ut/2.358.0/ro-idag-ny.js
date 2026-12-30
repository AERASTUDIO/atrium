/* Nýtt útlit – Í dag (umferð 2, Dagur 8.12.2026 kl. 23:30: „byrjum að vinna með þetta“).
   Teiknar Í dag eftir tillögunni (https://claude.ai/artifact/5txTVAuQS2RVJtbzc321HQ) þegar html hefur .n3 (dev):
     kveðja · búnaður (Næst · Vikan þín með súlum · Pantanir í dag) · Bíður mín (Allt / Pantanir / Verk) og Dagskrá · Verkefni í gangi.
   Sömu gögn og áður: window.__roBM (Bíður mín) og window.__roDag (dagskrá) úr ui1-skjair.js, faerslur() (tímar),
   salaAPI.PN() (pantanir) og verkefni().filter(iGangi). Engu breytt í gögnum. ro-idag.js kallar á window.roIdagNy().
   Einingar sem notandinn hefur kveikt á í Sérsníða og eru ekki hluti af tillögunni (t.d. Pakka, Samantekt) birtast fyrir neðan. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DL = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];
  const MNL = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
  const DS = ["Mán", "Þri", "Mið", "Fim", "Fös"];
  const MNS = ["jan.", "feb.", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "sept.", "okt.", "nóv.", "des."];
  const H = n => tr(() => num(Math.round((+n || 0) * 10) / 10), String(Math.round((+n || 0) * 10) / 10).replace(".", ","));
  const nuStr = () => { const n = new Date(); return String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0"); };
  const iso = x => tr(() => isoDay(x), "");
  const ARR = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
  const IC_HUG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/></svg>';
  const CHEV = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  // Hluti línu í Bíður mín (sama lykill og stikan, data-ro-k) – ræður lit punktsins og síunni
  const HLUTI = { pantanir: "pantanir", ltilbod: "tilbod", trk: "fjarmal", verk: "verkefni", dagatal: "dagatal", lvorur: "bunadur", postur: "postur", hfrag: "heim" };
  const OPNA = { verk: "verkefni", er: "postur", reikn: "fjarmal", rkamin: "fjarmal", tbaftur: "pantanir", tb: "pantanir", verkst: "verkefni", vara: "bunadur", fund: "dagatal" };
  const hluti = at => { at = String(at || ""); const m = at.match(/u1(?:go|kpf):([a-z]+)/) || at.match(/tab:([a-z]+)/), o = (at.match(/data-(?:open|act)="([a-z]+)/) || [])[1]; return HLUTI[m && m[1]] || OPNA[o] || ""; };
  // Litur atriðis í dagskrá: fundir bláir, pantanir grænar, annað hlutlaust (sama palletta og dagatalið)
  const dagLitur = a => /^fund:/.test(a.open || "") || /fund/i.test(a.kind || "") ? "var(--ny-k-fund)" : /^tb:/.test(a.open || "") || /pönt/i.test(a.kind || "") ? "var(--ny-k-pn)" : "var(--ny-k-gr)";

  /* ---------- Búnaður ---------- */
  // Fyrsta atriði á dagskrá eftir daginn í dag (sömu reglur og Dagskrá dagsins í ui1-skjair.js: fundir/skil/viðburðir + afhendingar og skil pantana notandans)
  function dagaAtridi(fra, til) {
    const hm = w => { const m = String(w || "").match(/T(\d\d:\d\d)/) || String(w || "").match(/^(\d\d:\d\d)/); return m ? m[1] : ""; };
    let cal = new Map(); try { cal = calItems(); } catch (e) {}
    const PN = tr(() => (window.salaAPI?.PN?.() || []).filter(P => !window.tbMine || tbMine(P)), []);
    for (let i = fra; i <= til; i++) {
      const x = new Date(today); x.setDate(x.getDate() + i); const t = iso(x), ag = [];
      (cal.get(t) || []).filter(c => !c.span && !c.done).forEach(c => ag.push({ time: hm(c.when), title: c.title || "", sub: c.nr || "", kind: c.kind || "", open: c.open }));
      PN.forEach(P => { const fra = String(P.fra || "").slice(0, 10), til = String(P.til || "").slice(0, 10), who = P.tengilidur || P.vidskiptavinur || "";
        if (fra === t && ["Ný", "Staðfest"].includes(P.stada)) ag.push({ time: hm(P.fra), title: [P.nr, P.heiti].filter(Boolean).join(" "), sub: who, kind: "Afhending", open: "tb:" + P.id });
        if (P.stada === "Afhent" && til === t) ag.push({ time: hm(P.til), title: [P.nr, P.heiti].filter(Boolean).join(" "), sub: who, kind: "Skil pöntunar", open: "tb:" + P.id }); });
      if (!ag.length) continue;
      ag.sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
      return { ag, dagur: i === 1 ? "Á morgun" : DL[x.getDay()] };
    }
    return null;
  }
  const fyrstaFramundan = () => { const d = dagaAtridi(1, 7); return d ? { ...d.ag[0], dagur: d.dagur } : null; };
  // Meginmál Næst (útlitsrýni 12.12.2026, atriði 8): með tíma er tíminn stóra talan og heitið undir; án tíma er heitið sjálft
  // fyrirsögnin (22 px) og tegund/viðskiptavinur undir – dagurinn stendur í haus spjaldsins, ekki tvisvar.
  const naestMeg = a => a.time
    ? `<div class="ny-big">${E(a.time)}</div><div class="ny-wsub"><i class="ny-dot" style="--c:${dagLitur(a)}"></i><b>${E(a.title)}</b>${a.sub ? ` <span>${E(a.sub)}</span>` : ""}</div>`
    : `<div class="ny-big ny-txt">${E(a.title)}</div><div class="ny-wsub"><i class="ny-dot" style="--c:${dagLitur(a)}"></i><span>${E([a.kind, a.sub].filter(Boolean).join(" · "))}</span></div>`;
  // K: hvaða spjöld hafa ekkert að segja í þessari teikningu (naest, pant, dag) – í tveggja dálka uppröðun verða þau að einni hljóðri línu
  const K = {};
  function naest() {
    const nu = nuStr(), ag = window.__roDag || [];
    const n = ag.find(a => a.time && a.time >= nu && !a.past) || ag.find(a => !a.time && !a.past);
    if (!n) {
      // Dagskrá dagsins búin (9.12.2026): sýna fyrsta atriði næstu daga (allt að viku fram) í stað tóms reits
      const f = tr(() => fyrstaFramundan(), null);
      if (!f) K.naest = 1;
      if (!f) return `<div class="ro-grp ny-w"><div class="ny-wh"><b>Næst</b></div><div class="ny-big ny-tom">–</div><div class="ny-wsub">Ekkert á dagskrá næstu daga</div></div>`;
      return `<div class="ro-grp ny-w"${f.open ? ` data-open="${E(f.open)}" role="button" tabindex="0"` : ""}><div class="ny-wh"><b>Næst</b><span>${E(f.dagur)}</span></div>
      ${naestMeg(f)}</div>`;
    }
    let eftir = "";
    if (n.time) { const [h, m] = n.time.split(":").map(Number), d = new Date(), mn = h * 60 + m - (d.getHours() * 60 + d.getMinutes()); eftir = mn <= 0 ? "núna" : mn < 60 ? `eftir ${mn} mín.` : `eftir ${Math.floor(mn / 60)} klst.${mn % 60 ? " " + (mn % 60) + " mín." : ""}`; }
    return `<div class="ro-grp ny-w"${n.open ? ` data-open="${E(n.open)}" role="button" tabindex="0"` : ""}><div class="ny-wh"><b>Næst</b><span>${E(eftir || (n.time ? n.kind : "Í dag") || "")}</span></div>
      ${naestMeg(n)}</div>`;
  }
  function vikan() {
    if (!tr(() => ON("timar"), false)) return "";
    const me = ME(), a = mondayOf(today), g = +tr(() => vikumarkOf(me), 0) || +tr(() => CFG().vikumark, 0) || 40, k = tr(() => klukka(), null);
    const mine = tr(() => faerslur(), []).filter(e => (e.starfsmadur || me) === me && !e.live);
    const dagar = DS.map((_, i) => { const x = new Date(a); x.setDate(x.getDate() + i); const s = iso(x); return mine.filter(e => e.date === s).reduce((t, e) => t + (+e.timar || 0), 0); });
    const ti = (today.getDay() + 6) % 7;   // lifandi klukka telst í vikutölunni (hér fyrir neðan), ekki í súlunni
    const wk = dagar.reduce((s, x) => s + x, 0) + (k && window.liveWeekH ? tr(() => liveWeekH(k.start), 0) : 0);
    const dm = g / 5;   // dagsmark: súlan sýnir hlutfall af því (útlitsrýni 12.12.2026, atriði 7) – áður hlutfall af hæsta degi vikunnar
    const pc = h => Math.max(0, Math.min(100, Math.round(h / dm * 100)));
    const aAaetlun = wk >= g * Math.min(1, (ti + 1) / 5) * 0.8;
    return `<div class="ro-grp ny-w" data-ro-tab="timar" role="button" tabindex="0"><div class="ny-wh"><b>Vikan þín</b>${ti < 5 ? `<span class="ny-chip${aAaetlun ? " ny-upp" : ""}">${aAaetlun ? ARR + "á áætlun" : "undir áætlun"}</span>` : ""}</div>
      <div class="ny-big">${H(wk)}<small>/ ${H(g)} klst.</small></div>
      <div class="ny-bars" aria-hidden="true">${dagar.map((h, i) => `<i class="${i < ti ? "ny-on" : i === ti ? "ny-on ny-nu-d" : ""}" style="height:${Math.max(6, pc(h))}%;--h:${pc(h)}%"></i>`).join("")}</div>
      <div class="ny-bl" aria-hidden="true">${DS.map((d, i) => `<span${i === ti ? ' class="ny-nu-l"' : ""}>${d}</span>`).join("")}</div></div>`;
  }
  // Pantanir (Dagur 14.12.2026, kostur B): spjaldið á við Leigu OG Sölu. Fremst eru nýjar pantanir sem bíða staðfestingar, svo út og inn í dag.
  // Þar sem hvorki Leiga né Sala er virk sýnir þriðja sætið Óreikningsfært hjá þeim sem hefur þá línu í Bíður mín (admin), annars ekkert.
  function pantanir(breitt) {
    if (!tr(() => ON("leiga") || ON("sala"), false)) return oreikn();
    const PN = tr(() => window.salaAPI?.PN?.() || null, null); if (!PN) return oreikn();
    const d = iso(today), opin = P => !/afhent|lokið|afpönt|hafnað/i.test(P.stada || "");
    const ny = PN.filter(P => P.stada === "Ný"), ut = PN.filter(P => String(P.fra || "").slice(0, 10) === d && opin(P)), inn = PN.filter(P => String(P.til || "").slice(0, 10) === d && String(P.fra || "").slice(0, 10) !== d && /afhent/i.test(P.stada || ""));
    const nofn = [...ut, ...inn].slice(0, 3).map(P => P.heiti || P.vidskiptavinur || P.nr).filter(Boolean);
    if (!ny.length && !ut.length && !inn.length) K.pant = 1;
    const t = (n, l) => `<span${n ? "" : ' class="ny-nll"'}>${n}<small>${l}</small></span>`;
    return `<div class="ro-grp ny-w ny-pnk" data-ro-tab="pantanir" role="button" tabindex="0"><div class="ny-wh"><b>Pantanir</b></div>
      <div class="ny-big">${t(ny.length, ny.length === 1 ? "ný" : "nýjar")}<span class="ny-sp"></span>${t(ut.length, breitt ? "út í dag" : "út")}<span class="ny-sp"></span>${t(inn.length, breitt ? "inn í dag" : "inn")}</div>
      ${breitt ? "" : `<div class="ny-wsub ny-mute">${nofn.length ? "í dag: " + nofn.map(E).join(" · ") : "engar afhendingar eða skil í dag"}</div>`}</div>`;
  }
  function oreikn() {
    const it = (window.__roBM || []).find(x => /data-act="u1kpf:trk:oreikn"/.test(x.at || "")); if (!it) return "";
    const m = String(it.title || "").split(" · ");
    return `<div class="ro-grp ny-w" ${it.at}><div class="ny-wh"><b>${E(m[0] || "Óreikningsfært")}</b><span>án VSK</span></div>
      <div class="ny-big ny-txt">${E(m[1] || "")}</div><div class="ny-wsub ny-mute">${E(String(it.sub || "").replace(/ · án VSK$/, ""))}</div></div>`;
  }

  /* ---------- Erindi: eigin rönd undir lykilspjöldunum (Dagur 14.12.2026: „Erindi þurfa að hafa mikið presence, þar er fyrsta snerting við kúnnann“) ----------
     Allt að þrjú opin erindi: ósvöruð (Nýtt) fremst og elsta fyrst, svo þau sem eru í vinnslu. Röndin hverfur þegar ekkert er opið.
     Hver sér hvað er óbreytt frá Bíður mín: admin sér öll, aðrir sín eigin (abyrgd) – óúthlutuð sér aðeins admin (Dagur 7.12). */
  const ER_UPP = { postur: "Tölvupóstur", simi: "Sími", stadur: "Á staðnum", vefur: "Vefsíða", messenger: "Messenger", annad: "Annað" };
  const ER_IC = { postur: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>', simi: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
    vefur: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>', annad: '<path d="M4 6.5h16v9.5H9.5L5 19.5V16H4z"/>' };
  const erBid = x => { const t = new Date(x.barst || x.sidast || 0).getTime(); if (!t) return ""; const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? m + " mín." : m < 1440 ? Math.round(m / 60) + " klst." : Math.round(m / 1440) + " d."; };
  function erindiOpin() {
    if (!tr(() => ON("erindi"), false)) return [];
    const me = tr(() => ME(), ""), adm = tr(() => window.USER?.hlutverk === "admin", false);
    return tr(() => S.erindi || [], []).filter(x => !x.sia && x.stada !== "Lokið" && (adm || (x.abyrgd && x.abyrgd === me)))
      .sort((a, b) => (a.stada === "Nýtt" ? 0 : 1) - (b.stada === "Nýtt" ? 0 : 1) || String(a.barst || "").localeCompare(String(b.barst || "")));
  }
  function erindiRond() {
    const L = erindiOpin(); if (!L.length) return "";
    const ny = L.filter(x => x.stada === "Nýtt"), hver = x => x.fra?.nafn || x.vidskiptavinur || x.fra?.netfang || x.fra?.simi || "Óþekktur";
    const adm = tr(() => window.USER?.hlutverk === "admin", false), ST = adm ? tr(() => STARFS().filter(p => p.sk), []) : [];
    const opna = x => `data-open="er:${E(x.id)}" role="button" tabindex="0"`;
    // Admin úthlutar beint af spjaldinu (Dagur 14.12.2026: „admin þarf að geta úthlutað erindum“) – sama aðgerð og í erindinu sjálfu (eri:ab)
    const uth = x => adm && ST.length ? `<select class="ny-eru${x.abyrgd ? "" : " ny-eru0"}" data-ny-erab="${E(x.id)}" aria-label="Úthluta erindi frá ${E(hver(x))}"><option value=""${x.abyrgd ? "" : " selected"}>${x.abyrgd ? "Óúthlutað" : "Úthluta"}</option>${ST.map(p => `<option value="${E(p.sk)}"${x.abyrgd === p.sk ? " selected" : ""}>${E(p.nafn || p.sk)}</option>`).join("")}</select>` : "";
    const spj = x => { const n = x.stada === "Nýtt", har = x.flokkun?.forgangur === "Hár", b = erBid(x);
      return `<div class="ny-erk${n ? "" : " ny-eriv"}"><div class="ny-erm" ${opna(x)}>
        <small><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ER_IC[x.uppruni] || ER_IC.annad}</svg>${E([ER_UPP[x.uppruni] || "", n ? (b ? "beið í " + b : "") : x.stada, adm ? "" : x.abyrgd].filter(Boolean).join(" · "))}${har ? `<em class="ny-seint">Áríðandi</em>` : ""}</small>
        <b>${E(hver(x))}</b><p>${E(x.flokkun?.samantekt || x.efni || String(x.texti || "").slice(0, 140))}</p></div>
        <div class="ny-erf"><span class="ny-ert">${E(x.flokkun?.tegund || "Erindi")}</span><span class="ny-sp"></span>${uth(x)}<button type="button" class="ny-erh${n ? "" : " ny-erh2"}" data-open="er:${E(x.id)}">${n ? "Svara" : "Opna"}</button></div></div>`; };
    return `<div class="ro-grp ny-w ny-erb"><div class="ny-wh"><b>Erindi</b>${ny.length ? `<span class="ny-cnt">${ny.length} ${ny.length === 1 ? "nýtt" : "ný"}</span>` : ""}<span class="ny-sp"></span><button type="button" class="ro-btn ro-t ny-lnk" data-act="tab:erindi">Öll erindi${L.length > 3 ? " · " + L.length : ""}</button></div>
      <div class="ny-erg" style="--n:${Math.min(3, L.length)}">${L.slice(0, 3).map(spj).join("")}</div></div>`;
  }

  /* Tveggja dálka uppröðun (Dagur 14.12.2026, „brjóta skjáinn upp“, kostur B): elsta ósvaraða erindið stórt, næstu þrjú sem línur.
     Sömu gögn, sama röð og sömu aðgerðir og í röndinni; ekkert ytra spjald svo erindið standi sjálft á bakgrunninum. */
  function erindiStort() {
    const L = erindiOpin(); if (!L.length) return "";
    const ny = L.filter(x => x.stada === "Nýtt"), hver = x => x.fra?.nafn || x.vidskiptavinur || x.fra?.netfang || x.fra?.simi || "Óþekktur";
    const adm = tr(() => window.USER?.hlutverk === "admin", false), ST = adm ? tr(() => STARFS().filter(p => p.sk), []) : [];
    const efni = x => x.flokkun?.samantekt || x.efni || String(x.texti || "").slice(0, 140);
    const a = L[0], n = a.stada === "Nýtt", b = erBid(a), har = a.flokkun?.forgangur === "Hár", R = L.slice(1, 4);
    const uth = adm && ST.length ? `<select class="ny-eru${a.abyrgd ? "" : " ny-eru0"}" data-ny-erab="${E(a.id)}" aria-label="Úthluta erindi frá ${E(hver(a))}"><option value=""${a.abyrgd ? "" : " selected"}>${a.abyrgd ? "Óúthlutað" : "Úthluta"}</option>${ST.map(p => `<option value="${E(p.sk)}"${a.abyrgd === p.sk ? " selected" : ""}>${E(p.nafn || p.sk)}</option>`).join("")}</select>` : "";
    return `<section class="ny-erst" aria-label="Erindi"><div class="ny-wh ny-ershd"><b>Erindi</b>${ny.length ? `<span class="ny-cnt">${ny.length} ${ny.length === 1 ? "nýtt" : "ný"}</span>` : ""}<span class="ny-sp"></span><button type="button" class="ro-btn ro-t ny-lnk" data-act="tab:erindi">Öll erindi${L.length > 1 ? " · " + L.length : ""}</button></div>
      <div class="ny-erl${R.length ? "" : " ny-erl1"}"><div class="ny-erk ny-erst1${n ? "" : " ny-eriv"}"><div class="ny-erm" data-open="er:${E(a.id)}" role="button" tabindex="0">
          <small><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ER_IC[a.uppruni] || ER_IC.annad}</svg>${E([ER_UPP[a.uppruni] || "", n ? (b ? "beið í " + b : "") : a.stada, adm ? "" : a.abyrgd].filter(Boolean).join(" · "))}${har ? `<em class="ny-seint">Áríðandi</em>` : ""}</small>
          <b>${E(hver(a))}</b><p>${E(efni(a))}</p></div>
          <div class="ny-erf"><span class="ny-ert">${E(a.flokkun?.tegund || "Erindi")}</span><span class="ny-sp"></span>${uth}<button type="button" class="ny-erh${n ? "" : " ny-erh2"}" data-open="er:${E(a.id)}">${n ? "Svara" : "Opna"}</button></div></div>
        ${R.length ? `<div class="ny-errs">${R.map(x => `<div class="ny-err" data-open="er:${E(x.id)}" role="button" tabindex="0"><i class="ny-dot" style="--c:${x.stada === "Nýtt" ? "var(--ny-warn)" : "var(--ny-k-gr)"}"></i><span><b>${E(hver(x))}</b><small>${E(efni(x))}</small></span><em${x.flokkun?.forgangur === "Hár" ? ' class="ny-seint"' : ""}>${E(x.stada === "Nýtt" ? erBid(x) : x.stada)}</em></div>`).join("")}</div>` : ""}</div></section>`;
  }

  document.addEventListener("change", e => { const el = e.target.closest?.("select[data-ny-erab]"); if (!el) return;
    Promise.resolve(tr(() => ACT_EXT.eri("eri", ["ab", el.dataset.nyErab, el.value], el), null)).then(() => { tr(() => toast(el.value ? "Erindi úthlutað" : "Úthlutun fjarlægð"), 0); tr(() => render(), 0); }); });

  /* ---------- Bíður mín: síur Allt · Pantanir · Verk ---------- */
  const BM_MAX = 5;
  // Dagur línunnar (Dagur 9.12: dagur hægra megin í stað aðgerðar): gjalddagi reiknings, afhending/skil pöntunar, skiladagur verkefnis
  const SKST = ["Sun", "Mán", "Þri", "Mið", "Fim", "Fös", "Lau"];
  function dagurLinu(at) {
    at = String(at || ""); let m, x = "";
    if ((m = at.match(/reikn:([\w-]+)/))) x = tr(() => (S.reikningar || []).find(r => r.id === m[1])?.gjalddagi, "");
    else if ((m = at.match(/tb:([\w-]+)/))) x = tr(() => { const P = salaAPI.PN().find(p => p.id === m[1]); return P && (/afhent/i.test(P.stada || "") ? P.til : P.fra); }, "");
    else if ((m = at.match(/verk:([\w-]+)"?$/) || at.match(/verk:verk:([\w-]+)/))) x = tr(() => verkefni().find(p => p.id === m[1])?.skiladagur, "");
    x = String(x || "").slice(0, 10); if (!/^\d{4}-\d\d-\d\d$/.test(x)) return null;
    const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate()), d = new Date(x + "T00:00:00"), n = Math.round((d - t0) / 864e5);
    return n < 0 ? { l: "Seint", w: 1 } : n === 0 ? { l: "Í dag", w: 1 } : n === 1 ? { l: "Á morgun" } : n < 7 ? { l: SKST[d.getDay()] } : { l: d.getDate() + ". " + MNS[d.getMonth()] };
  }
  /* Ein sía fyrir Bíður mín (Dagur 23.12.2026, atriði 6): spjaldið, talan á Í dag-flipanum (bmCount) og listinn á bak við
     „N í viðbót“ (hfrag) nota allir window.bmSia, svo talan er sú sama á öllum þremur stöðum. Reglan sjálf er óbreytt frá 7.12:
     erindi eru í röndinni fyrir ofan, viðvaranir á Verkefnum, samantektir fjármála á Reikningum, lager á Vörulista og
     óúthlutað sér aðeins admin. Les hráu reitina (k, open, act, title, sub) sem bæði oklItems() og __roBM bera. */
  function bmSia(it) {
    if (!it) return false;
    const o = String(it.open || ""), a = String(it.act || "");
    if (/^er:/.test(o) && tr(() => erindiOpin().length > 0, false)) return false;
    if (it.k === "Viðvörun" || it.k === "Lager") return false;
    if (/komið yfir áætlun|stefnir í [\d,]+ ?% af áætlun/.test(it.title || "")) return false;
    if (/^oreikn:/.test(o) || a === "u1go:trk:") return false;
    if (!tr(() => window.USER?.hlutverk === "admin", false) && /óúthlutað/.test(it.sub || "")) return false;
    return true;
  }
  window.bmSia = bmSia;
  let bmF = "";   // valin sía í Bíður mín; geymd svo hún haldist þegar skjárinn teiknast aftur (23.12.2026)
  function bidur() {
    const L = [], sj = new Map();
    (window.__roBM || []).forEach(it => { const k = it.at, f = k && sj.get(k); if (!f) { const c = Object.assign({}, it); L.push(c); if (k) sj.set(k, c); return; } f.sub = [f.sub, it.sub].filter(Boolean).join(" · "); f.late = f.late || it.late; });
    // Aðeins það sem ég þarf að gera (Dagur 7.12): viðvaranir eiga heima á Verkefnum, samantektir fjármála á Reikningum, lager á Vörulista;
    // óúthlutuð erindi sér aðeins admin. Gildir aðeins í nýja útlitinu (talan í stikunni, bmCount, er óbreytt).
    const rows = L.filter(bmSia).map(it => Object.assign(it, { h: hluti(it.at) }));
    const nP = rows.filter(r => r.h === "pantanir").length, nV = rows.filter(r => r.h === "verkefni").length;
    // Erindi (útlitsrýni 12.12.2026, atriði 9): „Sendandi · efni“ var allt í titlinum og línan varð 2–3 hæðir. Nú er sendandinn titill
    // og efnið ein lína undir (klippt; allt efnið sést þegar erindið er opnað og í title).
    const erindi = it => { const t = String(it.title || ""), i = t.indexOf(" · "); if (!/data-open="er:/.test(it.at || "") || i < 1) return null;
      return { b: t.slice(0, i), s: [String(it.sub || "").split(" · ")[0], t.slice(i + 3)].filter(Boolean).join(" · ") }; };
    const row = it => { const er = erindi(it); return `<div class="ro-row ny-bm${er ? " ny-er" : ""}" data-ny-h="${E(it.h)}" ${it.at} role="button" tabindex="0"><i class="ny-dot" data-ro-k="${E(it.h)}"></i>
      <span><b>${E(er ? er.b : it.title)}</b><small${it.late ? ' class="ro-late"' : ""}${er ? ` title="${E(er.s)}"` : ""}>${E(er ? er.s : it.sub || it.tag || "")}</small></span>
      <span class="ny-end">${(() => { const dg = dagurLinu(it.at) || (it.late ? { l: "Seint", w: 1 } : null); return dg ? `<em${dg.w ? ' class="ny-seint"' : ""}>${E(dg.l)}</em>` : ""; })()}${CHEV}</span></div>`; };
    const sia = nP && nV ? `<span class="ny-seg" role="group" aria-label="Sía">${[["", "Allt"], ["pantanir", "Pantanir"], ["verkefni", "Verk"]].map(([f, l]) => `<button type="button" aria-pressed="${f === bmF}" data-ny-f="${f}">${l}</button>`).join("")}</span>` : "";
    if (!sia) bmF = "";
    return `<div class="ro-grp ny-w ny-bmw" data-ny-f="${bmF}"><div class="ny-wh"><b>Bíður mín</b>${rows.length ? `<span class="ny-cnt">${rows.length}</span>` : ""}<span class="ny-sp"></span>${sia}</div>
      <div class="ny-list">${rows.slice(0, BM_MAX).map(row).join("") || `<div class="ro-empty"><b>Ekkert bíður þín</b>Það sem þú þarft að gera birtist hér.</div>`}
      ${rows.length > BM_MAX ? `<div class="ny-meira" data-act="tab:hfrag" role="button" tabindex="0" aria-label="Sjá öll ${rows.length} sem bíða þín">${rows.length - BM_MAX} í viðbót</div>` : ""}</div>
      ${nP && nV ? `<div class="ny-fela">${["pantanir", "verkefni"].map(h => rows.filter(r => r.h === h).slice(0, BM_MAX).map(r => row(r).replace('class="ro-row ny-bm', `class="ro-row ny-bm ny-f-${h}`)).join("")).join("")}</div>` : ""}</div>`;
  }
  // Huginn-hringurinn í haus (og hringurinn í síma) setur bendilinn í stikuna neðst
  document.addEventListener("click", e => { if (!e.target.closest?.("[data-ny-hug], html.n3 .ro-hug-ic")) return; document.querySelector("#rohug input")?.focus(); });
  // Síurnar skipta um sýn án þess að teikna skjáinn aftur
  document.addEventListener("click", e => {
    const b = e.target.closest(".ny-bmw [data-ny-f]"); if (!b || b.classList.contains("ny-bmw")) return;
    const w = b.closest(".ny-bmw"); w.dataset.nyF = bmF = b.dataset.nyF; w.querySelectorAll(".ny-seg button").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
  });

  /* ---------- Dagskrá: tímalína dagsins með núna-línu ---------- */
  function dagskra(naestInni) {
    const ag = window.__roDag || [], nu = nuStr(); let sett = false; const r = [];
    const nst = naestInni ? (ag.find(a => a.time && a.time >= nu && !a.past) || ag.find(a => !a.time && !a.past)) : null;
    const eftir = a => { if (!a.time) return "næst"; const [h, m] = a.time.split(":").map(Number), d = new Date(), mn = h * 60 + m - (d.getHours() * 60 + d.getMinutes()); return mn <= 0 ? "núna" : mn < 60 ? `eftir ${mn} mín.` : `eftir ${Math.floor(mn / 60)} klst.${mn % 60 ? " " + (mn % 60) + " mín." : ""}`; };
    const nuna = `<div class="ny-nu" aria-label="Núna kl. ${E(nu)}"><span>${E(nu)}</span><i></i></div>`;
    ag.forEach(a => {
      if (!sett && a.time && a.time >= nu) { r.push(nuna); sett = true; }
      r.push(`<div class="ny-ag${a.past ? " ny-lidid" : ""}${a === nst ? " ny-nst" : ""}"><span class="ny-kl">${E(a.time || "")}</span><div class="ny-ev" style="--c:${dagLitur(a)}"${a.open ? ` data-open="${E(a.open)}" role="button" tabindex="0"` : ""}><small><i class="ny-dot"></i>${E([a.kind, a.sub].filter(Boolean).join(" · "))}</small><b>${E(a.title)}</b>${a === nst ? `<span class="ny-ef">${E(eftir(a))}</span>` : ""}</div></div>`);
    });
    if (!sett && ag.length) r.push(nuna);
    // Á morgun (útlitsrýni 12.12.2026, atriði 10): þegar fátt er á dagskrá í dag fylla fyrstu atriði morgundagsins spjaldið
    const am = ag.length < 5 ? tr(() => dagaAtridi(1, 1), null) : null;
    if (am) r.push(`<div class="ny-amorgun">Á morgun</div>` + am.ag.slice(0, Math.max(1, 4 - ag.length)).map(a => `<div class="ny-ag"><span class="ny-kl">${E(a.time || "")}</span><div class="ny-ev" style="--c:${dagLitur(a)}"${a.open ? ` data-open="${E(a.open)}" role="button" tabindex="0"` : ""}><small><i class="ny-dot"></i>${E([a.kind, a.sub].filter(Boolean).join(" · "))}</small><b>${E(a.title)}</b></div></div>`).join(""));
    if (!r.length) K.dag = 1;
    return `<div class="ro-grp ny-w"><div class="ny-wh"><b>Dagskrá</b><span class="ny-sp"></span><button type="button" class="ro-btn ro-t ny-lnk" data-ro-tab="dagatal" >Opna dagatal</button></div>
      ${r.join("") || `<div class="ro-empty"><b>Ekkert á dagskrá</b>Fundir, afhendingar og skil dagsins birtast hér.</div>`}</div>`;
  }

  /* ---------- Verkefni í gangi: framvinda tíma á móti áætlun ---------- */
  function verkefniIGangi() {
    if (!tr(() => ON("verk"), true)) return "";
    const me = ME(), ps = tr(() => verkefni().filter(iGangi), []); if (!ps.length) return "";
    const mine = ps.filter(p => (p.starfsmenn || []).includes(me)), L = (mine.length ? mine : ps).slice().sort((a, b) => String(a.skiladagur || "9").localeCompare(String(b.skiladagur || "9"))).slice(0, 3);
    const nA = L.filter(p => !(+p.aklst) || (+p.timar || 0) <= +p.aklst).length;
    const av = sk => { const n = tr(() => STARFS().find(x => x.sk === sk)?.nafn, "") || sk; return `<span class="ny-av${sk === me ? " ny-me" : ""}" title="${E(n)}">${E(String(sk).slice(0, 2))}</span>`; };
    return `<div class="ro-grp ny-w ny-pj"><div class="ny-wh"><b>Verkefni í gangi</b><span class="ny-sp"></span><span>${nA} af ${L.length} á áætlun</span><button type="button" class="ro-btn ro-t ny-lnk" data-act="tab:verk">Öll verkefni</button></div>
      <div class="ny-pjg">${L.map(p => { const a = +p.aklst || 0, t = +p.timar || 0, pc = a ? Math.min(100, Math.round(t / a * 100)) : 0, yfir = a && t / a > .8; const rl = tr(() => { const id = window.rlOf && rlOf(p); const r = id && window.RL && RL().find(x => x.id === id); return r && r.litur; }, "");
        return `<div class="ny-p" ${tr(() => tapAttr("verk", p.id), "")}><div class="ny-pt"><i class="ny-dot" style="--c:${E(rl || "var(--ny-k-gr)")}"></i><b>${E(String(p.nafn || p.stutt || "").startsWith(p.nr || "\u0000") ? (p.nafn || p.stutt) : [p.nr, p.nafn || p.stutt].filter(Boolean).join(" "))}</b></div>
          <div class="ny-pb"><i class="${yfir ? "ny-warn" : ""}" style="width:${pc}%"></i></div>
          <div class="ny-pf${yfir ? " ny-warn" : ""}"><span>${a ? `${H(t)} / ${H(a)} klst.` : `${H(t)} klst.`}</span><span class="ny-avs">${(p.starfsmenn || []).slice(0, 3).map(av).join("")}</span></div></div>`; }).join("")}</div></div>`;
  }

  /* ---------- Skjárinn ---------- */
  /* Tölva frá 1280 px: tveir dálkar (Dagur 14.12.2026, kostur B). Vinstra megin vinnan í lesröð (Erindi, Bíður mín, Verkefni),
     hægra megin mælaborðið: Vikan þín sem lykilspjald, svo Næst, Pantanir og Dagskrá. Spjald sem hefur ekkert að segja verður
     hljóð lína í einu spjaldi í stað heils spjalds. Undir 1280 px og í síma er uppröðunin óbreytt. */
  const BREITT = window.matchMedia ? matchMedia("(min-width: 1280px)") : null;
  BREITT?.addEventListener?.("change", () => { if (document.querySelector(".ny-idag")) tr(() => render(), 0); });
  const kyrr = (t, s, at) => `<div class="ny-kyrr"${at || ""}><b>${t}</b><span>${s}</span></div>`;
  function tveirDalkar(eldri) {
    delete K.naest; delete K.pant; delete K.dag;
    const ag0 = window.__roDag || [], nu0 = nuStr(), iDag = !!(ag0.find(a => a.time && a.time >= nu0 && !a.past) || ag0.find(a => !a.time && !a.past));   // næsta atriði er í Dagskrá dagsins
    const nh = naest(), vh = vikan().replace('class="ro-grp ny-w"', 'class="ro-grp ny-w ny-lyk"'), ph = pantanir(1), dh = dagskra(iDag), L = [];
    if (K.naest) L.push(kyrr("Næst", "Ekkert á dagskrá næstu daga"));
    if (K.pant && ph) L.push(kyrr("Pantanir", "Engar nýjar, út eða inn í dag", ' data-ro-tab="pantanir" role="button" tabindex="0"'));
    if (K.dag) L.push(kyrr("Dagskrá", "Ekkert á dagskrá í dag", ' data-ro-tab="dagatal" role="button" tabindex="0"'));
    const hl = L.length ? `<div class="ro-grp ny-w ny-kyrrt">${L.length === 3 ? `<div class="ny-wh"><b>Dagurinn</b><span class="ny-sp"></span><span>í dag</span></div>` : ""}${L.join("")}</div>` : "";
    setTimeout(() => { const h = document.querySelector(".ny-idag .ny-d2h"); if (h) h.classList.toggle("ny-fast", h.offsetHeight < window.innerHeight - 48); }, 0);
    return `<div class="ny-d2"><div class="ny-d2v">${tr(() => erindiStort(), "")}${bidur()}${verkefniIGangi()}${eldri ? `<div class="ro-eldri">${eldri}</div>` : ""}<div class="ro-fsk"></div></div>
        <aside class="ny-d2h" aria-label="Staðan">${vh}${K.naest || iDag ? "" : nh}${K.pant ? "" : ph}${K.dag ? "" : dh}${hl}</aside></div>`;
  }
  window.roIdagNy = function ({ kv, nafn, haus, eldri }) {
    // Listinn á bak við „N í viðbót“ heitir það sama og spjaldið (síminn les heiti flipans úr SECTIONS)
    tr(() => { const t = SECTIONS.find(x => x.tabs.some(y => y[0] === "hfrag")).tabs.find(y => y[0] === "hfrag"); if (t) t[1] = "Bíður mín"; }, 0);
    const breitt = !!BREITT?.matches, bun = breitt ? [] : [naest(), vikan(), pantanir()].filter(Boolean);
    return `<div class="ro-skjar ro-idag-s ny-idag">
      <div class="ny-hd">${nafn ? `<span class="ny-mig" aria-hidden="true">${E(tr(() => STARFS().find(x => x.sk === ME())?.sk, "") || nafn.slice(0, 2).toUpperCase())}</span>` : ""}<div><h1 class="ny-h1"><span class="ny-kv">${E(kv)}${nafn ? ", " : ""}</span>${nafn ? E(nafn) : ""}</h1><p>${E(DL[today.getDay()])} ${today.getDate()}. ${E(MNL[today.getMonth()])}</p></div><span class="ny-sp"></span>
        <div class="ny-nuna">${tr(() => window.roNuna ? roNuna({ idag: 1 }) : "", "")}</div>${haus}${document.getElementById("rohug") ? `<button type="button" class="ny-hug" data-ny-hug aria-label="Spyrja Hugin" title="Huginn">${IC_HUG}</button>` : ""}</div>
      ${breitt ? tveirDalkar(eldri) : `<div class="ny-bun" style="--n:${bun.length}">${bun.join("")}</div>
      ${tr(() => erindiRond(), "")}
      <div class="ny-tveir">${bidur()}${dagskra()}</div>
      ${verkefniIGangi()}
      ${eldri ? `<div class="ro-eldri">${eldri}</div>` : ""}
      <div class="ro-fsk"></div>`}
      <div class="ro-sersn-n"><button type="button" class="ro-btn ro-t" onclick="idagSersnida()">Sérsníða Í dag</button></div>
    </div>`;
  };
})();
