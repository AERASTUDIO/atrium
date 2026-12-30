/* Ró – nýr grunnur og ný stika (stefna A, ákvörðun Dags 4.12.2026). Útlitið ro.css.
   Rofi á tæki: Stillingar › Útlit › „Nýtt útlit (í smíðum)“, eða ?ro=1 / ?ro=0 í slóð. Sjálfgefið slökkt.
   Uppsetning með ORG.ro = "alltaf" (dev) hefur Ró alltaf á og engan rofa; ?ro=0 slekkur í þeirri heimsókn.
   Þegar kveikt er: html.ro, eldri stika og neðri valmynd faldar og ný teiknuð hér.
   Stikan (9 liðir): Mitt (Í dag, Tímar, Dagatal) · Sala (Pantanir, Tilboð, Reikningar) · Skrár (Viðskiptavinir, Vörulisti);
   annað (Verkefni, Erindi, Póstur, Spjall, Starfsfólk, Skjöl) undir Meira. Án Pantana kemur Verkefni í stað Pantana og hópurinn heitir Vinna.
   Sími: Í dag · Tímar · Pantanir (eða Verkefni) · Meira. Vettvangur og gluggahamur halda sínu viðmóti. */
(function () {
  const KEY = "atr-ro";
  // ORG.ro === "alltaf" (dev, ósk Dags 4.12.2026): Ró alltaf á, enginn rofi; ?ro=0 slekkur í þeirri heimsókn (lesið einu sinni, ekki vistað)
  const ALLTAF = (() => { try { return window.ORG?.ro === "alltaf"; } catch (e) { return false; } })();
  const Q = (() => { try { return new URLSearchParams(location.search).get("ro"); } catch (e) { return null; } })();
  const get = () => { if (ALLTAF) return Q !== "0"; try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  const set = on => { if (ALLTAF) return; try { on ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) {} };
  if (Q === "1" || Q === "0") set(Q === "1");
  // html.ro er sett strax í <head> (app.html) svo innskráning og opnunarskjár fá Ró; eftir innskráningu ræður teikna().
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const vett = () => { try { return !!(window.isVett && isVett()); } catch (e) { return false; } };
  const virkt = () => get() && !vett() && !document.body.classList.contains("solowin");
  window.roVirkt = virkt;

  // Litur eftir hópi (palletta A · Fjörður, ákvörðun Dags 4.12.2026): Mitt · Sala/Vinna · Skrár; annað (Meira) grátt
  const HOPLIT = ["var(--ro-g1)", "var(--ro-g2)", "var(--ro-g3)"];
  const litur = k => { try { const i = skipan(matchMedia("(max-width:1023px)").matches).hopar.findIndex(([, xs]) => xs.some(x => x.k === k)); return HOPLIT[i] || "var(--ro-ink3)"; } catch (e) { return "var(--ro-ink3)"; } };
  const SECS = () => { try { return SECTIONS; } catch (e) { return []; } };
  const by = k => SECS().find(x => x.k === k);
  function skipan(simi0) {   // simi0: skipan símans, þar sem Verkefni víkur enn fyrir Pöntunum (síminn er óbreyttur, 30.12.2026)
    const pn = !!by("pantanir");
    // Tölva (30.12.2026, Dagur): Verkefni er alltaf í stikunni, á undan Pöntunum – ekki lengur undir Meira þegar Pantanir eru virkar
    const hopar = [["Mitt", ["heim", "timar", "dagatal"]], [pn ? "Sala" : "Vinna", simi0 ? [pn ? "pantanir" : "verkefni", "tilbod", "fjarmal"] : ["verkefni", "pantanir", "tilbod", "fjarmal"]], ["Skrár", ["vidsk", "bunadur"]]]
      .map(([l, ks]) => [l, ks.map(by).filter(Boolean)]).filter(([, xs]) => xs.length);
    const inni = new Set(hopar.flatMap(([, xs]) => xs.map(x => x.k)));
    const meira = SECS().filter(x => !inni.has(x.k) && x.k !== "meira" && !x.nobar);
    // Nýtt útlit (n3, umferð 2 – símatillagan): Í dag · Dagatal · Pantanir · Tímar · Meira
    const simi = (document.documentElement.classList.contains("n3") ? ["heim", "dagatal", pn ? "pantanir" : "verkefni"] : ["heim", "timar", pn ? "pantanir" : "verkefni"]).map(by).filter(Boolean);
    return { hopar, meira, simi };
  }
  // Virkur hluti: sá sem flipinn tilheyrir, eða sá sem opið atriði á heima í
  function virkur() {
    let t; try { t = tab; } catch (e) { return null; }
    if (t === "leit" || t === "stillingar") return null;
    if (t === "upphaf") return by("heim");   // upphafsskjár tölvunnar = Í dag
    let cur = null; try { cur = secOf(t); } catch (e) {}
    try { if (typeof DETAIL === "string" && DETAIL) { const dk = DETAIL.split(":")[0], did = DETAIL.slice(DETAIL.indexOf(":") + 1);
      const k = dk === "tb" ? ((window.salaAPI?.PN() || []).some(P => P.id === did) ? "pantanir" : "tilbod") : ({ verk: "verkefni", reikn: "fjarmal", vsk: "vidsk", vara: "bunadur" })[dk];
      if (k && by(k)) cur = by(k); } } catch (e) {}
    return cur;
  }
  const tolur = () => { try { return window.stikaBidur ? stikaBidur() : {}; } catch (e) { return {}; } };
  const fara = t => { try { tab = t; DETAIL = null; window.STSUB = null; localStorage.setItem("aera-tab", t); } catch (e) {} lokaMeira(); brdYfir = false; render(); window.scrollTo({ top: 0 }); };

  const IC = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC_LEIT = IC('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>');
  const IC_PLUS = IC('<path d="M12 5v14M5 12h14"/>');
  const IC_MEIRA = IC('<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>');
  const IC_STILL = IC('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>');

  // Tímar opnast á „Vikan mín“ (ro-timar.js), Pantanir og Tilboð á listanum (ro-pantanir.js, ro-tilbod.js); Yfirlit er flipi á skjánum
  const LISTI = { dagatal: "dagatal", timar: "timar", pantanir: "pantanir", tilbod: "ltilbod", fjarmal: "trk", verkefni: "verk", vidsk: "vsk", bunadur: "lvorur" };   // hluti → flipinn sem opnast (ef Ró-skjár er til og á við); Dagatal opnast á Mitt dagatal í nýja útlitinu
  const fyrsti = x => { const t = LISTI[x.k]; const f = t && window.roSkjair?.[t]; return f && (!f.nota || f.nota()) && x.tabs.some(y => y[0] === t) ? t : x.tabs[0][0]; };
  const lidur = (x, cur, n) => `<button type="button" class="ro-item" data-ro-k="${E(x.k)}" data-ro-tab="${E(fyrsti(x))}"${x === cur ? ' aria-current="page"' : ""}><span class="ro-dot" style="--c:${litur(x.k)}">${x.ic || ""}</span><span>${E(x.l)}</span>${n ? `<span class="ro-n">${E(n)}</span>` : ""}</button>`;

  /* ---------- Breið stika með heitum (30.12.2026, tillaga B) ----------
     Aðeins í nýja útlitinu (n3) í tölvu. Frá 1440 px er hún breið sjálfgefið, ýtir efninu til hliðar og valið geymist á tækinu.
     Undir 1440 px er hún þröng; hnappurinn opnar hana þá yfir efnið (ekkert klippist) og hún lokast þegar liður er valinn eða smellt er utan við. */
  const BRD = "ro-stika-breid", brdMq = matchMedia("(min-width:1440px)");
  let brdYfir = false;
  const brdMa = () => document.documentElement.classList.contains("n3") && matchMedia("(min-width:1024px)").matches;
  function brdOn() {
    if (!brdMa()) return false;
    if (!brdMq.matches) return brdYfir;
    let v = null; try { v = localStorage.getItem(BRD); } catch (e) {}
    return v ? v === "1" : true;
  }
  function brdSetja() { const on = brdOn(), h = document.documentElement; h.classList.toggle("ny-brd", on); h.classList.toggle("ny-brd-yfir", on && !brdMq.matches); return on; }
  function brdSkipta() {
    if (brdMq.matches) { try { localStorage.setItem(BRD, brdOn() ? "0" : "1"); } catch (e) {} } else brdYfir = !brdYfir;
    lokaMeira(); teiknaStiku(); try { window.dispatchEvent(new Event("resize")); } catch (e) {}
  }
  const brdLoka = () => { if (brdYfir) { brdYfir = false; if (document.querySelector(".ro-side")) teiknaStiku(); } };
  brdMq.addEventListener?.("change", () => { brdYfir = false; if (document.querySelector(".ro-side")) teiknaStiku(); });
  const IC_BRD = IC('<rect x="3.5" y="4.5" width="17" height="15" rx="3.5"/><path d="M9.5 4.5v15"/>'), IC_BRD_UT = IC('<path d="M9 6l6 6-6 6"/>');

  /* ---------- Vinstri stika ---------- */
  function byggjaStiku() {
    let s = document.querySelector(".ro-side"); if (s) return s;
    s = document.createElement("aside"); s.className = "ro-side"; s.setAttribute("aria-label", "Valmynd");
    const lg = window.ORG?.merki || window.ORG?.logo || {};
    s.innerHTML = `<button type="button" class="ro-brand" data-ro-heim>${lg.ljos || lg.dokk ? `<img alt="" data-ro-logo>` : ""}<span><b>Atrium</b><small>${E(window.ORG?.nafn || "")}</small></span></button><button type="button" class="ny-brd-h" data-ro-brd></button>
      <div class="ro-sq"><div class="ro-search" role="search">${IC_LEIT}<input type="search" placeholder="Leita" aria-label="Leita í Atrium" autocomplete="off" data-ro-leit></div><button type="button" class="ro-btn" data-ro-nytt aria-label="Búa til nýtt" title="Búa til nýtt">${IC_PLUS.replace("<svg", '<svg width="16" height="16"')}</button></div>
      <nav class="ro-nav" data-ro-nav></nav><div class="ro-foot" data-ro-foot></div>`;
    document.body.appendChild(s);
    const q = s.querySelector("[data-ro-leit]");
    // Eldra CSS setur bólstrun, hæð og ramma á öll leitarsvæði með !important – innfelldur stíll gengur framar
    [["padding", "0"], ["margin", "0"], ["height", "auto"], ["min-height", "0"], ["border", "0"], ["background", "transparent"], ["box-shadow", "none"], ["width", "0"], ["flex", "1 1 0"], ["font", "400 14px/1.3 var(--ro-font)"], ["color", "var(--ro-ink)"]].forEach(([k, v]) => q.style.setProperty(k, v, "important"));
    q.addEventListener("input", () => { try { leitQ = q.value; if (tab !== "leit") { tab = "leit"; DETAIL = null; render(); } else { const r = document.getElementById("leitres"); if (r) r.innerHTML = leitResults(leitQ); const c = document.getElementById("leitchips"); if (c) c.innerHTML = leitChips(leitQ); const v = document.getElementById("view"); if (v) window.roEldri?.leit?.(v); } } catch (e) { console.warn("ro leit", e); } });
    q.addEventListener("keydown", e => { if (e.key === "Escape") { q.value = ""; try { leitQ = ""; } catch (x) {} fara("yfirlit"); q.blur(); } });
    return s;
  }
  function teiknaStiku() {
    const s = byggjaStiku(), { hopar, meira } = skipan(), cur = virkur(), B = tolur(), brd = brdSetja();
    const bh = s.querySelector("[data-ro-brd]");
    if (bh) { const l = brd ? "Minnka stikuna" : "Stækka stikuna"; bh.innerHTML = brd ? IC_BRD : IC_BRD_UT; bh.setAttribute("aria-label", l); bh.title = l; bh.setAttribute("aria-pressed", brd ? "true" : "false"); }
    // Breið stika sýnir öll svæði með heitum, svo Meira-valmyndin er óþörf þar
    s.querySelector("[data-ro-nav]").innerHTML = hopar.map(([l, xs]) => `<div class="ro-nav-grp">${E(l)}</div>` + xs.map(x => lidur(x, cur, B[x.k])).join("")).join("")
      + (brd ? (meira.length ? `<div class="ro-nav-grp"></div>` + meira.map(x => lidur(x, cur, B[x.k])).join("") : "")
        : meira.length || by("meira") ? `<div class="ro-nav-grp"></div><button type="button" class="ro-item" data-ro-meira${cur && meira.includes(cur) ? ' aria-current="page"' : ""}><span class="ro-dot">${IC_MEIRA}</span><span>${cur && meira.includes(cur) ? E(cur.l) : "Meira"}</span></button>` : "");
    const U = window.USER, ini = (U?.sk || String(U?.nafn || "?").split(/\s+/).map(w => w[0] || "").join("").slice(0, 2)).toUpperCase();
    let t = ""; try { t = tab; } catch (e) {}
    s.querySelector("[data-ro-foot]").innerHTML = (U ? `<button type="button" class="ro-me" data-ro-tab="meira"><span class="ro-av">${E(ini)}</span><span><b>${E(U.nafn || U.email || "")}</b><small>${E(window.ROLES?.[U.hlutverk]?.heiti || U.hlutverk || "")}</small></span></button>` : "<span style='flex:1'></span>")
      + `<button type="button" class="ro-btn ro-t" data-ro-tab="stillingar" aria-label="Stillingar" title="Stillingar"${t === "stillingar" ? ' aria-current="page"' : ""}>${IC_STILL.replace("<svg", '<svg width="18" height="18"')}</button>`;
    const img = s.querySelector("[data-ro-logo]"), lg = window.ORG?.merki || window.ORG?.logo || {};
    if (img) { const dk = document.documentElement.dataset.theme === "dark" || document.documentElement.classList.contains("n3"), src = dk ? (lg.dokk || lg.ljos) : (lg.ljos || lg.dokk); if (img.getAttribute("src") !== src) img.src = src; }
  }

  /* ---------- Neðri valmynd (sími) ---------- */
  function teiknaSima() {
    let b = document.querySelector(".ro-tabbar");
    if (!b) { b = document.createElement("nav"); b.className = "ro-tabbar"; b.setAttribute("aria-label", "Valmynd"); document.body.appendChild(b); }
    const { simi, meira, hopar } = skipan(true), cur = virkur(), B = tolur(), iBar = simi.includes(cur);
    const restin = [...hopar.flatMap(([, xs]) => xs).filter(x => !simi.includes(x)), ...meira];
    const tab = x => `<button type="button" class="ro-tab" data-ro-k="${E(x.k)}" data-ro-tab="${E(fyrsti(x))}"${x === cur ? ' aria-current="page"' : ""}>${x.ic || ""}<span>${E(x.l)}</span>${B[x.k] ? `<span class="ro-badge">${E(B[x.k])}</span>` : ""}</button>`;
    // Nýtt útlit (tillaga 9.12.2026): glóandi miðjuhnappur (ro-simi-ny.js) milli 2. og 3. liðar
    const mid = document.documentElement.classList.contains("n3") && window.roMidja ? roMidja() : "";
    b.innerHTML = simi.slice(0, 2).map(tab).join("") + mid + simi.slice(2).map(tab).join("")
      + `<button type="button" class="ro-tab" data-ro-meira${!iBar && cur && restin.includes(cur) ? ' aria-current="page"' : ""}>${IC_MEIRA}<span>${!iBar && cur && restin.includes(cur) ? E(cur.l) : "Meira"}</span></button>`;
  }

  /* ---------- Meira-blað ---------- */
  function opnaMeira() {
    lokaMeira();
    const sm = matchMedia("(max-width:1023px)").matches, { meira, simi, hopar } = skipan(sm), cur = virkur(), B = tolur();
    const hp = sm ? [...hopar.map(([l, x]) => [l, x.filter(y => !simi.includes(y))]), ["Meira", meira]] : [["", meira]];
    const pop = !sm && document.documentElement.classList.contains("n3");   // tölva í nýja útlitinu: svifvalmynd við hnappinn í stað símablaðs (30.12.2026)
    const sc = document.createElement("div"); sc.className = "ro-scrim" + (pop ? " ny-mpop-sc" : ""); sc.dataset.roLoka = "";
    const sh = document.createElement("div"); sh.className = "ro-sheet" + (pop ? " ny-mpop" : ""); sh.setAttribute("role", "dialog"); sh.setAttribute("aria-label", "Meira");
    sh.innerHTML = hp.filter(([, x]) => x.length).map(([l, x]) => (l ? `<div class="ro-nav-grp">${E(l)}</div>` : "") + x.map(y => lidur(y, cur, B[y.k])).join("")).join("") + (by("meira") && (!pop || !meira.length) ? `<div class="ro-nav-grp"></div>` + lidur({ ...by("meira"), l: "Ég og stillingar" }, cur, "") : "");   // í svifvalmyndinni sleppt: notandamerkið neðst í stikunni opnar sama skjá
    document.body.append(sc, sh);
    if (pop) {   // staðsett hægra megin við „…“, miðjuð á hnappinn og haldið innan skjásins
      const b = document.querySelector(".ro-side [data-ro-meira]"), s = document.querySelector(".ro-side");
      if (b && s) { const r = b.getBoundingClientRect(), h = sh.offsetHeight;
        sh.style.left = Math.round(s.getBoundingClientRect().right + 10) + "px"; sh.style.bottom = "auto";
        sh.style.top = Math.round(Math.max(14, Math.min(window.innerHeight - 14 - h, r.top + r.height / 2 - h / 2))) + "px";
        b.setAttribute("aria-expanded", "true"); }
    }
    sh.querySelector("button")?.focus();
  }
  function lokaMeira() { document.querySelectorAll(".ro-scrim,.ro-sheet").forEach(e => e.remove()); document.querySelectorAll("[data-ro-meira][aria-expanded]").forEach(e => e.removeAttribute("aria-expanded")); }
  window.addEventListener("resize", () => { if (document.querySelector(".ny-mpop")) lokaMeira(); });

  /* ---------- Sviðaflipar í haus merktir svo ro.css feli þá ---------- */
  function svidaflipar() {
    const SV = window.SVID_TABS; if (!SV) return;
    // Eldra CSS sýnir flipana með !important, svo þeir eru faldir með innfelldum stíl (gengur framar öllu í stílsíðum)
    // Aðeins þar sem listi með öllu er til (t.d. „Allar“); Vörulisti hefur engan slíkan og heldur flipunum sínum
    // Tölva: .hdtabs (data-act="tab:x"); sími: .smtrack (data-tab="x")
    // Flipar Vörulistans á Útleigu og Yfirliti (ro-utleiga.js, data-ro-vl) eru Listi · Útleiga · Yfirlit, ekki sviðaflipar
    const K = b => b.dataset.tab || String(b.dataset.act || "").slice(4);
    document.querySelectorAll(".hdtabs:not([data-ro-vl]), .smtrack:not([data-ro-vl])").forEach(h => { const bs = [...h.querySelectorAll("button[data-act^='tab:'], button[data-tab]")], ok = bs.some(b => !SV.has(K(b)));
      bs.forEach(b => { const sv = ok && SV.has(K(b)); b.classList.toggle("ro-svid", sv); sv ? b.style.setProperty("display", "none", "important") : b.style.removeProperty("display"); });
      // Einn flipi eftir (t.d. „Allar“) segir ekkert – þá hverfur röðin
      bs.filter(b => !(ok && SV.has(K(b)))).length < 2 && ok ? h.style.setProperty("display", "none", "important") : h.style.removeProperty("display"); });
  }

  /* ---------- Teikna eftir hverja teikningu appsins ---------- */
  let teiknad = false;
  function teikna() {
    const on = virkt(); teiknad = true; document.documentElement.classList.toggle("ro", on);
    if (!on) { document.querySelectorAll(".ro-side,.ro-tabbar").forEach(e => e.remove()); lokaMeira(); rymi(); const v = document.getElementById("view"); if (v?.classList.contains("ro-v")) { v.classList.remove("ro-v"); v.style.removeProperty("background"); } return; }
    try { teiknaStiku(); teiknaSima(); svidaflipar(); } catch (e) { console.warn("ro", e); }
    try { skjar(); } catch (e) { console.warn("ro skjár", e); }
    try { rymi(); } catch (e) { console.warn("ro rými", e); }
  }
  /* ---------- Undirflokkar (rlinur.js): fellilisti í síustiku og flokkalitur sem rönd á línu (U3: flokkalitir aðeins sem merki og rönd) ---------- */
  window.roRL = {
    sel() { const L = tr(() => window.RL(), []); if (!L.length) return ""; const s = tr(() => window.RLSEL(), "");
      return `<label class="ro-pnsvid"><span class="ro-sr">Undirflokkur</span><select onchange="doAct('rlsel:'+this.value)" aria-label="Undirflokkur"><option value="">Allir flokkar</option>${L.map(r => `<option value="${E(r.id)}"${r.id === s ? " selected" : ""}>${E(r.heiti)}</option>`).join("")}</select></label>`; },
    rond(id) { if (!id) return ""; const r = tr(() => window.RL(), []).find(x => x.id === id); return r && r.litur ? ` style="--ro-rl:${E(r.litur)}" data-ro-rl="${E(r.heiti)}" title="${E(r.heiti)}"` : ""; }
  };

  /* ---------- Skjáir í Ró (ro-<skjár>.js skráir sig í window.roSkjair) ----------
     Teiknað yfir #view eftir að appið hefur teiknað, aðeins á lista-/yfirlitsskjá (ekkert atriði opið). */
  function skjar() {
    let t, det; try { t = tab; det = DETAIL; } catch (e) { return; }
    let gogn = false; try { gogn = !!S; } catch (e) {}   // ekkert teiknað fyrr en gögnin eru komin (innskráning, opnunarskjár)
    const f0 = gogn ? window.roSkjair?.[t] : null, v = document.getElementById("view");
    const f = f0 && (!f0.nota || f0.nota()) ? f0 : null;   // skjár getur sagt að hann eigi ekki við (t.d. Mitt dagatal aðeins í Viku/Degi í nýja útlitinu)
    if (!v) return;
    // Klasar eldri skjáa (ro-eldri) eru fjarlægðir fyrir hverja teikningu svo CSS þeirra fylgi ekki yfir á næsta skjá; krókurinn setur sinn aftur.
    v.classList.remove("ro-elv", "ro-dgv", "ro-pov", "ro-spv", "ro-tmv", "ro-tfv", "ro-tsv", "ro-yfv", "ro-uvv", "ro-ltv", "ro-utv");
    // Opið atriði í tölvu (tvískiptur skjár): Ró-listinn heldur sér vinstra megin í stað eldri listans; valin lína sem flötur.
    // Sömu data-open og áður, svo smellur opnar sama atriði. Spjaldið hægra megin (.spdet) er óbreytt.
    if (f && det && tolvuMq.matches) { const sl = v.querySelector(":scope > .split > .splist");
      if (sl && !sl.classList.contains("smscr")) { try { const top = sl.scrollTop; sl.innerHTML = f(); sl.classList.add("ro-spl"); sl.scrollTop = top;
        const val = [...sl.querySelectorAll("[data-open]")].find(r => r.dataset.open === det); if (val) { val.classList.add("ro-valid"); val.setAttribute("aria-current", "true"); val.scrollIntoView?.({ block: "nearest" }); } } catch (e) { console.warn("ro listi", e); } } }
    v.classList.remove("ro-hlv");   // Óklárað, Framundan, Tilkynningar (ro-heimlistar.js)
    if (!f || det) { if (v.classList.contains("ro-v")) { v.classList.remove("ro-v"); v.style.removeProperty("background"); }
      // Eldri skjár sem heldur uppbyggingu sinni en fær Ró-haus (ro-<skjár>.js skráir sig í window.roEldri[tab])
      // Með opnu atriði er krókurinn aðeins kallaður ef hann segist eiga við (k.opid, t.d. listinn í tvískiptum Pósti í tölvu).
      const k = gogn ? window.roEldri?.[t] : null;
      if (k && (!det || k.opid)) { try { k(v, det); } catch (e) { console.warn("ro eldri", e); } }
      window.roTikk?.(); return; }
    // Eldra CSS setur bakgrunn #view með !important – Ró-skjár er á gráum grunni með hvítum hópum
    v.innerHTML = f(); v.classList.add("ro-v"); v.style.setProperty("background", "var(--ro-vbg, var(--ro-bg))", "important");
    window.roListaleit?.(v, t);   // leit inni í lista í síma (ro-listaleit.js)
    window.roTikk?.();
  }
  // Efnið byrjar hægra megin við stikuna. Eldra CSS gefur body 60 px (tákn-stika) á 1024–1279 px og 236 px yfir því, með !important –
  // því er bilið sett með innfelldum stíl og fylgir breidd gluggans.
  const tolvuMq = matchMedia("(min-width:1024px)");
  // Sími: eldri neðri valmynd (#tbar.smbar) falin alveg (eldra CSS sýnir hana með !important og auðkennum, því innfelldur stíll).
  // „+ Nýtt“ fer efst til hægri í haus hvers skjás: Ró-skjáir hafa sinn hnapp, eldri skjáir fá „+“ inn í haus símans (.smhr).
  const IC_PLUS_S = IC('<path d="M12 5v14M5 12h14"/>').replace("<svg", '<svg width="20" height="20"');
  const IC_HAK_S = IC('<path d="M5 12.5l4.5 4.5L19 7.5"/>').replace("<svg", '<svg width="20" height="20"');
  function rymi() {
    const b = document.body; if (!b) return; const on = document.documentElement.classList.contains("ro");
    if (on && tolvuMq.matches) b.style.setProperty("padding-left", "var(--ro-side-w)", "important");
    else b.style.removeProperty("padding-left");
    const tb = document.getElementById("tbar");
    if (tb) { if (on && !tolvuMq.matches) { tb.style.setProperty("display", "none", "important"); tb.dataset.roFalid = "1"; } else if (tb.dataset.roFalid) { tb.style.removeProperty("display"); delete tb.dataset.roFalid; } }
    document.querySelectorAll(".ro-plushd").forEach(x => { if (!on || tolvuMq.matches) x.remove(); });
    // Einn „+“ í haus (Skjáyfirferð 5.12, G1): eigi skjárinn sinn eigin „+“ (símarammi: .smib.gr, t.d. „Fundur“, „Reikningur“, „Skrá“) er hann
    // aðalhnappurinn lengst til hægri, eins og „+ Pöntun“ á Ró-listum; annars almenni „+ Nýtt“. „Merkja lesið“ bar „+“-tákn – fær hak og er ekki aðalhnappur.
    if (on && !tolvuMq.matches) document.querySelectorAll("#view:not(.ro-v) .smhr").forEach(h => {
      h.querySelectorAll(":scope > .smib.gr:not(.smbell):not(.ro-plusctx)").forEach(b => {
        if (/u1MarkSeen/.test(b.getAttribute("onclick") || "")) { b.classList.remove("gr"); b.innerHTML = IC_HAK_S; return; }
        // Póstur: „+“ skrifar nýjan póst (openFab › poCompose) – án Microsoft-tengingar getur hann það ekki og víkur fyrir almenna „+ Nýtt“
        if (b.getAttribute("data-act") === "fabnew" && (() => { try { return tab === "postur"; } catch (e) { return false; } })()) {
          let ms = false; try { ms = !!window.MS?.on?.(); } catch (e) {}
          if (!ms) { b.remove(); return; } b.setAttribute("aria-label", "Nýr póstur"); b.title = "Nýr póstur"; }
        b.classList.add("ro-plusctx"); });
      const ctx = h.querySelector(":scope > .ro-plusctx");
      if (ctx) { h.querySelector(":scope > .ro-plushd")?.remove(); if (ctx !== h.lastElementChild) h.append(ctx); }
      else if (!h.querySelector(".ro-plushd") && window.simiApi?.plus) h.insertAdjacentHTML("beforeend", `<button type="button" class="smib ro-plushd" data-simk="plus" aria-label="Nýtt">${IC_PLUS_S}</button>`); });
  }
  tolvuMq.addEventListener?.("change", rymi);
  window.roTeikna = teikna;
  const hook = () => { if (typeof window.render !== "function" || window.render.__ro) return false;
    const o = window.render; window.render = function () { const r = o.apply(this, arguments); teikna(); return r; }; window.render.__ro = true; try { render = window.render; } catch (e) {} return true; };
  if (!hook()) document.addEventListener("DOMContentLoaded", hook);
  // html.ro er sett í <head> (innskráning og opnunarskjár). Eftir innskráningu ákveður teikna() þegar hlutverk er þekkt:
  // Vettvangur og gluggahamur missa klasann. Stika og flipar teiknast aðeins eftir fyrstu teikningu (teiknad).
  // hausflipar.js teiknar flipana líka utan render (MutationObserver) – merkja þá aftur þegar það gerist
  { let q = 0; new MutationObserver(() => { if (q || !teiknad || !tr(() => !!window.USER?.hlutverk, false) || !document.documentElement.classList.contains("ro")) return; q = requestAnimationFrame(() => { q = 0; try { svidaflipar(); } catch (e) {} }); })
      .observe(document.body || document.documentElement, { childList: true, subtree: true }); }

  /* ---------- Smellir ---------- */
  document.addEventListener("click", e => {
    const t = e.target.closest?.("[data-ro-tab],[data-ro-meira],[data-ro-heim],[data-ro-nytt],[data-ro-loka],[data-ro],[data-ro-brd]");
    if (!t) { if (brdYfir && !e.target.closest?.(".ro-side, #u2bell")) brdLoka(); return; }
    if (t.hasAttribute("data-ro-brd")) { e.preventDefault(); return brdSkipta(); }
    if (t.hasAttribute("data-ro")) { const v = t.dataset.ro; e.preventDefault();
      if (v === "demo") return synishorn(); if (v === "lokadem") return document.querySelector(".ro-demo")?.remove();
      set(v === "1"); teikna(); try { render(); } catch (x) {} return; }
    e.preventDefault();
    if (t.hasAttribute("data-ro-loka")) return lokaMeira();
    if (t.hasAttribute("data-ro-meira")) return document.querySelector(".ro-sheet") ? lokaMeira() : opnaMeira();
    if (t.hasAttribute("data-ro-nytt")) { lokaMeira(); return window.nyttMenu ? nyttMenu() : window.openFab?.(); }
    if (t.hasAttribute("data-ro-heim")) { lokaMeira(); brdYfir = false; try { return goHome(); } catch (x) { return fara("yfirlit"); } }
    fara(t.dataset.roTab);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector(".ro-sheet")) { lokaMeira(); } if (e.key === "Escape") document.querySelector(".ro-demo")?.remove(); if (e.key === "Escape") brdLoka(); });

  /* ---------- Rofi í Stillingar › Útlit ---------- */
  // ORG.ro === "alltaf" (dev): enginn rofi, en sýnishorn íhluta áfram aðgengilegt
  window.roStillingHTML = () => vett() ? "" : ALLTAF ? `<div class="viewtitle" style="margin-top:18px">Nýtt útlit (í smíðum)</div>
    <div class="stat-row"><button type="button" class="chipbtn" data-ro="demo">Sýnishorn íhluta</button></div>
    <p class="hint">Nýja útlitið er alltaf á í þessari uppsetningu. ?ro=0 í slóð sýnir eldra útlitið í einni heimsókn.</p>` : `<div class="viewtitle" style="margin-top:18px">Nýtt útlit (í smíðum)</div>
    <div class="stat-row" role="group" aria-label="Nýtt útlit">${[["0", "Af"], ["1", "Á"]].map(([k, l]) => `<button type="button" class="chipbtn" data-ro="${k}" aria-pressed="${get() === (k === "1")}">${l}</button>`).join("")}
    ${get() ? `<button type="button" class="chipbtn" data-ro="demo">Sýnishorn íhluta</button>` : ""}</div>
    <p class="hint">Ró – nýja útlitið sem er í smíðum. Ný stika og skjáir eftir því sem þeir klárast. Gildir aðeins á þessu tæki og má slökkva hvenær sem er.</p>`;

  /* ---------- Sýnishorn íhluta (til prófunar í ljósu og dökku, tölvu og síma) ---------- */
  function synishorn() {
    document.querySelector(".ro-demo")?.remove();
    const R = [["ro-st ro-bad", "Jólatónleikar", "Skil verkefnis", "Seint", 1], ["ro-st ro-half", "Loftahátalarar", "Álfaborg ehf. · P-0906", "219.480 kr."], ["ro-st ro-wait", "Fundarsalur – hljóð og mynd", "Tilboð bíður svars", "4 dagar"], ["ro-st", "Partýpakki", "Anna Gunnarsdóttir", "5. des"], ["ro-st ro-done", "Hljóðnemi fyrir afmæli", "Afhent", "19.530 kr."]];
    const d = document.createElement("div"); d.className = "ro-demo"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Sýnishorn íhluta");
    d.innerHTML = `<div><div class="ro-head"><div class="ro-title" role="heading" aria-level="1">Sýnishorn</div><button type="button" class="ro-btn" data-ro="lokadem">Loka</button></div>
      <p class="ro-sub">Íhlutir Ró. Dæmin eru tilbúin, ekki gögn úr appinu.</p>
      <div class="ro-head"><span class="ro-seg" role="group" aria-label="Sía"><button type="button" aria-pressed="false">Allar</button><button type="button" aria-pressed="true">Opnar</button><button type="button" aria-pressed="false">Lokið</button></span><span style="flex:1"></span><button type="button" class="ro-btn ro-t">Hætta við</button><button type="button" class="ro-btn">Afrita</button><button type="button" class="ro-btn ro-p">+ Ný pöntun</button></div>
      <div class="ro-stats"><div class="ro-stat"><small>Viðvera í dag</small><b>5:37</b></div><div class="ro-stat"><small>Vikan þín</small><b>35 af 40</b></div><div class="ro-stat"><small>Opnar pantanir</small><b>7</b></div></div>
      <div class="ro-gh"><span>Í dag</span><span>${R.length}</span></div><div class="ro-grp">${R.map(([c, t, s, v, l]) => `<div class="ro-row" tabindex="0"><span class="${c}"></span><span><b>${t}</b><small>${s}</small></span><span class="ro-end${l ? " ro-late" : ""}">${v}</span></div>`).join("")}</div>
      <div class="ro-cols"><div><div class="ro-gh"><span>Pöntun</span></div><div class="ro-grp"><div class="ro-kv"><span>Viðskiptavinur</span><b>Álfaborg ehf.</b></div><div class="ro-kv"><span>Afhending</span><b>4. des</b></div><div class="ro-kv"><span>Samtals m. vsk</span><b>219.480 kr.</b></div></div></div>
      <div><div class="ro-gh"><span>Tómt</span></div><div class="ro-grp"><div class="ro-empty"><b>Engar pantanir</b>Nýjar pantanir birtast hér.</div></div></div></div></div>`;
    document.body.appendChild(d); d.querySelector("[data-ro='lokadem']").focus();
    d.addEventListener("click", e => { const b = e.target.closest(".ro-seg button"); if (b) b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
  }
})();
