/* Útlit I (2.23.0, ORG.utlit === "I" – fyrst í dev/): dökk vinstri stika með hlutum og undirflipum,
   listi og spjald hlið við hlið á tölvu, sía efst í listum, stækka spjald. Síminn er óbreyttur.
   Áfangi 1: aðeins útlit og leiðsögn – engin ný gögn. */
(function () {
  if (window.ORG?.utlit !== "I" || !window.ORG?.pakkaval) return;
  document.body.classList.add("ui1");
  if (window.ORG?.kerfi) document.body.classList.add("kerfi");
  // Dráttarlína fyrir tölvuapp án titilstiku (window-controls-overlay, 2.51.2)
  if (!document.getElementById("wcodrag")) { const g = document.createElement("div"); g.id = "wcodrag"; g.setAttribute("aria-hidden", "true"); document.body.append(g); }  // hönnunarkerfið (2.49.0, kerfi.css)

  /* ---------- Hlutar og undirflipar ---------- */
  const by = k => SECTIONS_ALL.find(x => x.k === k);
  const H = by("heim"), V = by("verkefni"), T = by("tilbod"), B = by("bunadur"), P = by("pantanir"), TI = by("timar");
  if (H) H.tabs = [["yfirlit", "Í dag"], ["hfrag", "Óklárað", 1], ["hfram", "Framundan", 1], ["hnyl", "Tilkynningar", 1]]; // 2.131.0: Í dag er ein síða
  if (V) V.tabs = V.tabs.map(t => t[0] === "verk" ? ["verk", "Öll verkefni"] : t[0] === "lverk" ? ["lverk", "Leiga"] : t[0] === "sverk" ? ["sverk", "Sala"] : t[0] === "undir" ? ["undir", "Undirverk", 1] : t);
  // 2.113.1: án leigu og sölu (t.d. leiðin Core) heitir hlutinn Þjónusta – hann geymir aðeins þjónustuliði tilboða
  if (B) { const l0 = B.l; Object.defineProperty(B, "l", { configurable: true, get: () => (typeof ON === "function" && !ON("leiga") && !ON("sala")) ? "Þjónusta" : l0 }); }
  if (T && B) {
    const vv = T.tabs.find(t => t[0] === "vvinna");
    T.tabs = T.tabs.filter(t => t[0] !== "vvinna").map(t => t[0] === "ltilbod" ? ["ltilbod", "Tilboð"] : t);
    B.tabs = B.tabs.map(t => t[0] === "lvorur" ? ["lvorur", "Leiga"] : t[0] === "svorur" ? ["svorur", "Sala"] : t[0] === "vutl" ? ["vutl", "Útleiga", 1] : t);
    if (vv) B.tabs.push(["vvinna", "Þjónusta"]);
  }
  if (V && !V.tabs.some(t => t[0] === "tverk")) { const i = V.tabs.findIndex(t => t[0] === "sverk"); V.tabs.splice(i >= 0 ? i + 1 : 1, 0, ["tverk", "Þjónusta"]); }
  if (P) P.tabs = [["pantanir", "Allar"], ["pnl", "Leiga"], ["pns", "Sala"], ["pnt", "Þjónusta"]];
  if (T) { const i = T.tabs.findIndex(t => t[0] === "ltilbod"); if (i >= 0) T.tabs.splice(i, 1, ["ltilbod", "Tilboð"], ["tbl", "Leiga", 2], ["tbs", "Sala", 2], ["tbt", "Þjónusta", 2]); }
  if (B) B.tabs.unshift(["vyfir", "Yfirlit"]);
  Object.assign(window.TAB_EIN = window.TAB_EIN || {}, { tbl: ["tilbod", "leiga"], tbs: ["tilbod", "sala"], tbt: "tilbod", vyfir: () => ON("bunadur") && (ON("leiga") || ON("sala")), tverk: "verkefni",   /* 2.113.1: Core – Vörulisti er aðeins Þjónusta, ekkert yfirlit leigu/sölu */ pnl: ["pantanir", "leiga"], pns: ["pantanir", "sala"], pnt: "pantanir" });
  if (TI) TI.tabs = TI.tabs.map(t => t[0] === "timar" ? ["timar", "Vikan"] : t);
  // 2.129.0: sömu heiti og í símanum – Í dag og Tímar
  if (H) H.l = "Í dag"; if (TI) TI.l = "Tímar";
  // Viðskiptavinir eigin hluti í Kjarna (ekki undir Verkefnum)
  let C = by("vidsk");
  if (V && !C) { V.tabs = V.tabs.filter(t => t[0] !== "vsk"); C = { k: "vidsk", l: "Viðskiptavinir", ic: TABDEF.find(t => t[0] === "vsk")[2], tabs: [["vsk", "Viðskiptavinir"]] }; SECTIONS_ALL.splice(SECTIONS_ALL.indexOf(V) + 1, 0, C); }
  // Pantanir beint fyrir neðan Heim
  if (P && H) { SECTIONS_ALL.splice(SECTIONS_ALL.indexOf(P), 1); SECTIONS_ALL.splice(SECTIONS_ALL.indexOf(H) + 1, 0, P); }
  // Yfirlit fremst; listar flokkaðir eftir sviðum (Leiga · Sala · Þjónusta) – „Öll/Allar“ falið en virkar áfram sem tenglar
  const hide = (S0, k) => { const t = S0?.tabs.find(x => x[0] === k); if (t) t[2] = 1; };
  if (V) { hide(V, "verk"); V.tabs.unshift(["verkyf", "Yfirlit"]); }
  // 2.69.1: svið eru ekki sér flipar í stikunni (2 = falið í stiku) – listinn síast eftir sviði með flögum efst
  if (C) C.tabs = [["vsk", "Viðskiptavinir"], ["vskyf", "Yfirlit", 1], ["vskl", "Leiga", 2], ["vsks", "Sala", 2], ["vskt", "Þjónusta", 2]];
  if (P) { hide(P, "pantanir"); P.tabs.unshift(["pnyf", "Yfirlit"]); }
  // Verkdagatal (2.68.0): eitt sameiginlegt dagatal í Kjarna – verkefni, pantanir og búnaður (pantanir2.js) – aðskilið persónulega Dagatalinu
  // 2.130.0: eitt Dagatal – Mitt · Verk (áður Verkdagatal, pantanir2.js) · Teymi (dagteymi.js) · Fundir; flipar efst á síðunni
  { const D = by("dagatal"); if (D) { const fu = D.tabs.find(t => t[0] === "fundir"); D.tabs = [["dteymi", "Fólk"], ["pndag", "Verk"], ["dagatal", "Mánuður", 1], ...(fu ? [["fundir", "Fundir", 1]] : D.tabs.filter(t => !["dagatal", "pndag", "dteymi"].includes(t[0])))]; /* 2.132.0: Fólk (sía: Ég · Allir · nafn) og Verk */ D.hdrAlltaf = true; } }
  // Starfsfólk (2.102.0): eigin hluti í Starfsemi (áður Spjall › Samstarfsfólk) – spjald starfsmanns (folk.js)
  { const SP = by("spjall"); if (SP && !by("folk")) { SP.tabs = SP.tabs.filter(t => t[0] !== "teymi");
    SECTIONS_ALL.push({ k: "folk", l: "Starfsfólk", ic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.6c2.4.1 4.1 1.6 4.7 4.4"/></svg>', tabs: [["teymi", "Starfsfólk"]] }); } }
  // Reikningar (2.104.0): Yfirlit fyrst (UI1V.rkyf)
  { const F = by("fjarmal"); if (F && !F.tabs.some(t => t[0] === "rkyf")) F.tabs.unshift(["rkyf", "Yfirlit"]); Object.assign(window.TAB_EIN = window.TAB_EIN || {}, { rkyf: "reikningar" }); }
  // Persónulega dagatalið: fyrsti undirflipi heitir Yfirlit (ekki sama nafn og hlutinn)

  // Röð í vinstri stiku (2.68.0): Heim, Dagatal, Tímar efst (án fyrirsagnar) · Kjarni · Verkfæri · Samskipti
  // Aðalstarfsemin fremst (2.68.1): röðin er reiknuð í hvert sinn sem stikan er teiknuð (einingar geta breyst þegar stillingar hlaðast)
  const secRank = () => { let rent = false; try { rent = ON("pantanir") && (ON("leiga") || ON("sala")); } catch (e) {}
    // 2.127.0: ferillinn í sömu röð alls staðar – Tilboð → Pantanir → Verkefni – svo vinnan (Tímar, Reikningar, dagatöl); Samskipti og Skrár neðst
    const ORD = ["heim", "tilbod", "pantanir", "verkefni", "timar", "fjarmal", "dagatal", "verkdag", "erindi", "postur", "spjall", "vidsk", "bunadur", "folk", "skjol"];
    return x => { const i = ORD.indexOf(x.k); return i < 0 ? (x.k === "meira" ? 999 : 500) : i; }; };
  { const r = secRank(), sorted = SECTIONS_ALL.slice().sort((x, y) => r(x) - r(y)); SECTIONS_ALL.length = 0; sorted.forEach(x => SECTIONS_ALL.push(x)); }
  window.secRank = secRank;
  if (T) { const i0 = T.tabs.findIndex(t => t[0] === "ltilbod"); if (i0 > 0) T.tabs.unshift(T.tabs.splice(i0, 1)[0]); T.tabs.push(["tbyf", "Yfirlit", 1], ["tbfer", "Ferill", 1]); } // 2.70.0: Tilboð ein síða – yfirlitið efst í listanum
  if (TI) { TI.tabs.unshift(["timyf", "Yfirlit tíma"]); TI.hdrAlltaf = true; } // 2.149.0: Tímar opnast á Yfirliti tíma // 2.131.0: Tímar opnast á Vikunni, flipar efst
  Object.assign(window.TAB_EIN, { verkyf: "verkefni", vskyf: "vidskiptavinir", vskl: ["vidskiptavinir", "leiga"], vsks: ["vidskiptavinir", "sala"], vskt: "vidskiptavinir", pnyf: "pantanir", pndag: "verkefni", tbyf: "tilbod", tbfer: "tilbod", timyf: "timar" });
  // 2.113.2: Core (hvorki leiga né sala) – sviðsflipar og sviðsflögur (Þjónusta) falla út; listinn sjálfur er þá „allt“
  { const fl = (...k) => () => k.every(x => ON(x)) && (ON("leiga") || ON("sala")); Object.assign(window.TAB_EIN, { tverk: fl("verkefni"), tbt: fl("tilbod"), vskt: fl("vidskiptavinir"), pnt: fl("pantanir") }); }
  _einSig = null; applyEin();
  // Merki fyrirtækis í dökku stikunni: dökka útgáfan (ljóst merki) óháð þema
  const coSide = () => { const l = ORG.merki || ORG.logo || {}, src = l.dokk || l.ljos; const i = document.querySelector(".side .colog"); if (i && src && i.getAttribute("src") !== src) i.src = src; };
  coSide(); new MutationObserver(coSide).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // 2.68.1: Heim, Dagatal og Tímar efst án fyrirsagnar · Starfsemi · Viðskipti · Samskipti (hlutverk, ekki einingar – passar öllum tegundum starfsemi)
  // 2.127.0: aðalliðirnir án fyrirsagnar · Samskipti · Skrár (uppflettiskrár)
  const GRP = { erindi: "Samskipti", postur: "Samskipti", spjall: "Samskipti", vidsk: "Skrár", bunadur: "Skrár", folk: "Skrár", skjol: "Skrár" };
  // Tala í stikunni = eitthvað bíður þín (sama og í Óklárað), aldrei fjöldi opinna atriða. Heim sýnir summuna.
  const BK = { "Tilboð": "tilbod", "Pöntun": "pantanir", "Verkefni": "verkefni", "Lager": "bunadur", "Póstur": "postur", "Erindi": "erindi" };
  // 2.144.6: atriði sem eru komin fram yfir teljast þar sem þau eiga heima (reikningur → Reikningar, tilboð/pöntun → þar), ekki öll á Verkefni
  const bKey = i => { const o = String(i.open || ""), t = o.split(":")[0];
    if (i.grp === "Komið fram yfir" && t) { if (t === "reikn") return "fjarmal"; if (t === "tb") return (window.salaAPI?.PN?.() || []).some(P => P.id === o.slice(3)) ? "pantanir" : "tilbod"; if (t === "fund") return ""; }
    return i.k === "Fjármál" ? (i.dark ? "fjarmal" : "") : BK[i.k]; };
  let bMemo = null, bS = null, bT = 0;
  const bidur = () => { if (bMemo && bS === S && Date.now() - bT < 3000) return bMemo; const c = {};
    try { (window.oklItems ? oklItems({ stika: 1 }) : []).forEach(i => { const k = bKey(i); if (k) c[k] = (c[k] || 0) + 1; });
      const sp = window.spBidur ? +spBidur() || 0 : window.spUnread ? +spUnread() || 0 : 0; if (sp) c.spjall = sp; /* 2.142.0: ólesin skilaboð + ósvöruð bein samtöl */ } catch (e) {}
    c.heim = window.bmCount ? bmCount() : Object.values(c).reduce((a, n) => a + n, 0); bMemo = c; bS = S; bT = Date.now(); return c; };   // 2.150.2: Í dag = sama tala og Bíður mín
  window.stikaBidur = bidur;
  /* 2.144.6: hvað liggur að baki tölunni í stikunni – spjald við hlið liðarins (hover/fókus) með því sem bíður og hlekk á hvert atriði */
  const BLAB = { heim: "Allt sem bíður þín", tilbod: "Tilboð sem bíða þín", pantanir: "Pantanir sem bíða þín", verkefni: "Verkefni sem bíða þín", bunadur: "Lager – bíður skoðunar", postur: "Póstur", fjarmal: "Fjármál", spjall: "Spjall" };
  // Sami heimastaður og í Bíður mín (2.131.1): línan opnar atriðið þar sem það á heima
  const bDest = i => { const o = String(i.open || ""), t = o.split(":")[0], id = o.slice(o.indexOf(":") + 1), E2 = x => String(x).replace(/"/g, "&quot;"), g = tb => `data-act="u1go:${tb}:${E2(o)}" role="button" tabindex="0"`;
    if (t === "verk" || t === "sub") return g("verk"); if (t === "tb") return g((window.salaAPI?.PN?.() || []).some(P => P.id === id) ? "pantanir" : "ltilbod");
    if (t === "reikn") return g("trk"); if (t === "vara") return g("lvorur"); if (t === "fund") return g("dagatal");
    if (t === "oreikn") return `data-act="u1kpf:trk:oreikn" role="button" tabindex="0"`; if (o) return `data-open="${E2(o)}" role="button" tabindex="0"`;
    return `data-act="${E2(i.act || "")}" role="button" tabindex="0"`; };
  let bpop = null, bpT = 0, bpFor = null;
  const bpClose = () => { clearTimeout(bpT); bpT = 0; bpop?.remove(); bpop = null; bpFor = null; };
  function bpShow(tabEl) {
    const sec = SECTIONS.find(x => x.tabs[0][0] === tabEl.dataset.tab); if (!sec) return; const k = sec.k, n = (bidur()[k] || 0); if (!n) return;
    let its = []; try { its = (window.oklItems ? oklItems({ stika: 1 }) : []).filter(i => k === "heim" ? bKey(i) : bKey(i) === k); } catch (e) {}
    const sp = window.spBidur ? +spBidur() || 0 : 0;
    const E = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const row = i => `<div class="bpr${i.dark ? " late" : ""}" ${bDest(i)}><span class="bpx"><b>${E(i.title)}</b>${i.sub ? `<small>${E(i.sub)}</small>` : ""}</span>${i.pill ? `<span class="bpp">${E(i.pill)}</span>` : ""}</div>`;
    let h = its.slice(0, 8).map(row).join("");
    if ((k === "spjall" || k === "heim") && sp) h += `<div class="bpr" data-act="tab:spjall" role="button" tabindex="0"><span class="bpx"><b>${sp} ${sp === 1 ? "samtal bíður" : "samtöl bíða"} svars</b><small>Ólesin skilaboð eða ósvöruð bein skilaboð</small></span><span class="bpp">Spjall</span></div>`;
    if (its.length > 8) h += `<div class="bpmore">+ ${its.length - 8} í viðbót – sjá Bíður mín í Í dag</div>`;
    if (!h) return;
    bpClose(); bpFor = tabEl;
    bpop = document.createElement("div"); bpop.className = "u2bpop"; bpop.setAttribute("role", "dialog"); bpop.setAttribute("aria-label", BLAB[k] || sec.l);
    bpop.innerHTML = `<div class="bph"><span>${E(BLAB[k] || sec.l + " – bíður þín")}</span><b>${n}</b></div><div class="bpl">${h}</div>`;
    document.body.appendChild(bpop);
    const r = tabEl.getBoundingClientRect(), side = tabEl.closest(".side")?.getBoundingClientRect() || r, H = bpop.offsetHeight;
    bpop.style.left = (side.right + 10) + "px"; bpop.style.top = Math.max(12, Math.min(innerHeight - H - 12, r.top - 10)) + "px";
    bpop.addEventListener("mouseenter", () => clearTimeout(bpT));
    bpop.addEventListener("mouseleave", () => { bpT = setTimeout(bpClose, 220); });
    bpop.addEventListener("click", e => { const a = e.target.closest("[data-act],[data-open]"); if (!a) return; e.preventDefault(); bpClose();
      if (a.dataset.act) doAct(a.dataset.act, a); else if (a.dataset.open) openDetail(a.dataset.open); });
    bpop.addEventListener("keydown", e => { if (e.key === "Escape") { bpClose(); tabEl.focus(); } if (e.key === "Enter") { const a = e.target.closest("[data-act],[data-open]"); if (a) a.click(); } });
  }
  document.addEventListener("mouseover", e => { const t = e.target.closest?.("#sitems .tab"); if (!t || t === bpFor) return; if (!t.querySelector(".tbid")) return;
    clearTimeout(bpT); bpT = setTimeout(() => bpShow(t), bpop ? 60 : 380); });
  document.addEventListener("mouseout", e => { const t = e.target.closest?.("#sitems .tab"); if (!t || t.contains(e.relatedTarget) || e.relatedTarget?.closest?.(".u2bpop")) return; clearTimeout(bpT); if (bpop) bpT = setTimeout(bpClose, 220); });
  document.addEventListener("focusin", e => { const t = e.target.closest?.("#sitems .tab"); if (t && t.querySelector(".tbid") && e.target.matches(":focus-visible")) { clearTimeout(bpT); bpT = setTimeout(() => bpShow(t), 250); } else if (bpop && !e.target.closest(".u2bpop")) bpClose(); });
  document.addEventListener("click", e => { if (bpop && !e.target.closest(".u2bpop")) bpClose(); }, true);
  const vlSynd = () => { try { return ON("leiga") || ON("sala"); } catch (e) { return true; } };  // Vörulisti í stikunni aðeins með Leigu eða Sölu
  // Símaútlit I (2.46.0, ORG.simi === "I"): síminn notar sama útlit og tölvan (listi og spjald, simi-ui1.css + simi.css);
  // wideScr() = raunverulegur breiður skjár, desk() = tölvuútlitið er í notkun
  const SIMI = window.ORG?.simi === "I";
  const wideScr = () => window.matchMedia("(min-width:1024px)").matches;
  const desk = () => wideScr() || SIMI;

  /* ---------- Vinstri stika: hlutar í hópum, undirflipar valins hluta, engar tölur ---------- */
  const _draw = window.drawMenu || drawMenu;
  function drawI() {
    _draw();
    const el = document.getElementById("sitems"); if (!el) return;
    // 2.129.0: virki liðurinn fylgir því sem er opið (verkefni opnað úr Tilboðum → Verkefni), „Til baka“ fylgir leiðinni (NAV)
    let cur = tab === "upphaf" ? null : secOf(tab); let last = null, h = "";
    try { if (typeof DETAIL === "string" && DETAIL) { const [dk, did] = [DETAIL.split(":")[0], DETAIL.slice(DETAIL.indexOf(":") + 1)];
      const k = dk === "tb" ? ((window.salaAPI?.PN() || []).some(P => P.id === did) ? "pantanir" : "tilbod") : ({ verk: "verkefni", reikn: "fjarmal", vsk: "vidsk", vara: "bunadur" })[dk];
      const x = k && SECTIONS.find(y => y.k === k); if (x) cur = x; } } catch (e) {}
    const rk = secRank(), SX = SECTIONS.filter(x => !x.nobar && !(x.k === "bunadur" && !vlSynd())).sort((x, y) => rk(x) - rk(y)), gN = {}, BD = bidur(); SX.forEach(x => { const g = GRP[x.k] || ""; gN[g] = (gN[g] || 0) + 1; });
    SX.forEach(x => {
      // Fyrirsögn hóps sem hefur aðeins eitt atriði hverfur (t.d. ef fyrirtækið notar fáar einingar)
      const g = GRP[x.k] || ""; if (g !== last) { if (g && gN[g] > 1) h += `<div class="sgrp">${g}</div>`; last = g; }
      const on = x === cur && tab !== "leit" && tab !== "stillingar";
      h += `<button type="button" class="tab${GRP[x.k] ? " tq" : ""}" data-tab="${x.tabs[0][0]}"${on ? ' aria-current="page"' : ""} aria-label="${esc(x.l)}${BD[x.k] ? " – " + BD[x.k] + " bíða þín" : ""}">${x.ic}<span class="tl">${esc(x.l)}</span>${BD[x.k] ? `<span class="tbid">${BD[x.k]}</span>` : ""}</button>`;
      const vis = x.tabs.filter(t => !t[2]);
      if (false && on && vis.length > 1 && !x.hdr) {   // 2.144.4: undirliðir ekki lengur í stiku – flipar í haus síðunnar sýna þá
         // 2.104.0: hausflipa-hlutar sýna flipana efst á síðunni (hausflipar.js), ekki hér
        const act = vis.some(t => t[0] === tab) ? tab : x.tabs.some(t => t[0] === tab && t[2] === 2) ? (vis.find(t => t[0] === "vsk" || t[0] === "ltilbod") || vis[0])[0] : vis[0][0];
        h += `<div class="tsubs">${vis.map(([k, l]) => `<button type="button" class="tab tsub" data-tab="${k}"${k === act ? ' aria-current="true"' : ""}>${esc(["Leiga", "Sala", "Þjónusta"].includes(l) && window.svidHeiti ? svidHeiti(l) : l)}</button>`).join("")}</div>`;
      }
    });
    el.innerHTML = h;
    // 2.129.0: + Nýtt og Leita í einni línu; hnappur til að fella stikuna saman
    const side = el.closest(".side"), nw = side?.querySelector(".new"), ts = document.querySelector(".topsearch");
    if (nw && !nw.__ny) { nw.__ny = 1; nw.removeAttribute("onclick"); nw.onclick = e => { e.preventDefault(); window.nyttMenu(); }; }
    if (side && nw && ts && !side.querySelector(".sqrow")) { const r = document.createElement("div"); r.className = "sqrow"; nw.before(r); r.append(nw); r.after(ts); }
    // 2.135.0: eins og á skjámyndinni – „+ Nýtt“ og „Skrá tíma“ hlið við hlið, leitin í sér línu (klukka í gangi kemur í stað Skrá tíma)
    { const r = side?.querySelector(".sqrow"); if (r) { r.querySelector(".sqtim")?.remove(); const st = document.querySelector("#sextra .sx-start"); if (st) { st.remove(); r.insertAdjacentHTML("beforeend", `<button type="button" class="btn sqtim" onclick="kind='tima';PREFILL=null;openSheet()">Skrá tíma</button>`); } } }
    { const ft = document.getElementById("sfoot2"); if (ft && !ft.querySelector(".srefbtn")) ft.insertAdjacentHTML("beforeend", `<button type="button" class="tab srefbtn" title="Endurhlaða – sækja nýjustu útgáfu og gögn" aria-label="Endurhlaða" onclick="atrEndurhlada()"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button>`); }
    // 2.138.0 (U2d): Atrium-tákn, Atrium og nafn fyrirtækis efst í stikunni
    if (side && !side.querySelector(".abrand")) side.insertAdjacentHTML("afterbegin", `<button type="button" class="abrand" aria-label="Atrium – ${esc(window.ORG?.nafn || "")} – forsíða"><span class="abt"><i></i></span><span class="abn"><b>Atrium</b><small>${esc(window.ORG?.nafn || "")}</small></span></button>`);
    const cb = side?.querySelector(".cobrand"); if (cb && !side.querySelector(".srailbtn")) { const b = document.createElement("button"); b.type = "button"; b.className = "srailbtn";
      b.onclick = () => { const on = !document.body.classList.contains("srail"); try { localStorage.setItem("atrium-stika", on ? "rail" : "full"); } catch (e) {} railSet(); }; cb.after(b); }
    railSet();
    try { window.u1Bell && u1Bell(); } catch (e) {}
    // 2.140.0 (U2d): raðir lista sem standa beint í .splist fara saman í spjald (.uwl.u2wrap)
    requestAnimationFrame(() => { try { document.querySelectorAll("#view .splist").forEach(sl => { const kids = [...sl.children].filter(c => c.matches(".ucols,.urow,.ugrp,.uempty") && !c.closest(".uwl,.u2wrap")); if (!kids.length) return;
      const w = document.createElement("div"); w.className = "u2wrap"; kids[0].before(w); kids.forEach(k => w.append(k)); }); } catch (e) {} });
  }
  // 2.135.3: „+ Nýtt“ opnar val um hvað á að búa til (Skrá tíma opnar tímaskráningu beint)
  // Á Dagatali byrja Fundur, Verkefni, Undirverk og Tími úr „+ Nýtt“ á völdum degi – eins og hnapparnir undir dagatalinu (caladd)
  window.nyttDags = () => { try { return tab === "dagatal" && calSel ? { date: calSel } : null; } catch (e) { return null; } };
  window.nyttMenu = () => { const on = k => { try { return ON(k); } catch (e) { return false; } }, mcp = (() => { try { return !!MCP; } catch (e) { return true; } })(), fj = window.can && can("fjarmal"), vett = window.isVett && isVett();
    const I = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
    const X = [
      ["Verkefni", "Nýtt verkefni fyrir viðskiptavin", I('<path d="M3.5 7h17v12.5h-17zM8 7V4.5h8V7"/>'), "kind='verk';PREFILL=window.nyttDags?nyttDags():null;openSheet()", !vett],
      ["Tilboð", "Leiga, sala eða þjónusta", I('<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 11h6M9 14.5h6"/>'), "FAB_EXT.ltilbod()", !vett && window.tbOK && tbOK() && window.FAB_EXT?.ltilbod],
      ["Pöntun", "Afhending og skil", I('<path d="M5 7.5h14l-1.3 11a1.5 1.5 0 0 1-1.5 1.3H7.8a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>'), "FAB_EXT.pantanir()", on("pantanir") && window.FAB_EXT?.pantanir],
      ["Erindi", "Símtal, heimsókn eða skilaboð", I('<path d="M4 6.5h16v9.5H9.5L5 19.5V16H4z"/><path d="M8.5 10h7M8.5 12.8h4.5"/>'), "FAB_EXT.erindi()", on("erindi") && !vett && window.FAB_EXT?.erindi],   // 2.201.0
      ["Undirverk", "Hluti af verkefni", I('<path d="M5 5h14v4H5zM8 13h11v4H8z"/><path d="M5 9v6h3"/>'), "kind='undir';PREFILL=window.nyttDags?nyttDags():null;openSheet()", on("undirverk") && !vett],
      ["Tími", "Skrá tíma á verkefni", I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'), "kind='tima';PREFILL=window.nyttDags?nyttDags():null;openSheet()", on("timar")],
      ["Fundur", "Með þátttakendum og fundarboði", I('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'), "kind='fund';PREFILL=window.nyttDags?nyttDags():null;openSheet()", on("fundir") && !vett],
      ["Á dagatal", "Bóka starfsmann eða verk sem er til", I('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M12 13v4M10 15h4"/>'), "window.bokForm&&bokForm(isoDay(new Date()),'09:00','')", !!window.bokForm && !vett],
      ["Viðburður", "Eigið – t.d. tannlæknir, frí", I('<circle cx="12" cy="12" r="8.5"/><path d="M9 12l2 2 4-4"/>'), "window.vidbForm&&vidbForm(isoDay(new Date()),'09:00')", !!window.vidbForm],
      ["Viðskiptavinur", "Fyrirtæki eða einstaklingur", I('<path d="M4 20.5V5.5h9v15M13 10h7v10.5H2.5"/>'), "kind='vsk';PREFILL=window.nyttDags?nyttDags():null;openSheet()", !vett],
      ["Reikningur", "Úr óreikningsfærðum tímum", I('<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17"/>'), "doAct('rknew:')", on("reikningar") && fj],
      ["Skjal", "Word, Excel eða tengill", I('<path d="M6 3.5h9l3.5 3.5v13.5H6z"/>'), "window.skOpenNew&&skOpenNew(null)", on("skjol") && window.skOpenNew],
      ["Póstur", "Nýr tölvupóstur", I('<path d="M3.5 6h17v12h-17zM3.5 6l8.5 7 8.5-7"/>'), "window.poCompose&&poCompose({})", on("postur") && window.poCompose]
    ].filter(x => x[4] && mcp);
    /* 2.174.0 (lög Hicks): fjórir algengustu fyrst, rest undir „Fleira“. Röðin lærist af notkun hvers notanda (localStorage, aðeins þægindi);
       án notkunar: Tími, Verkefni, Tilboð, Pöntun. Ekkert hverfur – „Fleira“ sýnir allt. */
    let NOT = {}; try { NOT = JSON.parse(localStorage.getItem("atrium-nytt") || "{}") || {}; } catch (e) {}
    const GRUNN = ["Tími", "Verkefni", "Tilboð", "Pöntun", "Fundur", "Viðskiptavinur"], rank = t => { const i = GRUNN.indexOf(t); return i < 0 ? 99 : i; };
    /* Á Dagatali eru Fundur og Verkefni alltaf efst (bókast á valinn dag) – óháð notkunarröð */
    const EFST = (() => { try { return tab === "dagatal" ? ["Fundur", "Verkefni"] : []; } catch (e) { return []; } })(), ef = t => { const i = EFST.indexOf(t); return i < 0 ? 9 : i; };
    const R = X.slice().sort((a, b) => (ef(a[0]) - ef(b[0])) || ((NOT[b[0]] || 0) - (NOT[a[0]] || 0)) || (rank(a[0]) - rank(b[0])));
    const SYNA = R.length <= 5 ? R.length : 4, btn = ([t, d, ic, js], fl) => `<button type="button" class="nyit${fl ? " nyfl" : ""}" data-js="${esc(js)}" data-t="${esc(t)}"${fl ? " hidden" : ""}>${ic}<span><b>${esc(t)}</b><small>${esc(d)}</small></span></button>`;
    sheet.innerHTML = `<h3 id="sheet-h">Búa til</h3><div class="nymenu">${R.slice(0, SYNA).map(x => btn(x)).join("")}${R.slice(SYNA).map(x => btn(x, 1)).join("")}</div>${R.length > SYNA ? `<button type="button" class="btn nyfleira" aria-expanded="false">Fleira (${R.length - SYNA})</button>` : ""}<div class="actions"><button type="button" class="btn" onclick="closeSheet()">Hætta við</button></div>`;
    sheetwrap.hidden = false; sheet.querySelector(".nyit")?.focus();
    const fl = sheet.querySelector(".nyfleira"); if (fl) fl.onclick = () => { sheet.querySelectorAll(".nyfl").forEach(x => x.hidden = false); fl.remove(); sheet.querySelector(".nyfl")?.focus(); };
    sheet.querySelectorAll(".nyit").forEach(b => b.onclick = () => { try { NOT[b.dataset.t] = (NOT[b.dataset.t] || 0) + 1; localStorage.setItem("atrium-nytt", JSON.stringify(NOT)); } catch (e) {}
      closeSheet(); setTimeout(() => { try { (new Function(b.dataset.js))(); } catch (e) { console.warn(e); } }, 30); }); };
  // 2.131.4: endurhlaða – nýjasta útgáfa (service worker) og gögn
  // Samanfelld stika (2.129.0): sjálfkrafa undir 1280 px nema notandinn hafi valið annað
  function railSet() { let pref = ""; try { pref = localStorage.getItem("atrium-stika") || ""; } catch (e) {}
    const on = wideScr() && (pref === "rail" || (!pref && !matchMedia("(min-width:1280px)").matches)); document.body.classList.toggle("srail", on);
    const b = document.querySelector(".srailbtn"); if (b) { b.textContent = on ? "»" : "«"; b.title = b.ariaLabel = on ? "Opna stikuna" : "Fella stikuna saman"; } }
  matchMedia("(min-width:1280px)").addEventListener("change", railSet);
  document.addEventListener("click", e => { if (document.body.classList.contains("srail") && e.target.closest("#sextra .sx-k") && !e.target.closest("button")) doAct("tab:timar"); });
  window.drawMenu = drawI; try { drawMenu = drawI; } catch (e) {}

  /* ---------- Listi og spjald hlið við hlið ---------- */
  const LIST = new Set(["vskl", "vsks", "vskt", "postur", "tverk", "pnl", "pns", "pnt", "verk", "lverk", "sverk", "undir", "vsk", "ltilbod", "pantanir", "lvorur", "svorur", "vvinna", "fundir", "tfaer", "trk", "hfrag", "hfram", "hnyl"]);
  const SUPER = () => { const s = secOf(tab), vis = s.tabs.filter(t => !t[2]); return vis.length > 1 && s.k !== "heim" || (s.k === "heim" && tab !== "yfirlit") ? s.l : ""; };
  const EXP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  const COL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
  const PH = { verkefni: "verkefni", vsk: "viðskiptavini", vidsk: "viðskiptavini", tilbod: "tilboð", pantanir: "pantanir", lvorur: "búnað", svorur: "vörur", vvinna: "þjónustu", fundir: "fundi", tfaer: "færslur", trk: "reikninga", fjarmal: "reikninga", undir: "undirverk", heim: "lista" };
  let full = false, flt = "", DETAIL_K = null, fltTab = "";
  const ALLSV = { vsk: "Allir", ltilbod: "Öll" };
  const SPH = { verkefni: "heiti eða verknr.", vsk: "nafni eða tengilið", vidsk: "nafni eða tengilið", tilbod: "heiti, nr. eða viðskiptavini", pantanir: "heiti, nr. eða viðskiptavini", lvorur: "heiti eða vnr.", svorur: "heiti eða vnr.", vvinna: "heiti eða vnr.", bunadur: "heiti eða vnr.", fundir: "heiti fundar", tfaer: "lýsingu eða verknr.", timar: "lýsingu eða verknr.", trk: "nafni eða nr.", fjarmal: "nafni eða nr.", heim: "heiti", postur: "sendanda eða efni" };
  const _render = window.render || render;
  // 2.94.0: mjúk skipti frá upphafsskjánum – dökki liturinn dofnar yfir í ljósa grunninn (ef upphafsskjárinn er dökkur)
  let prevTabI = null;
  function fadeFromStart() {
    const st = document.querySelector("#view .ustart.ustdark"); if (!st || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = document.getElementById("view").getBoundingClientRect(), c = getComputedStyle(st).backgroundColor, o = document.createElement("div");
    o.className = "ustfade"; o.style.cssText = `position:fixed;left:${r.left}px;top:0;right:0;bottom:0;background:${c};z-index:30;pointer-events:none;opacity:1;transition:opacity .7s ease`;
    document.body.append(o); requestAnimationFrame(() => requestAnimationFrame(() => { o.style.opacity = "0"; })); setTimeout(() => o.remove(), 900);
  }
  function renderI() {
    if (prevTabI === "upphaf" && tab !== "upphaf") fadeFromStart();
    prevTabI = tab;
    if (fltTab !== tab) { flt = ""; window.u1Q = ""; fltTab = tab; }
    const v = document.getElementById("view");
    if (tab === "upphaf") {
      if (!wideScr()) { tab = "yfirlit"; return renderI(); }
      document.body.classList.remove("hassplit", "spfull"); document.body.classList.add("onstart"); drawMenu();
      { const th = document.documentElement.dataset.theme !== "light" ? "dokk" : "ljos", us = v.querySelector(".ustart"); if (!us || us.dataset.th !== th) v.innerHTML = startHTML(); }
      return;
    }
    document.body.classList.remove("onstart"); document.body.dataset.tab = tab;
    if (desk() && S && tab === "stillingar" && !DETAIL) return stSplit(v);
    // 2.145.12: atriði opnað af síðu án lista (t.d. Í dag) – opnast í listanum sínum með sama spjaldi og annars staðar; „Til baka“/loka skilar á upphaflegu síðuna
    if (desk() && S && DETAIL && !LIST.has(tab)) { const to = { verk: "verk", sub: "undir", pn: "pantanir", vsk: "vsk", fund: "fundir", time: "tfaer", kostn: "tfaer", reikn: "trk", vara: "lvorur", post: "postur" }[String(DETAIL).split(":")[0]] || (String(DETAIL).startsWith("tb:") ? ((window.salaAPI?.TB?.() || []).find(x => x.id === String(DETAIL).slice(3))?.pontun ? "pantanir" : "ltilbod") : null);
      if (to && LIST.has(to) && (!window.tabOn || tabOn(to))) { window.u2RetTab = tab; window.u2RetFor = to; tab = to; } }
    else if (window.u2RetTab) { if (tab !== window.u2RetFor) window.u2RetTab = window.u2RetFor = null; else if (!DETAIL) { tab = window.u2RetTab; window.u2RetTab = window.u2RetFor = null; } }
    if (!desk() || !S || !LIST.has(tab)) {
      document.body.classList.remove("hassplit", "spfull");
      { const u = desk() && S && !DETAIL && !!window.UI1V?.[tab]; window.__u1skip = u; try { _render(); } finally { window.__u1skip = false; } }
      if (desk() && S && !DETAIL && window.UI1V?.[tab]) { v.innerHTML = UI1V[tab](); return; }
      // 2.145.14: atriði sem opnast á heilli síðu (t.d. Skjal, Verðskrá úr Skjölum) fá sama haus og spjöldin
      if (desk() && S && DETAIL) { try { v.classList.add("u2solo"); fixDet(v); } catch (e) {} } else v.classList.remove("u2solo");
      if (tab === "stillingar" && !window.STSUB && typeof STPAGES !== "undefined" && STPAGES.svid && can("stillingar")) { const r = v.querySelector('[data-act="stsub:einingar"]'); if (r && !v.querySelector('[data-act="stsub:svid"]')) r.insertAdjacentHTML("afterend", mrow("stsub:svid", "Svið", { d: STPAGES.svid.d })); }
      // Yfirflokkur í smáu letri fyrir ofan heiti undirsíðu (t.d. Tímar › Vikan)
      const sup = desk() && S && !DETAIL ? SUPER() : "", ph = v.querySelector(".phead"), tl = ph?.querySelector(".ptitle"), lab = (secOf(tab).tabs.find(t => t[0] === tab) || [])[1];
      if (sup && tl && lab) { tl.textContent = lab; ph.insertAdjacentHTML("afterbegin", `<div class="spsup">${esc(sup)}</div>`); }
      // Spjall eins og á borðinu: listi vinstra megin með haus og síum, samtal hægra megin með haus
      if (desk() && S && !DETAIL && tab === "spjall") { const w = v.querySelector(".spwrap"), ch = v.querySelector(".spchans"), hd0 = v.querySelector(".sphead"), ph = v.querySelector(".phead");
        if (w && ch && ph) { const f = window._spf || ""; ch.prepend(ph); ph.insertAdjacentHTML("beforeend", `<div class="ulbar">${[["", "Allt"], ["r", "Rásir"], ["d", "Bein skilaboð"]].map(([k, l]) => `<button type="button" class="uchip${k === f ? " on" : ""}" onclick="window._spf='${k}';render()">${l}</button>`).join("")}</div>`);
          ch.querySelectorAll(".spch").forEach(b => { const r = (b.getAttribute("data-act") || "").slice(6); if (f === "r" && r !== "almennt" || f === "d" && r === "almennt") b.style.display = "none"; });
          ch.insertAdjacentHTML("afterbegin", ""); ch.insertAdjacentHTML("beforeend", `<div class="spfoot">↑↓ fletta · Enter opna · N nýtt</div>`);
          if (hd0) { const t = hd0.querySelector("b")?.textContent || "", sb = hd0.querySelector("span")?.textContent || "", gen = /^#/.test(t);
            hd0.outerHTML = `<div class="udh2"><div class="udl"><div class="spsup">${gen ? "Rás · " + esc(sb) : "Bein skilaboð"}</div><h2 class="ptitle">${esc(t)}</h2><div class="usub">${gen ? "Allir starfsmenn" : esc(sb)}</div></div><div class="uact">${gen ? "" : `<a class="btn" href="https://teams.microsoft.com/l/chat/0/0?users=${encodeURIComponent(sb.split(" ")[0])}" target="_blank" rel="noopener">Teams</a>`}</div></div>`; }
          document.body.classList.add("hassplit"); } }
      // Dagatal eins og á borðinu: mánuður sem heiti; Mánuður/Vika/Dagur, flettingar og + Fundur hægra megin í hausnum
      if (desk() && S && !DETAIL && tab === "dagatal") { const ch = v.querySelector(".cal-head"), seg = v.querySelector(".seg.calseg"), h2 = ph?.querySelector(".ptitle");
        if (ch && ph && h2) { const m = ch.querySelector("h2")?.textContent.trim() || ""; h2.textContent = m + (/\d{4}/.test(m) ? "" : " " + (window.calY || new Date().getFullYear()));
          const nb = ph.querySelector(".pnew"); if (nb) { nb.innerHTML = "+ Fundur"; nb.classList.add("u1pn"); }
          const box = document.createElement("div"); box.className = "ucalctl"; if (seg) box.append(seg); const [td, pv, nx] = [ch.querySelector(".chipbtn"), ...ch.querySelectorAll(".iconbtn")];
          [pv, td, nx].filter(Boolean).forEach(b => { b.className = "btn sm"; box.append(b); }); if (nb) box.append(nb); ph.querySelector(".phrow")?.append(box); ch.remove(); v.querySelector(".legend")?.remove(); } }
      return;
    }
    let det = "";
    const dk = String(DETAIL || ""), dkk = dk.split(":")[0], dki = dk.slice(dkk.length + 1);
    const vp = !DETAIL ? null : dkk === "vara" && window.u1VaraPanel ? u1VaraPanel(dki) : window.UI1D?.[dkk] ? UI1D[dkk](dki) : null;
    // 2.145.15: þegar nýja útlitið teiknar listann (UI1V) er gamli listinn ekki smíðaður (__u1skip)
    const sk = r => { window.__u1skip = !!window.UI1V?.[tab]; try { r(); } finally { window.__u1skip = false; } };
    // 2.204.0: __u1det – listinn er teiknaður með DETAIL=null; render() á að líta á það sem sama skjá (annars hreyfðist spjaldið aftur við hverja endurteikningu)
    if (vp) { DETAIL_K = DETAIL; const k = DETAIL; DETAIL = null; window.__u1det = k; try { sk(_render); } finally { window.__u1det = null; } DETAIL = k; drawMenu(); det = vp; }
    else if (DETAIL) { _render(); det = v.innerHTML; const k = DETAIL; DETAIL = null; window.__u1det = k; try { sk(_render); } finally { window.__u1det = null; } DETAIL = k; drawMenu(); }
    else { full = false; sk(_render); }
    // Ekkert valið (2.36.0): listinn nær yfir allan skjáinn með fleiri dálkum; spjaldið birtist fyrst þegar atriði er valið (ekki í Pósti)
    const wide = !DETAIL && tab !== "postur"; window.u1Wide = wide && wideScr();
    const list = window.UI1V?.[tab] ? UI1V[tab]() : v.innerHTML, sup = window.UI1V?.[tab] ? "" : SUPER();
    document.body.classList.add("hassplit"); document.body.classList.toggle("spfull", !!DETAIL && full); document.body.classList.toggle("spwide", wide);
    v.innerHTML = `<div class="split${wide ? " nodet" : ""}"><section class="splist" aria-label="Listi">${sup ? `<div class="spsup">${esc(sup)}</div>` : ""}${list}</section>`
      + (wide ? "" : `<section class="spdet" aria-label="Nánar">${DETAIL ? `<button type="button" class="spx" data-ui1="close" aria-label="Loka spjaldi" title="Loka (Esc)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${window.spDeila && window.spRefInfo && spRefInfo(DETAIL) ? `<button type="button" class="spshr" data-ui1="deila" aria-label="Deila í spjalli" title="Deila í spjalli"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h16v10H9l-5 4z"/><path d="M12 8v5M9.5 10.5h5"/></svg></button>` : ""}<button type="button" class="spwin" data-ui1="win" aria-label="Opna í nýjum glugga" title="Opna í nýjum glugga (⌘/Ctrl-smellur á línu)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="14" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v11"/></svg></button><button type="button" class="spexp" data-ui1="exp" aria-label="${full ? "Minnka" : "Stækka"} glugga" title="${full ? "Minnka" : "Stækka"}">${full ? COL : EXP}</button>${det}` : `<div class="spempty">Veldu atriði úr listanum</div>`}</section>`) + `</div>`;
    // Sía efst í listanum (síar línur og spjöld eftir texta)
    const sl = v.querySelector(".splist"), ph = sl.querySelector(".phead");
    // Síuflipar inn í gráa hausinn (eins og á útlitsborðinu) og flýtilyklar neðst
    if (ph) { const kp = sl.querySelector(":scope > .ukps"); if (kp) { kp.classList.add("ulkps"); ph.append(kp); } const lb = sl.querySelector(":scope > .ulbar"); if (lb) ph.append(lb); } // 2.70.0: lykiltölur efst í haus listans
    // Svið sem flögur efst í listanum (2.69.1): Allir · Leiga · Sala · Þjónusta í stað sér flipa í stikunni
    { const s = secOf(tab), sv = s.tabs.filter(t => t[2] === 2 && (!window.tabOn || tabOn(t[0])));
      const all = s.tabs.find(t => ALLSV[t[0]]);   // 2.105.0: getur vantað (t.d. Sonik án Þjónustu) – þá engar sviðsflögur
      if (ph && sv.length && all && s.tabs.some(t => t[0] === tab && (t[2] === 2 || ALLSV[t[0]]))) {
        const bs = [[all[0], ALLSV[all[0]]], ...sv.map(t => [t[0], window.svidHeiti ? svidHeiti(t[1]) : t[1]])];
        ph.insertAdjacentHTML("beforeend", `<div class="ulbar usvbar" role="tablist" aria-label="Svið">${bs.map(([k, l]) => `<button type="button" role="tab" class="uchip${k === tab ? " on" : ""}" aria-selected="${k === tab}" data-act="tab:${k}">${esc(l)}</button>`).join("")}</div>`); } }
    if (!sl.querySelector(".spfoot")) sl.insertAdjacentHTML("beforeend", `<div class="spfoot" role="toolbar" aria-label="Flýtilyklar"><button type="button" data-kb="/"><kbd>/</kbd> Leita</button><button type="button" data-kb="ArrowUp"><kbd>↑</kbd></button><button type="button" data-kb="ArrowDown"><kbd>↓</kbd> Fletta</button><button type="button" data-kb="Enter"><kbd>Enter</kbd> Opna</button><button type="button" data-kb="n"><kbd>N</kbd> Nýtt</button></div>`);
    if (tab === "postur") { if (DETAIL) { sl.querySelector(`[data-open="${CSS.escape(String(DETAIL))}"]`)?.classList.add("spsel"); fixDet(v.querySelector(".spdet")); } return; }
    if (fltTab !== tab) { flt = ""; window.u1Q = ""; fltTab = tab; }
    const f = document.createElement("label"); f.className = "spfilt";
    f.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="Leita eftir ${esc(SPH[tab] || SPH[secOf(tab).k] || "nafni eða númeri")}…" aria-label="Leita í lista" value="${esc(flt)}"><kbd>/</kbd>`;
    (ph ? ph.after(f) : sl.prepend(f));
    // 2.71.1: verkfæraröð – leit og síur í einni línu undir hausnum (dreift yfir breiddina í stað þess að hrúgast undir titlinum)
    if (ph && desk()) { const tl = document.createElement("div"); tl.className = "ultool"; f.before(tl); tl.append(f); ph.querySelectorAll(":scope > .ulbar").forEach(x => tl.append(x));
      // 2.72.1: hver síuhópur sér, með heiti og skilum á milli: Staða · Raða · Svið
      const grp = (el, l) => { const g = document.createElement("div"); g.className = "ultg"; if (l) g.innerHTML = `<span class="ultl">${l}</span>`; el.before(g); g.append(el); };
      [...tl.querySelectorAll(":scope > .ulbar")].forEach(bar => { const sv = bar.classList.contains("usvbar");
        if (sv) { grp(bar, "Svið"); return; }
        [...bar.children].forEach(ch => { tl.append(ch); if (ch.matches(".uchips")) grp(ch, "Staða"); else if (ch.matches(".usort")) { const sp = ch.querySelector(":scope > span"); sp?.remove(); grp(ch, "Raða"); } else grp(ch, ""); });
        bar.remove(); });
      const ORD = { "Staða": 1, "": 2, "Svið": 3, "Raða": 4 }; [...tl.querySelectorAll(":scope > .ultg")].sort((x, y) => (ORD[x.querySelector(".ultl")?.textContent || ""] || 2) - (ORD[y.querySelector(".ultl")?.textContent || ""] || 2)).forEach(g => tl.append(g));
      const cs = getComputedStyle(ph); tl.style.paddingLeft = cs.paddingLeft; tl.style.paddingRight = cs.paddingRight; }
    const inp = f.querySelector("input");
    // Leit: í öllum stöðum og flokkum meðan eitthvað er slegið inn (listinn teiknaður aftur þegar leit hefst eða endar), Enter opnar fyrstu, Esc hreinsar
    const reList = () => { const pos = inp.selectionStart; render(); const i2 = document.querySelector(".splist .spfilt input"); if (i2) { i2.focus(); try { i2.setSelectionRange(pos, pos); } catch (e) {} } };
    inp.addEventListener("input", () => { const was = !!String(window.u1Q || "").trim(); flt = inp.value; window.u1Q = flt; if (was !== !!flt.trim() && window.UI1V?.[tab]) reList(); else applyFilt(sl); });
    inp.addEventListener("keydown", e => {
      if (e.key === "Escape") { e.preventDefault(); if (flt) { flt = ""; window.u1Q = ""; reList(); } else inp.blur(); }
      if (e.key === "Enter") { e.preventDefault(); const r = [...sl.querySelectorAll("[data-open]")].find(x => x.style.display !== "none" && x.offsetParent); if (r) { r.click(); } }
      if (e.key === "ArrowDown") { e.preventDefault(); inp.blur(); const r = [...sl.querySelectorAll("[data-open]")].find(x => x.style.display !== "none" && x.offsetParent); if (r) r.click(); } });
    sl.classList.toggle("srch", !!flt.trim());
    if (flt.trim() && window.UI1V?.[tab]) sl.querySelector(".spfilt")?.insertAdjacentHTML("afterend", `<div class="srchnote">Leitað í öllum stöðum · Esc hreinsar</div>`);
    applyFilt(sl);
    if (DETAIL) sl.querySelector(`[data-open="${CSS.escape(String(DETAIL))}"]`)?.classList.add("spsel");
    if (DETAIL && !vp) fixDet(v.querySelector(".spdet"));
    if (DETAIL && /^(tb|pn):/.test(String(DETAIL)) && window.u2TbCard) { try { u2TbCard(v.querySelector(".spdet")); } catch (e) { console.warn("u2TbCard", e); } }   // 2.147.1
    const tl = sl.querySelector(".ptitle"), lab = (secOf(tab).tabs.find(t => t[0] === tab) || [])[1]; if (tl && lab && sup) tl.textContent = lab;
  }
  // Stillingar: listi vinstra megin og valin undirsíða hægra megin (eins og á útlitsborðinu)
  function stSplit(v) {
    const sub = window.STSUB || null; window.STSUB = null; _render(); window.STSUB = sub;
    if (typeof STPAGES !== "undefined" && STPAGES.svid && can("stillingar")) { const r = v.querySelector('[data-act="stsub:einingar"]'); if (r && !v.querySelector('[data-act="stsub:svid"]')) r.insertAdjacentHTML("afterend", mrow("stsub:svid", "Svið", { d: STPAGES.svid.d })); }
    v.querySelector(".pback")?.remove();
    // 2.71.0: einfaldari listi – hópar (Ég · Fyrirtækið · Gögn) sem fyrirsagnir, tákn og stutt lýsing við hverja stillingu; engar síuflögur
    const SIC = { utlit: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>', ms: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>', sig: '<path d="M4 17c3-6 5-9 7-9s0 8 2 8 3-4 4-4 1 2 3 2"/><path d="M4 21h16"/>', amin: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>', snjheim: '<path d="M4 11l8-7 8 7v9.5H4z"/>', tilk: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
      claude: '<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>',
      adgangur: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', askrift: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M3.5 9.5h17M7 14.5h4"/>', folk: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.6a3.5 3.5 0 0 1 0 6.8M21 20c0-2.6-1.6-4.8-4-5.6"/>', einingar: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 14v6M14 17h6"/>', svid: '<path d="M4 6h16M4 12h10M4 18h6"/>', snjfyr: '<path d="M4 11l8-7 8 7v9.5H4z"/><path d="M10 20.5v-6h4v6"/>', pferli: '<path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/>', vgreind: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', fyrir: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>', vstill: '<path d="M3 6h6l2 2h10v11H3z"/>', tilbod: '<path d="M3 7.5l9-4.5 9 4.5v9l-9 4.5-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>', prufa: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>', personuvernd: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>' };
    // Skjáyfirferð 5.12 G8: síðustu fjórar línurnar höfðu ekkert tákn, svo textinn hliðraðist um 44 px
    Object.assign(SIC, { innfl: '<path d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>', snidmat: '<rect x="8" y="7" width="11" height="14" rx="2"/><path d="M5 17V5.5A2.5 2.5 0 0 1 7.5 3H15"/>',
      um: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.01"/>', afrit: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>' });
    v.querySelectorAll('.mrow[onclick^="syncNow"]').forEach(n => n.setAttribute("data-stic", "afrit"));
    v.querySelectorAll(".mrow").forEach(n => { const k = n.getAttribute("data-stic") || (n.getAttribute("data-act") || "").slice(6); if (SIC[k] && !n.querySelector(".stic")) n.insertAdjacentHTML("afterbegin", `<span class="stic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${SIC[k]}</svg></span>`); });
    const ph0 = v.querySelector(".phead");
    // Leit í stillingum: heiti, lýsing og undirkaflar hverrar síðu (STPAGES[k].s)
    const kw = r => { const k = (r.getAttribute("data-act") || "").slice(6), P0 = typeof STPAGES !== "undefined" ? STPAGES[k] : null; return [r.textContent, P0?.l, P0?.d, ...(P0?.s || [])].filter(Boolean).join(" "); };
    v.querySelectorAll(".mrow").forEach(r => r.setAttribute("data-kw", kw(r)));
    if (ph0) ph0.insertAdjacentHTML("afterend", `<label class="spfilt stq"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input type="search" id="u1stq" placeholder="Leita í stillingum…" aria-label="Leita í stillingum" value="${esc(window._stq || "")}"><kbd>/</kbd></label>`);
    const list = v.innerHTML;
    const cur = sub || "utlit";  // 2.71.0: fyrsta stilling opin svo hægri hliðin sé aldrei tóm
    let det = `<div class="spempty">Veldu stillingu úr listanum</div>`;
    if (cur && typeof STPAGES !== "undefined" && STPAGES[cur]) { window.STSUB = cur; _render(); window.STSUB = sub;
      const ph = v.querySelector(".phead"); const t = STPAGES[cur].l; ph?.remove();
      det = `<div class="udh2"><div class="udl"><div class="spsup">Stillingar${STPAGES[cur].adm ? " · admin" : ""}</div><h2 class="ptitle">${esc(t)}</h2>${STPAGES[cur].d ? `<div class="usub">${esc(STPAGES[cur].d)}</div>` : ""}</div><div class="uact"></div></div><div class="stdet">${v.innerHTML}</div>`; }
    drawMenu();
    document.body.classList.add("hassplit"); document.body.classList.remove("spfull");
    v.innerHTML = `<div class="split"><section class="splist" aria-label="Listi">${list}</section><section class="spdet" aria-label="Nánar">${det}</section></div>`;
    v.querySelector(`.splist [data-act="stsub:${CSS.escape(cur || "")}"]`)?.classList.add("spsel");
    const q = v.querySelector("#u1stq"), apply = () => { const t = fold((window._stq = q.value).trim()); let n = 0; v.querySelectorAll(".splist .mrow").forEach(r => { const hit = !t || fold(r.getAttribute("data-kw") || "").includes(t); if (r.dataset.hid !== "1") r.style.display = hit ? "" : "none"; if (hit && r.style.display !== "none") n++; });
      let e0 = v.querySelector(".splist .stnone"); if (!n && t) { if (!e0) v.querySelector(".splist").insertAdjacentHTML("beforeend", `<div class="uempty stnone">Ekkert fannst.</div>`); } else e0?.remove(); };
    v.querySelectorAll(".splist .mrow").forEach(r => { if (r.style.display === "none") r.dataset.hid = "1"; });
    if (q) { q.addEventListener("input", apply); q.addEventListener("keydown", e => { if (e.key === "Enter") { const r = [...v.querySelectorAll(".splist .mrow")].find(x => x.style.display !== "none"); if (r) { e.preventDefault(); r.click(); } } }); apply(); }
  }
  /* Spjaldið hægra megin í stíl útlitsborðsins: haus með yfirlínu, heiti og aðgerðum; Svið; flipar í réttri röð */
  function fixDet(el) {
    if (!el) return; el.querySelector(".backrow")?.remove();
    const kick = el.querySelector(".kicker"), h = el.querySelector("h2.big"), sub = h?.nextElementSibling?.matches?.("p.sub") ? h.nextElementSibling : null;
    if (!h) return;
    const hd = document.createElement("div"); hd.className = "udh2";
    const kt = kick ? [...kick.querySelectorAll(".nr,.stag")].map(x => x.textContent.trim()).filter(Boolean).join(" · ") : "";
    const pills = kick ? [...kick.querySelectorAll(".pill")].map(x => x.outerHTML).join("") : "";
    hd.innerHTML = `<div class="udl"><div class="spsup">${esc(kt)}</div><h2 class="ptitle">${esc(h.textContent)}</h2><div class="usub">${sub ? sub.innerHTML : ""}${pills ? `<span class="upills">${pills}</span>` : ""}</div></div><div class="uact"></div>`;
    const act = hd.querySelector(".uact");
    const [kind, id] = String(DETAIL).split(":");
    if (kind === "verk") {
      const bid = /bið/i.test(findProj(id)?.stada || ""), ks = el.querySelector('[data-act^="kstart:"]'); if (ks && bid) ks.remove(); else if (ks) act.append(ks); else if (!bid && MCP && ON("timar") && !klukka()) act.insertAdjacentHTML("beforeend", `<button type="button" class="btn primary" data-act="kstart:${esc(id)}">▶ Byrja klukku</button>`);
      if (!el.querySelector('select[aria-label="Staða verkefnis"]') && MCP && findProj(id)) { const pp = findProj(id); act.insertAdjacentHTML("beforeend", `<label class="ustsel">Staða<select aria-label="Staða" onchange="doAct('status:verk:${esc(id)}:'+this.value,this)">${STODUR().filter(x => !x.falin || x.n === pp.stada).map(x => `<option${x.n === pp.stada ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</select></label>`); }
      const ss = el.querySelector('select[aria-label="Staða verkefnis"]'); if (ss) { const w = document.createElement("label"); w.className = "ustsel"; w.textContent = "Staða"; w.append(ss); act.append(w); ss.closest(".fsels")?.remove(); }
      [...el.querySelectorAll(".viewtitle")].find(x => x.textContent.trim() === "Staða verkefnis")?.remove();
      const p = findProj(id);
      if (p && window.svidOf && (ON("leiga") || ON("sala"))) { const sv = svidOf(p), vf = sv.includes("Þjónusta") && window.vflOn() ? (p.thjonusta || []) : []; hd.insertAdjacentHTML("beforeend", `<div class="usvid">Svið ${sv.map((x, i) => `<span class="upill${i === 0 ? " dark" : ""}">${sv.length > 1 && i === 0 ? "★ " : ""}${esc(window.svidHeiti ? svidHeiti(x) : x)}</span>`).join("")}${vf.length ? `<span class="usvf">Verkflokkur ${vf.map(x => `<span class="upill">${esc(x)}</span>`).join("")}</span>` : ""}</div>`); }
      /* 2.166.0: innheimta verkefnisins sést alltaf í hausnum */
      if (p && window.INNH_STUTT && window.innheimtaOf && ON("reikningar")) { const ih = innheimtaOf(p), ch = `<span class="uinnh">Innheimta <span class="upill${ih === "timar" ? " dark" : ""}" title="${esc(window.INNH?.[ih] || "")}">${esc(INNH_STUTT[ih] || ih)}</span></span>`, sv = hd.querySelector(":scope > .usvid");
        if (sv) sv.insertAdjacentHTML("beforeend", ch); else hd.insertAdjacentHTML("beforeend", `<div class="usvid">${ch}</div>`); }
      if (DTAB === "fundir" && p) { const th = (S?.thraedir || []).filter(t => t.verkefniId === p.id), po = (S?.postar || []).filter(t => t.verkefniId === p.id);
        const body = el.querySelector(".dbody"); if (body) body.insertAdjacentHTML("afterbegin", `<div class="viewtitle" style="margin-top:14px">Póstar · ${th.length + po.length}</div>` + ([...th.map(t => `<a class="ucpr" href="#" data-act="tab:postur"><span><b>✉ ${esc(t.efni || "Póstþráður")}</b><small>tengt ${esc(String(t.tengt || "").slice(0, 10).split("-").reverse().join("."))}${t.af ? " · " + esc(t.af) : ""}</small></span><span class="upill">Póstur</span></a>`), ...po.map(t => `<div class="ucpr"><span><b>✉ ${esc(t.efni || "")}</b><small>${esc(t.fra || "")} · ${esc(String(t.dags || "").slice(0, 10).split("-").reverse().join("."))}</small></span><span class="upill">Eldri póstur</span></div>`)].join("") || `<div class="usub" style="padding:6px 0">Engir póstar tengdir verkefninu. Tengdu póst úr Pósti.</div>`) + `<div class="viewtitle">Fundir</div>`); }
      if ((!DTAB || DTAB === "yfirlit") && p && window.u1VerkYfir) { const kp = el.querySelector(".dbody > .kpis"); if (kp) { const ub = [...kp.children].find(c => /óreikn/i.test(c.textContent)); const v = ub ? (ub.querySelector("b,strong,.n,.kv") || ub.firstElementChild)?.textContent.trim() : ""; kp.outerHTML = u1VerkYfir(p.id, v); } }
      if (p) {
        // Lýsingarlína án merkja (eins og á borðinu): viðskiptavinur · tímabil/skil · staður
        const T = (window.salaAPI?.TB() || []).filter(t => t.verkefniId === p.id && t.fra && t.stada !== "Hafnað").sort((a, b) => String(a.fra).localeCompare(String(b.fra)))[0];
        const parts = [p.vidskiptavinur, T ? u1D.rngIS(T.fra, T.til) : p.skiladagur ? "skil " + u1D.dIS(p.skiladagur) : "", T?.stadsetning].filter(Boolean);
        const us = hd.querySelector(".usub"); if (us) us.textContent = parts.join(" · ");
        const lb = el.querySelector(".lokabtn")?.getAttribute("data-act"); el.querySelector(".lokabtn")?.remove();
        if (MCP) act.insertAdjacentHTML("beforeend", `<details class="umore"><summary aria-label="Fleiri aðgerðir">⋯</summary><div><button type="button" data-act="edit:verk:${esc(p.id)}">✎ Breyta verkefni</button><button type="button" data-act="dtab:stillingar">Stillingar verkefnis</button>${lb ? `<button type="button" data-act="${esc(lb)}">✓ Loka verkefni</button>` : ""}${window.can && can("eyda") ? `<button type="button" class="danger" data-act="del:verk:${esc(p.id)}">Eyða verkefni…</button>` : ""}</div></details>`);
      }
      const nav = el.querySelector(".dtabs");
      const ct = p && window.u1VerkTab && (DTAB === "undir" || DTAB === "fundir") ? u1VerkTab(p, DTAB) : null;
      if (ct !== null && ct !== undefined) { const body = el.querySelector(".dbody"); if (body) body.innerHTML = ct; }
      if (nav) { if (DTAB !== "stillingar") nav.querySelector('[data-act="dtab:stillingar"]')?.remove(); const by = k => nav.querySelector(`[data-act="dtab:${k}"]`); const f = by("fundir"); if (f) { const nth = (S?.thraedir || []).filter(t => t.verkefniId === p?.id).length + (S?.postar || []).filter(t => t.verkefniId === p?.id).length, dc = f.querySelector(".dc"), nf = +(dc?.textContent || 0); f.firstChild.textContent = "Samskipti "; if (dc) dc.textContent = nf + nth; else if (nth) f.insertAdjacentHTML("beforeend", `<span class="dc">${nth}</span>`); }
        ["yfirlit", "undir", "fundir", "tilbod", "pantanir", "timar", "skrar", "stillingar"].map(by).filter(Boolean).forEach(b => nav.append(b)); }
      if ((!DTAB || DTAB === "yfirlit") && p && window.u2VerkS3) { try { u2VerkS3(el, p); } catch (e) { console.warn("verkyfir", e); } }   // 2.145.0: Yfirlit í útliti S3
      else if (p && window.u2VerkTab) { try { u2VerkTab(el); } catch (e) {} }   // 2.145.1: aðrir flipar snyrtir
    }
    if (kind === "vsk" && window.u1VskTabs) {
      const r = u1VskTabs(id);
      if (r) { const c = (S?.vidskiptavinir || []).find(x => String(x.id) === String(id));
        if (c) { hd.querySelector(".spsup").textContent = "Viðskiptavinur" + (c.kennitala ? " · kt. " + c.kennitala : ""); const us = hd.querySelector(".usub"); if (us) { const ad = [c.heimilisfang, [c.postnumer, c.stadur].filter(Boolean).join(" ")].filter(Boolean).join(", "); us.innerHTML = [ad && window.mapLink ? mapLink(ad) : esc(ad), esc(c.netfang || "")].filter(Boolean).join('<i class="msep"> · </i>'); } }
        const ed = el.querySelector('[data-act^="edit:vsk:"]'), nv = [...el.querySelectorAll("button")].find(b => /\+ Verkefni/.test(b.textContent));
        if (ed) act.append(ed); if (nv) { nv.classList.add("primary"); act.append(nv); }
        { const dl = el.querySelector('[data-act^="del:vsk:"]'); if (dl && MCP) { act.insertAdjacentHTML("beforeend", `<details class="umore"><summary aria-label="Fleiri aðgerðir">⋯</summary><div></div></details>`); dl.className = ""; dl.textContent = "Eyða"; act.querySelector(".umore:last-child>div").append(dl); } }   // 2.113.2: Eyða viðskiptavini týndist
        const kp = el.querySelector(".kpis"), body = el.querySelector(".dbody") || kp?.parentElement;
        if (kp) { const wrap = document.createElement("div"); wrap.className = "uorig"; let n = kp.nextElementSibling; while (n) { const nx = n.nextElementSibling; wrap.append(n); n = nx; }
          kp.insertAdjacentHTML("afterend", r.tabs + (r.body !== null ? `<div class="uvy vsyv">${r.body}</div>` : ""));
          if (r.kps) { kp.insertAdjacentHTML("beforebegin", r.kps); kp.classList.add("u2hidkp"); try { if (!can("fjarmal")) kp.innerHTML = ""; } catch (e) {} }   // 30.12.2026: falda eldra spjaldið bar upphæðir í DOM – tæmt hjá öðrum en admin   // 2.153.2: sama lyklaspjald og yfirlitin
          if (r.body === null) kp.parentElement.append(wrap); }
      }
    }
    if (kind === "tb" && window.salaAPI) {
      const api = salaAPI, T = [...api.TB(), ...api.PN()].find(x => String(x.id) === id);
      if (T) {
        const sup = kick?.querySelector(".kind")?.textContent.trim(); if (sup) hd.querySelector(".spsup").textContent = sup;
        const ed = el.querySelector('[data-act^="tbed:start"]'), pv = el.querySelector('[data-act^="tbpdf:pv"]');
        if (ed) { ed.classList.remove("primary"); act.append(ed); } if (pv) { pv.textContent = "PDF"; act.append(pv); }
        const fs = el.querySelector(".fsels"), sel = fs?.querySelector("select");
        if (sel) { const w = document.createElement("label"); w.className = "ustsel"; w.textContent = "Staða"; w.append(sel); act.append(w); const kd = fs.previousElementSibling; if (kd?.matches(".kind")) kd.remove(); fs.remove(); }
        const L = T.linur || [], has = t => L.some(l => l.teg === t), svL = [has("leiga") && "Leiga", has("sala") && "Sala", has("vinna") && "Þjónusta"].filter(Boolean);
        // Pöntun (2.56.1): sviðið er valið beint (P.svid) – smellt á Leiga · Sala · Þjónusta; án vals ræður tegund línanna eins og áður
        // 2.56.2: svið úr línum eru alltaf á (læst); valið (T.svid) bætir aðeins við sviðum sem engin lína gefur
        const sv = T.pontun ? [...new Set([...svL, ...(T.svid || [])])].sort((a, b) => ["Leiga", "Sala", "Þjónusta"].indexOf(a) - ["Leiga", "Sala", "Þjónusta"].indexOf(b)) : svL, canSv = T.pontun && (() => { try { return !!MCP; } catch (e) { return false; } })();
        if (!ON("leiga") && !ON("sala")) {} // 2.113.2: Core – ekkert svið að sýna
        else if (canSv) hd.insertAdjacentHTML("beforeend", `<div class="usvid">Svið ${["Leiga", "Sala", "Þjónusta"].map(x => { const lk = svL.includes(x), o = sv.includes(x);
          return `<button type="button" class="upill svtog${o ? " dark on" : ""}${lk ? " lock" : ""}" ${lk ? "disabled" : `data-pnsvid="${esc(T.id)}:${x}"`} aria-pressed="${o}" title="${lk ? "Kemur úr línum pöntunarinnar" : o ? "Taka af sviðinu" : "Bæta pöntuninni á sviðið"}">${esc(window.svidHeiti ? svidHeiti(x) : x)}</button>`; }).join("")}</div>`);
        else if (sv.length) hd.insertAdjacentHTML("beforeend", `<div class="usvid">Svið ${sv.map((x, i) => `<span class="upill${i === 0 ? " dark" : ""}">${esc(window.svidHeiti ? svidHeiti(x) : x)}</span>`).join("")}</div>`);
        const tt = api.totals(T) || {}, isP = !!T.pontun;
        let av = "–", avL = "Búnaður";
        if (has("leiga")) { let miss = 0; L.filter(l => l.teg === "leiga").forEach(l => { const v = api.VR().find(x => String(x.id) === String(l.v)); if (!v || v.tegund === "pakki") return; const cap = (+v.fjoldi || 0) - (window.u1Ovirk ? u1Ovirk(v) : 0), oth = api.upptekid(v.id, T.fra, T.til || T.fra, T.id).max || 0; miss += Math.max(0, (+l.magn || 0) - (cap - oth)); }); av = miss ? miss + " vantar" : "allt laust"; }
        else if (has("sala")) { avL = "Lager"; let miss = 0; L.filter(l => l.teg === "sala").forEach(l => { const v = api.VR().find(x => String(x.id) === String(l.v)); miss += Math.max(0, (+l.magn || 0) - (+v?.fjoldi || 0)); }); av = miss ? miss + " vantar" : "allt á lager"; }
        else { avL = "Vinna"; av = L.reduce((a, l) => a + (/klst/.test(l.ein || "") ? +l.magn || 0 : 0), 0).toLocaleString("de-DE") + " klst."; }
        const dd = x => x ? String(x).slice(0, 10).split("-").reverse().map((v, i) => i < 2 ? +v : v).slice(0, 2).join(".") + "." : "–";
        const kp = (a, b) => `<div class="ukp"><small>${esc(a)}</small><b>${esc(b)}</b></div>`;
        /* 2.151.0: framboð (lager/búnaður) sem stöðumerki í hausnum, ekki lykiltala; þriðja lykiltalan er framlegð (sala) eða tímabil (leiga) */
        if (avL !== "Vinna" && !(isP && !["Ný", "Staðfest"].includes(T.stada))) { const okA = !/vantar/.test(av); el.dataset.u2av = (okA ? "ok|" : "wait|") + (okA ? (avL === "Lager" ? "Allt á lager" : "Allur búnaður laus") : av.replace(/^(\d+) vantar.*/, (m0, n0) => n0 + (avL === "Lager" ? " á lager vantar" : " búnaður vantar"))); }
        const FR = has("sala") && window.innflFramlegd && (() => { try { return can("fjarmal"); } catch (e) { return false; } })() ? innflFramlegd(T) : null;   // framlegð byggir á innkaupsverði: aðeins admin
        const k3 = FR && FR.sala > 0 && !FR.vant ? kp("Framlegð · " + Math.round(FR.P) + " %", Math.round(FR.fram).toLocaleString("de-DE") + " kr.") : has("leiga") && T.fra ? kp("Tímabil", dd(T.fra) + (T.til && T.til !== T.fra ? "–" + dd(T.til) : "")) : avL === "Vinna" ? kp("Vinna", av) : "";
        const kpis = `<div class="ukps">${kp("Samtals án VSK", (Math.round(tt.net || 0)).toLocaleString("de-DE") + " kr.")}${isP ? (/Tímabil/.test(k3) ? "" : kp("Afhending", dd(T.fra))) : kp("Gildir til", dd(T.gildir) + (T.gildir && T.stada === "Sent" && String(T.gildir).slice(0, 10) < new Date().toISOString().slice(0, 10) ? " · útrunnið" : ""))}${k3}</div>`;   /* 2.213.0: Afhending er fyrsti dagur tímabilsins – ekki tvisvar */
        const tab = el.querySelector(".tbtab");
        if (tab) { const tv = el.querySelector(".viewtitle"); const rows = L.map(l => { const dg = l.teg === "leiga" ? (+l.dagar || (T.fra ? api.tbDagar(T) : "")) : ""; return `<div class="utbr"><span class="utbn">${window.bunTakn ? bunTakn(l) : ""}<span>${esc(l.heiti || "")}${window.salaAvl ? salaAvl(l, T) : ""}</span></span><span>${esc(String(l.magn ?? ""))}${l.ein && l.ein !== "stk." ? " " + esc(l.ein) : ""}</span><span>${dg || ""}</span><span>${(Math.round(api.lSum(l, T) || 0)).toLocaleString("de-DE")} kr.</span></div>`; }).join("");
          tab.outerHTML = `<div class="utb"><div class="utbr h"><span>Lína</span><span>Magn</span><span>Dagar</span><span>Upphæð</span></div>${rows}</div>`; if (tv) tv.remove(); }
        const lk = [...el.querySelectorAll(".links")]; const bottom = lk.find(x => x.querySelector('[data-act^="tbutg:"],[data-act^="tbverk:"],[data-act^="tbdel:"]'));
        const dl = lk.find(x => x.querySelector('[data-act^="tbpdf:dl"]')); if (dl && bottom) { bottom.prepend(...dl.querySelectorAll("button")); dl.remove(); }
        const sumc = el.querySelector(".rksum"); if (bottom && sumc) sumc.after(bottom);
        // Lýsingarlína án merkja; verkefni sem tengill í sviðslínunni; samtölur í einni línu; næsta skref neðst
        const isP2 = !!T.pontun, nD = T.fra ? api.tbDagar(T) : 0;
        const parts = isP2 ? [T.tengilidur || T.vidskiptavinur, T.simi, T.fra ? u1D.rngIS(T.fra, T.til) : ""] : [T.vidskiptavinur || T.tengilidur, T.fra ? u1D.rngIS(T.fra, T.til) : "", has("leiga") && nD ? nD + (nD === 1 ? " dagur" : " dagar") : "", T.stadsetning];
        const us = hd.querySelector(".usub"); if (us) { const st = T.stadsetning || (isP2 ? T.afhStadur : ""); us.innerHTML = [...parts.filter(Boolean).filter(x => x !== T.stadsetning).map(x => esc(String(x))), st && window.mapLink ? mapLink(st) : st ? esc(st) : ""].filter(Boolean).join(" · "); }
        const pj = [...el.querySelectorAll("p.sub")].find(x => /Verkefni:/.test(x.textContent)); if (pj) { const a = pj.querySelector("a"); const sv = hd.querySelector(".usvid"); if (a && sv) { a.classList.add("usvp"); a.textContent = "Verkefni " + a.textContent + " →"; sv.append(a); } pj.remove(); }
        const sumc2 = el.querySelector(".rksum"); if (sumc2) sumc2.outerHTML = `<div class="utbt"><span>Samtals með VSK</span><b>${(Math.round(tt.tot || 0)).toLocaleString("de-DE")} kr.</b></div>`;
        const bot = [...el.querySelectorAll(".links")].find(x => x.querySelector('[data-act^="tbutg:"],[data-act^="tbverk:"],[data-act^="tbdel:"]'));
        if (bot && MCP) {
          if (isP2) { const NX = { "Ný": ["Staðfesta", "Staðfest"], "Staðfest": ["Afhenda →", "Afhent"], "Afhent": !window.pnSkil || pnSkil(T) ? ["Skila →", "Skilað"] : ["Loka pöntun", "Lokið"], "Skilað": ["Loka pöntun", "Lokið"], "Afpöntuð": ["Taka aftur upp", T.afpontun?.ur === "Staðfest" ? "Staðfest" : "Ný"] }[T.stada];
            const conf = T.netfang && window.poCompose && T.stada !== "Afpöntuð" ? `<button type="button" class="btn" data-act="u1pnconf:${esc(T.id)}">Senda staðfestingu</button>` : "";
            // 2.78.4: ný pöntun má afhenda strax án þess að staðfesta fyrst (Afhenda-hnappurinn sást ekki fyrr en pöntun var staðfest)
            const afhNu = T.stada === "Ný" ? `<button type="button" class="btn" data-act="tbst:${esc(T.id)}:Afhent">Afhenda</button>` : "";
            bot.insertAdjacentHTML("afterbegin", (NX ? `<button type="button" class="btn primary" data-act="tbst:${esc(T.id)}:${esc(NX[1])}">${esc(NX[0])}</button>` : "") + afhNu + conf); }
          else { const sd = bot.querySelector('[data-act^="tbsend:"]');
            // 2.61.0: sent tilboð – næsta skref er samþykki (samþykktargluggi); samþykki viðskiptavinar bíður staðfestingar
            if (T.bidur && !["Samþykkt", "Hafnað"].includes(T.stada)) bot.insertAdjacentHTML("afterbegin", `<button type="button" class="btn primary" data-act="tbst:${esc(T.id)}:Samþykkt">Staðfesta samþykki…</button>`);
            else if (T.stada === "Sent") { bot.insertAdjacentHTML("afterbegin", `<button type="button" class="btn primary" data-act="tbst:${esc(T.id)}:Samþykkt">Samþykkt…</button>`); if (sd) { sd.textContent = "✉ Senda aftur"; bot.append(sd); } }
            else if (sd) { sd.classList.add("primary"); bot.prepend(sd); } }
          act.insertAdjacentHTML("beforeend", `<details class="umore"><summary aria-label="Fleiri aðgerðir">⋯</summary><div><button type="button" data-act="tbpdf:save:${esc(T.id)}">Vista PDF…</button>${isP2 ? `<button type="button" data-act="tbpdf:pv:${esc(T.id)}">Forskoða PDF</button>` : ""}</div></details>`);
          const del = bot.querySelector('[data-act^="tbdel:"]'); if (del) act.querySelector(".umore>div").append(del);
          bot.querySelector('[data-act^="tbpdf:dl"]')?.replaceWith(Object.assign(document.createElement("button"), { type: "button", className: "btn", textContent: "Vista PDF…", onclick: () => doAct("tbpdf:save:" + T.id) }));
        }
        hd._top = kpis;
      }
    }
    if (kind === "vara" && window.u1VaraTop) {
      const top = u1VaraTop(id);
      if (top) {
        // fjarlægja gamla verðspjaldið og Útleigu-hlutann; Breyta/Eyða í hausinn
        el.querySelector(".card")?.matches(".card") && [...el.querySelectorAll(":scope > .card")].slice(0, 1).forEach(c => c.querySelector(".sub-i") && c.remove());
        const ut = [...el.querySelectorAll(".viewtitle")].find(x => x.textContent.trim() === "Útleiga");
        if (ut) { let n = ut.nextElementSibling; ut.remove(); while (n && !n.matches(".viewtitle")) { const nx = n.nextElementSibling; n.remove(); n = nx; } }
        const lk = [...el.querySelectorAll(".links")].find(x => x.querySelector('[data-act^="vrnew:"]')); if (lk) { act.append(...lk.querySelectorAll("button")); lk.remove(); }
        const vv = window.salaAPI?.VR().find(x => String(x.id) === id);
        if (vv?.tegund === "vinna") { [...el.querySelectorAll(".viewtitle")].filter(x => /^Á tilboðum/.test(x.textContent.trim())).forEach(t => { let n = t.nextElementSibling; t.remove(); while (n && !n.matches(".viewtitle,.links,.cmbox")) { const nx = n.nextElementSibling; n.remove(); n = nx; } }); }
        hd._top = `<div class="utop">${top}</div>`;
      }
    }
    (kick || h).before(hd); kick?.remove(); h.remove(); sub?.remove();
    if (hd._top) { const sb = hd.nextElementSibling?.matches?.("p.sub") ? hd.nextElementSibling : hd; sb.insertAdjacentHTML("afterend", hd._top); }
  }
  // Leit í listum: aðeins eftir númeri og heiti (heiti, viðskiptavinur, tengiliður) – ekki dagsetningum, stöðum eða upphæðum
  const keyText = n => {
    if (n.matches(".urow")) { const c = n.children; const t = n.querySelector(".t"); return [c[0]?.matches(".t") ? "" : c[0]?.textContent, t?.textContent, n.dataset.k].filter(Boolean).join(" "); }   // data-k (2.107.0): falin leitarorð, t.d. strikamerki og vörunúmer framleiðanda
    if (n.matches(".lrow")) return [n.querySelector(".nr")?.textContent, n.querySelector(".lt")?.textContent].filter(Boolean).join(" ");
    if (n.matches(".porow")) return [n.querySelector(".pofrom")?.textContent, n.querySelector(".ls")?.textContent].filter(Boolean).join(" ");
    return n.textContent;
  };
  function applyFilt(sl) {
    const q = fold(flt.trim()), rows = sl.querySelectorAll(".urow,.lrow,.vrow,.row,.item,.porow,tr");
    // Falið með !important: símalistinn (simi/simi.css › .smlc .urow) setur display með !important, sem venjulegt inline-gildi vinnur ekki – leitin síaði ekkert í síma
    const syna = (n, s) => { if (s) n.style.removeProperty("display"); else n.style.setProperty("display", "none", "important"); };
    rows.forEach(n => { if (n.closest(".phead,.spfilt") || n.matches(".ucols")) return; syna(n, !q || fold(keyText(n)).includes(q)); });
    // fela hópfyrirsagnir sem standa eftir tómar
    sl.querySelectorAll(".ugrp").forEach(g => { let x = g.nextElementSibling, any = false; while (x && !x.matches(".ugrp")) { if (x.style.display !== "none" && (x.matches(".urow,.lrow,.porow"))) { any = true; break; } x = x.nextElementSibling; } syna(g, !q || any); });
    // Símaspjöld (listify í simi/rammi.js) sem standa eftir tóm
    sl.querySelectorAll(".smlist > .smlc").forEach(c => syna(c, !q || [...c.querySelectorAll(".urow,.lrow,.porow")].some(n => n.style.display !== "none")));
    let e0 = sl.querySelector(".fltnone"), vis = [...rows].some(n => n.style.display !== "none" && !n.closest(".phead"));
    if (q && !vis) { if (e0) e0.textContent = `Ekkert fannst fyrir „${flt.trim()}“.`; else { const ft = sl.querySelector(".spfoot"), ml = sl.querySelector(".smlist"), h = `<div class="uempty fltnone">Ekkert fannst fyrir „${esc(flt.trim())}“.</div>`; if (ft) ft.insertAdjacentHTML("beforebegin", h); else ml?.insertAdjacentHTML("beforebegin", h); } } else e0?.remove();
  }

  // Upphafsskjár: ekkert valið í vinstri stiku – aðeins merkið, þrívítt og snýst (CSS 3D, engin aukasöfn)
  function startHTML() {
    // Atrium-merkið sem vírmynd (sömu fletir og í merkinu, aðeins útlínur), kyrrt
    const P = ["0,0 72,0 58,14 0,14", "0,14 58,14 72,28 0,28", "72,0 72,28 58,14", "100,0 100,72 86,58 86,0", "86,0 86,58 72,72 72,0", "100,72 72,72 86,58",
      "100,100 28,100 42,86 100,86", "100,86 42,86 28,72 100,72", "28,100 28,72 42,86", "0,100 0,28 14,42 14,100", "14,100 14,42 28,28 28,100", "0,28 28,28 14,42"];
    // 2.93.3: sama samsetning og á innskráningu – Atrium-merkið og merki fyrirtækisins hlið við hlið, jafnhá (ljóst/dökkt eftir þema)
    const L = (window.ORG && (ORG.merki || ORG.logo)) || {}, dk = document.documentElement.dataset.theme !== "light", v = dk ? "dokk" : "ljos", co = ORG.nafn !== "Atrium" && (dk ? (L.dokk || L.ljos) : (L.ljos || L.dokk)); // 2.142.0: fylgir völdu þema (ljóst/dökkt), sömu litir í öllum uppsetningum
    const ver = `<div class="uver">Atrium ${esc(typeof APP_VERSION !== "undefined" ? APP_VERSION : "")}</div>`;
    // 2.103.3: áskriftarleið fyrirtækisins undir merkjunum (t.d. COMPLETE eða PRO · YFIRSÝN)
    const ln = window.leidNu ? leidNu() : null, lt = ln ? [ln.heiti, ...(ln.auka || []).map(k => window.PAKKAR?.[k]?.[0] || k)].join(" · ") : "";
    const lh = lt ? `<div class="ustleid" title="Áskriftarleið">${esc(lt)}</div>` : "";
    if (co) return `<div class="ustart ${dk ? "ustdark" : "ustljos"}" data-th="${v}">${lh ? `<div class="ustcol">` : ""}<div class="ustpair"><div class="ustatr2"><img class="ustmk" src="icons/atrium-merki-${v}.svg" alt="Atrium"><img class="ustwd" src="icons/atrium-ordmerki-${v}.svg" alt=""></div><span class="ustsep" aria-hidden="true"></span><img class="ustco2" src="${esc(co)}" alt="${esc(ORG.nafn || "")}"></div>${lh ? lh + `</div>` : ""}${ver}</div>`;
    return `<div class="ustart ${dk ? "ustdark" : "ustljos"}" data-th="${v}"><svg class="uwire" viewBox="-4 -4 108 108" aria-label="Atrium" role="img">${P.map(pt => `<polygon points="${pt}"/>`).join("")}</svg><div class="u3name">ATRIUM</div>${lh}${ver}</div>`;
  }


  // Fleiri gluggar (2.33.0): staða hvers glugga í slóðinni (#t=flipi&o=atriði&d=undirflipi) – opna í nýjum glugga og muna stað við endurhleðslu
  const winHash = (t, o, dt) => "#t=" + encodeURIComponent(t || "") + (o ? "&o=" + encodeURIComponent(o) : "") + (o && dt && dt !== "yfirlit" ? "&d=" + encodeURIComponent(dt) : "");
  const winUrl = (t, o, dt) => location.pathname + location.search + winHash(t, o, dt);
  const fromHash = () => { const m = location.hash.match(/^#t=([^&]*)(?:&o=([^&]*))?(?:&d=([^&]*))?/); if (!m) return false; const t = decodeURIComponent(m[1] || ""); if (!t) return false;
    tab = t; DETAIL = m[2] ? decodeURIComponent(m[2]) : null; if (m[3]) DTAB = decodeURIComponent(m[3]); return true; };
  let _wk = "";
  const syncHash = () => { if (!desk()) return; const h = tab === "upphaf" ? "" : winHash(tab, DETAIL, DTAB); if (h === _wk) return; _wk = h; try { history.replaceState(history.state, "", location.pathname + location.search + h); } catch (e) {} };
  window.u1OpenWin = (t, o, dt) => { const w = window.open(winUrl(t, o, dt), "atrium-" + Date.now(), "popup,width=1280,height=860"); if (!w) toast?.("Leyfðu sprettiglugga til að opna í nýjum glugga"); };
  // ⌘/Ctrl-smellur eða miðjusmellur á línu opnar atriðið í nýjum glugga
  const winClick = e => { const r = e.target.closest?.("[data-open]"); if (!r || !document.body.classList.contains("ui1") || !desk()) return;
    if (!(e.metaKey || e.ctrlKey || e.button === 1)) return; e.preventDefault(); e.stopImmediatePropagation(); u1OpenWin(tab, r.getAttribute("data-open")); };
  document.addEventListener("click", winClick, true); document.addEventListener("auxclick", e => { if (e.button === 1) winClick(e); }, true);
  document.addEventListener("mousedown", e => { if (e.button === 1 && e.target.closest?.("[data-open]")) e.preventDefault(); }, true);
  document.addEventListener("click", e => { const b = e.target.closest('[data-ui1="win"]'); if (!b) return; u1OpenWin(tab, DETAIL, DTAB); });
  if (!(desk() && fromHash()) && wideScr()) { tab = "upphaf"; }
  // 2.94.3: smellt aftur á opinn yfirflokk fer á yfirlit hans (ekki á upphafsskjáinn – grái skjárinn poppaði upp við hvern smell á t.d. Heim).
  // Upphafsskjárinn opnast aðeins með smelli á merkið efst í vinstri stikunni.
  document.addEventListener("click", e => { const b = e.target.closest('#sitems .tab:not(.tsub)[aria-current="page"]'); if (!b || !document.body.classList.contains("ui1") || !wideScr()) return; e.preventDefault(); e.stopImmediatePropagation();
    const t0 = b.dataset.tab; if (tab === t0 && !DETAIL && !window.STSUB) return; DETAIL = null; window.STSUB = null; tab = t0; render(); }, true);
  document.addEventListener("click", e => { const b = e.target.closest(".side .cobrand, .side .logo, .side .abrand"); if (!b || !document.body.classList.contains("ui1") || !wideScr()) return; e.preventDefault(); e.stopImmediatePropagation(); DETAIL = null; window.STSUB = null; tab = "upphaf"; render(); }, true);
  // Til baka (2.38.0): saga yfir skjái og spjöld sem opnuð eru (flipi, atriði, undirflipi, stillingasíða); ← Til baka, Alt+← og bakhnappur músar
  const NAV = []; let navLast = null, navBusy = false;
  // 2.144.1: liður í stiku (eða merkið) opnar upphafssíðu hlutans – sagan hreinsast, enginn „Til baka“ þar
  let navRoot = false;
  document.addEventListener("click", e => { if (e.target.closest?.("#sitems .tab, .side .abrand")) navRoot = true; }, true);
  const navNow = () => ({ tab, o: DETAIL || null, d: (typeof DTAB !== "undefined" && DETAIL ? DTAB : null) || null, st: window.STSUB || null });
  const navKey = x => x ? [x.tab, x.o, x.d, x.st].join("|") : "";
  const navTrack = () => { if (!desk() || !document.body.classList.contains("ui1")) return; const n = navNow();
    if (navBusy) { navBusy = false; navLast = n; return; }
    if (navRoot) { navRoot = false; NAV.length = 0; navLast = n; return; }
    // Hliðarskref (2.47.2) fara ekki í söguna: að skipta um svið/undirflipa innan sama hluta (Leiga · Sala · Þjónusta …)
    // eða um flipa á sama spjaldi. „Til baka“ fer þá þangað sem hlutinn eða spjaldið var opnað frá (t.d. Meira eða listinn).
    // Frá yfirliti hluta (t.d. Pantanir › Yfirlit) er ekki hliðarskref (2.63.2): „Til baka“ fer aftur á yfirlitið
    const fromYf = navLast && /yf$|^yfirlit$/.test(navLast.tab || "");
    const lateral = navLast && (!fromYf && !n.o && !navLast.o && n.st === navLast.st && secOf(n.tab) === secOf(navLast.tab)) || (n.o && n.o === navLast?.o && n.tab === navLast?.tab);
    if (navLast && navKey(n) !== navKey(navLast)) { if (n.tab === "upphaf") NAV.length = 0; else if (!lateral) { NAV.push(navLast); if (NAV.length > 60) NAV.shift(); } }
    navLast = n; };
  const navBtn = () => { document.querySelectorAll("#view .uback:not(.simback)").forEach(x => x.remove()); if (!NAV.length || tab === "upphaf" || !desk()) return;
    if (!DETAIL && !NAV[NAV.length - 1].o) return;   // 2.145.13: ekki „Til baka“ þegar aðeins er flett milli flipa
    const prev = NAV[NAV.length - 1], lab = (secOf(prev.tab)?.tabs || []).find(t => t[0] === prev.tab)?.[1] || "";
    const btn = `<button type="button" class="uback" data-ui1="back" title="Til baka${lab ? " – " + esc(lab) : ""} (Alt+←)"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>Til baka</button>`;
    if (document.querySelector("#view .backrow .back, #view .pback, #view .simback")) return;   // 2.88.2: skjárinn hefur þegar sinn „Til baka“ – ekki tvo
    const det = DETAIL && document.querySelector("#view .spdet"), ph = document.querySelector("#view .phead, #view .uhead > div:first-child");
    if (det) det.insertAdjacentHTML("afterbegin", btn); else if (ph) ph.insertAdjacentHTML("afterbegin", btn); else document.getElementById("view")?.insertAdjacentHTML("afterbegin", btn); };
  // Skrunstaða (2.50.7): hver staður í sögunni man hvar var skrunað – „Til baka“ fer þangað aftur, ekki efst
  document.addEventListener("scroll", e => { if (!navLast || navBusy) return; const t = e.target;
    if (t === document || t === document.documentElement || t === document.scrollingElement) navLast.y = window.scrollY;
    else if (t?.classList?.contains("splist")) navLast.ly = t.scrollTop;
    else if (t?.id === "view" || t?.classList?.contains("spdet")) navLast.vy = t.scrollTop; }, { capture: true, passive: true });
  const navRestore = p => { const go = () => { if (p.y != null) window.scrollTo(0, p.y);
      const sl = document.querySelector("#view .splist"); if (sl && p.ly != null) sl.scrollTop = p.ly;
      const sd = document.querySelector("#view .spdet") || document.getElementById("view"); if (sd && p.vy != null) sd.scrollTop = p.vy; };
    requestAnimationFrame(() => { go(); requestAnimationFrame(go); }); setTimeout(go, 120); };
  // Svið pöntunar valið beint (2.56.1)
  document.addEventListener("click", e => { const b = e.target.closest("[data-pnsvid]"); if (!b) return; e.preventDefault(); e.stopPropagation();
    const [id, x] = b.dataset.pnsvid.split(":"), T = window.salaAPI?.PN().find(P => String(P.id) === id); if (!T) return;
    const cur = (T.svid || []).slice();
    const nx = cur.includes(x) ? cur.filter(y => y !== x) : [...cur, x].sort((a, b) => ["Leiga", "Sala", "Þjónusta"].indexOf(a) - ["Leiga", "Sala", "Þjónusta"].indexOf(b));
    saveSnapshot(s => { const P = (s.pantanir || []).find(P => String(P.id) === id); if (P) P.svid = nx.length ? nx : null; }).then(() => render()).catch(() => {}); }, true);
  window.u1Back = () => { const prev = NAV.pop(); if (!prev) return false; navBusy = true; tab = prev.tab; DETAIL = prev.o; if (prev.d && typeof DTAB !== "undefined") DTAB = prev.d; window.STSUB = prev.st; full = false; render(); navRestore(prev); return true; };
  document.addEventListener("click", e => { if (!e.target.closest?.('[data-ui1="back"]')) return; e.preventDefault(); u1Back(); });
  document.addEventListener("keydown", e => { if (e.altKey && e.key === "ArrowLeft" && document.body.classList.contains("ui1") && desk() && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) { if (u1Back()) e.preventDefault(); } });
  document.addEventListener("mouseup", e => { if (e.button === 3 && document.body.classList.contains("ui1") && desk() && NAV.length) { e.preventDefault(); u1Back(); } });
  // Árekstur flaggaður á línunum sjálfum með rauðu (2.57.2): lína með búnaði sem er ekki laus, eða pakki sem inniheldur hann
  function flagLines() {
    let D = null; try { D = DETAIL; } catch (e) {} if (!D || !String(D).startsWith("tb:")) return; const api = window.salaAPI; if (!api?.arekstrar) return;
    const id = String(D).slice(3), T = api.PN().find(x => String(x.id) === id) || api.TB().find(x => String(x.id) === id); if (!T) return;
    const el = document.getElementById("view"); if (!el) return;
    const ar = api.arekstrar(T); if (!ar.length) return;
    const bad = new Map(ar.map(a => [String(a.v.id), a])), VR = api.VR();
    const lineBad = l => { if (l.v == null) return null; const v = VR.find(x => String(x.id) === String(l.v)); if (!v) return null; if (bad.has(String(v.id))) return [bad.get(String(v.id))];
      if (v.tegund === "pakki") { const hits = (v.innihald || []).map(i => bad.get(String(i.v))).filter(Boolean); return hits.length ? hits : null; } return null; };
    const note = hs => hs.map(a => `${a.v.heiti}: vantar ${Math.max(0, a.need - a.laus)} (${a.laus} laus af ${a.fj})`).join(" · ");
    (T.linur || []).forEach(l => { const hs = lineBad(l); if (!hs) return;
      el.querySelectorAll(`[data-lid="${CSS.escape(String(l.id))}"]`).forEach(r => { r.classList.add("tbbad"); if (!r.querySelector(".tbbadn")) r.insertAdjacentHTML("beforeend", `<div class="tbbadn">⚠ ${esc(note(hs))}</div>`); });
      el.querySelectorAll(".utb .utbr").forEach(r => { const f = r.firstElementChild; if (f && f.textContent.trim() === String(l.heiti || "").trim() && !r.classList.contains("tbbad")) { r.classList.add("tbbad"); f.title = note(hs); r.insertAdjacentHTML("afterend", `<div class="tbbadn tbbadv">⚠ ${esc(note(hs))}</div>`); } }); });
  }
  const _ri = renderI; renderI = function () { const r = _ri.apply(this, arguments); syncHash(); try { navTrack(); navBtn(); } catch (e) {} try { flagLines(); } catch (e) {} return r; };
  window.render = renderI; try { render = renderI; } catch (e) {}

  document.addEventListener("click", e => { const b = e.target.closest('[data-ui1="exp"]'); if (!b) return; full = !full; render(); });
  // Loka spjaldi: listinn fer aftur yfir allan skjáinn
  const closeDet = () => { DETAIL = null; full = false; render(); };
  document.addEventListener("click", e => { const b = e.target.closest('[data-ui1="close"]'); if (!b) return; closeDet(); });
  document.addEventListener("click", e => { if (!e.target.closest('[data-ui1="deila"]')) return; try { window.spDeila(DETAIL); } catch (x) {} });
  // 2.131.5: smellur á autt svæði í listanum (fyrir neðan línurnar) lokar spjaldinu
  document.addEventListener("click", e => { try { if (!DETAIL || !document.body.classList.contains("ui1")) return; } catch (x) { return; }
    const sl = e.target.closest(".split .splist"); if (!sl) return;
    if (e.target.closest("a,button,input,select,textarea,label,[data-open],[data-act],[role=button],.lrow,.urow,tr,.uhead,.phead,.ulbar,.spfilt,.ukbd")) return;
    closeDet(); });
  // Smellt aftur á valið atriði í listanum: spjaldið lokast og stóri listinn birtist aftur
  document.addEventListener("click", e => { if (!DETAIL || !desk() || !document.body.classList.contains("ui1") || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const r = e.target.closest?.(".splist [data-open]"); if (!r || e.target.closest("button, a, input, select, label") && e.target.closest("button, a, input, select, label") !== r) return;
    if (r.getAttribute("data-open") !== String(DETAIL)) return; e.preventDefault(); e.stopImmediatePropagation(); closeDet(); }, true);
  document.addEventListener("keydown", e => { if (e.key !== "Escape" || !DETAIL || !document.body.classList.contains("hassplit") || !document.querySelector(".split .spdet") || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) return; const sw = document.getElementById("sheetwrap"); if (sw && !sw.hidden) return; if (document.querySelector("dialog[open], .modal.open")) return; e.preventDefault(); closeDet(); });
  // Flýtilyklar í listum: ↑↓ fletta, Enter opna, N nýtt
  // 2.71.1: sama aðgerð fyrir lykla og hnappana neðst í listanum (spfoot)
  const kbList = k => {
    if (k === "/") { const i = document.querySelector(".splist .spfilt input, #poqi"); if (i) { i.focus(); i.select?.(); return true; } return false; }
    const rows = [...document.querySelectorAll(".splist [data-open]")].filter(r => r.offsetParent && r.style.display !== "none"); 
    const nb = document.querySelector('.splist .phead [data-act^="fabnew"], .splist .phead .pnew, .splist .phead .btn.primary');
    if (k === "n" || k === "N") { if (nb) { nb.click(); return true; } return false; }
    if (!rows.length) { toast("Enginn listi til að fletta í"); return false; }
    const cur = rows.findIndex(r => r.classList.contains("spsel"));
    if (k === "ArrowDown" || k === "ArrowUp") { const i = cur < 0 ? (k === "ArrowDown" ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, cur + (k === "ArrowDown" ? 1 : -1))); rows[i].click(); setTimeout(() => document.querySelector(".splist .spsel")?.scrollIntoView({ block: "nearest" }), 30); return true; }
    if (k === "Enter") { (rows[cur] || rows[0]).click(); return true; }
    return false; };
  document.addEventListener("keydown", e => {
    if (!document.querySelector("#view .splist") || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "") || document.activeElement?.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return; const sw = document.getElementById("sheetwrap"); if (sw && !sw.hidden) return;
    if (document.querySelector(".dpop, dialog[open]")) return;
    if (e.key === "Enter" && document.activeElement?.matches?.("button, a, [role=button]") && !document.activeElement.closest(".splist [data-open]")) return;
    if (["ArrowDown", "ArrowUp", "Enter", "n", "N"].includes(e.key) && kbList(e.key)) e.preventDefault();
  });
  document.addEventListener("click", e => { const b = e.target.closest(".spfoot [data-kb]"); if (!b) return; e.preventDefault(); kbList(b.dataset.kb); });
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "") && document.querySelector(".spfilt input, #poqi")) { e.preventDefault(); const i = document.querySelector(".spfilt input, #poqi"); i.focus(); i.select?.(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { const q = document.getElementById("topq"); if (q) { e.preventDefault(); q.focus(); } }
  });
  window.addEventListener("resize", () => { clearTimeout(renderI._r); renderI._r = setTimeout(() => S && render(), 200); });

  /* ---------- Tilboð eftir sviði (síað eftir línutegund) ---------- */
  const A = () => window.salaAPI;
  const tbView = f => () => { A()?.tbLina(f); return window.VIEWS_EXT.ltilbod_i(); };
  if (window.VIEWS_EXT?.ltilbod) {
    VIEWS_EXT.ltilbod_i = VIEWS_EXT.ltilbod;
    Object.assign(VIEWS_EXT, { ltilbod: tbView(""), tbl: tbView("leiga"), tbs: tbView("sala"), tbt: tbView("vinna"), vyfir: () => vYfirVL() });
    ["tbl", "tbs", "tbt"].forEach(k => { if (window.NEWBTN && NEWBTN.ltilbod) NEWBTN[k] = NEWBTN.ltilbod; if (window.FAB_EXT?.ltilbod) FAB_EXT[k] = FAB_EXT.ltilbod; });
    ["tbl", "tbs", "tbt"].forEach(k => LIST.add(k));
  }

  /* ---------- Vörulisti › Yfirlit: leiga, sala og þjónusta (úr samþykktum tilboðum og pöntunum) ---------- */
  const MN = ["jan", "feb", "mar", "apr", "maí", "jún", "júl", "ágú", "sep", "okt", "nóv", "des"];
  const krM = n => (n / 1e6).toFixed(1).replace(".", ",") + " m.kr.";
  const krs = n => Math.round(n).toLocaleString("de-DE") + " kr.";
  function vYfirVL() {
    const api = A(); if (!api) return `<div class="empty">Vörulistinn er ekki virkur.</div>`;
    const now = new Date(), mon = []; for (let i = 11; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); mon.push({ k: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), l: MN[d.getMonth()], L: 0, S: 0, V: 0 }); }
    const byK = Object.fromEntries(mon.map(m => [m.k, m]));
    // 5.12.2026: sama skilgreining og „Selt 12 mán.“ hjá Viðskiptavinum (salaAPI.seld: samþykkt tilboð án pöntunar + staðfestar pantanir og síðar).
    // Áður taldist samþykkt tilboð og pöntunin sem varð úr því bæði – tvítalið.
    const docs = api.seld ? api.seld() : [...api.TB().filter(T => T.stada === "Samþykkt"), ...api.PN().filter(P => P.stada !== "Ný")];
    docs.forEach(T => { const k = String(T.fra || T.dags || "").slice(0, 7), m = byK[k]; if (!m) return;
      (T.linur || []).forEach(l => { const v = api.lSum(l, T) || 0; if (l.teg === "leiga") m.L += v; else if (l.teg === "sala") m.S += v; else m.V += v; }); });
    // 5.12.2026: lykiltölurnar (Samþykkt sala 12 mán. og svið) yfir sama tímabil og „Selt 12 mán.“ hjá Viðskiptavinum – síðustu 12 mánuðir til dagsins í dag,
    // án VSK og eftir afslátt skjals (netOf), skipt á svið eftir línum. Súluritið eftir mánuðum er óbreytt.
    const d0 = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()), isoL = x => x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"), m12 = isoL(d0), t0 = isoL(now);
    const tot = { L: 0, S: 0, V: 0 };
    docs.filter(T => { const k = String(T.fra || T.dags || "").slice(0, 10); return k >= m12 && k <= t0; }).forEach(T => {
      const ls = (T.linur || []).map(l => [l.teg, api.lSum(l, T) || 0]), br = ls.reduce((a, x) => a + x[1], 0), f = br ? ((api.netOf ? api.netOf(T) : br) || 0) / br : 0;
      ls.forEach(([t, v]) => { if (t === "leiga") tot.L += v * f; else if (t === "sala") tot.S += v * f; else tot.V += v * f; }); });
    const opin = api.TB().filter(T => T.stada === "Sent" || T.stada === "Drög"), opinV = opin.reduce((a, T) => a + (T.linur || []).reduce((b, l) => b + (api.lSum(l, T) || 0), 0), 0);
    const VR = api.VR(), lei = VR.filter(v => api.vDeild(v) === "leiga" && v.tegund !== "vinna" && v.tegund !== "pakki"), sol = VR.filter(v => api.vDeild(v) === "sala" && v.tegund !== "vinna");
    const fj = (() => { try { return can("fjarmal"); } catch (e) { return false; } })();   // lagervirði byggir á innkaupsverði: aðeins admin
    const lagV = sol.reduce((a, v) => a + (+v.fjoldi || 0) * (+v.innkaupsverd || +v.soluverd || 0), 0);
    // Nýting næstu 30 daga: frátekið hæsta dagsgildi á móti fjölda
    const iso = d => d.toISOString().slice(0, 10), f0 = iso(now), f1 = iso(new Date(now.getTime() + 30 * 864e5));
    const nyt = lei.map(v => { const u = api.upptekid(v.id, f0, f1); return { v, max: u.max, n: u.bs.length, cap: +v.fjoldi || 0 }; });
    const full = nyt.filter(x => x.cap && x.max >= x.cap).sort((a, b) => b.n - a.n), most = nyt.filter(x => x.n).sort((a, b) => b.n - a.n || b.max / (b.cap || 1) - a.max / (a.cap || 1));
    // Skjáyfirferð 5.12 (A19): sama regla og sían „Undir lágmarki“ í Vörulista (ui1-skjair.js › low0) – lágmark vörunnar, 2 ef ekkert er skráð
    const lmk = v => +v.lagmark || 2, lag = sol.filter(v => (+v.fjoldi || 0) <= lmk(v)).sort((a, b) => (+a.fjoldi || 0) / lmk(a) - (+b.fjoldi || 0) / lmk(b));
    const mx = Math.max(1, ...mon.map(m => m.L + m.S + m.V)), H = 110;
    const bars = mon.map((m, i) => { const t = m.L + m.S + m.V, h = v => Math.max(v ? 2 : 0, Math.round(v / mx * H));
      return `<div class="vyb"><span class="vyv${i === 11 ? " on" : ""}">${t ? (t / 1e6).toFixed(1).replace(".", ",") : ""}</span><div class="vys"><i style="height:${h(m.V)}px;background:#9DB7D3"></i><i style="height:${h(m.S)}px;background:#5E86B3"></i><i style="height:${h(m.L)}px;background:#1F5A96"></i></div><span class="vyl">${m.l}</span></div>`; }).join("");
    const kpi = (l, v) => `<div class="vyk"><small>${l}</small><b>${v}</b></div>`;
    // „Sjá öll N“ þegar fleiri en sýndar línur eru til (A19: Opin tilboð sýndi 4 af 5 án þess að segja það) – opnar listann með sömu síu
    const card = (t, hint, rows, empty, more) => `<section class="card vyc"><h3>${t}</h3><div class="vyh">${hint}</div>${rows.length ? rows.map(([a, b]) => `<div class="vyr"><span>${a}</span><span>${b}</span></div>`).join("") : `<div class="vyh">${empty}</div>`}${more && more[0] > rows.length ? `<button type="button" class="vymore" onclick="${more[1]}">Sjá öll ${more[0]}</button>` : ""}</section>`;
    const sw = (c, t) => `<span class="vysw"><i style="background:${c}"></i>${t}</span>`;
    // Tekjur (12 mán. og á mánuði) eru fjármál: aðeins admin – aðrir sjá opin tilboð, bókanir og lager
    return `<div class="vyk6">${fj ? kpi("Samþykkt sala 12 mán.", krM(tot.L + tot.S + tot.V)) + kpi("Leiga", krM(tot.L)) + kpi("Sala", krM(tot.S)) + kpi("Þjónusta", krM(tot.V)) : ""}${kpi("Opin tilboð", krM(opinV))}${fj ? kpi("Lagervirði sölu", krM(lagV)) : ""}</div>
      ${fj ? `<section class="card vyc"><div class="vyt"><h3>Tekjur á mánuði <span class="vyh">· m.kr. · samþykkt tilboð og pantanir</span></h3><span>${sw("#1F5A96", "Leiga")}${sw("#5E86B3", "Sala")}${sw("#9DB7D3", "Þjónusta")}</span></div><div class="vybars">${bars}</div></section>` : ""}
      <div class="vy3">${card("Mest bókað", "Næstu 30 dagar", most.slice(0, 4).map(x => [esc(x.v.heiti), `${x.n} ${x.n === 1 ? "bókun" : "bókanir"} · mest ${x.max} af ${x.cap} í einu`]), "Engar bókanir framundan.")}
      ${card("Uppbókað", "Íhuga að kaupa fleiri", full.slice(0, 4).map(x => [esc(x.v.heiti), `<span class="vyred">${x.max} af ${x.cap}</span>`]), "Ekkert uppbókað næstu 30 daga.")}
      ${card("Undir lágmarki", "Söluvörur á eða undir lágmarki (2 ef ekkert lágmark)", lag.slice(0, 4).map(v => [esc(v.heiti), `<span class="${(+v.fjoldi || 0) === 0 ? "vyred" : ""}">${+v.fjoldi || 0} stk.${+v.lagmark ? " · lágmark " + (+v.lagmark) : ""}</span>`]), "Allt í lagi.", [lag.length, "doAct('u1vf:svorur:low');doAct('tab:svorur')"])}
      ${card("Opin tilboð", "Send eða í drögum", opin.slice(0, 4).map(T => [`<span class="nr">${esc(T.nr || "")}</span> ${esc(T.heiti || "")}`, krs((T.linur || []).reduce((b, l) => b + (api.lSum(l, T) || 0), 0))]), "Engin opin tilboð.", [opin.length, "doAct('u1vf:ltilbod:opin');doAct('tab:ltilbod')"])}
      ${card("Leigubúnaður", "Í vörulista", [["Tæki", lei.length], ["Stykki alls", lei.reduce((a, v) => a + (+v.fjoldi || 0), 0)], ["Pakkar", VR.filter(v => v.tegund === "pakki").length]], "")}
      ${card("Söluvörur", "Í vörulista", [["Vörur", sol.length], ["Á lager alls", sol.reduce((a, v) => a + (+v.fjoldi || 0), 0) + " stk."], ...(fj ? [["Lagervirði", krs(lagV)]] : [])], "")}</div>`;
  }

  /* ---------- Heim: samantekt án spjaldanna efst, merki fyrirtækisins neðst ---------- */
  const _heim = window.vHeim2;
  if (_heim) window.vHeim2 = function () {
    const l = ORG.merki || ORG.logo || {}, src = l.ljos || l.dokk || "";
    const k = klukka ? klukka() : null, g = (window.vikumarkOf ? vikumarkOf(ME()) : +CFG().vikumark) || 40, wk = (weekSum(0, STARFS().length > 1 ? ME() : null, true) || 0) + (k && window.liveWeekH ? liveWeekH(k.start) : 0);
    const bar = ON("timar") ? `<div class="usum"><div><small>Vikan þín</small><b>${num(Math.round(wk * 10) / 10)} <small>af ${num(g)} klst.</small></b></div><div class="usb"><div class="ubar"><i style="width:${Math.min(100, wk / g * 100)}%"></i></div><div class="usl"><span>${num(Math.max(0, Math.round((g - wk) * 10) / 10))} klst. eftir af vikunni</span><span><a href="#" data-act="tab:timar">Opna vikuna →</a></span></div></div></div>` : "";
    return _heim().replace(/Bíður þín/g, "Óklárað").replace('<div class="h2grid3">', bar + '<div class="h2grid3">') + (src ? `<div class="h2logo"><img src="${esc(src)}" alt="${esc(ORG.nafn || "")}"></div>` : "");
  };
})();
