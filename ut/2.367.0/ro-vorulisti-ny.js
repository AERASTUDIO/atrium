/* Nýtt útlit – Vörulisti í tölvu (atrium-verk #22; Dagur: Já, leið A, 30.12.2026). Aðeins þegar html hefur .ro.n3 og skjárinn er 1024 px eða breiðari;
   annars teikna ro-vorulisti.js, ro-utleiga.js og ro-yfirlit.js eins og áður. Síminn er óbreyttur.
   1 Listi: sama snið og Viðskiptavinir (ny-pan- og ny-vsk-klasar): leit, staða, svið, röðun og flokkar í síuspjaldi, ein tafla í stafrófsröð.
   2 Útleiga og Yfirlit fá sama haus og Listi, svo fliparnir standa kyrrir. Innihaldið er fært óbreytt inn í rammann (sala.js › vUtleiga, utlit-i.js › vYfirVL).
     Síur Útleigu eru lesnar úr valreitunum sem skjárinn teiknar og nota sömu data-act. Svið á Yfirliti felur það sem á ekki við.
   3 „Ótalið“ þegar enginn fjöldi er skráður (autt eða 0). „Í viðgerð“ og „Þarf skoðun“ standa undir „Laust í dag“.
   4 „Breyta verði“ og „Gefa vörunúmer“ eru undir ⋯ (sömu aðgerðir og réttindi og áður).
   Gögnin koma úr ui1-skjair.js › lvorur / svorur / vvinna (window.__roVL) og salaAPI. Sía og flokkur eru geymd þar (u1vf:<listi>).
   Engin ný gögn. Ný klasanöfn (athuguð við eldri kóða): ny-vl og ny-vl-*. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const BREITT = matchMedia("(min-width: 1280px)"), TOLVA = matchMedia("(min-width: 1024px)");
  const A = () => { const h = document.documentElement.classList; return h.contains("ro") && h.contains("n3") && TOLVA.matches; };
  const TEG = [["lvorur", "Leiga", "#5682BB"], ["svorur", "Sala", "#AB723C"], ["vvinna", "Þjónusta", "#519160"]];   // litir: sömu og í Pöntunum
  const RODUN = new Intl.Collator("is", { numeric: true }), MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const dg = s => { const [y, m, d] = String(s || "").slice(0, 10).split("-").map(Number); return d && MN[m - 1] ? `${d}. ${MN[m - 1]}` : ""; };
  const fold = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ð/g, "d").replace(/þ/g, "th").replace(/æ/g, "ae");
  const flipi = () => tr(() => tab, "lvorur"), opid = () => !!tr(() => DETAIL, null), q0 = () => String(window.u1Q || "");
  const fjarmal = () => !!tr(() => can("fjarmal"), false);
  const tabs = () => { const t = flipi(); return tr(() => secOf(t).tabs, []).map(x => x[0]).filter(k => tr(() => !window.tabOn || tabOn(k), true)); };
  const ein = (n, a, b) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? a : b}`;
  let RADA = "nafn", YSV = "", SIDAST = null;   // röðun, svið á Yfirliti og vörurnar úr síðustu teikningu (svo leitin reikni þær ekki aftur við hvern staf)

  /* ---------- Tákn eftir flokki (heiti flokksins ræður; annars táknið sem appið notar fyrir búnað) ---------- */
  const TAKN = [
    [/skilti/, '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 10.5v3M10.5 10.5v3M14 10.5v3M17 10.5v3"/>'],
    [/drykk|veiting|matur|eldh|kaffi/, '<path d="M6 8h10v7a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M9 5V3.5M13 5V3.5"/>'],
    [/\bbar(ir)?\b|kael/, '<path d="M5 4h14l-7 8zM12 12v7M8.5 19.5h7"/>'],
    [/leik|spil/, '<rect x="4.5" y="4.5" width="15" height="15" rx="3"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" stroke-width="2.4"/>'],
    [/hljod/, '<path d="M7 3.5h10v17H7z"/><circle cx="12" cy="8.5" r="1.6"/><circle cx="12" cy="15" r="2.8"/>'],
    [/ljos|reyk/, '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>'],
    [/bord|husg|stol/, '<path d="M3 8h18M6 8v11M18 8v11"/>'],
    [/myndir|ljosmynd|skraut|myndav/, '<rect x="3.5" y="6.5" width="17" height="12.5" rx="2"/><circle cx="12" cy="12.7" r="3.2"/><path d="M8.5 6.5L10 4h4l1.5 2.5"/>'],
    [/hiti|hitar|rafm/, '<path d="M13 3L6 13.5h5L10.5 21 18 10h-5.5z"/>'],
    [/tjold|tjald|vidburd/, '<path d="M2.5 19L12 5l9.5 14z"/><path d="M12 5v14"/>']];
  const taknMinni = {};
  function takn(v) {
    const f = v.tegund === "pakki" || v.tegund === "vinna" ? "" : fold(v.flokkur), k = v.tegund + "|" + f; if (taknMinni[k]) return taknMinni[k];
    const p = f && TAKN.find(x => x[0].test(f))?.[1];
    const svg = p ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>` : tr(() => window.bunTakn({ heiti: "", flokkur: v.flokkur, tegund: v.tegund }), "");
    return taknMinni[k] = `<span class="ny-pan-av ny-vsk-av ny-vl-av" aria-hidden="true">${svg}</span>`;
  }

  /* ---------- Gögnin ---------- */
  // Alltaf allar vörur sviðsins óháð síu og leit: á meðan leitað er skilar eldri listinn öllum; síurnar eru hér fyrir neðan
  function gogn(t) {
    const v = document.getElementById("view"), D = window.__roVL;
    if (D && D.key === t && !D.sq && !D.f && !D.fk && v && !v.querySelector(".ro-skjar")) return D;   // appið var að reikna þær
    const q = window.u1Q; window.__roVL = null;
    try { window.u1Q = q0().trim() || "*"; window.UI1V?.[t]?.(); } finally { window.u1Q = q; }
    return window.__roVL && window.__roVL.key === t ? window.__roVL : null;
  }
  const naestu = () => { const api = window.salaAPI, ti = isoDay(new Date()), N = new Map();   // fyrsta bókun hverrar vöru sem er ekki lokið
    tr(() => api.bokanir(), []).forEach(b => { if (b.til < ti) return; const x = N.get(b.v); if (!x || b.fra < x.fra) N.set(b.v, b); });
    return { ti, N }; };
  function saekja(t) {
    const D = gogn(t); if (!D) return null;
    const api = window.salaAPI, V = new Map(api.VR().map(v => [String(v.id), v])), { ti, N } = t === "lvorur" ? naestu() : { ti: "", N: new Map() };
    const xs = D.xs.map(it => { const id = (it.at.match(/vara:([^"&]+)/) || [])[1], v = V.get(String(id)) || {}, b = N.get(String(id));
      const tala = +(t === "vvinna" ? v.soluverd || v.leiguverd : t === "svorur" ? v.soluverd : v.leiguverd) || 0;
      return { ...it, v, b, uti: !!b && b.fra <= ti, otal: !it.pk && !it.tot, tala, flokkur: v.flokkur || (t === "lvorur" ? "" : "Annað"), leit: fold([it.heiti, it.nr, v.flokkur, v.fnr, v.strikamerki, it.lysing].join(" ")) }; });
    return { key: t, teg: D.teg, fj: D.fj, verd: D.verd, ny: D.ny, titill: D.titill, ti, xs, vnr: !!D.vnr,
      f: t === "vvinna" ? "" : D.f === "bunadur" ? "" : D.f, fk: t === "vvinna" ? D.f : D.fk };
  }
  const SIUR = { lvorur: [["", "Allt", () => true], ["uti", "Úti í dag", x => x.uti], ["otal", "Fjöldi ótalinn", x => x.otal], ["anvnr", "Án vörunúmers", x => !x.pk && !String(x.nr).trim()], ["pakki", "Pakkar", x => x.pk]],
    svorur: [["", "Allt", () => true], ["low", "Undir lágmarki", x => x.low], ["anvnr", "Án vörunúmers", x => !String(x.nr).trim()]], vvinna: [] };
  // Það sem listinn sýnir: staða, flokkur, röðun og leit. Leitin nær yfir allt sviðið.
  function lesa(B) {
    const q = q0().trim(), ord = fold(q).split(/\s+/).filter(Boolean), S0 = SIUR[B.key], s = S0.find(x => x[0] === B.f) || S0[0];
    const iF = x => !B.fk || x.flokkur === B.fk, iS = x => !s || s[2](x), nafn = (a, b) => RODUN.compare(a.heiti, b.heiti);
    const xs = B.xs.filter(q ? x => ord.every(o => x.leit.includes(o)) : x => iF(x) && iS(x));
    const fl = [...new Set(B.xs.map(x => x.flokkur).filter(Boolean))].sort(RODUN.compare);
    return { ...B, q, f: s ? s[0] : "", xs: xs.sort(RADA === "verd" ? (a, b) => b.tala - a.tala || nafn(a, b) : nafn), alls: B.xs, uti: B.xs.filter(x => x.uti).length,
      // Tölurnar við hverja síu fylgja hinni síunni, svo þær segi hve margar línur koma þegar smellt er
      sia: S0.map(([k, l, fn]) => [k, l, B.xs.filter(x => iF(x) && fn(x)).length]), fls: fl.map(f => [f, B.xs.filter(x => x.flokkur === f && iS(x)).length]), flAlls: B.xs.filter(iS).length };
  }

  /* ---------- Haus: sá sami á öllum þremur flipunum ---------- */
  function haus(titill, undir, valinn, nytt, teg, vnr) {
    const T = tabs(), sidasta = window.__roVL?.key, L = TEG.some(x => x[0] === sidasta) && T.includes(sidasta) ? sidasta : T.find(k => TEG.some(x => x[0] === k)) || "lvorur";
    const F = [[L, "Listi"], ["vutl", "Útleiga"], ["vyfir", "Yfirlit"]].filter(([k]) => k === L || T.includes(k)), adm = fjarmal();
    const seg = F.length > 1 && !opid() ? `<span class="ny-seg ny-pan-seg" role="tablist" aria-label="Vörulisti">${F.map(([k, l]) => `<button type="button" role="tab" data-act="tab:${k}" aria-pressed="${l === valinn}" aria-selected="${l === valinn}">${l}</button>`).join("")}</span>` : "";
    const M = [...(adm && teg !== "vinna" ? [[`verdlota:${teg}`, "Breyta verði"]] : []), ...(vnr ? [[`vrnrall:${teg}`, "Gefa vörunúmer"]] : [])];
    // Eigi engin aðgerð við (Þjónusta) heldur auður reitur plássinu, svo fliparnir færist ekki
    const meira = M.length ? `<details class="ny-vl-m"><summary aria-label="Fleiri aðgerðir">⋯</summary><div>${M.map(([a, l]) => `<button type="button" data-act="${a}">${l}</button>`).join("")}</div></details>` : adm && !opid() ? `<span class="ny-vl-m" aria-hidden="true"></span>` : "";
    return `<div class="ny-hd ro-head ny-pan-hd"><div><h1 class="ny-h1"><span class="ny-kv">${E(titill || "Vörulisti")}</span></h1><p>${E(undir)}</p></div><span class="ny-sp"></span>${seg}${meira}<button type="button" class="ro-btn ro-p ny-pan-ny ny-vl-ny" data-act="fabnew:${nytt[0]}" aria-label="Nýtt: ${E(nytt[1])}">+ ${E(nytt[1])}</button></div>`;
  }
  const undir = D => { const s = TEG.find(x => x[0] === D.key)[1], n = D.xs.length, vo = D.key === "vvinna" ? ["þjónustuliður", "þjónustuliðir"] : ["vara", "vörur"];
    return D.q ? `Leit í ${{ Leiga: "Leigu", Sala: "Sölu", Þjónusta: "Þjónustu" }[s]} · ${n} ${n === 1 ? "fannst" : "fundust"} · verð án VSK`
      : [s, D.fk, ein(n, ...vo), !D.f && !D.fk && D.key === "lvorur" ? `${D.uti} úti í dag` : "", "verð án VSK"].filter(Boolean).join(" · "); };

  /* ---------- Síur ---------- */
  const leit = () => `<label class="ny-vl-leit"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg><input type="search" value="${E(q0())}" placeholder="Leita" title="Heiti, vörunúmer eða flokkur" aria-label="Leita í vörulista" autocomplete="off"></label>`;
  const hn = (at, val, l, n, c) => `<button type="button" class="ny-pan-f" ${at} aria-pressed="${!!val}">${c ? `<i style="background:${c}"></i>` : ""}<span>${E(l)}</span><em>${n ?? ""}</em></button>`;
  const hopur = (h, inn) => inn ? `<div class="ny-pan-ph">${h}</div>${inn}` : "";
  const fjoldi = () => { const V = tr(() => salaAPI.VR(), []), d = v => tr(() => salaAPI.vDeild(v), "leiga"); return { lvorur: V.filter(v => v.tegund !== "vinna" && d(v) === "leiga").length, svorur: V.filter(v => v.tegund !== "vinna" && d(v) === "sala").length, vvinna: V.filter(v => v.tegund === "vinna").length }; };
  const svidin = () => { const T = tabs(), n = fjoldi(), L = TEG.filter(([k]) => T.includes(k)); return L.length > 1 ? L.map(([k, l, c]) => [k, l, c, n[k]]) : []; };
  const flAt = D => D.key === "vvinna" ? "u1vf:vvinna:" : `u1vf:${D.key}F:`, RODIN = [["nafn", "Eftir nafni"], ["verd", "Eftir verði"]];
  const sp = inn => `<aside class="ny-pan-p ny-vl-p" aria-label="Síur">${inn}</aside>`;
  const spjald = D => sp(leit() + hopur("Staða", D.sia.map(([k, l, n]) => hn(`data-act="u1vf:${D.key}:${k}"`, k === D.f && !D.q, l, n)).join(""))
    + hopur("Svið", svidin().map(([k, l, c, n]) => hn(`data-act="tab:${k}"`, k === D.key, l, n, c)).join(""))
    + hopur("Röðun", RODIN.map(([k, l]) => hn(`data-ny-vl="rada:${k}"`, RADA === k, l)).join(""))
    + (D.fls.length ? hopur("Flokkur", hn(`data-act="${flAt(D)}"`, !D.fk && !D.q, "Allir flokkar", D.flAlls) + D.fls.map(([f, n]) => hn(`data-act="${E(flAt(D) + f)}"`, f === D.fk && !D.q, f, n)).join("")) : ""));
  const val = (l, xs) => `<label class="ro-pnsvid"><span class="ro-sr">${l}</span><select aria-label="${l}" data-ny-vl-val>${xs.map(([a, x, v]) => `<option value="${E(a)}"${v ? " selected" : ""}>${E(x)}</option>`).join("")}</select></label>`;
  const rodSiur = D => `<div class="ro-pnbar ny-pan-rod">${D.sia.length ? `<div class="ro-chips" role="group" aria-label="Staða">${D.sia.map(([k, l, n]) => `<button type="button" class="ro-chip" data-act="u1vf:${D.key}:${k}" aria-pressed="${k === D.f && !D.q}">${E(l)} <span>${n}</span></button>`).join("")}</div>` : ""}
    <div class="ny-pan-val">${leit()}${svidin().length ? val("Svið", svidin().map(([k, l, , n]) => ["act:tab:" + k, `${l} (${n})`, k === D.key])) : ""}${val("Röðun", RODIN.map(([k, l]) => ["rada:" + k, l, RADA === k]))}${D.fls.length ? val("Flokkur", [["act:" + flAt(D), "Allir flokkar", !D.fk], ...D.fls.map(([f, n]) => ["act:" + flAt(D) + f, `${f} (${n})`, f === D.fk])]) : ""}</div></div>`;

  /* ---------- Listinn ---------- */
  const no = `<span class="ny-vsk-no">–</span>`;
  const stafur = x => (String(x.heiti || "").match(/[\p{L}\p{N}]/u) || ["?"])[0].toLocaleUpperCase("is");
  const stafir = D => { const st = RADA === "nafn" && !D.q; let sid = null; return x => { if (!st) return ""; const l = stafur(x), ny = l !== sid; sid = l; return ny ? l : ""; }; };
  const undirh = x => [x.nr, x.pk ? "Pakki" : "", x.flokkur].filter(Boolean).join(" · ");
  function naesta(D, x) {
    const b = x.b; if (!b) return no; const T = b.T || {}, til = String(T.til || "").slice(0, 10), seint = x.uti && til && til < D.ti;
    const h = seint ? `Átti að koma ${dg(til)}` : x.uti ? "Úti, kemur " + (b.til === D.ti ? "í dag" : dg(b.til)) : dg(b.fra) + (b.til > b.fra ? " – " + dg(b.til) : "");
    return `<span class="ny-pan-t ny-vsk-sam"><b${seint ? ' class="ny-vl-x"' : ""}>${E(h)}</b><small>${E([T.nr, T.vidskiptavinur || T.tengilidur].filter(Boolean).join(" · "))}</small></span>`;
  }
  function laust(D, x) {
    if (D.key === "vvinna") return ""; if (x.pk) return no;
    const s = D.key === "svorur", rautt = s ? x.low : !x.laust, a = s ? (x.low ? `Lágmark ${x.lag}` : "") : x.ov ? `${x.ov} í viðgerð` : "";
    return `<span class="ny-vl-l">${x.otal && !s ? `<span class="ny-vsk-no">Ótalið</span>` : `<span><b${rautt ? ' class="ny-vl-x"' : ""}>${E(x.laust)}</b> af ${E(x.tot)}</span>`}${a ? `<small>${E(a)}</small>` : ""}${x.skemmd ? `<small class="ny-vl-x">Þarf skoðun</small>` : ""}</span>`;
  }
  const verd = x => `<span class="ny-vsk-v"><b>${E(x.verd)}</b></span>`;
  // Dálkar hvers sviðs: [heiti í haus, reitur, klasi í haus]
  const DALKAR = { lvorur: () => [["Næsta útleiga", naesta], ["Laust í dag", laust], ["Verð á dag án VSK", (D, x) => verd(x), "ny-vsk-v"]],
    svorur: D => [["Laust", laust], ["Í tilboðum", (d, x) => `<span class="ny-pan-d">${x.itb ? E(x.itb) : no}</span>`], ...(D.fj ? [["Innkaupsverð", (d, x) => `<span class="ny-pan-d ny-vsk-v">${x.ink ? E(x.ink) : no}</span>`, "ny-vsk-v"]] : []), ["Verð án VSK", (d, x) => verd(x), "ny-vsk-v"]],
    vvinna: () => [["Lýsing", (d, x) => x.lysing ? `<span class="ny-pan-t ny-vsk-sam"><b>${E(x.lysing)}</b></span>` : no], ["Eining", (d, x) => `<span class="ny-pan-d">${E(x.ein) || no}</span>`], ["Verð án VSK", (d, x) => verd(x), "ny-vsk-v"]] };
  function tafla(D) {
    const sf = stafir(D), K = DALKAR[D.key](D), kl = `ny-vsk-r ny-vl-${D.key}${D.key === "svorur" && !D.fj ? " ny-vl-anfj" : ""}`;
    return `<div class="ro-grp ny-w ny-pan-tb"><div class="ro-pnh ny-pan-r ny-pan-h ${kl}"><span></span><span></span><span>Heiti</span>${K.map(([h, , c]) => `<span${c ? ` class="${c}"` : ""}>${h}</span>`).join("")}</div>${D.xs.map(x => `<div class="ro-row ny-pan-r ${kl}" ${x.at}><span class="ny-vsk-st" aria-hidden="true">${E(sf(x))}</span>${takn(x.v)}
      <span class="ny-pan-t"><b>${E(x.heiti)}</b><small>${E(undirh(x))}</small></span>${K.map(k => k[1](D, x)).join("")}</div>`).join("")}</div>`;
  }
  const mjor = D => `<div class="ro-grp ny-vsk-sg">${D.xs.map(x => `<div class="ro-row ny-vsk-s" ${x.at}>${takn(x.v)}<span class="ny-vsk-h"><b>${E(x.heiti)}</b><small>${E(undirh(x))}</small></span><span class="ny-vsk-e"><b>${E(x.verd)}</b>${D.key === "vvinna" ? `<small>${E(x.ein)}</small>` : x.pk ? "" : `<small>${x.otal && D.key === "lvorur" ? "Ótalið" : E(`${x.laust} af ${x.tot} laus`)}</small>`}</span></div>`).join("")}</div>`;
  const TOM = { lvorur: "Enginn leigubúnaður skráður", svorur: "Engar söluvörur skráðar", vvinna: "Engin þjónusta skráð" };
  const tomt = D => { const s = D.q || D.f || D.fk; return `<div class="ro-grp ny-w ny-pan-0"><b>${D.q ? "Ekkert passar við leitina" : s ? "Ekkert í þessari síu" : TOM[D.key]}</b>${s || D.key === "vvinna" ? "" : `<span>Skráðu fyrstu línuna, eða fluttu inn vörulista úr Excel í Stillingum.</span>`}</div>`; };
  const listinn = D => !D.xs.length ? tomt(D) : opid() ? mjor(D) : tafla(D);
  const hausL = D => haus(D.titill, undir(D), "Listi", [D.key, D.ny], D.teg, D.vnr);

  function listi() {
    const B = saekja(flipi()); if (!B) return null; SIDAST = B; const D = lesa(B), hlid = BREITT.matches && !opid();
    const s = `<div class="ro-skjar ny-idag ny-pan ny-vsk ny-vl${opid() ? " ny-pan-mjo" : ""}">${hausL(D)}${hlid ? "" : rodSiur(D)}${listinn(D)}</div>`;
    queueMicrotask(fokusAftur);
    return hlid ? `<div class="ny-pan-y">${spjald(D)}${s}</div>` : s;
  }

  /* ---------- Útleiga og Yfirlit: innihaldið fært óbreytt í sama ramma ---------- */
  function rammi(v, sia, hausinn) {
    const hlid = BREITT.matches && !!sia, s = document.createElement("div"); s.className = "ro-skjar ny-idag ny-pan ny-vsk ny-vl"; s.innerHTML = hausinn + `<div class="ny-vl-inn"></div>`;
    const inn = s.lastElementChild; [...v.children].forEach(x => { if (x.matches(".phead, .uhead, .smtrack")) x.remove(); else inn.append(x); });
    if (hlid) { const y = document.createElement("div"); y.className = "ny-pan-y"; y.innerHTML = sp(sia); y.append(s); v.append(y); } else v.append(s);
    v.classList.add("ro-v"); v.style.setProperty("background", "var(--ro-vbg, var(--ro-bg))", "important");
    return { inn, hlid };
  }
  const leigaVnr = () => !!tr(() => window.vnrMissingHTML("leiga"), "");
  function utleiga(v) {
    const V = tr(() => salaAPI.VR(), []).filter(x => x.tegund !== "vinna" && x.tegund !== "pakki" && tr(() => salaAPI.vDeild(x), "") === "leiga"), { ti, N } = naestu(), b = V.filter(x => N.has(String(x.id)));
    const val = [...v.querySelectorAll(".fsels select")].map(s => [...s.options].map(o => [o.value, o.textContent, o.selected])), fl = val.find(x => x[0]?.[0].startsWith("pnutf:")) || [], syna = val.find(x => x[0]?.[0].startsWith("pnuta:")) || [];
    const n = f => f ? V.filter(x => x.flokkur === f).length : V.length;
    const sia = hopur("Sýna", syna.map(([a, l, s]) => hn(`data-act="${E(a)}"`, s, l)).join("")) + hopur("Flokkur", fl.map(([a, l, s]) => hn(`data-act="${E(a)}"`, s, l, n(a.slice(6)))).join(""));
    const uti = b.filter(x => N.get(String(x.id)).fra <= ti).length;
    const { inn, hlid } = rammi(v, sia, haus("", `${ein(b.length, "vara bókuð", "vörur bókaðar")} · ${uti} úti í dag`, "Útleiga", ["vutl", "Pöntun"], "leiga", leigaVnr()));
    if (hlid) inn.classList.add("ny-vl-hlid");
  }
  // Svið á Yfirliti: lykiltölur og spjöld hvers sviðs. „Opin tilboð“ og heildarsala ná yfir öll svið og sjást því aðeins þegar ekkert svið er valið.
  const YF = { lvorur: { k: ["Leiga"], s: ["Mest bókað", "Uppbókað", "Leigubúnaður"], t: "leiga", c: "#1F5A96" }, svorur: { k: ["Sala", "Lagervirði sölu"], s: ["Undir lágmarki", "Söluvörur"], t: "sala", c: "#5E86B3" }, vvinna: { k: ["Þjónusta"], s: [], t: "", c: "#9DB7D3" } };
  function sulur(inn, y, l) {   // sama súlurit, aðeins valið svið
    const h = inn.querySelector(".vybars"); if (!h) return; const nu = new Date(), M = [];
    for (let i = 11; i >= 0; i--) M.push([isoDay(new Date(nu.getFullYear(), nu.getMonth() - i, 1)).slice(0, 7), 0]);
    const by = new Map(M.map(m => [m[0], m])), API = window.salaAPI;
    tr(() => API.seld(), []).forEach(T => { const m = by.get(String(T.fra || T.dags || "").slice(0, 7)); if (m) (T.linur || []).forEach(x => { if (y.t ? x.teg === y.t : !["leiga", "sala"].includes(x.teg)) m[1] += API.lSum(x, T) || 0; }); });
    const mx = Math.max(1, ...M.map(m => m[1]));
    [...h.children].forEach((b, i) => { const n = M[i]?.[1] || 0, t = b.querySelector(".vyv"), s = b.querySelector(".vys"); if (t) t.textContent = n ? (n / 1e6).toFixed(1).replace(".", ",") : ""; if (s) s.innerHTML = `<i style="height:${Math.max(n ? 2 : 0, Math.round(n / mx * 110))}px;background:${y.c}"></i>`; });
    h.closest(".card")?.querySelectorAll(".vysw").forEach(x => { x.hidden = x.textContent.trim() !== l; });
  }
  function yfirlit(v) {
    const F = svidin(); if (!F.some(x => x[0] === YSV)) YSV = "";
    const sia = F.length ? hopur("Svið", hn(`data-ny-vl="svid:"`, !YSV, "Öll svið") + F.map(([k, l, c, n]) => hn(`data-ny-vl="svid:${k}"`, YSV === k, l, n, c)).join("")) : "", s = TEG.find(x => x[0] === YSV);
    const sidast = window.__roVL?.key, teg = sidast === "svorur" ? "sala" : "leiga", T = tabs(), ny = T.includes("lvorur") ? ["lvorur", "Búnaður"] : T.includes("svorur") ? ["svorur", "Vara"] : ["vvinna", "Þjónusta"];
    const { inn, hlid } = rammi(v, sia, haus("", [s ? s[1] : "", fjarmal() ? "síðustu 12 mánuðir · án VSK" : "næstu 30 dagar"].filter(Boolean).join(" · ").replace(/^./, c => c.toLocaleUpperCase("is")), "Yfirlit", ny, teg, !!tr(() => window.vnrMissingHTML(teg), "")));
    if (!hlid && F.length) inn.insertAdjacentHTML("beforebegin", `<div class="ro-pnbar ny-pan-rod"><div class="ny-pan-val">${val("Svið", [["svid:", "Öll svið", !YSV], ...F.map(([k, l]) => ["svid:" + k, l, YSV === k])])}</div></div>`);
    inn.querySelectorAll(".vyr span").forEach(x => { if (/ af 0 í einu$/.test(x.textContent)) x.textContent = x.textContent.replace(/ af 0 í einu$/, " í einu · ótalið"); });
    if (!s) return; const y = YF[YSV];
    inn.querySelectorAll(".vyk6 > .vyk").forEach(x => { if (!y.k.includes(x.querySelector("small")?.textContent.trim())) x.remove(); });
    inn.querySelectorAll(".vy3 > .card").forEach(x => { if (!y.s.includes(x.querySelector("h3")?.textContent.trim())) x.remove(); });
    inn.querySelectorAll(".vyk6, .vy3").forEach(x => { if (!x.children.length) x.remove(); });
    sulur(inn, y, s[1]);
    if (!inn.querySelector(".vyk, .card")) inn.innerHTML = `<div class="ro-grp ny-w ny-pan-0"><b>Ekkert yfirlit fyrir þetta svið</b></div>`;
  }

  /* ---------- Atburðir ---------- */
  const reitur = () => document.querySelector("#view .ny-vl-leit input");
  // Appið teiknar skjáinn aftur þegar gögn berast. Sé verið að skrifa í leitina fær nýi reiturinn bendilinn aftur á sama stað.
  let FOK = null;
  const geyma = i => { FOK = [i.selectionStart, i.selectionEnd]; }, erLeit = e => !!e.target.closest?.(".ny-vl-leit");
  function fokusAftur() { const i = reitur(), a = document.activeElement; if (!FOK || !i || (a && a !== document.body)) return; const f = FOK; i.focus({ preventScroll: true }); try { i.setSelectionRange(f[0], f[1]); } catch (e) {} }
  document.addEventListener("focusin", e => { if (erLeit(e) && !FOK) geyma(e.target); });
  document.addEventListener("focusout", e => { if (erLeit(e)) setTimeout(() => { if (!document.activeElement?.closest?.(".ny-vl-leit")) FOK = null; }, 0); });
  document.addEventListener("selectionchange", () => { const a = document.activeElement; if (a?.closest?.(".ny-vl-leit")) geyma(a); });
  document.addEventListener("input", e => { if (!erLeit(e) || !SIDAST) return; window.u1Q = e.target.value; geyma(e.target);
    // Aðeins undirtexti, listi og merktar síur breytast; reiturinn sjálfur er látinn í friði
    const D = lesa(SIDAST), p = document.querySelector("#view .ny-vl .ny-hd p"), g = document.querySelector("#view .ny-vl > .ro-grp"); if (p) p.textContent = undir(D);
    if (g) { const t = document.createElement("template"); t.innerHTML = listinn(D); g.replaceWith(t.content.firstElementChild); }
    document.querySelectorAll('#view :is(.ny-vl-p, .ny-vl) [data-act^="u1vf:"]').forEach(b => { const a = b.dataset.act; b.setAttribute("aria-pressed", String(!D.q && (a === flAt(D) + D.fk || (D.key !== "vvinna" && a === `u1vf:${D.key}:${D.f}`)))); });
    const det = tr(() => DETAIL, null), r = det && [...document.querySelectorAll("#view .ny-vl .ro-row")].find(x => x.dataset.open === det); if (r) { r.classList.add("ro-valid"); r.setAttribute("aria-current", "true"); } });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { const m = document.querySelector("details.ny-vl-m[open]"); if (m) { m.open = false; m.querySelector("summary").focus(); return; } }
    if (!erLeit(e)) return;
    if (e.key === "Escape") { e.preventDefault(); if (q0()) { window.u1Q = ""; render(); } else e.target.blur(); }
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); if (q0().trim()) document.querySelector("#view .ny-vl .ro-row[data-open]")?.click(); } });
  const beita = k => { const [a, ...r] = k.split(":"), x = r.join(":"); if (a === "act") { window.u1Q = ""; doAct(x); return; } if (a === "rada") RADA = x; else YSV = x; render(); };
  window.addEventListener("click", e => {
    document.querySelectorAll("details.ny-vl-m[open]").forEach(m => { if (!m.contains(e.target) || e.target.closest("[data-act]")) m.open = false; });
    const b = e.target.closest?.("#view [data-ny-vl]"); if (b) { e.preventDefault(); e.stopPropagation(); beita(b.dataset.nyVl); return; }
    if (e.target.closest?.('#view :is(.ny-vl-p, .ny-vl) [data-act^="u1vf:"]')) window.u1Q = ""; }, true);   // sía valin meðan leitað er: leitin hreinsast og sían gildir
  document.addEventListener("change", e => { const s = e.target.closest?.("[data-ny-vl-val]"); if (s) beita(s.value); });

  const R = window.roSkjair = window.roSkjair || {};
  TEG.forEach(([k]) => { const fyrri = R[k]; R[k] = () => { if (A()) { try { const h = listi(); if (h) return h; } catch (e) { console.warn("vorulisti ny", e); } } return fyrri ? fyrri() : ""; }; });
  const O = window.roEldri = window.roEldri || {};
  [["vutl", utleiga, ".utl-nav"], ["vyfir", yfirlit, ".vyk6"]].forEach(([k, f, til]) => { const fyrri = O[k]; O[k] = function (v, det) {
    if (v.querySelector(".ny-vl")) return;
    const a = !det && A() && !!v.querySelector(til), sel = a && k === "vutl" ? [...v.querySelectorAll(".fsels select")].map(s => s.cloneNode(true)) : [];   // valreitirnir eins og þeir voru áður en þeim er breytt í flögur
    fyrri?.apply(this, arguments); if (!a) return;
    try { if (sel.length) { const g = document.createElement("div"); g.className = "fsels"; g.hidden = true; g.append(...sel); v.append(g); f(v); g.remove(); } else f(v); } catch (e) { console.warn("vorulisti ny", k, e); } }; });
})();
