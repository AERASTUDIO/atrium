/* Útlit I – skjáir (2.24.0): síður sem eru teiknaðar upp á nýtt eftir útlitsborðinu „Atrium – tillaga I“.
   Aðeins þegar ORG.utlit === "I" og á tölvu (utlit-i.js kallar á window.UI1V[tab]). Notar sömu gögn og appið. */
(function () {
  if (window.ORG?.utlit !== "I") return;
  const E = esc, U = window.UI1V = window.UI1V || {};
  const tr0 = f => { try { return f(); } catch (e) { return false; } };   // 2.104.1: lykiltölur listans eru á Yfirliti (hausflipar)
  // Hvaða skjal (tilboð, pöntun) tilheyrir viðskiptavini: vskId ef skráð, annars nafn viðskiptavinar eða kaupanda.
  // Ein regla fyrir lista, Yfirlit og opinn viðskiptavin, svo „Selt 12 mán.“ sé sama talan alls staðar.
  const vskPar = (c, o) => String(o.vskId || "") === String(c.id) || (!o.vskId && (o.vidskiptavinur || o.kaupandi?.name) === c.name);
  const st = { wk: 0, ff: "", sel: new Set(), rep: "hvert", rp: "m0", grp: "svid" };

  /* ---------- sameiginlegt ---------- */
  const head = (sup, title, right = "") => `<div class="uhead"><div><div class="spsup">${E(sup)}</div><h2 class="ptitle">${E(title)}</h2></div><div class="uhr">${right}</div></div>`;
  const lhead = (sup, title, nb = "") => `<div class="phead">${sup ? `<div class="spsup">${E(sup)}</div>` : ""}<div class="phrow"><h2 class="ptitle">${E(title)}</h2>${nb}</div></div>` + (RLT.has(typeof tab !== "undefined" ? tab : "") && window.rlBar ? rlBar() : "");
  const RLT = new Set(["ltilbod", "tbl", "tbs", "tbt", "tbyf", "tbfer", "pantanir", "pnl", "pns", "pnt", "verk", "lverk", "sverk", "tverk"]); // 2.95.0: sía eftir rekstrarlínu
  const btn = (l, act, cls = "") => `<button type="button" class="btn ${cls}" data-act="${act}">${l}</button>`;
  const chips = (arr, cur, pre) => `<div class="uchips">${arr.map(([k, l]) => `<button type="button" class="uchip${k === cur ? " on" : ""}" data-act="${pre}:${k}">${E(l)}</button>`).join("")}</div>`;
  const pill = (t, dark) => `<span class="upill${dark ? " dark" : ""} ${window.toneOf ? toneOf(t) : ""}">${E(t)}</span>`;
  const kr = n => Math.round(n || 0).toLocaleString("de-DE") + " kr.";
  const H = n => num(Math.round((+n || 0) * 10) / 10);
  const DN = ["Mán", "Þri", "Mið", "Fim", "Fös", "Lau", "Sun"];
  const MNs = ["jan", "feb", "mar", "apr", "maí", "jún", "júl", "ágú", "sep", "okt", "nóv", "des"];
  const isoD = x => isoDay(x);
  const workdays = (a, b) => { let n = 0; for (let x = new Date(a); x <= b; x.setDate(x.getDate() + 1)) if (x.getDay() % 6) n++; return n; };
  const goal = () => +CFG().vikumark || 40;
  const goalOf = sk => (window.vikumarkOf ? vikumarkOf(sk) : goal()) || goal();   // starfshlutfall (Yfirferð Tíma 14.12, atr. 9)
  const meSk = () => ME();
  const mine = sk => faerslur().filter(e => (e.starfsmadur || ME()) === sk);
  /* 8.12.2026 (Dagur): starfsmaður sér aðeins eigin tíma í Færslum, Skýrslum og Yfirliti tíma – líka „Hver vann hvað“.
     Admin (fjarmal: „sér tíma og kostnað allra“) sér áfram alla. Vettvangstímar til staðfestingar (vett-ui.js) eru óbreyttir. */
  const ALLIR = () => { try { return !window.can || can("fjarmal"); } catch (e) { return true; } };
  const fsS = () => ALLIR() ? faerslur() : faerslur().filter(e => (e.starfsmadur || ME()) === ME());
  const stS = () => ALLIR() ? STARFS() : STARFS().filter(x => x.sk === ME());

  // Svið verkefnis (Leiga · Sala · Þjónusta) leitt af deild verkefnisins og línum tengdra tilboða; Innra = án verkefnis
  window.svidOf = function (p) {
    if (!p) return ["Án verkefnis"];
    const out = new Set(), api = window.salaAPI;
    if (p.deild === "leiga") out.add("Leiga"); if (p.deild === "sala") out.add("Sala");
    if (api) api.TB().filter(T => T.verkefniId === p.id).forEach(T => (T.linur || []).forEach(l => out.add(l.teg === "leiga" ? "Leiga" : l.teg === "sala" ? "Sala" : "Þjónusta")));
    const on = [...out].filter(x => !window.svidOn || svidOn(x));   // 2.113.1: aðeins virk svið (Core: bara Þjónusta)
    return on.length ? on : ["Þjónusta"];
  };

  /* ---------- Tímar › Vikan ---------- */
  U.timar = function () {
    const me = meSk(), a = mondayOf(today); a.setDate(a.getDate() + 7 * st.wk);
    const days = [...Array(7)].map((_, i) => { const x = new Date(a); x.setDate(x.getDate() + i); return x; });
    const wkNo = (() => { const t = new Date(Date.UTC(a.getFullYear(), a.getMonth(), a.getDate() + 3)); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - y) / 864e5 - 3 + ((y.getUTCDay() + 6) % 7)) / 7); })();
    const ents = mine(me), cal = window.calItems ? calItems() : new Map();
    let wTot = 0;
    /* 2.151.0: engar „Úr dagatali“-tillögur um helgar nema viðkomandi hafi sjálfur skráð helgartíma síðustu 4 vikur */
    const c28 = new Date(today); c28.setDate(c28.getDate() - 28); const helgV = ents.some(e => { const dx = d(e.date); return dx && dx >= c28 && [0, 6].includes(dx.getDay()); });
    const cols = days.map((x, i) => {
      const iso = isoD(x), es = ents.filter(e => e.date === iso), tot = es.reduce((s, e) => s + (+e.timar || 0), 0); wTot += tot;
      const isT = iso === isoD(today), wk = i > 4;
      const cards = es.map(e => { const p = findProj(e.verkefniId); return `<a class="uent" ${tapAttr("time", e.id)}><span class="uer"><small>${E(p?.nr || "Án verkefnis")}</small><b>${H(e.timar)}${e.live ? " ⏱" : ""}</b></span><span class="uen">${E(e.lysing || p?.stutt || p?.nafn || "")}</span></a>`; }).join("");
      const sug = (i > 4 && !helgV ? [] : cal.get(iso) || []).filter(it => it.t === "fund").filter(it => !es.some(e => String(e.lysing || "").toLowerCase().includes(String(it.title || "").toLowerCase().slice(0, 8))))
        .filter(it => iso < isoD(today) || (iso === isoD(today) && !(it.o?.date && new Date(it.o.date) > new Date())))   // aðeins fundir sem eru hafnir (Yfirferð Tíma 14.12, atr. 4)
        .map(it => { const pid = it.o?.projectId || ""; const h = it.o?.end && it.o?.date ? Math.max(0.5, Math.round((new Date(it.o.end) - new Date(it.o.date)) / 18e5) / 2) : 1;
          return `<div class="usug"><small>Úr dagatali</small><span>${E(it.title || "Fundur")}</span><button type="button" onclick="kind='tima';PREFILL={date:'${iso}'${pid ? `,pid:'${E(pid)}'` : ""}};openSheet()" aria-label="Skrá ${H(h)} klst. – ${E(it.title || "Fundur")}">+ <span class="usk">Skrá </span>${H(h)} klst.</button></div>`; }).join("");
      return `<div class="uday${wk ? " wk" : ""}"><div class="udh${isT ? " on" : ""}"><span>${DN[i]} <small>${x.getDate()}. ${MNs[x.getMonth()]}</small></span><span class="${tot ? "b" : "m"}">${tot ? H(tot) + " klst." : "–"}</span></div>${cards}${sug}<button type="button" class="uadd" onclick="kind='tima';PREFILL={date:'${iso}'};openSheet()" aria-label="Skrá tíma ${DN[i]}">+</button></div>`;
    }).join("");
    // Vinnuskylda mánaðarins (tímabanki)
    const m0 = new Date(today.getFullYear(), today.getMonth(), 1), done = ents.filter(e => d(e.date) >= m0 && d(e.date) <= today).reduce((s, e) => s + (+e.timar || 0), 0);
    const skylda = goal() / 5 * workdays(m0, today), bank = done - skylda;
    const left = Math.max(0, goal() - wTot), wdl = st.wk === 0 ? days.filter((x, i) => i < 5 && x > today).length : st.wk > 0 ? 5 : 0;
    const k = klukka(), forgot = k && (Date.now() - new Date(k.start)) > 12 * 36e5;
    const right = btn("‹", "u1wk:-1") + btn("Í dag", "u1wk:0") + btn("›", "u1wk:1") + (MCP ? `<button type="button" class="ulink" data-act="u1cpw:${isoD(a)}">Afrita síðustu viku</button>` : "");  // „Skila viku“ tekið út (2.46.1)
    return head("Tímar · " + days[0].getDate() + ". " + MNs[days[0].getMonth()] + " – " + days[6].getDate() + ". " + MNs[days[6].getMonth()], "Vika " + wkNo, right)
      + (forgot ? `<div class="uwarn"><i></i><span><b>Klukkan hefur gengið í ${H((Date.now() - new Date(k.start)) / 36e5)} klst.</b> Hvenær hættirðu?</span><button type="button" class="btn primary" data-act="kedit">Leiðrétta</button></div>` : "")
      + `<div class="usum"><div><small>Þessi vika</small><b>${H(wTot)} <small>af ${H(goal())} klst.</small></b></div><div class="usb"><div class="ubar"><i style="width:${Math.min(100, wTot / goal() * 100)}%"></i></div><div class="usl"><span>${H(left)} klst. eftir${st.wk === 0 ? ` · ${wdl} ${wdl === 1 ? "vinnudagur" : "vinnudagar"} eftir` : ""}</span><span>Tímabanki ${MNs[today.getMonth()]}: <b>${bank >= 0 ? "+" : "−"}${H(Math.abs(bank))} klst.</b></span></div></div></div>`
      + `<div class="uweek">${cols}</div>`;
  };

  /* ---------- Tímar › Færslur ---------- */
  const allF = () => {
    const t = fsS().map(e => ({ k: "time", id: e.id, date: e.date, lys: e.lysing || "", p: findProj(e.verkefniId), mag: H(e.timar) + " klst.", h: +e.timar || 0, teg: "Tími", e }));   // 5.12.2026: tegund er alltaf Tími – „Án verkefnis“ er sía (r.p), ekki tegund
    const c = (window.kostn ? kostn() : []).map(x => ({ k: "kostn", id: x.id, date: x.date, lys: x.lysing || "Kostnaður", p: findProj(x.verkefniId), mag: x.km ? x.km + " km" : kr(x.upphaed), h: 0, teg: x.km || /akstur/i.test(x.lysing || "") ? "Akstur" : "Kostnaður", e: x }));
    return [...t, ...c].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  };
  U.tfaer = function () {
    const rows = allF().filter(r => SQ() || !st.ff || (st.ff === "Án verkefnis" ? !r.p : r.teg === st.ff)).slice(0, SQ() ? 2000 : 300);
    const selR = rows.filter(r => st.sel.has(r.k + ":" + r.id)), selH = selR.reduce((s, r) => s + r.h, 0);
    const nb = `<button type="button" class="btn primary" onclick="kind='tima';openSheet()">+ Skrá tíma</button>`;   // B9: sama heiti og á Vikunni og Yfirliti
    const bar = selR.length ? `<div class="ubulk"><span>${selR.length} valdar${selH ? " · " + H(selH) + " klst." : ""}</span><select aria-label="Færa á verkefni" onchange="if(this.value)doAct('u1mv:'+this.value)"><option value="">Færa á verkefni ▾</option>${verkefni().filter(p => !isDone(p)).map(p => `<option value="${E(p.id)}">${E(p.nr + " " + (p.stutt || p.nafn || ""))}</option>`).join("")}</select><button type="button" data-act="u1sel:">Hætta við</button></div>` : "";
    const hd = `<div class="ucols uf"><span></span><span>Dags.</span><span>Lýsing · Verkefni</span><span>Magn</span><span class="r">Tegund</span></div>`;
    const fk = r => r.p ? ` data-k="${E(r.p.nr + " " + (r.p.stutt || r.p.nafn || ""))}"` : "";   // Leit að verknr. og heiti verkefnis (verkefnið er í eigin dálki í breiðu töflunni, utan .t)
    // Skjáyfirferð 5.12 G5: í mjóa listanum (sími) sést hver skráði, þegar færslurnar eru frá fleiri en einum – annars virtust eins færslur tvíteknar
    const fleiri = new Set(rows.map(r => r.e?.starfsmadur).filter(Boolean)).size > 1, hver = r => fleiri && r.e?.starfsmadur ? String(tr0(() => starfName(r.e.starfsmadur)) || r.e.starfsmadur).split(" ")[0] : "";
    const body = rows.map(r => { const key = r.k + ":" + r.id, on = st.sel.has(key), x = d(r.date);
      return `<div class="urow uf${on ? " sel" : ""}" ${tapAttr(r.k, r.id)}${fk(r)}><button type="button" class="ubox${on ? " on" : ""}" data-act="u1sel:${E(key)}" aria-label="Velja">${on ? "✓" : ""}</button><span class="m">${x ? x.getDate() + ". " + MNs[x.getMonth()] : ""}</span><span class="t">${E(r.lys)}<span class="m"><i class="msep"> · </i>${E(r.p?.nr || "Án verkefnis")}${hver(r) ? `<i class="msep"> · </i>${E(hver(r))}` : ""}</span></span><span class="m">${E(r.mag)}</span><span class="r">${pill(r.teg).replace("class=\"upill", "class=\"upill utype")}</span></div>`; }).join("") || `<div class="uempty">Engar færslur.</div>`;
    const top = lhead("Tímaskráning", "Færslur", nb) + `<div class="ulbar">${chips([["", "Allt"], ["Tími", "Tímar"], ["Kostnaður", "Kostnaður"], ["Akstur", "Akstur"], ["Án verkefnis", "Án verkefnis"]], st.ff, "u1ff")}</div>` + bar;
    if (WIDE()) return top + wl("18px 96px minmax(0,1.6fr) minmax(0,1.2fr) minmax(0,1fr) 96px 100px", wcols(["", "Dags.", "Lýsing", "Verkefni", "Starfsmaður", "Magn", "Tegund"])
      + (rows.map(r => { const key = r.k + ":" + r.id, on = st.sel.has(key), x = d(r.date);
        return `<div class="urow${on ? " sel" : ""}" ${tapAttr(r.k, r.id)}${fk(r)}><button type="button" class="ubox${on ? " on" : ""}" data-act="u1sel:${E(key)}" aria-label="Velja">${on ? "✓" : ""}</button>${wc(x ? dateIS(x) : "")}${wc(E(r.lys), "t")}${wc(E(r.p ? r.p.nr + " " + (r.p.stutt || "") : "Án verkefnis"))}${wc(E(r.e?.starfsmadur ? starfName(r.e.starfsmadur) : ""))}${wc(E(r.mag))}${wc(pill(r.teg).replace("class=\"upill", "class=\"upill utype"), "r")}</div>`; }).join("") || `<div class="uempty">Engar færslur.</div>`));
    return top + hd + body;
  };

  /* ---------- Tímar › Skýrslur ---------- */
  const range = () => { const y = today.getFullYear(), m = today.getMonth();
    if (st.rp === "m1") return [new Date(y, m - 1, 1), new Date(y, m, 0), MNs[(m + 11) % 12]];
    if (st.rp === "y") return [new Date(y, m - 11, 1), today, "síðustu 12 mán."];
    return [new Date(y, m, 1), today, MNs[m]]; };
  const hbar = (l, h, pct, c, extra = "") => `<div class="uhb"><span>${l}</span><span class="ubar"><i style="width:${Math.min(100, pct)}%;${c ? "background:" + c : ""}"></i></span><span class="m">${H(h)} klst.</span><span class="b">${extra || Math.round(pct) + " %"}</span></div>`;
  const REP = [["hvert", "Hvert fer tíminn", "Eftir sviði og verkefni"], ["skylda", "Vinnuskylda", "Unnið á móti skyldu, tímabanki"], ["starf", "Eftir starfsmanni", "Hver vann hvað"], ["verk", "Eftir verkefnum", "Klst. á hvert verkefni"], ["aaetl", "Áætlun og raun", "Tímar á móti áætlun"], ["vidsk", "Tímaskýrsla til viðskiptavinar", "PDF, ef rukkað er eftir tímum"], ["teymi", "Vikan hjá teyminu", "Hver skráði hvað í vikunni"]];   // „Vikan hjá teyminu“ úr Yfirliti tíma (Yfirferð Tíma 14.12, atr. 8; aðeins admin)
  function repBody(k, es, lab) {
    const tot = es.reduce((s, e) => s + (+e.timar || 0), 0) || 1;
    if (k === "hvert") {
      const g = {}; es.forEach(e => { const p = findProj(e.verkefniId), key = st.grp === "verk" ? (p ? p.nr + " " + (p.stutt || p.nafn || "") : "Án verkefnis") : st.grp === "vfl" ? (!p ? "Án verkefnis" : !window.vflOn() ? ((window.rlName && rlName(p)) || "Án undirflokks") : svidOf(p).includes("Þjónusta") ? ((p.thjonusta || [])[0] || "Þjónusta – án verkflokks") : svidOf(p)[0]) : svidOf(p)[0]; g[key] = (g[key] || 0) + (+e.timar || 0); });
      const C = { "Þjónusta": "#1F5A96", "Leiga": "#5E86B3", "Sala": "#5E86B3", "Án verkefnis": "#9DB7D3" };
      st.hvRows = Object.entries(g).sort((a, b) => b[1] - a[1]).map(([n, h]) => [n, h, Math.round(h / tot * 100)]); st.hvLab = lab;
      return `<div class="uct"><h3>Hvert fer tíminn · ${E(lab)} · ${ALLIR() ? "allir" : "þú"}</h3><span style="display:flex;gap:6px"><button type="button" class="btn sm" data-act="u1xl:">Excel</button><button type="button" class="btn sm primary" onclick="window.print()">PDF</button></span></div>${chips([["svid", "Eftir sviði"], ["vfl", window.vflOn() ? "Eftir verkflokki" : "Eftir undirflokki"], ["verk", "Eftir verkefni"]], st.grp, "u1grp")}` + (Object.entries(g).sort((a, b) => b[1] - a[1]).map(([n, h]) => hbar(E(n), h, h / tot * 100, C[n])).join("") || `<div class="uempty">Engir tímar á tímabilinu.</div>`);
    }
    if (k === "skylda") {
      const [a, b] = range(), wd = workdays(a, b);
      const rows = stS().map(s => { const u = es.filter(e => (e.starfsmadur || ME()) === s.sk).reduce((x, e) => x + (+e.timar || 0), 0), sk = goalOf(s.sk) / 5 * wd, df = u - sk;
        return `<div class="uvs"><span>${E(s.nafn || s.sk)}</span><span class="m">${H(u)}</span><span class="m">${H(sk)}</span><span class="b${df <= -.05 ? " red" : ""}">${Math.abs(df) < .05 ? "0" : (df > 0 ? "+" : "−") + H(Math.abs(df))}</span></div>`; }).join("");
      return `<div class="uct"><h3>Vinnuskylda · ${E(lab)}</h3></div><div class="uvs h"><span>Starfsmaður</span><span>Unnið</span><span>Skylda</span><span>Tímabanki</span></div>${rows}<div class="unote">Skylda miðast við ${H(goal())} klst. á viku (Stillingar › Vinnuvika) × starfshlutfall hvers starfsmanns (Stillingar › Fólk) og virka daga á tímabilinu.</div>`;
    }
    if (k === "starf") {
      const g = {}; es.forEach(e => { const s = e.starfsmadur || ME(); g[s] = (g[s] || 0) + (+e.timar || 0); });
      return `<div class="uct"><h3>Eftir starfsmanni · ${E(lab)}</h3></div>` + Object.entries(g).sort((a, b) => b[1] - a[1]).map(([s, h]) => hbar(E(starfName ? starfName(s) : s), h, h / tot * 100)).join("");
    }
    if (k === "verk") {
      const g = {}; es.forEach(e => { const p = findProj(e.verkefniId), key = p ? p.nr + " " + (p.stutt || p.nafn || "") : "Án verkefnis"; g[key] = (g[key] || 0) + (+e.timar || 0); });
      return `<div class="uct"><h3>Eftir verkefnum · ${E(lab)}</h3></div>` + Object.entries(g).sort((a, b) => b[1] - a[1]).map(([n, h]) => hbar(E(n), h, h / tot * 100)).join("");
    }
    if (k === "teymi") {   // Yfirferð Tíma 14.12, atriði 8: úr Yfirliti tíma – líðandi vika, óháð tímabilsvali
      const a = mondayOf(today), wk = fsS().filter(e => { const x = d(e.date); return x && x >= a && !e.live; }), g = goal();
      const L = stS().map(s => [s, wk.filter(e => (e.starfsmadur || ME()) === s.sk).reduce((x, e) => x + (+e.timar || 0), 0), goalOf(s.sk)]).sort((x, y) => y[1] - x[1]);
      return `<div class="uct"><h3>Vikan hjá teyminu · vika frá ${a.getDate()}. ${MNs[a.getMonth()]}</h3></div>` + (L.map(([s, h, gs]) => hbar(E(s.nafn || s.sk) + (gs < g ? ` <span class="m">${Math.round(gs / g * 100)} %</span>` : ""), h, h / gs * 100, "", `${Math.round(h / gs * 100)} %`)).join("") || `<div class="uempty">Engir tímar skráðir í vikunni.</div>`) + `<div class="unote">Hlutfall af vikumarki hvers starfsmanns: ${H(g)} klst. × starfshlutfall (Stillingar › Fólk).</div>`;
    }
    if (k === "aaetl") {
      const ps = verkefni().filter(p => !isDone(p) && +p.aklst > 0);
      return `<div class="uct"><h3>Áætlun og raun · verkefni í gangi</h3></div>` + (ps.map(p => { const r = +p.timar || 0, a = +p.aklst, over = r > a; return hbar(`<span class="m">${E(p.nr)}</span> ${E(p.stutt || p.nafn || "")}`, r, r / a * 100, over ? "#B13E36" : "", `<span class="${over ? "red" : ""}">${H(r)} / ${H(a)}</span>`); }).join("") || `<div class="uempty">Engin verkefni með áætlun.</div>`);
    }
    return "";
  }
  // Nýja útlitið (ro-skyrslur-ny.js): tímabilið og lykiltölur fyrir hausinn – sömu reglur og skýrslurnar
  U.tskyrInfo = () => { const [a, b, lab] = range(), es = fsS().filter(e => { const x = d(e.date); return x && x >= a && x <= b && !e.live; }), tot = es.reduce((s, e) => s + (+e.timar || 0), 0);
    return { lab, rp: st.rp, allir: ALLIR(), tot, verk: es.filter(e => e.verkefniId).reduce((s, e) => s + (+e.timar || 0), 0) }; };
  U.tskyr = function () {
    const [a, b, lab] = range(), es = fsS().filter(e => { const x = d(e.date); return x && x >= a && x <= b && !e.live; });
    const right = `<select aria-label="Tímabil" onchange="doAct('u1rp:'+this.value)">${[["m0", "Þessi mánuður"], ["m1", "Síðasti mánuður"], ["y", "Síðustu 12 mánuðir"]].map(([k, l]) => `<option value="${k}"${k === st.rp ? " selected" : ""}>${l}</option>`).join("")}</select>`;
    const tiles = `<div class="utiles">${REP.filter(([k]) => k !== "teymi" || ALLIR()).map(([k, t, dsc]) => `<button type="button" class="utile${k === st.rep ? " on" : ""}" data-act="u1rep:${k}"><b>${E(t)}</b><small>${E(dsc)}</small></button>`).join("")}</div>`;
    if (st.rep === "vidsk") return head("Tímaskráning", "Skýrslur", right) + tiles + `<div class="card ucard">${vTimar("skyr")}</div>`;
    const side = st.rep === "skylda" ? "aaetl" : "skylda";
    return head("Tímaskráning", "Skýrslur", right) + tiles + `<div class="u2"><section class="card ucard">${repBody(st.rep, es, lab)}</section><section class="card ucard">${repBody(side, es, lab)}</section></div>`;
  };

  /* ---------- Listar með dálkum (Verkefni, Viðskiptavinir, Tilboð, Pantanir, Vörulisti) ---------- */
  // Leit í gangi (2.35.0): þá leitar listinn í öllum stöðum og flokkum, óháð síuflipum
  const SQ = () => !!String(window.u1Q || "").trim();
  const relD = iso => { const x = d(iso); if (!x) return ""; const n = Math.round((x - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 864e5);
    return dateIS(x); };
  const row = (key, a, b, c, dd, s, dark, extra = "") => `<div class="urow" ${key}><span class="m">${a}</span><span class="t">${b}${c ? `<span class="m"><i class="msep"> · </i>${c}</span>` : ""}</span><span class="m">${dd}</span><span class="r">${s ? pill(s, dark) : ""}</span>${extra}</div>`;
  const cols = (a, b, c, dd) => `<div class="ucols"><span>${a}</span><span>${b}</span><span>${c}</span><span class="r">${dd}</span></div>`;
  const grpH = l => `<div class="ugrp">${E(l)}</div>`;
  // Breiður listi (2.36.0): þegar ekkert er valið nær listinn yfir allan skjáinn og sýnir fleiri dálka
  const WIDE = () => !!window.u1Wide;
  const wl = (g, inner) => `<div class="uwl" style="--g:${g}">${inner}</div>`;
  const wcols = hs => `<div class="ucols">${hs.map((h, i) => `<span${i === hs.length - 1 ? ' class="r"' : ""}>${h}</span>`).join("")}</div>`;
  const wc = (x, cl = "m") => `<span class="${cl}">${x == null ? "" : x}</span>`;
  const wrow = (key, cells) => `<div class="urow" ${key}>${cells.join("")}</div>`;
  // 2.153.2: sameiginlegir hlutar breiðra lista – heiti með undirtexta, fólk sem merki, dagsetning í lit, upphæð
  const wT = (t, sub, pre = "") => `<span class="vlh"><b>${pre}${t}</b>${sub ? `<small>${sub}</small>` : ""}</span>`;
  const wNo = `<span class="vlno">–</span>`;
  const iniOf = n => { const w = String(n || "").trim().split(/\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[w.length - 1][0] : String(n || "").trim().slice(0, 2)).toUpperCase(); };
  const wAv = names => { const L = names.filter(Boolean); return L.length ? `<span class="vlav" title="${E(L.join(", "))}">${L.slice(0, 3).map(n => `<i>${E(iniOf(n))}</i>`).join("")}${L.length > 3 ? `<i class="more">+${L.length - 3}</i>` : ""}</span>` : wNo; };
  const wDt = (iso, tone) => iso ? `<span class="vlsk${tone ? " " + tone : ""}">${E(dateIS(d(iso)))}</span>` : wNo;
  const wKr = s => s ? `<span class="wamt">${s}</span>` : wNo;
  const coAv = n => window.vskAv ? vskAv(n || "?") : (() => { let h = 0; for (const c of String(n || "")) h = (h * 31 + c.charCodeAt(0)) % 997; return `<span class="wco wco${h % 4}" aria-hidden="true">${E(iniOf(n))}</span>`; })();   // 2.227.0: G4
  const rng2 = T => { const a = T.fra ? dateIS(d(T.fra)) : "", b = T.til && T.til !== T.fra ? dateIS(d(T.til)) : ""; return a + (b ? " – " + b : ""); };
  const fjL = T => (T.linur || []).length;
  // 5.12.2026 (ákvörðun Dags): upphæðir í listum og yfirlitum án VSK (merkt „án VSK“) – með VSK aðeins á skjalinu sjálfu
  const totK = T => { try { return window.tbTotals ? kr(tbTotals(T).net) : ""; } catch (e) { return ""; } };
  const pnr = id => { const p = id ? findProj(id) : null; return p ? p.nr : ""; };
  // „+ Pöntun“, „+ Verkefni“ … opna beint rétta tegund, óháð því á hvaða undirsíðu (yfirliti, sviði) maður er (2.50.9)
  const NBT = { "Verkefni": "verk", "Viðskiptavinur": "vsk", "Tilboð": "ltilbod", "Pöntun": "pantanir", "Búnaður": "lvorur", "Vara": "svorur", "Þjónusta": "vvinna", "Fundur": "fundir" };
  /* 2.232.0 (U5): tóm-staða sem segir hvað á að gera – línuteikning, ein setning og einn hnappur */
  const TOMI = { tb: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 11h6M9 14.5h6M14.5 3.5V7H18"/>', pn: '<path d="M5 7.5h14l-1.3 11a1.5 1.5 0 0 1-1.5 1.3H7.8a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 7.5V6a3 3 0 0 1 6 0v1.5"/>',
    vsk: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>', vr: '<path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4z"/><path d="M3.5 8L12 12l8.5-4M12 12v8"/>',
    verk: '<path d="M3.5 6.5h6l2 2h9v10h-17z"/>', fund: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>' };
  const tomt = (k, txt, btn = "") => `<div class="utom"><svg viewBox="0 0 24 24" aria-hidden="true">${TOMI[k] || TOMI.tb}</svg><p>${E(txt)}</p>${SQ() ? "" : btn}</div>`;
  const nbtn = l => `<button type="button" class="btn primary" data-act="fabnew${NBT[l] ? ":" + NBT[l] : ""}">+ ${E(l)}</button>`;
  st.vf = { verk: "gangi", lverk: "gangi", sverk: "gangi" };
  const mineP = p => (p.starfsfolk || p.starfsmenn || []).some(x => (x.sk || x) === ME()) || (window.projStaff && projStaff(p).some(x => (x.sk || x) === ME()));
  function vlist(key, title, pf, vfl) {
    if (!ON("leiga") && !ON("sala")) vfl = true;   // 2.113.2: Core – verkflokkur í stað sviðs
    if (!window.vflOn()) vfl = false;   // 2.137.0: undirflokkar í stað verkflokka
    const all = verkefni().filter(p => pf(p) && (!window.rlMatch || rlMatch(p))), f = st.vf[key] || "gangi", fv = vfl ? st.vf[key + "V"] || "" : "";
    const fls = vfl ? THJ().filter(t => all.some(p => (p.thjonusta || []).includes(t))) : [];
    const xs = all.filter(p => SQ() || (!fv || (p.thjonusta || []).includes(fv)) && (f === "lokid" ? isDone(p) : f === "skil7" ? !isSkilad(p) && p.skiladagur && daysTo(p.skiladagur) >= 0 && daysTo(p.skiladagur) <= 7 : f === "seint" ? !isSkilad(p) && p.skiladagur && p.skiladagur < isoD(today) : f === "fsp" ? isForstig(p) : f === "afh" ? isSkilad(p) && !isDone(p) : iGangi(p) && (f !== "min" || mineP(p)))).sort((a, b) => String(b.nr).localeCompare(String(a.nr), "is", { numeric: true }));
    const n = all.filter(iGangi).length, nm = all.filter(p => iGangi(p) && mineP(p)).length, nf = all.filter(isForstig).length, na = all.filter(p => isSkilad(p) && !isDone(p)).length;
    // Skjáyfirferð 5.12 F12: allar stöðusíur sýna fjölda (Lokið er safn og sýnir engan)
    const n7 = all.filter(p => !isSkilad(p) && p.skiladagur && daysTo(p.skiladagur) >= 0 && daysTo(p.skiladagur) <= 7).length, ns = all.filter(p => !isSkilad(p) && p.skiladagur && p.skiladagur < isoD(today)).length;
    const fsC = [...(nf || f === "fsp" ? [["fsp", "Fyrirspurnir", nf]] : []), ...(na || f === "afh" ? [["afh", "Afhent", na]] : [])];   // 5.12.2026: forstig og afhent hafa eigin síur
    const flSel = fls.length ? `<label class="uflsel"><select onchange="doAct('u1vf:${key}V:'+this.value)" aria-label="Verkflokkur"><option value="">Allir verkflokkar</option>${fls.map(x => `<option${x === fv ? " selected" : ""}>${E(x)}</option>`).join("")}</select></label>` : "";
    const top = lhead("Verkefni", title, nbtn("Verkefni")) + `<div class="ulbar">${chips([["gangi", "Í gangi · " + n], ["min", "Mín · " + nm], ...fsC.map(([k, l, c]) => [k, l + " · " + c]), ["skil7", "Skil næstu 7 daga · " + n7], ["seint", "Komið fram yfir · " + ns], ["lokid", "Lokið"]], f, "u1vf:" + key)}${flSel}</div>`;
    // Ró (ro-verkefni.js): sömu síur, sama röð og sömu áfangastaðir – teiknað í nýju útliti
    if (document.documentElement.classList.contains("ro")) { const SN = new Map((tr0(() => STARFS()) || []).map(x => [x.sk, x.nafn || x.sk]));
      window.__roVK = { key, title, f, sq: SQ(), wide: WIDE(), vfl: !!vfl, fls, fv, sia: [["gangi", "Í gangi", n], ["min", "Mín", nm], ...fsC, ["skil7", "Skil næstu 7 daga", n7], ["seint", "Komið fram yfir", ns], ["lokid", "Lokið", null]],
        xs: xs.map(p => ({ at: tapAttr("verk", p.id), rl: tr0(() => rlOf(p)) || "", nr: p.nr || "", heiti: p.stutt || p.nafn || "", who: p.vidskiptavinur || "", svid: vfl ? (p.thjonusta || []).join(", ") : svidOf(p).join(", "), folk: (p.starfsmenn || []).map(x => SN.get(x.sk || x) || x.sk || x).filter(Boolean), h: +p.timar || 0, a: +p.aklst || 0, skil: String(p.skiladagur || "").slice(0, 10), stada: p.stada || "", lokid: isDone(p), skilad: isSkilad(p) })) }; }
    if (WIDE()) {   // 2.152.4: verkefnalisti í nýju útliti – heiti með viðskiptavini undir, fólk sem merki, tímar með framvindu, skil með lit
      const svT = p => vfl ? (p.thjonusta || []).join(", ") : svidOf(p).join(", "), svOn = new Set(xs.map(svT)).size > 1, ti = isoD(today);
      const SN = new Map((tr0(() => STARFS()) || []).map(x => [x.sk, x.nafn || x.sk]));
      const ini = sk => { const n = String(SN.get(sk) || sk || "").trim(); const w = n.split(/\s+/); return (w.length > 1 && SN.has(sk) ? w[0][0] + w[w.length - 1][0] : n.slice(0, 2)).toUpperCase(); };
      const ppl = p => { const L = (p.starfsmenn || []).map(x => x.sk || x).filter(Boolean); if (!L.length) return `<span class="vlno">–</span>`;
        return `<span class="vlav" title="${E(L.map(sk => SN.get(sk) || sk).join(", "))}">${L.slice(0, 3).map(sk => `<i>${E(ini(sk))}</i>`).join("")}${L.length > 3 ? `<i class="more">+${L.length - 3}</i>` : ""}</span>`; };
      const tim = p => { const h = +p.timar || 0, a = +p.aklst || 0, r = a ? h / a : 0;
        return `<span class="vltm"><b>${E(H(h))}</b><small>${a ? " / " + E(H(a)) + " klst." : " klst."}</small>${a ? `<span class="vlbar"><i class="${r >= 1 ? "bad" : r >= 0.8 ? "warn" : ""}" style="width:${Math.min(100, Math.round(r * 100))}%"></i></span>` : ""}</span>`; };
      const skl = p => { if (!p.skiladagur) return `<span class="vlno">–</span>`; const late = !isSkilad(p) && p.skiladagur < ti, soon = !isSkilad(p) && !late && daysTo(p.skiladagur) <= 7;
        return `<span class="vlsk${late ? " bad" : soon ? " soon" : ""}">${E(relD(p.skiladagur))}</span>`; };
      const g = "72px minmax(0,2.4fr)" + (svOn ? " minmax(0,1fr)" : "") + " 120px 150px 120px 120px";
      return top + wl(g, wcols(["Nr.", "Heiti", ...(svOn ? [vfl ? "Verkflokkur" : "Svið"] : []), "Starfsfólk", "Tímar", "Skil", "Staða"])
        + (xs.map(p => wrow(tapAttr("verk", p.id) + ' data-vl="1"', [wc(E(p.nr), "m vlnr"), wc(`<span class="vlh"><b>${(window.rlDot ? rlDot(p) : "")}${E(p.stutt || p.nafn || "")}</b>${p.vidskiptavinur ? `<small>${E(p.vidskiptavinur)}</small>` : ""}</span>`, "t"), ...(svOn ? [wc(E(svT(p)))] : []), wc(ppl(p)), wc(tim(p)), wc(skl(p)), wc(pill(p.stada || "", false), "r")])).join("") || tomt("verk", SQ() ? "Ekkert verkefni passar við leitina." : "Engin verkefni hér. Stofnaðu verkefni eða veldu aðra síu.", nbtn("Verkefni")))); }
    return top
      + cols("Nr.", vfl ? "Heiti · Verkflokkur" : "Heiti · Viðskiptavinur", "Skil", "Staða")
      + (xs.map(p => row(tapAttr("verk", p.id), E(p.nr), E(p.stutt || p.nafn || ""), E(vfl ? ((p.thjonusta || []).join(", ") || p.vidskiptavinur || "") : (p.vidskiptavinur || "")), E(relD(p.skiladagur)), p.stada, false)).join("") || tomt("verk", SQ() ? "Ekkert verkefni passar við leitina." : "Engin verkefni hér. Stofnaðu verkefni eða veldu aðra síu.", nbtn("Verkefni")));
  }
  U.verk = () => vlist("verk", "Öll verkefni", () => true);
  U.lverk = () => vlist("lverk", "Leiga", p => svidOf(p).includes("Leiga"));
  U.sverk = () => vlist("sverk", "Sala", p => svidOf(p).includes("Sala"));
  U.tverk = () => vlist("tverk", "Þjónusta", p => svidOf(p).includes("Þjónusta"), true);
  // 2.70.0: Viðskiptavinir eru ein síða – lykiltölur efst (smellanlegar síur), síur (staða + svið) og listinn með viðskiptum síðustu 12 mánaða.
  const vskMain = (key, x) => function () {
    // Velta viðskiptavinar (Viðskipti 12 mán.) eru fjármál: aðeins admin (can("fjarmal")) – annars hvorki dálkur, röðun né upphæð
    const fj = !!tr0(() => can("fjarmal")), api = fj ? window.salaAPI : null, L0 = (S?.vidskiptavinir || []), L = (x ? L0.filter(c => vskSvid(c).has(x)) : L0).slice();
    const cnt = v => verkefni().filter(p => p.vskId === v.id && iGangi(p)).length;
    const m12 = isoD(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())), seld = api ? api.seld().filter(T => String(T.fra || T.dags) >= m12 && String(T.fra || T.dags).slice(0, 10) <= isoD(today)) : [];
    const rev = c => seld.filter(T => vskPar(c, T)).reduce((a, T) => a + tbSum(T), 0);
    const R = new Map(L.map(c => [c.id, rev(c)])), tot = [...R.values()].reduce((a, v) => a + v, 0);
    const f = st.vf.vsk || "", so = fj ? st.vf.vsksort || "nafn" : "nafn";
    const FV = { "": () => true, opin: v => cnt(v), an: v => !cnt(v), anv: v => !vskSvid(v).size };
    const xs = L.filter(v => SQ() || (FV[f] || FV[""])(v)).sort(so === "vid" ? (a, b) => (R.get(b.id) || 0) - (R.get(a.id) || 0) : (a, b) => String(a.name || "").localeCompare(String(b.name || ""), "is"));
    const kp = true ? "" /* 2.232.0 (U10): lykiltölur aðeins á yfirlitum */ : kp4([["Viðskiptavinir", L.length, key + ":"], ["Með opin verkefni", L.filter(FV.opin).length, key + ":opin"], ["Selt 12 mán. án vsk", api ? mkr(tot) : "–", api ? key + ":vid" : ""], ["Án viðskipta", L0.filter(FV.anv).length, "vsk:anv"]]);
    const top = lhead("", x ? svH(x) : "Viðskiptavinir", nbtn("Viðskiptavinur")) + kp + `<div class="ulbar">${chips([["", "Allir · " + L.length], ["opin", "Með opin verkefni · " + L.filter(FV.opin).length], ["an", "Án verkefna · " + L.filter(FV.an).length], ["anv", "Án viðskipta · " + L.filter(FV.anv).length]], f, "u1vf:vsk")}${fj ? `<label class="usort"><span>Raða</span><select onchange="doAct('u1vf:vsksort:'+this.value)" aria-label="Raða eftir"><option value="nafn"${so === "nafn" ? " selected" : ""}>Nafni</option><option value="vid"${so === "vid" ? " selected" : ""}>Viðskiptum</option></select></label>` : ""}</div>`;
    const rk = v => R.get(v.id) ? kr(R.get(v.id)) : "";
    if (document.documentElement.classList.contains("ro")) window.__roVS = { key, title: x ? svH(x) : "Viðskiptavinir", f, so, fj, sq: SQ(), wide: WIDE(), mx: Math.max(1, ...R.values()),
      sia: [["", "Allir", L.length], ["opin", "Með opin verkefni", L.filter(FV.opin).length], ["an", "Án verkefna", L.filter(FV.an).length], ["anv", "Án viðskipta", L.filter(FV.anv).length]],   // F12: fjöldi á öllum síum
      xs: xs.map(v => ({ at: tapAttr("vsk", v.id), nafn: v.name || "", teng: v.tengilidur || "", nf: v.netfangT || v.netfang || "", sm: v.simiT || v.simi || "", n: cnt(v), rv: R.get(v.id) || 0, kr: rk(v) })) };
    let h = "", last = "";
    xs.forEach(v => { if (so === "nafn") { const l = String(v.name || "?").charAt(0).toLocaleUpperCase("is"); if (l !== last) { h += grpH(l); last = l; } } const n = cnt(v);
      h += `<div class="urow uv" ${tapAttr("vsk", v.id)}><span class="t">${E(v.name || "")}${v.tengilidur ? `<span class="m"><i class="msep"> · </i>${E(v.tengilidur)}</span>` : ""}</span><span class="m">${n ? n + " verkefni" : E(rk(v))}</span>${n ? "" : `<span class="r">${pill("Óvirkur")}</span>`}</div>`; }); /* 2.207.0: „Í gangi“ sást á hverri línu – „N verkefni“ segir það sama */
    if (WIDE()) { let w = ""; last = "";
      xs.forEach(v => { if (so === "nafn") { const l = String(v.name || "?").charAt(0).toLocaleUpperCase("is"); if (l !== last) { w += grpH(l); last = l; } } const n = cnt(v);
        const nf = v.netfangT || v.netfang || "", sm = v.simiT || v.simi || "", rv = R.get(v.id) || 0, mx = Math.max(1, ...R.values());
        w += wrow(tapAttr("vsk", v.id), [wc(`<span class="wcoh">${coAv(v.name)}${wT(E(v.name || ""), E(v.tengilidur || ""))}</span>`, "t"), wc(nf || sm ? wT(E(nf || sm), nf && sm ? E(sm) : "") : wNo), wc(n ? `<b class="wn">${n}</b> <small class="wns">verkefni</small>` : wNo), ...(fj ? [wc(rv ? `<span class="vltm"><b>${E(kr(rv))}</b><span class="vlbar"><i style="width:${Math.max(3, Math.round(rv / mx * 100))}%"></i></span></span>` : wNo)] : []), wc(pill(n ? "Í gangi" : "Óvirkur"), "r")]); });
      return top + wl("minmax(0,1.7fr) minmax(0,1.4fr) 110px" + (fj ? " 180px" : "") + " 104px", wcols(["Heiti", "Samskipti", "Verkefni", ...(fj ? ["Selt 12 mán. án VSK"] : []), "Staða"]) + (w || tomt("vsk", SQ() ? "Enginn viðskiptavinur passar við leitina." : "Engir viðskiptavinir ennþá. Skráðu þann fyrsta – eða fluttu inn lista úr Excel í Stillingum.", nbtn("Viðskiptavinur")))); }
    return top + `<div class="ucols uv"><span>Heiti · Tengiliður</span><span>Verkefni</span><span class="r">Staða</span></div>` + (h || tomt("vsk", SQ() ? "Enginn viðskiptavinur passar við leitina." : "Engir viðskiptavinir ennþá. Skráðu þann fyrsta – eða fluttu inn lista úr Excel í Stillingum.", nbtn("Viðskiptavinur")));
  };
  U.vsk = vskMain("vsk", "");

  // Tilboð eftir sviði
  function tlist(key, title, teg) {
    const api = window.salaAPI; if (!api) return "";
    // 2.70.0: Tilboð eru ein síða – lykiltölur efst (smellanlegar síur), síðan síur og listinn. Svið eru flögur (utlit-i.js).
    const all = api.TB().filter(T => (!teg || (T.linur || []).some(l => l.teg === teg)) && (!window.rlMatch || rlMatch(T))), f = st.vf.ltilbod || "opin";
    const FT = { opin: T => ["Drög", "Sent"].includes(T.stada), drog: T => T.stada === "Drög", sent: T => T.stada === "Sent", samth: T => T.stada === "Samþykkt", allt: () => true };
    const xs = all.filter(T => SQ() || (FT[f] || FT.opin)(T)).sort((a, b) => String(b.nr).localeCompare(String(a.nr), "is", { numeric: true }));
    const cn = k => all.filter(FT[k]).length, open = all.filter(FT.opin), d90 = all.filter(T => daysTo(T.dags) >= -90);
    const won = d90.filter(T => T.stada === "Samþykkt"), lost = d90.filter(T => T.stada === "Hafnað"), rate = won.length + lost.length ? Math.round(won.length / (won.length + lost.length) * 100) + " %" : "–";
    const w7 = all.filter(T => T.stada === "Sent" && daysTo(T.sent || T.dags) <= -7).length;
    const kp = true ? "" /* 2.232.0 (U10): lykiltölur aðeins á yfirlitum */ : kp4([["Opin tilboð", open.length + " · " + mkr(open.reduce((a, T) => a + tbSum(T), 0)), key + ":opin"], ["Samþykkt 90 daga", won.length + " · " + mkr(won.reduce((a, T) => a + tbSum(T), 0)), key + ":samth"], ["Hlutfall samþykkt", rate], ["Bíða svars > 7 daga", w7, key + ":sent"]]);
    const top = lhead("", teg ? title : "Tilboð", nbtn("Tilboð")) + kp + `<div class="ulbar">${chips([["opin", "Opin · " + cn("opin")], ["drog", "Drög · " + cn("drog")], ["sent", "Bíða svars · " + cn("sent")], ["samth", "Samþykkt · " + cn("samth")], ["allt", "Allar stöður"]], f, "u1vf:ltilbod")}</div>`;
    const SF = T => window.tbStofnandi ? tbStofnandi(T) : ""; // 2.88.0: stofnandi
    // Ró (ro-tilbod.js): sömu síur, sama röð og sömu áfangastaðir – teiknað í nýju útliti
    if (document.documentElement.classList.contains("ro")) window.__roTB = { teg, title, f, sq: SQ(), wide: WIDE(), sia: [["opin", "Opin", cn("opin")], ["drog", "Drög", cn("drog")], ["sent", "Bíða svars", cn("sent")], ["samth", "Samþykkt", cn("samth")], ["allt", "Allar stöður", null]],
      xs: xs.map(T => ({ id: T.id, at: tapAttr("tb", T.id), rl: tr0(() => rlOf(T)) || "", nr: T.nr || "", heiti: T.heiti || "", who: T.vidskiptavinur || T.tengilidur || "", linur: fjL(T), fra: String(T.fra || "").slice(0, 10), til: String(T.til || "").slice(0, 10), dags: String(T.sent || T.dags || "").slice(0, 10), gildir: String(T.gildir || "").slice(0, 10), stada: T.stada || "", st: api.stTxt ? api.stTxt(T) : T.stada, upph: totK(T), verk: pnr(T.verkefniId), sf: tr0(() => tbStofnandi(T, true)) || SF(T) || "" })) };
    const vkO = xs.some(T => pnr(T.verkefniId));   // 2.153.2: dálkurinn Verkefni aðeins ef eitthvað er tengt
    const sfO = xs.some(T => tr0(() => tbStofnandi(T, true)) || SF(T));   // 2.213.0: Stofnandi aðeins ef einhver er skráður
    if (WIDE()) return top + wl("76px minmax(0,1.9fr)" + (vkO ? " 96px" : "") + " 170px" + (sfO ? " 76px" : "") + " 140px 150px", wcols(["Nr.", "Heiti", ...(vkO ? ["Verkefni"] : []), "Tímabil", ...(sfO ? ["Stofnandi"] : []), "Upphæð án VSK", "Staða"])
      + (xs.map(T => wrow(tapAttr("tb", T.id), [wc(E(T.nr || ""), "m vlnr"), wc(`<span class="wcoh">${coAv(T.vidskiptavinur || T.tengilidur || "")}${wT(E(T.heiti || "Tilboð"), E([T.vidskiptavinur, fjL(T) ? fjL(T) + (fjL(T) === 1 ? " lína" : " línur") : ""].filter(Boolean).join(" · ")), window.rlDot ? rlDot(T) : "")}</span>`, "t"), ...(vkO ? [wc(pnr(T.verkefniId) ? E(pnr(T.verkefniId)) : wNo)] : []), wc(rng2(T) ? E(rng2(T)) : wNo), ...(sfO ? [wc(wAv([tr0(() => tbStofnandi(T, true)) || SF(T)]))] : []), wc(wKr(E(totK(T)))), wc(pill(api.stTxt ? api.stTxt(T) : T.stada, T.stada === "Drög"), "r")])).join("") || tomt("tb", SQ() ? "Ekkert tilboð passar við leitina." : "Engin tilboð hér. Búðu til tilboð eða veldu aðra síu.", nbtn("Tilboð"))));
    return top
      + cols("Nr.", "Heiti · Viðskiptavinur", "Afhending", "Staða")   // 2.151.0: dálkurinn hét „Dags.“ en sýndi afhendingu
      + (xs.map(T => row(tapAttr("tb", T.id), E(T.nr || ""), E(T.heiti || ""), E([T.vidskiptavinur, SF(T) ? "stofnaði: " + SF(T) : ""].filter(Boolean).join(" · ")), E(T.fra ? relD(T.fra) : "–"), api.stTxt ? api.stTxt(T) : T.stada, T.stada === "Drög")).join("") || tomt("tb", SQ() ? "Ekkert tilboð passar við leitina." : "Engin tilboð hér. Búðu til tilboð eða veldu aðra síu.", nbtn("Tilboð")));
  }
  U.ltilbod = () => tlist("ltilbod", "Tilboð", "");
  U.tbl = () => tlist("tbl", "Leiga", "leiga");
  U.tbs = () => tlist("tbs", "Sala", "sala");
  U.tbt = () => tlist("tbt", "Þjónusta", "vinna");
  const pnList = (title, teg) => function () {
    const api = window.salaAPI; if (!api) return "";
    const SVL = { leiga: "Leiga", sala: "Sala", vinna: "Þjónusta" }, all = api.PN().filter(P => (!teg || (P.linur || []).some(l => l.teg === teg) || (P.svid || []).includes(SVL[teg])) && (!window.rlMatch || rlMatch(P)) && (!window.roPnSt || roPnSt(P))), f = st.vf.pn || "opnar", OP = ["Ný", "Staðfest"];
    // Síur (2.63.1): Opnar · Nýjar · Staðfestar · Afhentar · Seint · Lokið – lykiltölurnar á Pantanir › Yfirliti opna listann með réttri síu
    const ti = isoD(today), seint = P => P.stada === "Afhent" && (!window.pnSkil || pnSkil(P)) && String(P.til || P.fra || "").slice(0, 10) < ti;
    const sk = P => !window.pnSkil || pnSkil(P), FL = { opnar: P => window.pnOpin ? pnOpin(P) : OP.includes(P.stada) || (P.stada === "Afhent" && sk(P)), ny: P => P.stada === "Ný", stf: P => P.stada === "Staðfest", afh: P => P.stada === "Afhent" && sk(P), seint, lokid: P => ["Skilað", "Lokið"].includes(P.stada), afp: P => P.stada === "Afpöntuð",
      idag: P => !["Skilað", "Lokið", "Afpöntuð"].includes(P.stada) && (String(P.fra || "").slice(0, 10) === ti || String(P.til || "").slice(0, 10) === ti) };   // 2.215.0: afhendingar og skil dagsins
    const fn = FL[f] || FL.opnar, nL = seint ? all.filter(seint).length : 0;
    const xs = all.filter(P => SQ() || fn(P)).sort((a, b) => String(a.fra || "").localeCompare(String(b.fra || "")));
    const top = lhead("Pantanir", title, nbtn("Pöntun")) + `<div class="ulbar">${chips([["opnar", "Opnar · " + all.filter(FL.opnar).length], ...(all.some(FL.idag) || f === "idag" ? [["idag", "Í dag · " + all.filter(FL.idag).length]] : []), ["ny", "Nýjar · " + all.filter(FL.ny).length], ["stf", "Staðfestar · " + all.filter(FL.stf).length], ["afh", "Afhentar · " + all.filter(FL.afh).length], ...(nL || f === "seint" ? [["seint", "Seint · " + nL]] : []), ["lokid", "Lokið"], ...(all.some(FL.afp) || f === "afp" ? [["afp", "Afpantaðar"]] : [])], f, "u1vf:pn")}</div>`;
    const SF = T => window.tbStofnandi ? tbStofnandi(T) : ""; // 2.88.0: stofnandi
    // Ró (ro-pantanir.js): sömu síur, sama röð og sömu áfangastaðir – teiknað í nýju útliti
    if (document.documentElement.classList.contains("ro")) window.__roPN = { teg, title, f, fn, sq: SQ(), wide: WIDE(), sia: [["opnar", "Opnar", all.filter(FL.opnar).length], ...(all.some(FL.idag) || f === "idag" ? [["idag", "Í dag", all.filter(FL.idag).length]] : []), ["ny", "Nýjar", all.filter(FL.ny).length], ["stf", "Staðfestar", all.filter(FL.stf).length], ["afh", "Afhentar", all.filter(FL.afh).length], ...(nL || f === "seint" ? [["seint", "Seint", nL]] : []), ["lokid", "Lokið", null], ...(all.some(FL.afp) || f === "afp" ? [["afp", "Afpantaðar", null]] : [])],
      xs: xs.map(P => ({ id: P.id, at: tapAttr("tb", P.id), rl: tr0(() => rlOf(P)) || "", nr: P.nr || "", heiti: P.heiti && P.heiti !== "Pöntun" ? P.heiti : "", who: P.vidskiptavinur || P.tengilidur || "", linur: fjL(P), fra: String(P.fra || "").slice(0, 10), til: String(P.til || "").slice(0, 10), stada: P.stada || "", skil: sk(P), upph: totK(P), verk: pnr(P.verkefniId), sf: tr0(() => tbStofnandi(P, true)) || SF(P) || "" })) };
    if (WIDE()) { const ti = isoD(today), vkO = xs.some(P => pnr(P.verkefniId)), sfO = xs.some(P => tr0(() => tbStofnandi(P, true)) || SF(P));   // 2.213.0
      return top + wl("76px minmax(0,1.9fr)" + (vkO ? " 96px" : "") + " 110px 110px" + (sfO ? " 76px" : "") + " 140px 120px", wcols(["Nr.", "Heiti", ...(vkO ? ["Verkefni"] : []), "Afhending", "Skil", ...(sfO ? ["Stofnandi"] : []), "Upphæð án VSK", "Staða"])
      + (xs.map(P => { const op = !["Skilað", "Lokið", "Afpöntuð"].includes(P.stada), fra = String(P.fra || "").slice(0, 10), til = String(P.til || "").slice(0, 10);
        return wrow(tapAttr("tb", P.id), [wc(E(P.nr || ""), "m vlnr"), wc(`<span class="wcoh">${coAv(P.vidskiptavinur || P.tengilidur || "")}${wT(E(P.heiti && P.heiti !== "Pöntun" ? P.heiti : "Pöntun"), E([P.vidskiptavinur || P.tengilidur, fjL(P) ? fjL(P) + (fjL(P) === 1 ? " lína" : " línur") : ""].filter(Boolean).join(" · ")), window.rlDot ? rlDot(P) : "")}</span>`, "t"), ...(vkO ? [wc(pnr(P.verkefniId) ? E(pnr(P.verkefniId)) : wNo)] : []), wc(wDt(fra, op && P.stada !== "Afhent" && fra && daysTo(fra) >= 0 && daysTo(fra) <= 2 ? "soon" : "")), wc(wDt(til, op && til && til < ti && P.stada === "Afhent" ? "bad" : "")), ...(sfO ? [wc(wAv([tr0(() => tbStofnandi(P, true)) || SF(P)]))] : []), wc(wKr(E(totK(P)))), wc(pill(P.stada, P.stada === "Ný"), "r")]); }).join("") || tomt("pn", SQ() ? "Engin pöntun passar við leitina." : "Engar pantanir hér. Skráðu pöntun eða veldu aðra síu.", nbtn("Pöntun")))); }
    return top
      + cols("Nr.", "Heiti · Viðskiptavinur", "Afhending", "Staða")
      + (xs.map(P => row(tapAttr("tb", P.id), E(P.nr || ""), E(P.heiti && P.heiti !== "Pöntun" ? P.heiti : ""), E([P.vidskiptavinur || P.tengilidur, SF(P) ? "stofnaði: " + SF(P) : ""].filter(Boolean).join(" · ")), E(relD(P.fra)), P.stada, P.stada === "Ný")).join("") || tomt("pn", SQ() ? "Engin pöntun passar við leitina." : "Engar pantanir hér. Skráðu pöntun eða veldu aðra síu.", nbtn("Pöntun")));
  };  U.pantanir = pnList("Allar", ""); U.pnl = pnList("Leiga", "leiga"); U.pns = pnList("Sala", "sala"); U.pnt = pnList("Þjónusta", "vinna");

  // Vörulisti: Leiga (eftir forskeyti vörunúmers) og Sala (eftir flokki)
  const freeCol = (f, tot) => { const r = tot ? f / tot : 0, t = Math.pow(1 - r, 1.6), p = Math.round(t * 100); return `<span class="ufree" style="color:color-mix(in srgb,var(--t-red) ${p}%,var(--muted));font-weight:${r <= .25 ? 600 : 500}">${f}</span>`; };
  U.lvorur = function () {
    const api = window.salaAPI; if (!api) return "";
    const iso = isoD(today), allL = api.VR().filter(v => api.vDeild(v) === "leiga" && v.tegund !== "vinna"), f = st.vf.lvorur || "", fk = st.vf.lvorurF || "", fls = [...new Set(allL.map(v => v.flokkur).filter(Boolean))].sort((a, b) => a.localeCompare(b, "is"));
    // 5.12.2026: næsta útleiga = næsta bókun sem tekur vöruna frá (salaAPI.bokanir: staðfestar pantanir og samþykkt tilboð án pöntunar, pakkar
    // sundurliðaðir) – sama heimild og „Laust“ og spjald vörunnar. Áður: aðeins tilboð (pantanir vantaði) og líka ósvöruð tilboð.
    const nxBok = v => tr0(() => api.bokanir().filter(b => b.v === String(v.id) && b.fra >= iso).sort((a, b) => String(a.fra).localeCompare(String(b.fra)))[0]?.T, null);
    const xs = allL.filter(v => SQ() || (!f || (f === "pakki" ? v.tegund === "pakki" : v.tegund !== "pakki")) && (!fk || v.flokkur === fk)).sort((a, b) => String(a.nr || "").localeCompare(String(b.nr || ""), "is", { numeric: true }));
    if (document.documentElement.classList.contains("ro")) window.__roVL = { key: "lvorur", teg: "leiga", f, fk, fls, sq: SQ(), wide: WIDE(), ny: "Búnaður", verd: !!tr0(() => can("fjarmal")), vnr: window.vnrMissingHTML ? vnrMissingHTML("leiga") : "",
      sia: [["", "Allt", allL.length], ["bunadur", "Búnaður", null], ["pakki", "Pakkar", null]], fkey: "lvorurF",
      xs: xs.map(v => { const pk = v.tegund === "pakki", tot = +v.fjoldi || 0, nx = WIDE() ? nxBok(v) : null;
        return { at: tapAttr("vara", v.id), g: pk ? "Pakkar" : (String(v.nr || "").split("-")[0] || "–") + (v.flokkur ? " · " + v.flokkur : ""), nr: v.nr || "", heiti: v.heiti || "", fl: pk ? "Pakki" : v.flokkur || "", pk, tot, laust: pk ? null : Math.max(0, tot - u1Ovirk(v) - (api.upptekid(v.id, iso, iso).max || 0)), ov: pk ? 0 : u1Ovirk(v), skemmd: u1OpinSkemmd(v), takn: window.bunTakn ? bunTakn(v) : "", naest: nx ? { d: nx.fra, nr: nx.nr || "" } : null, verd: kr(v.leiguverd) }; }) };
    let h = "", last = "";
    xs.forEach(v => { const g = v.tegund === "pakki" ? "Pakkar" : (String(v.nr || "").split("-")[0] || "–") + (v.flokkur ? " · " + v.flokkur : ""); if (g !== last) { h += grpH(g); last = g; }
      const tot = +v.fjoldi || 0, free = v.tegund === "pakki" ? "" : Math.max(0, tot - u1Ovirk(v) - (api.upptekid(v.id, iso, iso).max || 0));
      if (WIDE()) { const ov = v.tegund === "pakki" ? "" : u1Ovirk(v), nx = nxBok(v);
        h += wrow(tapAttr("vara", v.id), [wc(E(v.nr || ""), "m vlnr"), wc(`<span class="wcoh">${window.bunTakn ? bunTakn(v) : ""}${wT(E(v.heiti || "") + (u1OpinSkemmd(v) ? ' <i class="udot" title="Þarf skoðun"></i>' : ""), v.tegund === "pakki" ? "Pakki" : E(v.flokkur || ""))}</span>`, "t"), wc(v.tegund === "pakki" ? wNo : `<b class="wn">${tot}</b>`), free === "" ? `<span>${wNo}</span>` : freeCol(free, tot), wc(ov ? `<span class="red">${ov}</span>` : wNo), wc(nx ? wT(E(dateIS(d(nx.fra))), E(nx.nr || "")) : wNo), wc(wKr(E(kr(v.leiguverd))), "r")]); return; }
      h += `<div class="urow ul" ${tapAttr("vara", v.id)}><span class="m">${E(v.nr || "")}</span><span class="t">${E(v.heiti || "")}${u1OpinSkemmd(v) ? ' <i class="udot" title="Þarf skoðun"></i>' : ""}${v.flokkur ? `<span class="m"><i class="msep"> · </i>${E(v.flokkur)}</span>` : ""}</span><span class="m">${v.tegund === "pakki" ? "" : tot}</span>${free === "" ? "<span></span>" : freeCol(free, tot)}<span class="r"><b class="uamt">${kr(v.leiguverd)}</b></span></div>`; });
    const flSel = (key, cur, list) => `<label class="uflsel"><select onchange="doAct('u1vf:${key}:'+this.value)" aria-label="Flokkur"><option value="">Allir flokkar</option>${list.map(x => `<option${x === cur ? " selected" : ""}>${E(x)}</option>`).join("")}</select></label>`;
    const top = lhead("Vörulisti", "Leiga", (tr0(() => can("fjarmal")) ? `<button type="button" class="btn" data-act="verdlota:leiga">Breyta verði</button>` : "") + nbtn("Búnaður")) + `<div class="ulbar">${chips([["", "Allt · " + allL.length], ["bunadur", "Búnaður"], ["pakki", "Pakkar"]], f, "u1vf:lvorur")}${flSel("lvorurF", fk, fls)}</div>` + (window.vnrMissingHTML ? vnrMissingHTML("leiga") : "");
    if (WIDE()) return top + wl("84px minmax(0,2fr) 72px 72px 90px 150px 120px", wcols(["Vnr.", "Heiti", "Magn", "Laust", "Í viðgerð", "Næst í útleigu", "Verð/dag"]) + (h || tomt("vr", SQ() ? "Ekkert passar við leitina." : "Enginn leigubúnaður skráður. Skráðu búnað eða fluttu inn vörulista úr Excel.", nbtn("Búnaður"))));
    return top + `<div class="ucols ul"><span>Vnr.</span><span>Heiti · Flokkur</span><span>Magn</span><span>Laust</span><span class="r">Verð/dag</span></div>` + (h || tomt("vr", SQ() ? "Ekkert passar við leitina." : "Enginn leigubúnaður skráður. Skráðu búnað eða fluttu inn vörulista úr Excel.", nbtn("Búnaður")));
  };
  U.svorur = function () {
    const api = window.salaAPI; if (!api) return "";
    const fr = {}; api.TB().filter(T => ["Drög", "Sent"].includes(T.stada)).forEach(T => (T.linur || []).forEach(l => { if (l.teg === "sala" && l.v) fr[l.v] = (fr[l.v] || 0) + (+l.magn || 0); }));
    const fj = !!tr0(() => can("fjarmal"));   // innkaupsverð er fjármál: aðeins admin
    const allS = api.VR().filter(v => api.vDeild(v) === "sala" && v.tegund !== "vinna"), sf = st.vf.svorur || "", sk = st.vf.svorurF || "", low0 = v => (+v.fjoldi || 0) <= (+v.lagmark || 2);
    const xs = allS.filter(v => SQ() || (!sf || low0(v)) && (!sk || v.flokkur === sk)).sort((a, b) => String(a.flokkur || "").localeCompare(String(b.flokkur || ""), "is") || String(a.nr || "").localeCompare(String(b.nr || ""), "is", { numeric: true }));
    if (document.documentElement.classList.contains("ro")) window.__roVL = { key: "svorur", teg: "sala", fj, f: sf, fk: sk, fls: [...new Set(allS.map(v => v.flokkur).filter(Boolean))].sort((a, b) => a.localeCompare(b, "is")), sq: SQ(), wide: WIDE(), ny: "Vara", verd: !!tr0(() => can("fjarmal")), vnr: window.vnrMissingHTML ? vnrMissingHTML("sala") : "",
      sia: [["", "Allar", allS.length], ["low", "Undir lágmarki", allS.filter(low0).length]], fkey: "svorurF",
      xs: xs.map(v => { const tot = +v.fjoldi || 0; return { at: tapAttr("vara", v.id) + (v.strikamerki || v.fnr ? ` data-k="${E([v.strikamerki, v.fnr].filter(Boolean).join(" "))}"` : ""), g: v.flokkur || "Annað", nr: v.nr || "", heiti: v.heiti || "", fl: v.fnr || "", tot, laust: Math.max(0, tot - (fr[v.id] || 0)), lag: +v.lagmark || 2, low: low0(v), itb: fr[v.id] || 0, ink: fj && v.innkaupsverd ? kr(v.innkaupsverd) : "", verd: kr(v.soluverd) }; }) };
    let h = "", last = "";
    xs.forEach(v => { const g = v.flokkur || "Annað"; if (g !== last) { h += grpH(g); last = g; } const tot = +v.fjoldi || 0, free = Math.max(0, tot - (fr[v.id] || 0)), low = tot <= (+v.lagmark || 2);
      const kA = v.strikamerki || v.fnr ? ` data-k="${E([v.strikamerki, v.fnr].filter(Boolean).join(" "))}"` : "";
      if (WIDE()) { h += wrow(tapAttr("vara", v.id) + kA, [wc(E(v.nr || ""), "m vlnr"), wc(wT(E(v.heiti || "") + (low ? ' <i class="udot" title="Lítið á lager"></i>' : ""), E(v.fnr || "")), "t"), wc(`<b class="wn">${tot}</b>`), low ? `<span class="ufree red" style="font-weight:600">${free}</span>` : freeCol(free, tot), wc(fr[v.id] || wNo), wc(+v.lagmark || 2), ...(fj ? [wc(v.innkaupsverd ? E(kr(v.innkaupsverd)) : wNo)] : []), wc(wKr(E(kr(v.soluverd))), "r")]); return; }
      h += `<div class="urow ul" ${tapAttr("vara", v.id)}${kA}><span class="m">${E(v.nr || "")}</span><span class="t">${E(v.heiti || "")}${low ? ' <i class="udot" title="Lítið á lager"></i>' : ""}</span><span class="m">${tot}</span>${low ? `<span class="ufree red" style="font-weight:600">${free}</span>` : freeCol(free, tot)}<span class="r"><b class="uamt">${kr(v.soluverd)}</b></span></div>`; });
    const fls = [...new Set(allS.map(v => v.flokkur).filter(Boolean))].sort((a, b) => a.localeCompare(b, "is"));
    const top = lhead("Vörulisti", "Sala", (tr0(() => can("fjarmal")) ? `<button type="button" class="btn" data-act="verdlota:sala">Breyta verði</button>` : "") + nbtn("Vara")) + `<div class="ulbar">${chips([["", "Allar · " + allS.length], ["low", "Undir lágmarki · " + allS.filter(low0).length]], sf, "u1vf:svorur")}<label class="uflsel"><select onchange="doAct('u1vf:svorurF:'+this.value)" aria-label="Flokkur"><option value="">Allir flokkar</option>${fls.map(x => `<option${x === sk ? " selected" : ""}>${E(x)}</option>`).join("")}</select></label></div>` + (window.vnrMissingHTML ? vnrMissingHTML("sala") : "");
    if (WIDE()) return top + wl("84px minmax(0,2fr) 72px 72px 96px 84px" + (fj ? " 130px" : "") + " 120px", wcols(["Vnr.", "Heiti", "Lager", "Laust", "Í tilboðum", "Lágmark", ...(fj ? ["Innkaupsverð"] : []), "Verð"]) + (h || tomt("vr", SQ() ? "Ekkert passar við leitina." : "Engar söluvörur skráðar. Skráðu vöru eða fluttu inn vörulista úr Excel.")));
    return top + `<div class="ucols ul"><span>Vnr.</span><span>Heiti</span><span>Lager</span><span>Laust</span><span class="r">Verð</span></div>` + (h || tomt("vr", SQ() ? "Ekkert passar við leitina." : "Engar söluvörur skráðar. Skráðu vöru eða fluttu inn vörulista úr Excel."));
  };

  /* ---------- Vörulisti › Þjónusta (vinna og tæknifólk): enginn lager, ekkert dagatal ---------- */
  U.vvinna = function () {
    const api = window.salaAPI; if (!api) return "";
    const all = api.VR().filter(v => v.tegund === "vinna"), fl = [...new Set(all.map(v => v.flokkur || "Annað"))], f = st.vf.vvinna || "";
    const xs = all.filter(v => SQ() || !f || (v.flokkur || "Annað") === f).sort((a, b) => String(a.flokkur || "").localeCompare(String(b.flokkur || ""), "is") || String(a.nr || "").localeCompare(String(b.nr || ""), "is", { numeric: true }));
    if (document.documentElement.classList.contains("ro")) window.__roVL = { key: "vvinna", teg: "vinna", f, fk: "", fls: [], sq: SQ(), wide: WIDE(), ny: "Þjónusta", verd: false, vnr: "", titill: !ON("leiga") && !ON("sala") ? "Þjónustuliðir tilboða" : "",
      sia: [["", "Allar", all.length], ...fl.map(x => [x, x, null])],
      xs: xs.map(v => ({ at: tapAttr("vara", v.id), g: v.flokkur || "Annað", nr: v.nr || "", heiti: v.heiti || "", lysing: v.lysing || "", ein: v.eining || "", verd: kr(v.soluverd || v.leiguverd) })) };
    let h = "", last = "";
    xs.forEach(v => { const g = v.flokkur || "Annað"; if (g !== last) { h += grpH(g); last = g; }
      if (WIDE()) { h += wrow(tapAttr("vara", v.id), [wc(E(v.nr || ""), "m vlnr"), wc(wT(E(v.heiti || "")), "t"), wc(v.lysing ? E(v.lysing) : wNo), wc(E(v.eining || "")), wc(wKr(E(kr(v.soluverd || v.leiguverd))), "r")]); return; }
      h += `<div class="urow uv3" ${tapAttr("vara", v.id)}><span class="m">${E(v.nr || "")}</span><span class="t">${E(v.heiti || "")}${v.flokkur ? `<span class="m"><i class="msep"> · </i>${E(v.flokkur)}</span>` : ""}</span><span class="m">${E(v.eining || "")}</span><span class="r">${pill(kr(v.soluverd || v.leiguverd))}</span></div>`; });
    const top = lhead(!ON("leiga") && !ON("sala") ? "Þjónustuliðir tilboða" : "Vörulisti", "Þjónusta", nbtn("Þjónusta")) + `<div class="ulbar">${chips([["", "Allar · " + all.length], ...fl.map(x => [x, x])], f, "u1vf:vvinna")}</div>`;
    if (WIDE()) return top + wl("84px minmax(0,1.5fr) minmax(0,1.6fr) 90px 120px", wcols(["Vnr.", "Heiti", "Lýsing", "Eining", "Verð"]) + (h || `<div class="uempty">Engin þjónusta skráð.</div>`));
    return top
      + `<div class="ucols uv3"><span>Vnr.</span><span>Heiti · Flokkur</span><span>Eining</span><span class="r">Verð</span></div>` + (h || `<div class="uempty">Engin þjónusta skráð.</div>`);
  };
  window.u1VinnaYfir = function (v) {
    const api = window.salaAPI, mine = T => (T.linur || []).filter(l => String(l.v) === String(v.id)), q = T => mine(T).reduce((a, l) => a + (+l.magn || 0), 0);
    const docs = api.seld().filter(T => mine(T).length);
    const ti = isoD(today), y0 = today.getFullYear() + "-01-01", m12 = isoD(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate()));
    const when = T => String(T.fra || T.dags || "").slice(0, 10), past = docs.filter(T => when(T) <= ti), fut = docs.filter(T => when(T) > ti).sort((a, b) => when(a).localeCompare(when(b)));
    const sold12 = past.filter(T => when(T) >= m12).reduce((a, T) => a + q(T), 0), rev = past.filter(T => when(T) >= y0).reduce((a, T) => a + mine(T).reduce((b, l) => b + (api.netLine(l, T) || 0), 0), 0);
    const open = api.TB().filter(T => ["Drög", "Sent"].includes(T.stada) && mine(T).length), ein = v.eining || "klst.";
    const fm = +v.soluverd && +v.innkaupsverd ? Math.round((1 - v.innkaupsverd / v.soluverd) * 100) + " %" : "–";
    const rng = T => { const a = d(T.fra), b = d(T.til); return a ? a.getDate() + "." + (b && +b !== +a ? "–" + b.getDate() + "." : "") + " " + MNs[(b || a).getMonth()] : ""; };
    const ln = (T, extra) => `<a class="uln" ${tapAttr("tb", T.id)}><span>${E(T.nr || "")} ${E(T.heiti || T.vidskiptavinur || "")}<small>${rng(T) ? " · " + rng(T) : ""}${extra ? " · " + extra : ""}</small></span>${pill(H(q(T)) + " " + ein)}</a>`;
    const now = new Date(), vals = [...Array(12)].map((_, i) => { const dd = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1), k = dd.getFullYear() + "-" + String(dd.getMonth() + 1).padStart(2, "0"); return [MNs[dd.getMonth()], past.filter(T => when(T).startsWith(k)).reduce((a, T) => a + q(T), 0)]; });
    const mx = Math.max(1, ...vals.map(x => x[1]));
    return kpR([[ein === "klst." ? "Tímaverð" : "Verð", kr(v.soluverd || v.leiguverd)], ["Selt 12 mán.", H(sold12) + " " + ein], ["Selt í ár án vsk", kr(rev)], ["Á tilboðum", open.length]], 1)
      + `<div class="uminis m5">${mini(ein === "klst." ? "Dagvinna" : "Verð", kr(v.soluverd || v.leiguverd) + "/" + E(ein))}${mini("Kvöld og helgar", v.alag ? "+" + E(String(v.alag)) + " %" : "–")}${mini("Lágmark", v.lagmarkMagn ? E(String(v.lagmarkMagn)) + " " + E(ein) : "–")}${mini("Kostnaðarverð", v.innkaupsverd ? kr(v.innkaupsverd) + "/" + E(ein) : "–")}${mini("Framlegð", fm)}</div>`
      + `<div class="u2c"><div><div class="ush2"><span>Bókað framundan</span></div>${fut.map(T => ln(T)).join("") || `<div class="usub" style="padding:6px 0">Ekkert bókað framundan.</div>`}</div>`
      + `<div><div class="ush2"><span>Á tilboðum</span></div>${open.map(T => ln(T, T.stada.toLowerCase())).join("") || `<div class="usub" style="padding:6px 0">Ekki á opnum tilboðum.</div>`}</div></div>`
      + `<div class="card ucard uchart"><div class="ush2" style="margin:0 0 6px"><span>${ein === "klst." ? "Seldir tímar á mánuði" : "Selt á mánuði"}</span><span class="m" style="font-weight:400">${H(sold12)} ${E(ein)} síðustu 12 mán.</span></div><div class="vybars">${vals.map(([l, n], i) => `<div class="vyb" style="height:150px"><span class="vyv${i === 11 ? " on" : ""}">${n ? H(n) : ""}</span><div class="vys"><i style="height:${Math.round(n / mx * 100)}px;background:${i === 11 ? "#1F5A96" : "#BFD0E3"}"></i></div><span class="vyl">${l}</span></div>`).join("")}</div></div>`;
  };

  /* ---------- Vöruspjald (Leiga: dagatal yfir framboð; Sala: lager) ---------- */
  st.day = null;
  const kpiB = (l, v) => `<div class="vyk"><small>${l}</small><b>${v}</b></div>`;
  const mini = (l, v) => `<div class="umini"><small>${l}</small><span>${v}</span></div>`;
  const u1VaraYfir = function (id) {
    const api = window.salaAPI; if (!api) return "";
    const v = api.VR().find(x => String(x.id) === String(id)); if (!v) return "";
    const iso = isoD(today), tot = +v.fjoldi || 0;
    const onTb = api.TB().filter(T => (T.linur || []).some(l => String(l.v) === String(v.id)));
    if (api.vDeild(v) !== "leiga") {
      const fr = api.TB().filter(T => ["Drög", "Sent"].includes(T.stada)).reduce((a, T) => a + (T.linur || []).filter(l => String(l.v) === String(v.id)).reduce((b, l) => b + (+l.magn || 0), 0), 0);
      const fm = +v.soluverd ? Math.round((1 - (+v.innkaupsverd || 0) / +v.soluverd) * 100) : 0;
      return `<div class="ukpis">${kpiB("Á lager", tot)}${kpiB("Frátekið á tilboðum", fr)}${kpiB("Laust", Math.max(0, tot - fr))}${kpiB("Á tilboðum", onTb.length)}</div>`
        + `<div class="uminis">${mini("Söluverð", kr(v.soluverd))}${mini("Innkaupsverð", v.innkaupsverd ? kr(v.innkaupsverd) : "–")}${mini("Framlegð", v.innkaupsverd ? fm + " %" : "–")}${mini("Viðvörun undir", `<input class="ulm" type="number" min="0" value="${+v.lagmark || 0}" onchange="doAct('u1lm:${E(v.id)}:'+this.value)"> stk.`)}</div>`
        + (()=>{ const hs = (v.hreyfingar || []).filter(h => h.teg === "Selt"); if (!hs.length) return ""; const now = new Date(), vals = [...Array(12)].map((_, i) => { const dd = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1), k = dd.getFullYear() + "-" + String(dd.getMonth() + 1).padStart(2, "0"); return [MNs[dd.getMonth()], hs.filter(h => String(h.dags).startsWith(k)).reduce((a, h) => a + Math.abs(h.magn), 0)]; }); const mx = Math.max(1, ...vals.map(x => x[1])); return `<div class="card ucard"><div class="ush">Selt á mánuði</div><div class="vybars">${vals.map(([l, n], i) => `<div class="vyb" style="height:120px"><span class="vyv${i === 11 ? " on" : ""}">${n || ""}</span><div class="vys"><i style="height:${Math.round(n / mx * 80)}px;background:${i === 11 ? "#1F5A96" : "#BFD0E3"}"></i></div><span class="vyl">${l}</span></div>`).join("")}</div></div>`; })();
    }
    const bk = api.bokanir().filter(b => String(b.v) === String(v.id) && (b.til || b.fra) >= iso).sort((a, b) => String(a.fra).localeCompare(String(b.fra)));
    const tent = []; api.TB().filter(T => T.stada === "Sent" && T.fra).forEach(T => (T.linur || []).forEach(l => { if (String(l.v) === String(v.id)) tent.push({ fra: T.fra, til: T.til || T.fra, m: +l.magn || 0, T }); }));
    const freeToday = Math.max(0, tot - u1Ovirk(v) - (api.upptekid(v.id, iso, iso).max || 0));
    // dagatal: 4 vikur frá mánudegi þessarar viku
    const a = mondayOf(today), cells = [];
    for (let i = 0; i < 28; i++) { const x = new Date(a); x.setDate(x.getDate() + i); const di = isoD(x), past = x < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const b = bk.filter(q => q.fra <= di && q.til >= di).reduce((s, q) => s + q.m, 0), tq = tent.filter(q => q.fra <= di && q.til >= di).reduce((s, q) => s + q.m, 0), free = tot - u1Ovirk(v) - b;
      const cls = past ? "past" : free <= 0 ? "full" : b ? "part" : x.getDay() % 6 ? "" : "wkend";
      cells.push(`<button type="button" class="ucd ${cls}${tq && !past ? " tent" : ""}${di === iso ? " today" : ""}${st.day === di ? " sel" : ""}" data-act="u1day:${di}"><span class="cdn">${x.getDate() === 1 ? "1. " + MNs[x.getMonth()] : x.getDate()}</span>${tq && !past ? `<span class="cdt">?${tq}</span>` : ""}${past ? "" : `<b>${free}</b>`}</button>`); }
    let pop = "";
    if (st.day) { const di = st.day, xs = bk.filter(q => q.fra <= di && q.til >= di), ts = tent.filter(q => q.fra <= di && q.til >= di), x = d(di);
      pop = `<div class="ucpop"><div class="ucph"><b>${x ? DN[(x.getDay() + 6) % 7] + " " + x.getDate() + ". " + MNs[x.getMonth()] : ""}</b><button type="button" data-act="u1day:" aria-label="Loka">×</button></div><div class="usub">${tot - xs.reduce((s, q) => s + q.m, 0)} laus af ${tot}</div>`
        + ([...xs.map(q => [q, "Bókað"]), ...ts.map(q => [q, "Tilboð sent"])].map(([q, lab]) => `<a class="ucpr" ${tapAttr("tb", q.T.id)}><span><b>${E(q.T.nr || "")} ${E(q.T.heiti || "")}</b><small>${E(q.T.vidskiptavinur || "")} · ${E(lab)}</small></span>${pill(q.m + " stk.", lab === "Bókað")}</a>`).join("") || `<div class="usub">Ekkert bókað þennan dag.</div>`) + `</div>`; }
    const cal = `<div class="ucal"><div class="ucalh">${DN.map(x => `<span>${x.slice(0, 2).toLowerCase()}</span>`).join("")}</div><div class="ucalg">${cells.join("")}</div><div class="ucall"><span>Tala = laus af ${tot}</span><span><i style="background:#E8EFF7"></i>að hluta</span><span><i style="background:#1F5A96"></i>uppbókað</span><span><i class="tent"></i>tilboð sent</span></div>${pop}</div>`;
    const up = bk.slice(0, 5).map(q => `<a class="ucpr" ${tapAttr("tb", q.T.id)}><span><b>${E(q.T.nr || "")} ${E(q.T.heiti || "")}</b><small>${E(relD(q.fra))}${q.til && q.til !== q.fra ? " – " + E(relD(q.til)) : ""}</small></span>${pill(q.m + " stk.")}</a>`).join("") || `<div class="usub">Ekkert frátekið framundan.</div>`;
    const pk = api.VR().filter(x => x.tegund === "pakki" && (x.innihald || []).some(i => String(i.v) === String(v.id))).map(x => [E(x.heiti), ((x.innihald || []).find(i => String(i.v) === String(v.id))?.m || 1) + " stk."]);
    return `<div class="ukpis">${kpiB("Laus í dag", freeToday + " af " + tot)}${kpiB("Bókanir framundan", bk.length)}${kpiB("Á tilboðum", onTb.length)}</div>`
      + `<div class="uminis">${mini("Dagverð", kr(v.leiguverd))}${mini("Fjöldi", tot + " stk.")}${mini("Flokkur", E(v.flokkur || "–"))}${mini("Viðvörun undir", `<input class="ulm" type="number" min="0" value="${+v.lagmark || 0}" onchange="doAct('u1lm:${E(v.id)}:'+this.value)"> laus`)}</div>`
      + `<div class="ucalrow"><div><div class="ush">Framboð</div>${cal}</div><div><div class="ush">Útleiga framundan</div>${up}${pk.length ? `<div class="ush" style="margin-top:14px">Í pökkum</div>${pk.map(([a, b]) => `<div class="vyr"><span>${a}</span><span>${b}</span></div>`).join("")}` : ""}</div></div>`;
  };


  window.u1VaraTop = function (id) {
    const api = window.salaAPI, v = VRget(id); if (!api || !v) return "";
    if (v.tegund === "vinna") return u1VinnaYfir(v);
    const leiga = api.vDeild(v) === "leiga", nO = u1OpinSkemmd(v), ink = (v.innkaup || []).filter(x => x.stada === "Pantað");
    const keys = leiga ? [["yfir", "Yfirlit"], ["eintok", "Eintök " + ((v.eintok || []).length || "")], ["astand", "Ástand" + (nO ? " " + nO : "")]] : [["yfir", "Yfirlit"], ["hreyf", "Hreyfingar"], ["innk", "Innkaup" + (ink.length ? " " + ink.length : "")]];
    if (!keys.some(x => x[0] === st.vt)) st.vt = "yfir";
    const ban = leiga && nO ? `<a class="uwarn" href="#" data-act="u1vt:astand"><i></i><span><b>${nO} ${nO === 1 ? "skemmd þarf" : "skemmdir þurfa"} skoðun</b> · ${E((v.skemmdir || []).find(x => x.stada === "opin")?.lysing || "")}</span><span class="m">Skoða ástand →</span></a>`
      : !leiga && ink.length ? `<a class="uwarn info" href="#" data-act="u1vt:innk"><i></i><span><b>Á leiðinni: ${ink.reduce((a, x) => a + (+x.magn || 0), 0)} stk.</b> · ${E(ink[0].nr)}${ink[0].birgir ? " frá " + E(ink[0].birgir) : ""}${ink[0].vaent ? ", væntanlegt " + E(ink[0].vaent.split("-").reverse().join(".")) : ""}</span><span class="m">Opna →</span></a>` : "";
    const body = st.vt === "eintok" ? u1VaraEintok(v) : st.vt === "astand" ? u1VaraAstand(v) : st.vt === "hreyf" ? u1VaraLager(v) : st.vt === "innk" ? u1VaraInnkaup(v) : u1VaraYfir(id);
    return tabsV(keys, st.vt) + ban + body;
  };
  /* ---------- Eintök, ástand og skemmdir (leigubúnaður) – reitir á vöruskjalinu: eintok[], skemmdir[] ---------- */
  st.vt = "yfir"; st.dmg = null; st.ink = null; st.tal = null;
  const ST_E = { ok: "Í lagi", skodun: "Þarf að skoða", vidgerd: "Í viðgerð", tynt: "Týnt" };
  window.u1Ovirk = v => (v?.eintok || []).filter(e => e.stada && e.stada !== "ok").length;
  window.u1OpinSkemmd = v => (v?.skemmdir || []).filter(x => x.stada === "opin").length;
  const VRget = id => window.salaAPI?.VR().find(x => String(x.id) === String(id));
  const saveV = (id, fn) => saveSnapshot(s => { const q = (s.vorur || []).find(x => String(x.id) === String(id)); if (q) fn(q, s); });
  const tabsV = (keys, cur) => `<div class="uvt">${keys.map(([k, l]) => `<button type="button" class="${k === cur ? "on" : ""}" data-act="u1vt:${k}">${E(l)}</button>`).join("")}</div>`;
  window.u1VaraEintok = function (v) {
    const es = v.eintok || [];
    if (!es.length) return `<div class="uempty">Engin eintök skráð. Stofnaðu eintök til að rekja hvert stykki, prenta QR-merki og skrá ástand.</div><button type="button" class="btn primary" data-act="u1mkE:${E(v.id)}">Stofna ${+v.fjoldi || 0} eintök</button>`;
    return `<div class="ush" style="display:flex;justify-content:space-between;align-items:center">Eintök · ${es.length}<span style="display:flex;gap:8px"><button type="button" class="btn" data-act="u1qr:${E(v.id)}">Prenta QR-merki</button><button type="button" class="btn" data-act="u1scan:">Skanna</button></span></div>`
      + `<div class="ueh"><span>Nr.</span><span>Ástand</span><span>Hilla</span><span></span></div>`
      + es.map((e, i) => `<div class="uer2"><span class="m">${E(e.nr)}</span><span class="${e.stada && e.stada !== "ok" ? "red" : ""}">${E(ST_E[e.stada || "ok"])}</span><span class="m">${E(e.hilla || v.hilla || "")}</span><select aria-label="Ástand ${E(e.nr)}" onchange="doAct('u1es:${E(v.id)}:${i}:'+this.value)">${Object.entries(ST_E).map(([k, l]) => `<option value="${k}"${(e.stada || "ok") === k ? " selected" : ""}>${l}</option>`).join("")}</select></div>`).join("");
  };
  window.u1VaraAstand = function (v) {
    const xs = (v.skemmdir || []).slice().sort((a, b) => (a.stada === "opin" ? 0 : 1) - (b.stada === "opin" ? 0 : 1) || String(b.dags).localeCompare(String(a.dags)));
    const es = v.eintok || [];
    const form = st.dmg === v.id ? `<div class="card udmgf"><label>Eintak<select id="u1dE">${es.length ? es.map(e => `<option>${E(e.nr)}</option>`).join("") : `<option value="">(ekkert eintak skráð)</option>`}</select></label><label>Lýsing<input id="u1dL" type="text" placeholder="t.d. rifið grill að framan"></label><label>Tengist (pöntun eða tilboð)<input id="u1dR" type="text" placeholder="t.d. P-0899"></label><div style="display:flex;gap:8px"><button type="button" class="btn primary" data-act="u1dmgS:${E(v.id)}">Vista</button><button type="button" class="btn" data-act="u1dmg:">Hætta við</button></div></div>` : "";
    return `<div class="ush" style="display:flex;justify-content:space-between;align-items:center">Ástand<button type="button" class="btn" data-act="u1dmg:${E(v.id)}">+ Skrá skemmd</button></div>${form}`
      + (xs.map(x => `<div class="card udmg${x.stada === "opin" ? " open" : ""}"><div class="udmgh"><div><small>${E(x.eintak || "")}</small><b>${E(x.lysing || "")}</b></div>${pill(x.stada === "opin" ? "Þarf að skoða" : x.stada === "vidgerd" ? "Í viðgerð" : "Lokið", x.stada === "opin")}</div><div class="usub">Skráð ${E((x.dags || "").slice(0, 10).split("-").reverse().join("."))}${x.ref ? " · " + E(x.ref) : ""}${x.af ? " · " + E(x.af) : ""}</div>`
        + (x.stada !== "lokid" ? `<div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn" data-act="u1dmgX:${E(v.id)}:${E(x.id)}:lokid">Merkja í lagi</button>${x.stada === "opin" ? `<button type="button" class="btn" data-act="u1dmgX:${E(v.id)}:${E(x.id)}:vidgerd">Senda í viðgerð</button>` : ""}</div>` : "") + `</div>`).join("") || `<div class="uempty">Engar skemmdir skráðar.</div>`);
  };
  // QR-merki: prentsíða með merki á hvert eintak, slóð appsins + ?e=<eintak>. QR búið til á tækinu (lib/qrcode.js, 2.44.0) – ekkert sótt frá þriðja aðila
  const qrLib = () => window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = "lib/qrcode.js"; sc.onload = ok; sc.onerror = no; document.head.append(sc); });
  function printQR(v) {
    const base = (ORG.appUrl || location.origin + location.pathname).split("?")[0], es = v.eintok || [];
    const w = window.open("", "_blank"); if (!w) { toast?.("Leyfðu sprettiglugga til að prenta merki"); return; }
    qrLib().then(() => { const svg = u => { const q = qrcode(0, "M"); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); };
    w.document.write(`<!doctype html><meta charset="utf-8"><title>QR-merki ${E(v.nr || "")}</title><style>@font-face{font-family:Manrope;font-weight:400;src:url(${new URL("fonts/web/Manrope-400.woff2",document.baseURI)})}@font-face{font-family:Manrope;font-weight:600;src:url(${new URL("fonts/web/Manrope-600.woff2",document.baseURI)})}body{font-family:Manrope,Arial,sans-serif;margin:12mm}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}.l{border:1px solid #ccc;border-radius:3mm;padding:3mm;display:flex;gap:3mm;align-items:center;break-inside:avoid}.l b{display:block;font-size:12pt}.l small{font-size:9pt;color:#555}.q{width:22mm;height:22mm;flex:none}.q svg{width:100%;height:100%;display:block}@media print{button{display:none}}</style><button onclick="print()">Prenta</button><div class="g">${es.map((e, i) => `<div class="l"><div class="q">${svg(base + "?e=" + encodeURIComponent(e.nr))}</div><div><b>${E(e.nr)}</b><small>${E(v.heiti || "")}<br>${E(ORG.nafn || "")}</small></div></div>`).join("")}</div>`);
    w.document.close(); }).catch(() => { w.close(); toast?.("Gat ekki búið til QR-merki"); });
  }
  // Skanna: myndavél + BarcodeDetector (Chrome/Edge/Android); annars má slá inn númer eintaks
  async function scanQR() {
    const wrap = document.createElement("div"); wrap.className = "uscan";
    wrap.innerHTML = `<div class="uscanb"><video playsinline muted></video><div class="usub">Beindu myndavélinni að QR-merki eintaks</div><input type="text" placeholder="…eða sláðu inn númer, t.d. HL-101-07"><div style="display:flex;gap:8px"><button type="button" class="btn primary">Opna</button><button type="button" class="btn">Loka</button></div></div>`;
    document.body.append(wrap); const vid = wrap.querySelector("video"), inp = wrap.querySelector("input"), [ok, cl] = wrap.querySelectorAll("button"); let stream = null, on = true;
    const close = () => { on = false; stream?.getTracks().forEach(t => t.stop()); wrap.remove(); };
    const go = txt => { const m = String(txt).match(/[?&]e=([^&]+)/), nr = decodeURIComponent(m ? m[1] : String(txt).trim()); if (openEintak(nr)) close(); else toast?.("Fann ekki eintakið " + nr); };
    cl.onclick = close; ok.onclick = () => go(inp.value); inp.onkeydown = e => { if (e.key === "Enter") go(inp.value); };
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); vid.srcObject = stream; await vid.play();
      if ("BarcodeDetector" in window) { const det = new BarcodeDetector({ formats: ["qr_code"] }); const tick = async () => { if (!on) return; try { const r = await det.detect(vid); if (r[0]) return go(r[0].rawValue); } catch (e) {} setTimeout(tick, 300); }; tick(); }
    } catch (e) { vid.remove(); }
  }
  function openEintak(nr) {
    const v = (window.salaAPI?.VR() || []).find(x => (x.eintok || []).some(e => e.nr === nr)); if (!v) return false;
    tab = "lvorur"; st.vt = "eintok"; DETAIL = null; render(); openDetail("vara:" + v.id); return true;
  }
  // ?e=<eintak> í slóð (skannað með venjulegri myndavél)
  (function () { const m = location.search.match(/[?&]e=([^&]+)/); if (!m) return; const nr = decodeURIComponent(m[1]); let n = 0; const t = setInterval(() => { if (window.S && S.vorur) { clearInterval(t); openEintak(nr); } else if (++n > 60) clearInterval(t); }, 500); })();

  /* ---------- Vöruspjald eftir útlitsborðinu (2.30.0): haus, flipar og innihald fyrir Leigu, Sölu og Þjónustu ---------- */
  st.cal = 0; st.rng = null; st.af = "opin";
  const sameV = (l, v) => String(l.v) === String(v.id);
  const docsWith = v => window.salaAPI.seld().filter(T => (T.linur || []).some(l => sameV(l, v)));
  const qOf = (T, v) => (T.linur || []).filter(l => sameV(l, v)).reduce((a, l) => a + (+l.magn || 0), 0);
  const revOf = (T, v) => (T.linur || []).filter(l => sameV(l, v)).reduce((a, l) => a + (window.salaAPI.netLine(l, T) || 0), 0);
  const dIS = s => { const x = d(s); return x ? dateIS(x) : ""; };
  const rngIS = (a, b) => { const x = d(a), y = d(b || a); if (!x) return ""; return +x === +y ? x.getDate() + ". " + MNs[x.getMonth()] : x.getMonth() === y.getMonth() ? x.getDate() + ".–" + y.getDate() + ". " + MNs[y.getMonth()] : dIS(a) + " – " + dIS(b); };
  window.u1D = { dIS: x => dIS(x), rngIS: (a, b) => rngIS(a, b) };
  const hillaOf = v => v.hilla || (() => { const c = {}; (v.eintok || []).forEach(e => { if (e.hilla) c[e.hilla] = (c[e.hilla] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || ""; })();
  const kpR = (arr, k4) => `<div class="ukps${k4 ? " k4" : ""}">${arr.map(([l, v]) => `<div class="ukp"><small>${E(l)}</small><b>${v}</b></div>`).join("")}</div>`;
  const minR = arr => `<div class="uminis m5">${arr.map(([l, v]) => mini(E(l), v)).join("")}</div>`;
  const monthChart = (title, right, vals, fmtN) => { const mx = Math.max(1, ...vals.map(x => x[1]));
    return `<div class="card ucard uchart"><div class="ush2" style="margin:0 0 6px"><span>${E(title)}</span><span class="m" style="font-weight:400">${E(right)}</span></div><div class="vybars">${vals.map(([l, n], i) => `<div class="vyb" style="height:150px"><span class="vyv${i === 11 ? " on" : ""}">${n ? fmtN(n) : ""}</span><div class="vys"><i style="height:${Math.round(n / mx * 100)}px;background:${i === 11 ? "#1F5A96" : "#BFD0E3"}"></i></div><span class="vyl">${l}</span></div>`).join("")}</div></div>`; };
  const last12 = f => { const now = new Date(); return [...Array(12)].map((_, i) => { const dd = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1), k = dd.getFullYear() + "-" + String(dd.getMonth() + 1).padStart(2, "0"); return [MNs[dd.getMonth()], f(k)]; }); };
  const lnR = (attr, a, b, pl, dark, right) => `<a class="uln" ${attr}><span>${a}${b ? `<small> · ${b}</small>` : ""}</span><span class="uln-r">${pl ? pill(pl, dark) : ""}${right ? `<small>${right}</small>` : ""}</span></a>`;

  function vHead(v, sup, sub, acts) {
    const api = window.salaAPI, D = api.vDeild(v);
    const more = MCP ? `<details class="umore"><summary aria-label="Fleiri aðgerðir">⋯</summary><div><button type="button" data-act="vrnew:${E(D)}:${E(v.id)}">✎ Breyta</button>${window.can && can("eyda") ? `<button type="button" class="danger" data-act="vrdel:${E(v.id)}">Eyða</button>` : ""}</div></details>` : "";
    return `<div class="udh2 uvh"><div class="udl"><div class="spsup">${E(sup)}</div><h2 class="ptitle">${E(v.heiti || "")}</h2><div class="usub">${E(sub)}</div></div><div class="uact">${MCP ? acts : ""}${more}</div></div>`;
  }
  // Dagatal yfir framboð: weeks vikur frá mánudegi (+ st.cal vikur), valinn dagur eða tímabil
  function vCal(v, weeks, opts = {}) {
    const api = window.salaAPI, iso = isoD(today), tot = (+v.fjoldi || 0) - u1Ovirk(v);
    const bk = api.bokanir().filter(b => String(b.v) === String(v.id));
    const tent = []; api.TB().filter(T => T.stada === "Sent" && T.fra).forEach(T => (T.linur || []).forEach(l => { if (sameV(l, v)) tent.push({ fra: T.fra, til: T.til || T.fra, m: +l.magn || 0, T }); }));
    const a = mondayOf(today); a.setDate(a.getDate() + 7 * st.cal);
    const days = [...Array(weeks * 7)].map((_, i) => { const x = new Date(a); x.setDate(x.getDate() + i); return x; });
    const R = st.rng && st.rng.v === v.id ? st.rng : null, inR = di => R && R.b && di >= R.a && di <= R.b;
    const cells = days.map(x => { const di = isoD(x), past = di < iso;
      const b = bk.filter(q => q.fra <= di && q.til >= di).reduce((s, q) => s + q.m, 0), tq = tent.filter(q => q.fra <= di && q.til >= di).reduce((s, q) => s + q.m, 0), free = tot - b;
      const cls = past ? "past" : free <= 0 ? "full" : b ? "part" : "";
      return `<button type="button" class="ucd ${cls}${tq && !past ? " tent" : ""}${di === iso ? " today" : ""}${R && (R.a === di && !R.b || inR(di)) ? " sel" : ""}" data-act="u1d2:${E(v.id)}:${di}"><span class="cdn">${x.getDate() === 1 ? "1. " + MNs[x.getMonth()] : x.getDate()}</span>${tq && !past ? `<span class="cdt">?${tq}</span>` : ""}${past ? "" : `<b>${Math.max(0, free)}</b>`}</button>`; }).join("");
    const m1 = days[0], m2 = days[days.length - 1], MN = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
    const ttl = m1.getMonth() === m2.getMonth() ? MN[m1.getMonth()][0].toUpperCase() + MN[m1.getMonth()].slice(1) + " " + m2.getFullYear() : MN[m1.getMonth()][0].toUpperCase() + MN[m1.getMonth()].slice(1) + " – " + MN[m2.getMonth()] + " " + m2.getFullYear();
    let pop = "";
    if (R && !R.b) { const di = R.a, xs = bk.filter(q => q.fra <= di && q.til >= di), ts = tent.filter(q => q.fra <= di && q.til >= di), x = d(di), used = xs.reduce((s, q) => s + q.m, 0);
      pop = `<div class="ucpop"><div class="ucph"><b>${["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"][x.getDay()]} ${x.getDate()}. ${MNs[x.getMonth()]}</b><button type="button" data-act="u1d2:${E(v.id)}:" aria-label="Loka">×</button></div><div class="usub">${Math.max(0, tot - used)} laus af ${tot} · ${used} bókuð · veldu annan dag til að velja tímabil</div>`
        + ([...xs.map(q => [q, true]), ...ts.map(q => [q, false])].map(([q, ok]) => `<a class="ucpr" ${tapAttr("tb", q.T.id)}><span><b>${E(q.T.nr || "")} ${E(q.T.heiti || "")} →</b><small>${E(q.T.vidskiptavinur || q.T.tengilidur || "")} · ${q.T.pontun ? "afhent " : ""}${E(rngIS(q.fra, q.til))}${q.T.verkefniId && findProj(q.T.verkefniId) ? "<br>Verkefni " + E(findProj(q.T.verkefniId).nr) : ""} · ${ok ? (q.T.pontun ? "pöntun " + E(q.T.stada.toLowerCase()) : "tilboð samþykkt") : "tilboð sent"}</small></span>${pill(q.m + " stk.", ok)}</a>`).join("") || `<div class="usub" style="padding:6px 0">Ekkert bókað þennan dag.</div>`)
        + (MCP ? `<div style="margin-top:10px"><button type="button" class="btn" data-act="u1tf:${E(v.id)}">Taka frá þennan dag</button></div>` : "") + `</div>`; }
    let bar = "";
    if (R && R.b) { const ds = days.map(isoD).filter(di => di >= R.a && di <= R.b), n = Math.round((d(R.b) - d(R.a)) / 864e5) + 1;
      const minFree = Math.min(...ds.map(di => tot - bk.filter(q => q.fra <= di && q.til >= di).reduce((s, q) => s + q.m, 0)));
      const tq = Math.max(0, ...ds.map(di => tent.filter(q => q.fra <= di && q.til >= di).reduce((s, q) => s + q.m, 0))), tT = tent.find(q => q.fra <= R.b && q.til >= R.a);
      bar = `<div class="urng"><div><b>${n} ${n === 1 ? "dagur valinn" : "dagar valdir"} · ${E(rngIS(R.a, R.b))}</b><small>${Math.max(0, minFree)} laus allt tímabilið${tq && tT ? ` · ${Math.max(0, minFree - tq)} ef tilboð ${E(tT.T.nr)} verður samþykkt` : ""}</small></div>${MCP ? `<span><button type="button" class="btn" data-act="u1tf:${E(v.id)}">Taka frá</button><button type="button" class="btn primary" data-act="u1tb:${E(v.id)}">+ Á tilboð</button></span>` : ""}</div>`; }
    return `<div class="ucal${opts.big ? " big" : ""}"><div class="ucalt"><b>${E(ttl)}</b><span><button type="button" class="btn sm" data-act="u1cal:-1" aria-label="Fyrri vikur">‹</button><button type="button" class="btn sm" data-act="u1cal:0">Í dag</button><button type="button" class="btn sm" data-act="u1cal:1" aria-label="Næstu vikur">›</button></span></div>`
      + `<div class="ucalh">${["má", "þr", "mi", "fi", "fö", "la", "su"].map(x => `<span>${x}</span>`).join("")}</div><div class="ucalg">${cells}</div>${bar}<div class="ucall"><span>Tala = laus af ${tot}</span><span><i style="background:#E8EFF7"></i>að hluta</span><span><i style="background:#1F5A96"></i>uppbókað</span><span><i class="tent"></i>tilboð sent</span></div>${pop}</div>`;
  }
  function leigaPanel(v) {
    const api = window.salaAPI, iso = isoD(today), y0 = today.getFullYear() + "-", tot = +v.fjoldi || 0, ovirk = u1Ovirk(v), nO = u1OpinSkemmd(v);
    const free = Math.max(0, tot - ovirk - (api.upptekid(v.id, iso, iso).max || 0)), docs = docsWith(v);
    const past = docs.filter(T => String(T.fra || T.dags) < iso).sort((a, b) => String(b.fra).localeCompare(String(a.fra)));
    const y1 = isoD(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())); let used = 0;
    // 5.12.2026: bokanir() nær aðeins yfir það sem tekur vöruna frá núna – skilaðar og lokaðar útleigur vantaði, svo nýtingin var 0 % þótt
    // „Leigt út í ár“ sýndi tekjur. Nú: bókanir (með pökkum) + seld skjöl með vörunni sem eru ekki lengur í bókunum.
    const nyB = api.bokanir().filter(b => String(b.v) === String(v.id)), inB = new Set(nyB.map(b => b.T.id));
    docs.filter(T => T.fra && !inB.has(T.id)).forEach(T => nyB.push({ m: (T.linur || []).filter(l => sameV(l, v)).reduce((a, l) => a + (+l.magn || 0), 0), fra: String(T.fra).slice(0, 10), til: String(T.til || T.fra).slice(0, 10) }));
    nyB.forEach(b => { const a = b.fra > y1 ? b.fra : y1, z = b.til < iso ? b.til : iso; if (z >= a) used += b.m * (Math.round((d(z) - d(a)) / 864e5) + 1); });
    const nyR = tot ? used / (tot * 365) * 100 : 0, nyt = nyR > 0 && nyR < 1 ? "< 1" : Math.round(nyR),   // 5.12.2026: lítil nýting sést sem „< 1 %“, ekki 0 %
      tekjur = docs.filter(T => String(T.fra || T.dags).startsWith(y0) && String(T.fra || T.dags).slice(0, 10) <= iso).reduce((s, T) => s + revOf(T, v), 0);
    const keys = [["yfir", "Yfirlit"], ["frambod", "Framboð"], ["eintok", "Eintök " + ((v.eintok || []).length || "")], ["astand", "Ástand" + (nO ? " " + nO : "")], ["saga", "Saga " + (past.length || "")], ["skrar", "Skrár"]];
    if (!keys.some(x => x[0] === st.vt)) st.vt = "yfir";
    const acts = `<button type="button" class="btn" data-act="u1vg:${E(v.id)}">Merkja í viðgerð</button><button type="button" class="btn" data-act="u1tf:${E(v.id)}">Taka frá</button><button type="button" class="btn primary" data-act="u1tb:${E(v.id)}">+ Á tilboð</button>`;
    const h = vHead(v, "Leigubúnaður · " + (v.flokkur || "Annað"), [v.nr, tot + " stk.", hillaOf(v) ? "Hilla " + hillaOf(v) : ""].filter(Boolean).join(" · "), acts);
    const ban = nO ? (() => { const x = (v.skemmdir || []).find(q => q.stada === "opin"); return `<a class="uwarn" href="#" data-act="u1vt:astand"><i></i><span><b>${nO} stk. þarf skoðun</b> · ${E(x?.lysing || "")}${x?.eintak ? " á " + E(x.eintak) : ""}${x?.ref ? ", skráð við skil " + E(x.ref) : ""}${x?.dags ? " · " + E(dIS(x.dags.slice(0, 10))) : ""}</span><span class="m">Skoða ástand →</span></a>`; })() : "";
    const up = api.bokanir().filter(b => String(b.v) === String(v.id) && b.til >= iso).sort((a, b) => String(a.fra).localeCompare(String(b.fra)));
    const tentUp = api.TB().filter(T => T.stada === "Sent" && T.fra && (T.til || T.fra) >= iso && (T.linur || []).some(l => sameV(l, v)));
    const pk = api.VR().filter(x => x.tegund === "pakki" && (x.innihald || []).some(i => String(i.v) === String(v.id)));
    let body = "";
    if (st.vt === "yfir") {
      const st2 = api.studull ? api.studull : n => n;
      body = ban + kpR([["Laus í dag", free + " af " + tot], ["Nýting 12 mán.", nyt + " %"], ["Leigt út í ár án vsk", kr(tekjur)]])
        + minR([["Dagverð", api.krV(v.leiguverd)], ["Helgi (fö–má)", kr(Math.round((+v.leiguverd || 0) * st2(api.vefverd?.() ? 3 : 2)))], ["Vika", kr(Math.round((+v.leiguverd || 0) * st2(7)))], ["Innkaupsverð", v.innkaupsverd ? kr(v.innkaupsverd) : "–"], ["Viðvörun undir", `<input class="ulm" type="number" min="0" value="${+v.lagmark || 0}" onchange="doAct('u1lm:${E(v.id)}:'+this.value)"> laus`]])
        + `<div class="ucalrow"><div><div class="ush2"><span>Framboð</span><a href="#" data-act="u1vt:frambod">Nánar →</a></div>${vCal(v, 4)}</div><div>`
        + `<div class="ush2"><span>Útleiga framundan</span></div>${[...up.map(b => lnR(tapAttr("tb", b.T.id), E((b.T.nr || "") + " " + (b.T.heiti || "")) + " · " + E(rngIS(b.fra, b.til)), "", b.m + " stk.")), ...tentUp.map(T => lnR(tapAttr("tb", T.id), E((T.nr || "") + " " + (T.heiti || "")) + " · " + E(rngIS(T.fra, T.til)) + " · tilboð sent", "", qOf(T, v) + " stk."))].slice(0, 6).join("") || `<div class="usub" style="padding:6px 0">Ekkert frátekið framundan.</div>`}`
        + (pk.length ? `<div class="ush2"><span>Í pökkum</span></div>${pk.map(x => lnR(tapAttr("vara", x.id), E(x.heiti), "", ((x.innihald || []).find(i => String(i.v) === String(v.id))?.m || 1) + " stk.")).join("")}` : "") + `</div></div>`;
    } else if (st.vt === "frambod") {
      const a = mondayOf(today); a.setDate(a.getDate() + 7 * st.cal); const ds = [...Array(42)].map((_, i) => { const x = new Date(a); x.setDate(x.getDate() + i); return isoD(x); });
      const bk = api.bokanir().filter(b => String(b.v) === String(v.id)), cap = tot - ovirk;
      const full = ds.filter(di => di >= iso && cap - bk.filter(q => q.fra <= di && q.til >= di).reduce((s, q) => s + q.m, 0) <= 0).length;
      const m0 = isoD(new Date(today.getFullYear(), today.getMonth(), 1)), m1 = isoD(new Date(today.getFullYear(), today.getMonth() + 1, 0)); let um = 0;
      bk.forEach(b => { const x = b.fra > m0 ? b.fra : m0, z = b.til < m1 ? b.til : m1; if (z >= x) um += b.m * (Math.round((d(z) - d(x)) / 864e5) + 1); });
      const dim = +m1.slice(8), sent = tentUp.reduce((s, T) => s + qOf(T, v), 0);
      const rows = [...up.map(b => ({ T: b.T, m: b.m, fra: b.fra, til: b.til, ok: true })), ...tentUp.map(T => ({ T, m: qOf(T, v), fra: T.fra, til: T.til, ok: false }))].sort((x, y) => String(x.fra).localeCompare(String(y.fra)));
      body = `<div class="ufrb"><div>${vCal(v, 6, { big: 1 })}</div><div>${kpR([["Nýting í " + MNs[today.getMonth()], (cap ? Math.round(um / (cap * dim) * 100) : 0) + " %"], ["Uppbókað", full + (full === 1 ? " dagur" : " dagar")]])}${kpR([["Í tilboðum", "+" + sent + " stk."], ["Óvirk eintök", ovirk + " stk."]])}`
        + `<div class="ush2"><span>Bókanir og tilboð</span></div>${rows.map(x => `<a class="uln" ${tapAttr("tb", x.T.id)}><span><b class="t">${E((x.T.nr || "") + " " + (x.T.heiti || ""))}</b><small>${E(x.T.vidskiptavinur || x.T.tengilidur || "")} · ${E(rngIS(x.fra, x.til))}</small></span><span class="uln-r">${pill(x.m + " stk.", x.ok)}<small>${x.T.pontun ? "Pöntun · " + E(x.T.stada.toLowerCase()) : x.ok ? "Tilboð samþykkt" : "Tilboð sent"}</small></span></a>`).join("")}`
        + (v.eintok || []).filter(e => e.stada && e.stada !== "ok").map(e => `<a class="uln" href="#" data-act="u1vt:astand"><span><b class="t">${E(e.nr)} ${E(ST_E[e.stada].toLowerCase())}</b></span><span class="uln-r">${pill("1 stk.")}<small>Ekki leigjanlegt</small></span></a>`).join("")
        + (rows.length || ovirk ? "" : `<div class="usub" style="padding:6px 0">Engar bókanir framundan.</div>`) + `</div></div>`;
    } else if (st.vt === "eintok") body = u1VaraEintok(v);
    else if (st.vt === "astand") body = u1Astand2(v);
    else if (st.vt === "saga") body = `<div class="ueh s4"><span>Dags.</span><span>Skjal · viðskiptavinur</span><span>Magn</span><span>Upphæð</span></div>` + (past.map(T => `<a class="uer2 s4" ${tapAttr("tb", T.id)}><span class="m">${E(rngIS(T.fra, T.til))}</span><span>${E((T.nr || "") + " " + (T.heiti || ""))}<span class="m"><i class="msep"> · </i>${E(T.vidskiptavinur || T.tengilidur || "")}</span></span><span>${qOf(T, v)} stk.</span><span>${kr(revOf(T, v))}</span></a>`).join("") || `<div class="uempty">Engin útleiga skráð enn.</div>`);
    else body = `<div class="uempty">Engar skrár tengdar ennþá. Handbækur, myndir og vottorð birtast hér.</div>`;
    return h + tabsV(keys, st.vt) + `<div class="uvb">${body}</div>`;
  }
  // Ástand: síur Opið/Lokið, skemmdir og eintakalisti með QR
  window.u1Astand2 = function (v) {
    const all = v.skemmdir || [], op = all.filter(x => x.stada !== "lokid"), lo = all.filter(x => x.stada === "lokid"), xs = (st.af === "lokid" ? lo : op).slice().sort((a, b) => String(b.dags).localeCompare(String(a.dags)));
    const es = v.eintok || [];
    const form = st.dmg === v.id ? `<div class="card udmgf"><label>Eintak<select id="u1dE">${es.length ? es.map(e => `<option>${E(e.nr)}</option>`).join("") : `<option value="">(ekkert eintak skráð)</option>`}</select></label><label>Lýsing<input id="u1dL" type="text" placeholder="t.d. rifið grill að framan"></label><label>Tengist (pöntun eða tilboð)<input id="u1dR" type="text" placeholder="t.d. P-0899"></label><div style="display:flex;gap:8px"><button type="button" class="btn primary" data-act="u1dmgS:${E(v.id)}">Vista</button><button type="button" class="btn" data-act="u1dmg:">Hætta við</button></div></div>` : "";
    const lastRef = (() => { const T = docsWith(v).filter(T => String(T.fra || "") <= isoD(today)).sort((a, b) => String(b.fra).localeCompare(String(a.fra)))[0]; return T ? E(T.nr || "") + " · " + E(dIS(T.til || T.fra)) : ""; })();
    return `<div class="ush2" style="margin-top:0"><span>${chips([["opin", "Opið · " + op.length], ["lokid", "Lokið · " + lo.length]], st.af, "u1af")}</span>${MCP ? `<button type="button" class="btn" data-act="u1dmg:${E(v.id)}">+ Skrá skemmd</button>` : ""}</div>${form}`
      + (xs.map(x => `<div class="card udmg${x.stada === "opin" ? " open" : ""}"><div class="udmgh"><div><small>${E(x.eintak || "")}</small><b>${E(x.lysing || "")}</b></div>${pill(x.stada === "opin" ? "Þarf að skoða" : x.stada === "vidgerd" ? "Í viðgerð" : "Viðgert", x.stada === "opin")}</div><div class="usub">Skráð${x.ref ? " við skil " + E(x.ref) : ""} · ${E(dIS((x.dags || "").slice(0, 10)))}${x.af ? " · " + E(x.af) : ""}${x.lokid ? " · viðgert " + E(dIS(x.lokid.slice(0, 10))) : ""}</div>`
        + (x.stada !== "lokid" && MCP ? `<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn" data-act="u1dmgX:${E(v.id)}:${E(x.id)}:lokid">Merkja í lagi</button>${x.stada === "opin" ? `<button type="button" class="btn" data-act="u1dmgX:${E(v.id)}:${E(x.id)}:vidgerd">Senda í viðgerð</button>` : ""}${x.rukkad ? `<span class="upill">Rukkað ${E(kr(x.rukkad.upphaed))} · ${E(x.rukkad.pontun)}</span>` : `<button type="button" class="btn" data-act="u1rk:${E(v.id)}:${E(x.id)}">Rukka viðskiptavin</button>`}</div>` : "") + `</div>`).join("") || `<div class="uempty">${st.af === "lokid" ? "Engar lokaðar skemmdir." : "Engar opnar skemmdir – allt í lagi."}</div>`)
      + `<div class="ush2"><span>Eintök</span><span style="display:flex;gap:8px"><button type="button" class="btn" data-act="u1qr:${E(v.id)}">Prenta QR-merki</button><button type="button" class="btn" data-act="u1scan:">Skanna</button></span></div>`
      + (es.length ? es.map(e => { const dm = all.find(x => x.eintak === e.nr && x.stada !== "lokid"), lk = all.find(x => x.eintak === e.nr && x.stada === "lokid"); return `<div class="uer2 e5"><span class="uqr" aria-hidden="true">▦</span><span>${E(e.nr)}</span><span class="${e.stada && e.stada !== "ok" ? "red" : ""}">${E(ST_E[e.stada || "ok"])}${lk && (!e.stada || e.stada === "ok") ? " · viðgert " + E(dIS((lk.lokid || lk.dags || "").slice(0, 10))) : ""}</span><span class="m">${dm?.ref ? E(dm.ref) + " · " + E(dIS(dm.dags.slice(0, 10))) : lastRef}</span><span class="m">${E(e.stada === "skodun" ? "Skoðun" : e.hilla || v.hilla || "")}</span></div>`; }).join("") : `<div class="uempty">Engin eintök skráð.</div><button type="button" class="btn primary" data-act="u1mkE:${E(v.id)}">Stofna ${+v.fjoldi || 0} eintök</button>`);
  };
  function salaPanel(v) {
    const api = window.salaAPI, iso = isoD(today), y0 = today.getFullYear() + "-", tot = +v.fjoldi || 0, ink = (v.innkaup || []).filter(x => x.stada === "Pantað");
    const frT = api.TB().filter(T => ["Drög", "Sent", "Samþykkt"].includes(T.stada) && !(T.stada === "Samþykkt" && String(T.fra || "") < iso) && (T.linur || []).some(l => sameV(l, v)));
    const fr = frT.filter(T => T.stada !== "Drög").reduce((s, T) => s + qOf(T, v), 0);
    const hs = (v.hreyfingar || []).slice().sort((a, b) => String(b.dags).localeCompare(String(a.dags)));
    // Selt magn og upphæð úr seldum tilboðum og pöntunum (sama grunnur og „Selt í ár“) – ekki úr lagerhreyfingum
    const y1 = isoD(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())), sd = docsWith(v), dOfT = T => String(T.fra || T.dags || "").slice(0, 10), sold0 = sd.filter(T => dOfT(T) >= y1 && dOfT(T) <= iso).reduce((s, T) => s + qOf(T, v), 0);
    // 2.152.2: engin seld skjöl en lagerhreyfingar „Selt“ skráðar (t.d. handvirkt eða innflutt) – þá gilda hreyfingarnar svo talan stangist ekki á við listann
    const hsS = sold0 ? [] : (v.hreyfingar || []).filter(h => h.teg === "Selt" && String(h.dags || "").slice(0, 10) >= y1 && String(h.dags || "").slice(0, 10) <= iso), sold = sold0 || hsS.reduce((a, h) => a + Math.abs(+h.magn || 0), 0);
    // Selt í ár: raunverð úr seldum tilboðum og pöntunum (ekki magn × núverandi listaverð)
    const rev = docsWith(v).filter(T => String(T.fra || T.dags).startsWith(y0) && String(T.fra || T.dags).slice(0, 10) <= iso).reduce((s, T) => s + revOf(T, v), 0);
    const keys = [["yfir", "Yfirlit"], ["hreyf", "Hreyfingar"], ["innk", "Innkaup" + (ink.length ? " " + ink.length : "")], ["skrar", "Skrár"]];
    if (!keys.some(x => x[0] === st.vt)) st.vt = "yfir";
    const h = vHead(v, "Söluvara · " + (v.flokkur || "Annað"), [v.nr, tot + " á lager", hillaOf(v) ? "Hilla " + hillaOf(v) : ""].filter(Boolean).join(" · "), (window.qrIsOn?.() && window.qrPrintVara && matchMedia("(min-width:1024px)").matches ? `<button type="button" class="btn" data-act="u1qrv:${E(v.id)}" title="Prenta QR-merki fyrir vöru án strikamerkis">QR-merki</button>` : "") + `<button type="button" class="btn" data-act="u1pi:${E(v.id)}">Panta inn</button><button type="button" class="btn primary" data-act="u1tb:${E(v.id)}">+ Á tilboð</button>`);
    let body = "";
    if (st.vt === "yfir") {
      const ban = ink.length ? `<a class="uwarn info" href="#" data-act="u1vt:innk"><i></i><span><b>Á leiðinni: ${ink.reduce((a, x) => a + (+x.magn || 0), 0)} stk.</b> · innkaupapöntun ${E(ink[0].nr)}${ink[0].birgir ? " frá " + E(ink[0].birgir) : ""}${ink[0].vaent ? ", væntanleg " + E(dIS(ink[0].vaent)) : ""}</span><span class="m">Opna →</span></a>` : "";
      const fm = +v.soluverd && +v.innkaupsverd ? Math.round((1 - v.innkaupsverd / v.soluverd) * 100) + " %" : "–";
      const rows = [...ink.map(x => `<div class="uer2 h4"><span class="m">${E(dIS(x.vaent))}</span><span>Væntanlegt<span class="m"><i class="msep"> · </i>${E(x.nr)} ${E(x.birgir || "")}</span></span><span class="m">(+${x.magn})</span><span class="m">(${tot + (+x.magn || 0)})</span></div>`),
        ...hs.slice(0, 5 - ink.length).map(x => `<div class="uer2 h4"><span class="m">${E(dIS(String(x.dags).slice(0, 10)))}</span><span>${E(x.teg)}${x.ref ? `<span class="m"><i class="msep"> · </i>${E(x.ref)}</span>` : ""}</span><span class="${x.magn > 0 ? "blue" : ""}">${x.magn > 0 ? "+" : "−"}${Math.abs(x.magn)}</span><span>${x.stada ?? ""}</span></div>`)];
      body = ban + kpR([["Á lager", tot], ["Laust (ekki frátekið)", Math.max(0, tot - fr)], ["Selt 12 mán.", sold + " stk."], ["Selt í ár án vsk", kr(rev)]], 1)
        + `<div class="card ucard vsinfo">` + minR([["Söluverð", kr(v.soluverd)], ["Innkaupsverð", v.innkaupsverd ? kr(v.innkaupsverd) : "–"], ["Framlegð", fm], ["Birgir", E(v.birgir || "–")], ["Nr. framleiðanda", E(v.fnr || "–")], ["Strikamerki", E(v.strikamerki || "–")], ["Viðvörun undir", `<input class="ulm" type="number" min="0" value="${+v.lagmark || 0}" onchange="doAct('u1lm:${E(v.id)}:'+this.value)"> stk.`]]) + `</div>`
        + `<div class="u2c w vslist"><div class="card ucard"><div class="ush2"><span>Lagerhreyfingar</span><a href="#" data-act="u1vt:hreyf">Sjá allar →</a></div><div class="ueh h4"><span>Dags.</span><span>Hreyfing</span><span>Magn</span><span>Staða</span></div>${rows.join("") || `<div class="usub" style="padding:6px 0">Engar hreyfingar.</div>`}</div>`
        + `<div class="card ucard"><div class="ush2"><span>Frátekið</span></div>${frT.map(T => lnR(tapAttr("tb", T.id), E((T.nr || "") + " " + (T.heiti || "")), T.stada === "Samþykkt" ? (T.fra ? E(dIS(T.fra)) : "") : "tilboð " + E(T.stada.toLowerCase()), qOf(T, v) + " stk.")).join("") || `<div class="usub" style="padding:6px 0">Ekkert frátekið.</div>`}</div></div>`
        + (sold ? monthChart("Selt á mánuði", sold + " stk. síðustu 12 mán.", last12(k => sold0 ? sd.filter(T => dOfT(T).startsWith(k)).reduce((s, T) => s + qOf(T, v), 0) : hsS.filter(h => String(h.dags).startsWith(k)).reduce((a, h) => a + Math.abs(+h.magn || 0), 0)), n => n) : "");   // ekkert selt: engin tóm súlurit
    } else if (st.vt === "hreyf") body = u1VaraLager(v);
    else if (st.vt === "innk") body = u1VaraInnkaup(v);
    else body = `<div class="uempty">Engar skrár tengdar ennþá. Vörublöð og myndir birtast hér.</div>`;
    return h + tabsV(keys, st.vt) + `<div class="uvb">${body}</div>`;
  }
  function vinnaPanel(v) {
    const api = window.salaAPI, ein = v.eining || "klst.", docs = docsWith(v), iso = isoD(today);
    const past = docs.filter(T => String(T.fra || T.dags) <= iso).sort((a, b) => String(b.fra || b.dags).localeCompare(String(a.fra || a.dags)));
    const keys = [["yfir", "Yfirlit"], ["saga", "Saga " + (past.length || "")], ["skrar", "Skrár"]];
    if (!keys.some(x => x[0] === st.vt)) st.vt = "yfir";
    const h = vHead(v, "Þjónusta · " + (v.flokkur || "Annað"), [v.nr, "verð á " + ein.replace(/\.$/, "") + (ein === "klst." ? "." : "")].filter(Boolean).join(" · "), `<button type="button" class="btn primary" data-act="u1tb:${E(v.id)}">+ Á tilboð</button>`);
    let body = "";
    if (st.vt === "yfir") body = u1VinnaYfir(v);
    else if (st.vt === "saga") body = `<div class="ueh s4"><span>Dags.</span><span>Skjal · viðskiptavinur</span><span>Magn</span><span>Upphæð</span></div>` + (past.map(T => `<a class="uer2 s4" ${tapAttr("tb", T.id)}><span class="m">${E(rngIS(T.fra || T.dags, T.til))}</span><span>${E((T.nr || "") + " " + (T.heiti || ""))}<span class="m"><i class="msep"> · </i>${E(T.vidskiptavinur || T.tengilidur || "")}</span></span><span>${H(qOf(T, v))} ${E(ein)}</span><span>${kr(revOf(T, v))}</span></a>`).join("") || `<div class="uempty">Engin sala skráð enn.</div>`);
    else body = `<div class="uempty">Engar skrár tengdar ennþá.</div>`;
    return h + tabsV(keys, st.vt) + `<div class="uvb">${body}</div>`;
  }
  window.u1VaraPanel = function (id) {
    const api = window.salaAPI, v = VRget(id); if (!api || !v) return null;
    if (v.tegund === "vinna") return vinnaPanel(v);
    if (v.tegund === "pakki") return null; // pakkar: upprunalega spjaldið (innihald pakkans)
    return api.vDeild(v) === "leiga" ? leigaPanel(v) : salaPanel(v);
  };
  // „+ Á tilboð“: velja opið tilboð til að bæta línunni á, eða nýtt tilboð
  function addToTb(id) {
    const api = window.salaAPI, v = VRget(id); if (!v) return;
    const R = st.rng && st.rng.v === id ? st.rng : null, open = api.TB().filter(T => ["Drög", "Sent"].includes(T.stada)).sort((a, b) => String(b.dags).localeCompare(String(a.dags)));
    sheet.innerHTML = `<h3 id="sheet-h">Setja á tilboð</h3><p class="hint" style="margin:0 0 10px">${E(v.nr || "")} ${E(v.heiti || "")}${R ? " · " + E(rngIS(R.a, R.b || R.a)) : ""}</p><label>Magn<input id="u1tbM" type="number" min="1" value="1"></label>`
      + `<div class="viewtitle">Opin tilboð</div><div class="llist">${open.map(T => `<button type="button" class="lrow tap" data-act="u1tbA:${E(id)}:${E(T.id)}" style="width:100%;text-align:left;border:0;background:none;font:inherit"><div class="lm"><div class="lt">${E(T.nr || "")} ${E(T.heiti || "")}</div><div class="ls">${E(T.vidskiptavinur || "")} · ${E(T.stada)}${T.fra ? " · " + E(rngIS(T.fra, T.til)) : ""}</div></div></button>`).join("") || `<div class="hint">Engin opin tilboð.</div>`}</div>`
      + `<div class="actions"><button type="button" class="btn" onclick="closeSheet()">Hætta við</button><button type="button" class="btn primary" data-act="u1tbN:${E(id)}">Nýtt tilboð</button></div>`;
    sheetwrap.hidden = false;
  }
  /* ---------- Spjöld eftir útlitsborðinu (2.31.0): fundur, tímafærsla, reikningur; Undirverk og Samskipti verkefnis ---------- */
  const more2 = items => MCP && items.length ? `<details class="umore"><summary aria-label="Fleiri aðgerðir">⋯</summary><div>${items.map(([l, a, cls]) => `<button type="button"${cls ? ` class="${cls}"` : ""} data-act="${E(a)}">${l}</button>`).join("")}</div></details>` : "";
  const dHead = (sup, title, sub, acts) => `<div class="udh2"><div class="udl"><div class="spsup">${E(sup)}</div><h2 class="ptitle">${E(title)}</h2><div class="usub">${sub}</div></div><div class="uact">${acts}</div></div>`;
  const kp3 = arr => `<div class="ukps">${arr.map(([l, v]) => `<div class="ukp"><small>${E(l)}</small><b>${v}</b></div>`).join("")}</div>`;
  const DAYL = ["sun", "mán", "þri", "mið", "fim", "fös", "lau"];
  /* 2.122.1: Tími án verkefnis („Innra“) fer aldrei á reikning. Ef lýsingin nefnir verkefni (t.d. „Grand Hotel – Uppsetning“) er stungið upp á því,
     svo tímar sem voru óvart skráðir án verkefnis týnist ekki úr Reikningum. */
  const fld = x => String(x || "").toLowerCase().replace(/ð/g, "d").replace(/þ/g, "th").replace(/æ/g, "ae").replace(/ö/g, "o").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const ALM = new Set(["innra", "almennt", "fundur", "vikufundur", "skrifstofa", "vinna", "verkefni", "undirbuningur", "uppsetning", "yfirferd", "samskipti", "klst", "timar", "annad", "almenn"]);
  const ord = x => fld(x).split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !ALM.has(w));
  /* 2.145.16: orð hvers verkefnis reiknuð einu sinni (ekki fyrir hverja færslu) – Reikningar opnuðust hægt með mörgum „Innra“-færslum */
  let _pwK = null, _pwM = null;
  const pwIdx = () => { const V = verkefni(); if (_pwK === V) return _pwM; _pwK = V; _pwM = new Map(V.map(p => [p, new Set(ord([p.nafn, p.stutt, p.vidskiptavinur, p.verkkaupi].join(" ")))])); return _pwM; };
  window.timiTillaga = e => { if (!e || (e.verkefniId && findProj(e.verkefniId))) return null; const w = new Set(ord(String(e.lysing || "").replace(/\(\s*[\d.,]+\s*klst\.?\)/i, "")));
    if (!w.size) return null; let best = null, bs = 0;
    const PW = pwIdx(); verkefni().forEach(p => { const pw = PW.get(p) || new Set(); let n = 0; w.forEach(x => { if (pw.has(x)) n++; }); const sc = n + (p.lokid || p.stada === "Lokið" ? 0 : .5) * (n > 0);
      if (n && sc > bs) { bs = sc; best = p; } });
    return best; };
  window.timarAnVerk = () => { const fra = isoDay(new Date(Date.now() - 120 * 864e5)); return faerslur().filter(e => !e.reikningur && String(e.date || "") >= fra && !(e.verkefniId && findProj(e.verkefniId))); };
  const anVerkHTML = () => { const L = timarAnVerk(), m = L.filter(e => timiTillaga(e)); if (!m.length) return "";
    return `<div class="uinfo" style="margin:12px 0;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:13px;line-height:1.5">${m.length} ${m.length === 1 ? "tími án verkefnis virðist" : "tímar án verkefnis virðast"} eiga heima á verkefni (${H(m.reduce((a, e) => a + (+e.timar || 0), 0))} klst.). Tímar án verkefnis fara ekki á reikning nema kveikt sé á Rukka í færslunni. <button type="button" class="btn sm" data-act="u1innra:">Skoða</button></div>`; };
  window.anVerkHTML = anVerkHTML;
  window.UI1D = {
    oreikn() {
      const gs = window.rkUnbilled ? verkefni().map(p => { const x = rkUnbilled(p.id); return { p, h: sumT(x.es), k: sumK(x.ks), kr: window.rkUnbilledKr ? rkUnbilledKr(p.id) : 0 }; }).filter(g => g.h >= 0.5 || g.k).sort((a, b) => b.kr - a.kr) : [];
      const th = gs.reduce((s, g) => s + g.h, 0), tk = gs.reduce((s, g) => s + g.k, 0);
      return dHead("Fjármál", "Óreikningsfært", E(H(th) + " klst." + (tk ? " og " + kr(tk) + " í útlögðum kostnaði" : "")), "") + `<div class="uvb">${anVerkHTML()}<div class="utb"><div class="utbr r4 h"><span>Verkefni</span><span>Klst.</span><span>Kostn.</span><span>Upphæð</span></div>`
        + gs.map(g => `<a class="utbr r4" ${tapAttr("verk", g.p.id)}><span>${E(g.p.nr + " " + (g.p.stutt || ""))}</span><span>${H(g.h)}</span><span>${g.k ? kr(g.k) : ""}</span><span>${kr(g.kr)}</span></a>`).join("") + `</div>`
        + (MCP && gs.length ? `<div class="ubot"><button type="button" class="btn primary" data-act="rknew:${E(gs[0].p.id)}">Búa til reikningsdrög</button><button type="button" class="btn" data-act="rkdagur">Reikningadagur</button><button type="button" class="btn" data-act="u1go:trk:">Opna Reikninga</button></div>` : "") + `</div>`;
    },
    fund(id) {
      const f = (S?.fundir || []).find(x => String(x.id) === String(id)); if (!f) return null;
      const p = f.projectId ? findProj(f.projectId) : null, x = d(f.date), n = daysTo(f.date);
      const wh = x ? (DAYL[x.getDay()] + " " + dateIS(x)) + (hhmm(f.date) ? " kl. " + hhmm(f.date) : "") : "";
      const t2 = hhmm(f.dateEnd) || (hhmm(f.date) ? (() => { const y = new Date(d(f.date)); y.setHours(y.getHours() + 1); return String(y.getHours()).padStart(2, "0") + ":" + String(y.getMinutes()).padStart(2, "0"); })() : "");
      const sub = [p ? E(p.nr + " " + (p.stutt || "")) : E(f.verknr || ""), E(p?.vidskiptavinur || "")].filter(Boolean).join(" · ");
      const acts = MCP ? `<button type="button" class="btn" data-act="edit:fund:${E(f.id)}">Breyta</button>` + more2([["Setja í dagatalið mitt", "ics:" + f.id], ["Skrá tíma fyrir fundinn", "fundtime:" + f.id], ["Eyða", "del:fund:" + f.id, "danger"]]) : "";
      const hvar = f.fundarhlekkur ? (/teams/i.test(f.fundarhlekkur) ? "Teams" : "Fjarfundur") : f.stadsetning || "–", hvarH = !f.fundarhlekkur && f.stadsetning && window.mapLink ? mapLink(f.stadsetning) : E(hvar);
      const fg = f.fundargerd ? `<a class="uln" href="${E(f.fundargerd)}" target="_blank" rel="noopener"><span>${E(f.fundargerd.split("/").pop() || "Fundargerð")}</span><span class="m">Opna →</span></a>` : `<p class="usub" style="margin:4px 0 0">Engin fundargerð enn.</p>`;
      return dHead("Fundur · " + wh, f.name || "Fundur", sub, acts) + `<div class="uvb">${kp3([["Hvenær", (hhmm(f.date) || "–") + (t2 ? "–" + t2 : "")], ["Hvar", hvarH], ["Þátttakendur", (f.attendees || []).length || "Engir boðaðir"]])}`
        + (window.fbRespHTML ? fbRespHTML(f) : "") + (window.fbAttHTML ? fbAttHTML(f) : "")
        + (f.lysing ? `<div class="ush2"><span>Dagskrá</span></div><p style="margin:4px 0 0;white-space:pre-wrap;font-size:14px">${E(f.lysing)}</p>` : "")
        + `<div class="ush2"><span>Fundargerð</span></div>${fg}`
        + (f.fundarhlekkur ? `<div class="ush2"><span>Fundarhlekkur</span></div><a class="uln" href="${E(f.fundarhlekkur)}" target="_blank" rel="noopener"><span>Tengjast fundi</span><span class="m">→</span></a>` : "")
        + (MCP ? `<div class="ubot">${!f.fundargerd && window.MS && MS.on() ? `<button type="button" class="btn primary" data-act="msfg:${E(f.id)}">Skrifa fundargerð</button>` : ""}<button type="button" class="btn" data-act="ics:${E(f.id)}">Senda boð</button><button type="button" class="btn" data-act="fundtime:${E(f.id)}">Skrá tíma</button></div>` : "") + `</div>`;
    },
    time(id) {
      const e = faerslur().find(x => String(x.id) === String(id)); if (!e) return null;
      const p = findProj(e.verkefniId), nm = STARFS().find(x => x.sk === e.starfsmadur)?.nafn || e.starfsmadur || "";
      const a = mondayOf(d(e.date) || today), z = new Date(a); z.setDate(z.getDate() + 7);
      const wk = faerslur().filter(x => (x.starfsmadur || "") === (e.starfsmadur || "") && d(x.date) >= a && d(x.date) < z).reduce((s, x) => s + (+x.timar || 0), 0);
      const wkNo = (() => { const t = new Date(Date.UTC(a.getFullYear(), a.getMonth(), a.getDate() + 3)); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - y) / 864e5 - 3 + ((y.getUTCDay() + 6) % 7)) / 7); })();
      const acts = MCP ? `<button type="button" class="btn" data-act="u1tcp:${E(e.id)}">Afrita</button><button type="button" class="btn" data-act="del:time:${E(e.id)}">Eyða</button>` + more2([["✎ Breyta", "edit:time:" + e.id]]) : "";
      const sv = p ? svidOf(p) : ["Án verkefnis"], subs = p?.undirverk || [];
      const sel = MCP && p ? `<select class="usel" onchange="doAct('u1tsub:${E(e.id)}:'+this.value)" aria-label="Undirverk"><option value="">Ekkert undirverk</option>${subs.map(u => `<option value="${E(u.id)}"${u.id === e.undirverkId ? " selected" : ""}>${E(u.heiti || u.nr)}</option>`).join("")}</select>` : E(subs.find(u => u.id === e.undirverkId)?.heiti || "–");
      const rkOn = window.timiRukka ? timiRukka(e) : !e.ekkiRk, fast = p && window.innheimtaOf && innheimtaOf(p) !== "timar";
      const rk = e.reikningur ? `<span class="m">á reikningi</span>` : MCP && p ? `<label class="usw" title="${fast ? "Verkefnið er á föstu verði – kveiktu til að rukka þetta sem aukavinnu" : "Slökktu ef þessi tími á ekki að fara á reikning"}"><input type="checkbox"${rkOn ? " checked" : ""} onchange="doAct('u1trk:${E(e.id)}:'+(this.checked?1:0))"><i></i></label>${fast ? ` <small class="m">${rkOn ? "Já – aukavinna" : "Nei"}</small>` : ""}` : (rkOn ? "Já" : "Nei");
      return dHead("Tímafærsla · " + u1D.dIS(e.date), (e.lysing || "Tími").replace(/^Innra – /, ""), [p ? E(p.nr + " " + (p.stutt || "")) : "Án verkefnis" + (e.vskId && typeof findVsk === "function" && findVsk(e.vskId) ? " · " + E(findVsk(e.vskId).name) : ""), E(nm)].join(" · "), acts)
        + `<div class="uvb">${kp3([["Tími", e.fra ? E(e.fra + (e.til ? "–" + e.til : "")) : "–"], ["Klst.", H(e.timar)], ["Vika " + wkNo, H(wk) + " af " + H(goal())]])}`
        + (e.tbId ? (() => { const T = tr0(() => [...salaAPI.TB(), ...salaAPI.PN()].find(x => x.id === e.tbId)); return `<div class="ukv"><span>${T?.pontun ? "Pöntun" : "Tilboð"}</span><span>${T ? `<a class="plink" ${tapAttr("tb", T.id)}>${E([T.nr, T.heiti].filter(Boolean).join(" "))}</a>` : E(e.tbNr || "")}</span></div>`; })() : "")   // 2.219.0
        + `<div class="ukv"><span>Svið <small>· af verkefninu</small></span><span>${E(sv.map(x => x === "Án verkefnis" ? x : (window.svidHeiti ? svidHeiti(x) : x)).join(", "))}</span></div>`
        + (p ? `<div class="ukv"><span>Undirverk</span><span>${sel}</span></div><div class="ukv"><span>${fast && !e.reikningur ? `Rukka sem aukavinnu <small>· verkefnið er á föstu verði</small>` : `Rukka <small>· fer á reikning með tímagjaldi</small>`}</span><span>${rk}</span></div>` : "")
        + (!p && e.reikningur ? (() => { const R = (S?.reikningar || []).find(x => String(x.id) === String(e.reikningur));
            return `<div class="ukv"${R ? ` ${tapAttr("reikn", R.id)} style="cursor:pointer"` : ""}><span>Reikningsfært <small>· tíminn er þegar á reikningi</small></span><span>${R ? "Reikningur " + E(String(R.nr)) + (R.kaupandi?.name ? " · " + E(R.kaupandi.name) : "") + (R.stada === "Ógilt" ? " (ógildur)" : "") : "á reikningi"}</span></div>`; })() : "")
        + (!p && !e.reikningur ? (() => { const tl = timiTillaga(e), gone = e.verkefniId && !findProj(e.verkefniId);
            return `<div class="uinfo" style="margin:14px 0 4px;padding:12px 14px;border:1px solid var(--line);border-radius:8px;font-size:13.5px;line-height:1.5">${gone ? "Verkefnið sem tíminn var skráður á finnst ekki lengur. " : ""}${e.rukka ? "Tíminn <b>fer á reikning</b> undir „Án verkefnis“ í Nýr reikningur – þar velurðu viðskiptavin." : "Tími án verkefnis <b>fer ekki á reikning</b> nema kveikt sé á Rukka."}${tl ? ` Lýsingin bendir til <b>${E(tl.nr + " " + (tl.stutt || tl.nafn || ""))}</b>.` : ""}`
              + (MCP ? `<div class="ukv" style="margin-top:10px;border:0;padding:0"><span>Rukka <small>· reikningsfæra án verkefnis</small></span><span><label class="usw" title="Kveiktu til að rukka þennan tíma á viðskiptavin án þess að hann sé á verkefni"><input type="checkbox"${e.rukka ? " checked" : ""} onchange="doAct('u1trk:${E(e.id)}:'+(this.checked?1:0))"><i></i></label></span></div>` + (e.rukka ? `<div class="ukv" style="border:0;padding:0;margin-top:6px"><span>Viðskiptavinur <small>· sá sem tíminn er rukkaður á</small></span><span><select class="usel" aria-label="Viðskiptavinur" onchange="doAct('u1tvsk:${E(e.id)}:'+this.value)"><option value="">Velja síðar á reikningi</option>${(S?.vidskiptavinir || []).slice().sort((a, b) => String(a.name).localeCompare(String(b.name), "is")).map(c => `<option value="${E(c.id)}"${String(c.id) === String(e.vskId || "") ? " selected" : ""}>${E(c.name)}</option>`).join("")}</select></span></div>` : "") : "")
              + (MCP ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${tl ? `<button type="button" class="btn primary" data-act="u1tproj:${E(e.id)}:${E(tl.id)}">Færa á ${E(tl.nr)}</button>` : ""}<select class="usel" aria-label="Færa á verkefni" onchange="if(this.value) doAct('u1tproj:${E(e.id)}:'+this.value)"><option value="">Færa á verkefni…</option>${verkefni().filter(q => !(q.lokid || q.stada === "Lokið") || q === tl).map(q => `<option value="${E(q.id)}">${E(q.nr + " " + (q.stutt || q.nafn || ""))}</option>`).join("")}</select></div>` : "") + `</div>`; })() : "")
        + `<div class="ush2"><span>Lýsing</span></div><p style="margin:4px 0 0;font-size:14px">${E(e.lysing || "")}</p></div>`;
    },
    reikn(id) {
      const R = (S?.reikningar || []).find(x => String(x.id) === String(id)); if (!R) return null;
      const p = findProj(R.verkefniId), drog = !R.bokhaldNr, sendist = R.bokhald?.stada === "bidur" && Date.now() - Date.parse(R.bokhald.beidni || 0) < 15 * 6e4 /* 2.122.2: ekki eyða/ógilda meðan bókhaldskerfið vinnur reikninginn */, n = daysTo(R.gjalddagi), og = R.stada === "Ógilt";
      const sup = (drog ? "Reikningsdrög " : "Reikningur ") + String(R.nr) + (og ? " · ógilt" : "");
      const sub = [p ? E(p.nr) : "", R.dags ? "dags. " + E(String(R.dags).split("-").reverse().join(".")) : "", R.gjalddagi ? "gjalddagi " + E(String(R.gjalddagi).split("-").reverse().join(".")) : ""].filter(Boolean).join(" · ");
      const stSel = MCP && !og && window.can && can("fjarmal") ? `<label class="ustsel">Staða<select onchange="this.value!=='${R.stada === "Greitt" ? "Greitt" : "Ógreitt"}'&&doAct('rkpaid:${E(R.id)}')"><option${R.stada !== "Greitt" ? " selected" : ""}>Ógreitt</option><option${R.stada === "Greitt" ? " selected" : ""}>Greitt</option></select></label>` : "";
      const acts = `<button type="button" class="btn" data-act="rkpdf:${E(R.id)}">PDF</button>${stSel}` + more2([["Vista PDF…", "u1rksv:" + R.id], ["Forskoða PDF", "rkpv:" + R.id], ["Prenta", "rkprint:" + R.id], ["Excel", "rkxlsx:" + R.id]]);
      const rows = (R.linur || []).map(l => l.haus ? `<div class="utbr r4 uhd"><span><b>${E(l.lysing || "")}</b></span><span></span><span></span><span></span></div>` : `<div class="utbr r4"><span>${E(l.lysing || "")}</span><span>${E(typeof l.magn === "number" ? l.magn.toLocaleString("de-DE", { maximumFractionDigits: 2 }) : String(l.magn ?? ""))}${l.eining && l.eining !== "stk." ? " " + E(l.eining) : ""}</span><span>${(+l.verd || 0).toLocaleString("de-DE", l.upph == null ? {} : { maximumFractionDigits: 2 })} kr.</span><span>${(l.upph ?? Math.round((+l.magn || 0) * (+l.verd || 0))).toLocaleString("de-DE")} kr.</span></div>`).join("");
      return dHead(sup, R.kaupandi?.name || "", sub, acts) + `<div class="uvb">${kp3([["Samtals með VSK", kr(R.tot)], ["Gjalddagi", R.stada === "Greitt" ? "greitt " + E(u1D.dIS(R.greitt)) : R.gjalddagi ? E(dateIS(d(R.gjalddagi))) + (n < 0 ? " · seint" : "") : "–"], ["Staða", E(R.stada || "")]])}`
        + `<div class="utb"><div class="utbr r4 h"><span>Lína</span><span>Magn</span><span>Verð</span><span>Upphæð</span></div>${rows}</div><div class="utbt"><span>Samtals án VSK</span><b>${kr(R.net)}</b></div>${(R.vskSund?.length ? R.vskSund : [{ p: R.vskP ?? 24, net: R.net, vsk: R.vsk }]).map((x, i, A) => `<div class="utbt"><span>VSK ${String(x.p).replace(".", ",")}%${A.length > 1 ? " af " + kr(x.net) : ""}</span><b>${kr(x.vsk)}</b></div>`).join("")}`
        + (window.can && can("fjarmal") && window.rkBkHTML ? rkBkHTML(R) : "")
        + (MCP && !og ? `<div class="ubot">${drog && window.can && can("fjarmal") && !(R.bokhald?.stada === "sent") ? (() => { const bk = S?.stillingar?.reikn?.bokhald, tg = bk === "dk" || bk === "payday"; return `<button type="button" class="btn${tg ? "" : " primary"}" data-act="rkbok:${E(R.id)}">${tg ? "Skrá " + (bk === "dk" ? "DK" : "Payday") + "-númer handvirkt" : "Skrá í bókhald"}</button>`; })() : ""}<button type="button" class="btn" data-act="rkpv:${E(R.id)}">Forskoða</button>${window.can && can("fjarmal") && !(R.bokhald?.kerfi === "payday" && R.bokhald?.stada === "sent") && !sendist ? `<button type="button" class="btn" data-act="rkogilda:${E(R.id)}">Ógilda</button>` : ""}${sendist ? "" : rkDelB(R)}</div>` : MCP && og && rkDelB(R) ? `<div class="ubot">${rkDelB(R)}</div>` : "") + `</div>`;
    }
  };
  // Verkefni › Undirverk (tafla með gátreitum) og Samskipti (tímalína funda og pósta)
  st.uf = "opin"; st.usel = null; st.cf = "";
  window.u1VerkTab = function (p, dt) {
    if (dt === "undir") {
      const subs = p.undirverk || [], op = subs.filter(u => u.stada !== "Done"), lo = subs.filter(u => u.stada === "Done"), xs = st.uf === "lokid" ? lo : op;
      const who = u => { const c = {}; faerslur().filter(e => e.undirverkId === u.id).forEach(e => { c[e.starfsmadur] = (c[e.starfsmadur] || 0) + (+e.timar || 0); }); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || ""; };
      const sel = xs.find(u => u.id === st.usel);
      return `<div class="ush2" style="margin-top:14px"><span>${chips([["opin", "Opin · " + op.length], ["lokid", "Lokið · " + lo.length]], st.uf, "u1uf")}</span>${MCP ? `<button type="button" class="btn" data-act="add:undir">+ Undirverk</button>` : ""}</div>`
        + (xs.map(u => `<div class="usrow${u.stada === "Done" ? " done" : ""}${sel === u ? " on" : ""}"><label class="ucb" onclick="event.stopPropagation()"><input type="checkbox"${u.stada === "Done" ? " checked" : ""}${MCP ? "" : " disabled"} onchange="doAct('status:sub:${E(u.id)}:'+(this.checked?'Done':'In progress'),this)"><i></i></label>`
          + `<span class="t" data-act="u1us:${E(u.id)}" role="button" tabindex="0">${E((u.heiti || u.nr || "").replace(/^\S+-\d+-\d+\s+/, ""))}</span><span class="m">${E(who(u))}</span><span class="m">${u.skiladagur ? E(u1D.dIS(u.skiladagur)) : ""}</span><span class="m">${u.timar ? H(u.timar) + " klst." : ""}</span>${pill(STL[u.stada] || u.stada, u.stada === "In progress")}</div>`).join("") || `<div class="usub" style="padding:10px 0">${st.uf === "lokid" ? "Engin lokin undirverk." : "Engin opin undirverk."}</div>`)
        + (sel ? (() => { const tl = faerslur().filter(e => e.undirverkId === sel.id).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6);
            return `<div class="card ucard usdet"><div class="uhch"><h3>${E((sel.heiti || "").replace(/^\S+-\d+-\d+\s+/, ""))}</h3>${MCP && !klukka() ? `<button type="button" class="btn primary" data-act="kstart:${E(p.id)}">▶ Byrja klukku</button>` : ""}</div>${sel.lysing ? `<p class="usub" style="margin:0 0 6px">${E(sel.lysing)}</p>` : ""}${tl.map(e => `<a class="uln" ${tapAttr("time", e.id)}><span>${E(u1D.dIS(e.date))} · ${H(e.timar)} klst.<small>${e.lysing ? " · " + E(e.lysing) : ""}</small></span><span class="m">${E(e.starfsmadur || "")}</span></a>`).join("") || `<div class="usub">Engir tímar skráðir á undirverkið.</div>`}<div style="margin-top:8px"><a class="plink" ${tapAttr("sub", sel.id)}>Opna undirverk →</a></div></div>`; })() : "");
    }
    if (dt === "fundir") {
      const fs = (S?.fundir || []).filter(f => f.projectId === p.id), th = (S?.thraedir || []).filter(t => t.verkefniId === p.id), po = (S?.postar || []).filter(t => t.verkefniId === p.id), ti = isoD(today);
      const items = [...fs.map(f => ({ k: "f", w: String(f.date), o: f })), ...th.map(t => ({ k: "p", w: String(t.tengt || ""), o: t })), ...po.map(t => ({ k: "e", w: String(t.dags || ""), o: t }))].filter(x => !st.cf || (st.cf === "f" ? x.k === "f" : x.k !== "f"));
      const fut = items.filter(x => x.k === "f" && x.w.slice(0, 10) >= ti).sort((a, b) => a.w.localeCompare(b.w)), past = items.filter(x => !(x.k === "f" && x.w.slice(0, 10) >= ti)).sort((a, b) => b.w.localeCompare(a.w));
      const row = x => { const f = x.o, wd = x.w.slice(0, 10);
        if (x.k === "f") return `<a class="utl" ${tapAttr("fund", f.id)}><i class="ic">◷</i><span><b>${E(f.name || "Fundur")}</b><small>${E([f.stadsetning || (f.fundarhlekkur ? "Fjarfundur" : ""), (f.attendees || []).length ? f.attendees.length + " þátttakendur" : "", f.fundargerd ? "fundargerð" : ""].filter(Boolean).join(" · "))}</small></span><span class="utlr"><small>${E(u1D.dIS(wd))}${hhmm(f.date) ? " · " + hhmm(f.date) : ""}</small>${pill("Fundur")}</span></a>`;
        if (x.k === "p") return `<a class="utl" href="#" data-act="tkpo:${E(f.id)}"><i class="ic">✉</i><span><b>${E(f.efni || "Póstþráður")}</b><small>tengt ${E(f.af || "")}</small></span><span class="utlr"><small>${E(u1D.dIS(wd))}</small>${pill("Póstur")}</span></a>`;
        return `<div class="utl"><i class="ic">✉</i><span><b>${E(f.efni || "")}</b><small>${E(f.fra || "")} · eldri póstur</small></span><span class="utlr"><small>${E(u1D.dIS(wd))}</small>${pill("Póstur")}</span></div>`; };
      const nF = fs.length, nP = th.length + po.length;
      return `<div class="ush2" style="margin-top:14px"><span>${chips([["", "Allt · " + (nF + nP)], ["f", "Fundir · " + nF], ["p", "Póstar · " + nP]], st.cf, "u1cf")}</span>${MCP ? `<span style="display:flex;gap:8px"><button type="button" class="btn" data-act="add:fund">+ Fundur</button>${ON("postur") ? `<button type="button" class="btn" data-act="pofind:${E(p.id)}">Tengja póst</button>` : ""}</span>` : ""}</div>`
        + (fut.length ? `<div class="ush2"><span>Framundan</span></div>${fut.map(row).join("")}` : "") + (past.length ? `<div class="ush2"><span>Liðið</span></div>${past.map(row).join("")}` : "")
        + (!fut.length && !past.length ? `<div class="usub" style="padding:10px 0">Engir fundir eða póstar tengdir verkefninu.</div>` : "");
    }
    return null;
  };
  /* ---------- Rukka viðskiptavin fyrir skemmd (2.35.0): tillaga að upphæð sem má breyta; stofnar pöntun á viðskiptavininn ---------- */
  function rukka(id, did) {
    const api = window.salaAPI, v = VRget(id), x = (v?.skemmdir || []).find(y => String(y.id) === String(did)); if (!v || !x) return;
    const refNr = String(x.ref || "").split(/\s/)[0], doc = refNr ? [...api.TB(), ...api.PN()].find(T => T.nr === refNr) : null;
    const base = +v.innkaupsverd || Math.round((+v.leiguverd || +v.soluverd || 0) * 10), pc = base ? 20 : 0, sug = base ? Math.round(base * pc / 100 / 500) * 500 : 0;
    const cls = S?.vidskiptavinir || [], cur = doc?.vskId || "";
    sheet.innerHTML = `<h3 id="sheet-h">Rukka viðskiptavin</h3><form id="rkf" novalidate>
      <p class="hint" style="margin:0 0 8px"><b>${E(x.eintak || v.nr || "")}</b> · ${E(x.lysing || "")}${x.ref ? " · skráð við skil " + E(x.ref) : ""}</p>
      <label>Viðskiptavinur<select id="rk-vsk"><option value="">${E(doc?.tengilidur || doc?.vidskiptavinur || "Velja…")}</option>${cls.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), "is")).map(c => `<option value="${E(c.id)}"${c.id === cur ? " selected" : ""}>${E(c.name)}</option>`).join("")}</select></label>
      <label>Skýring á reikningi<input id="rk-heiti" value="${E("Skemmdagjald – " + (x.eintak || v.nr || "") + " " + (v.heiti || "") + (x.lysing ? ": " + x.lysing : ""))}"></label>
      <div class="two"><label>Grunnur (innkaupsverð)<input id="rk-base" type="number" min="0" value="${base || ""}" inputmode="numeric"></label><label>Upphæð án VSK<input id="rk-upp" type="number" min="0" step="100" value="${sug || ""}" inputmode="numeric"></label></div>
      <div class="chips" style="margin:-2px 0 8px">${[10, 20, 30, 50, 100].map(n => `<button type="button" class="chipbtn" onclick="const b=+document.getElementById('rk-base').value||0;document.getElementById('rk-upp').value=Math.round(b*${n}/100/100)*100">${n} %</button>`).join("")}</div>
      <p class="hint" style="margin:0 0 8px">Tillaga: ${pc} % af ${v.innkaupsverd ? "innkaupsverði" : "áætluðu verðmæti"}. Breyttu upphæðinni eftir viðgerðarkostnaði eða samkomulagi.</p>
      <div id="f-msg"></div><div class="actions"><button type="button" class="btn" onclick="closeSheet()">Hætta við</button><button class="btn primary">Stofna pöntun til innheimtu</button></div></form>`;
    sheetwrap.hidden = false;
    document.getElementById("rkf").onsubmit = async e => { e.preventDefault();
      const upp = +document.getElementById("rk-upp").value || 0; if (!(upp > 0)) { document.getElementById("f-msg").innerHTML = `<div class="msg err">Skráðu upphæð.</div>`; return; }
      const cid = document.getElementById("rk-vsk").value, c = cls.find(y => y.id === cid), heiti = document.getElementById("rk-heiti").value.trim() || "Skemmdagjald";
      const pid = (crypto.randomUUID?.() || String(Date.now())).replace(/-/g, ""), n = +(S?.stillingar?.tilbod?.nastaNrP) || 1001, nr = "P-" + n, iso = isoD(today);
      const P = { id: pid, pontun: true, nr, deild: "blandad", heiti: "Skemmdagjald " + (x.eintak || v.nr || ""), vskId: c?.id || doc?.vskId || null, vidskiptavinur: c?.name || doc?.vidskiptavinur || null, tengilidur: doc?.tengilidur || null, simi: doc?.simi || null, netfang: c?.netfang || doc?.netfang || null,
        uppruni: "stadur", ytriNr: null, stadsetning: null, fra: iso, til: iso, dags: iso, stada: "Staðfest", afsl: 0, athugasemd: x.ref ? "Vegna skemmdar við skil " + x.ref : null, verkefniId: doc?.verkefniId || null, tilbodId: null,
        linur: [{ id: pid + "1", v: null, heiti, teg: "vinna", magn: 1, ein: "stk.", verd: upp }] };
      await saveSnapshot(s0 => { (s0.pantanir = s0.pantanir || []).push(P); s0.stillingar = s0.stillingar || {}; s0.stillingar.tilbod = { ...(s0.stillingar.tilbod || {}), nastaNrP: n + 1 };
        const q = (s0.vorur || []).find(y => String(y.id) === String(id)), d0 = (q?.skemmdir || []).find(y => String(y.id) === String(did)); if (d0) d0.rukkad = { upphaed: upp, pontun: nr, dags: iso }; });
      closeSheet(); toast?.("Pöntun " + nr + " stofnuð til innheimtu"); tab = "pantanir"; DETAIL = "tb:" + pid; render(); };
  }

  /* ---------- Lager og innkaup (söluvörur) – reitir á vöruskjalinu: hreyfingar[], innkaup[], lagmark ---------- */
  window.u1VaraLager = function (v) {
    const hs = (v.hreyfingar || []).slice().sort((a, b) => String(b.dags).localeCompare(String(a.dags)));
    const tal = st.tal === v.id ? `<div class="card udmgf"><label>Talið á lager<input id="u1tN" type="number" min="0" value="${+v.fjoldi || 0}"></label><div style="display:flex;gap:8px"><button type="button" class="btn primary" data-act="u1talS:${E(v.id)}">Vista talningu</button><button type="button" class="btn" data-act="u1tal:">Hætta við</button></div></div>` : "";
    return `<div class="ush" style="display:flex;justify-content:space-between;align-items:center">Lagerhreyfingar<button type="button" class="btn" data-act="u1tal:${E(v.id)}">Talning</button></div>${tal}<div class="ueh h4"><span>Dags.</span><span>Hreyfing</span><span>Magn</span><span>Staða</span></div>`
      + (hs.map(h => `<div class="uer2 h4"><span class="m">${E((h.dags || "").slice(0, 10).split("-").reverse().join("."))}</span><span>${E(h.teg)}${h.ref ? `<span class="m"><i class="msep"> · </i>${E(h.ref)}</span>` : ""}</span><span class="${h.magn > 0 ? "blue" : ""}">${h.magn > 0 ? "+" : "−"}${Math.abs(h.magn)}</span><span class="m">${h.stada ?? ""}</span></div>`).join("") || `<div class="uempty">Engar hreyfingar skráðar enn. Móttaka innkaupa og talning skrást hér.</div>`);
  };
  window.u1VaraInnkaup = function (v) {
    const xs = (v.innkaup || []).slice().sort((a, b) => (a.stada === "Pantað" ? 0 : 1) - (b.stada === "Pantað" ? 0 : 1) || String(b.dags).localeCompare(String(a.dags)));
    const form = st.ink === v.id ? `<div class="card udmgf"><label>Birgir<input id="u1iB" type="text" value="${E(v.birgir || "")}"></label><label>Magn<input id="u1iM" type="number" min="1" value="${Math.max(1, (+v.lagmark || 4) * 2 - (+v.fjoldi || 0))}"></label><label>Væntanlegt<input id="u1iV" type="date"></label><div style="display:flex;gap:8px"><button type="button" class="btn primary" data-act="u1inkS:${E(v.id)}">Panta</button><button type="button" class="btn" data-act="u1ink:">Hætta við</button></div></div>` : "";
    return `<div class="ush" style="display:flex;justify-content:space-between;align-items:center"><span>Innkaup${v.fnr || v.birgir ? `<span class="usub" style="display:block;font-weight:400">${E([v.birgir, v.fnr ? "nr. framleiðanda " + v.fnr : ""].filter(Boolean).join(" · "))}</span>` : ""}</span><button type="button" class="btn primary" data-act="u1ink:${E(v.id)}">Panta inn</button></div>${form}`
      + (xs.map(x => `<div class="uer2 i4"><span class="m">${E(x.nr || "")}</span><span>${E(x.birgir || "")} · ${x.magn} stk.<span class="m"><i class="msep"> · </i>${x.stada === "Pantað" ? "væntanlegt " + E((x.vaent || "").split("-").reverse().join(".")) : "móttekið " + E((x.mott || "").slice(0, 10).split("-").reverse().join("."))}</span></span>${pill(x.stada, x.stada === "Pantað")}${x.stada === "Pantað" ? `<button type="button" class="btn" data-act="u1inkM:${E(v.id)}:${E(x.id)}">Móttaka</button>` : "<span></span>"}</div>`).join("") || `<div class="uempty">Engin innkaup skráð.</div>`);
  };

  /* ---------- Svið (Stillingar › Svið): heiti sviðanna; Leiga og Sala fylgja einingunum ---------- */
  window.svidHeiti = k => CFG().svid?.[k]?.heiti || k;
  // Svið sem fyrirtækið notar (2.35.0): Leiga/Sala aðeins ef einingin er virk; hvert svið má slökkva á í Stillingar › Svið
  window.svidOn = k => (CFG().svid?.[k]?.off ?? window.ORG?.svid?.[k]?.off) !== true &&   /* 2.96.2: sjálfgefið í uppsetningu (ORG.svid), admin getur breytt */
    (k === "Leiga" ? ON("leiga") : k === "Sala" ? ON("sala") : true);
  { const SVTAB = { lverk: "Leiga", sverk: "Sala", tverk: "Þjónusta", tbl: "Leiga", tbs: "Sala", tbt: "Þjónusta", pnl: "Leiga", pns: "Sala", pnt: "Þjónusta", vskl: "Leiga", vsks: "Sala", vskt: "Þjónusta", lvorur: "Leiga", svorur: "Sala", vvinna: "Þjónusta" };
    window.SVID_TABS = new Set(Object.keys(SVTAB));
    const t0 = window.tabOn; const hasS = () => { try { return typeof S !== "undefined" && !!S; } catch (e) { return false; } };
    window.tabOn = t => (!t0 || t0(t)) && (!SVTAB[t] || !hasS() || svidOn(SVTAB[t]));
    const e0 = window.einSig; window.einSig = () => (e0 ? e0() : "") + "|" + (hasS() ? ["Leiga", "Sala", "Þjónusta"].map(k => svidOn(k) ? 1 : 0).join("") : "");
    try { _einSig = null; applyEin(); } catch (e) {} }
  if (typeof STPAGES !== "undefined") STPAGES.svid = { l: "Svið", d: "Leiga, Sala og Þjónusta – flokkun og undirflokkar", s: ["Undirflokkar", "Rekstrarlínur"], adm: 1, fn: () => {
    const row = (k, desc, on, ein) => `<div class="uvs sv"><b><label class="usw" title="${svidOn(k) ? "Slökkva á sviðinu" : "Kveikja á sviðinu"}" style="vertical-align:middle;margin-right:8px"><input type="checkbox"${svidOn(k) ? " checked" : ""}${on ? "" : " disabled"} onchange="doAct('u1svo:${k}:'+(this.checked?1:0))"><i></i></label>${E(k)}</b><span class="m">${E(desc)}</span><input type="text" value="${E(CFG().svid?.[k]?.heiti || "")}" placeholder="${E(k)}" aria-label="Heiti sviðsins ${E(k)}" onchange="doAct('u1svh:${k}:'+this.value)"><span>${ein ? `<a href="#" data-act="stsub:einingar">${!on ? "Eining óvirk" : svidOn(k) ? "Virkt" : "Falið"} ›</a>` : svidOn(k) ? "Virkt" : "Falið"}</span></div>`;
    return `<div class="card ucard"><div class="unote" style="margin-top:0">Verkefni og tilboð flokkast sjálfkrafa á svið eftir línum tilboða og deild verkefnis. Hvert fyrirtæki getur endurnefnt sviðin, t.d. Þjónusta → Tækniþjónusta, og slökkt á sviðum sem það notar ekki – þá hverfa flipar sviðsins úr Verkefnum, Viðskiptavinum, Pöntunum, Tilboðum og Vörulista. Gögnin haldast.</div><div class="uvs sv h"><span>Svið</span><span>Til hvers</span><span>Heiti hjá fyrirtækinu</span><span>Virkt</span></div>`
      + row("Leiga", "Útleiga á búnaði", ON("leiga"), 1) + row("Sala", "Sala á vörum af lager", ON("sala"), 1) + row("Þjónusta", "Vinna, tæknifólk, uppsetning", true, 0) + `</div>`
      + (window.rlCfgHTML ? `<div class="viewtitle" style="margin-top:22px">Undirflokkar</div>${rlCfgHTML()}` : ""); } };

  /* ---------- Verkefni › Yfirlit: lykiltölur, opin undirverk og hlutar eftir sviði (Leiga: búnaður og tæknifólk; Sala: vörur) ---------- */
  window.u1VerkYfir = function (id, unb) {
    const p = findProj(id); if (!p) return "";
    const api = window.salaAPI, sv = svidOf(p), tbs = api ? api.TB().filter(T => T.verkefniId === p.id && !T.pontun) : [];
    const sam = tbs.filter(T => T.stada === "Samþykkt"), sumT = xs => xs.reduce((a, T) => a + (api.netOf(T) || 0), 0);
    const samV = sam.length ? sumT(sam) : (+p.tilbod || 0), src = sam.length ? sam : tbs.filter(T => T.stada !== "Hafnað");
    const lines = teg => src.flatMap(T => (T.linur || []).filter(l => l.teg === teg).map(l => ({ l, T })));
    const kp = (l, v) => `<div class="ukp"><small>${E(l)}</small><b>${v}</b></div>`;
    const rng = T => { const a = d(T.fra), b = d(T.til); if (!a) return ""; return a.getDate() + "." + (b && +b !== +a ? "–" + b.getDate() + "." : "") + " " + MNs[(b || a).getMonth()]; };
    const row = (t, r) => `<div class="uln"><span>${t}</span>${r}</div>`;
    const lg = sv.includes("Leiga") ? lines("leiga") : [], vn = lines("vinna"), sl = sv.includes("Sala") ? lines("sala") : [];
    const vnH = vn.filter(x => /klst/.test(x.l.ein || "")).reduce((a, x) => a + (+x.l.magn || 0), 0);
    const ih = window.innheimtaOf ? innheimtaOf(p) : "timar", aetl = ih === "timar" && (sam.length || +p.tilbod);
    const tbK = () => aetl ? kp("Áætlun skv. tilboði án vsk", kr(sam.length ? samV : +p.tilbod)) : sam.length ? kp("Samþykkt tilboð án vsk", kr(samV)) : src.length ? kp("Tilboð · " + src[0].stada.toLowerCase() + " · án vsk", kr(sumT(src))) : +p.tilbod ? kp("Tilboðsupphæð (skráð á verkefni)", kr(+p.tilbod)) : kp("Samþykkt tilboð", "–");
    const more = (xs, f) => xs.slice(0, 6).map(f).join("") + (xs.length > 6 ? `<a class="uln" href="#" data-act="dtab:tilbod"><span class="m">+ ${xs.length - 6} fleiri línur á tilboði</span><span class="m">→</span></a>` : "");
    let k;
    if (sv.includes("Leiga")) k = [tbK(), kp("Búnaður", lg.length ? lg.reduce((a, x) => a + (+x.l.magn || 0), 0) + " tæki " + (sam.length ? "frátekin" : "á tilboði") : "–"), kp("Tæknifólk", vn.length ? vn.length + " · " + H(vnH) + " klst." : "–")];
    else if (sv.includes("Sala")) k = [tbK(), kp("Vörur", sl.length ? sl.reduce((a, x) => a + (+x.l.magn || 0), 0) + " stk." : "–"), kp("Tímar", H(p.timar || 0) + (p.aklst ? " af " + H(p.aklst) : "") + " klst.")];
    else k = [kp("Tímar", H(p.timar || 0) + (p.aklst ? " af " + H(p.aklst) : "") + " klst."), ih === "timar" ? kp("Óreikningsfært", unb || "–") : kp("Innheimta", ih === "tilbod" ? "Fast verð" : "Ekki rukkað"), tbK()];
    let h = `<div class="ukps">${k.join("")}</div>`;
    /* 2.123.0: Fast verð – unnir tímar metnir á verði vinnunnar (eigin tegund vinnu eða meðalverð vinnu á tilboðinu) og bornir saman við vinnuna í tilboðinu */
    if (ih === "tilbod" && api) { const vT = src.reduce((a, T) => a + (+api.totals(T)?.vinna || 0), 0), es = faerslur().filter(e => e.verkefniId === p.id && !e.live);
      if (vT > 0 && es.length) { const avg = vnH > 0 ? vT / vnH : (window.rateOf ? rateOf(p) : 0), rt = e => (e.taxti && window.lidOf && lidOf(e.taxti)) ? +lidOf(e.taxti).verd : avg;
        const vd = Math.round(es.reduce((a, e) => a + (+e.timar || 0) * rt(e), 0)), pc = Math.round(vd / vT * 100), yfir = pc > 100, aukaK = es.filter(e => e.rukka === true && !e.reikningur).length;
        h += `<div class="${pc >= 90 ? "uwarn" + (yfir ? "" : " info") : "uinfo"}" style="${pc >= 90 ? "" : "margin:10px 0;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:13px"}">${pc >= 90 ? "<i></i>" : ""}<span><b>Unnið að virði ${E(kr(vd))}</b> af ${E(kr(vT))} vinnu í tilboði (${pc} %).${yfir ? " Fram úr tilboði – merktu tíma sem aukavinnu eða sendu aukaverk ef rukka á umfram." : ""}${aukaK ? ` ${aukaK} ${aukaK === 1 ? "tími merktur" : "tímar merktir"} sem aukavinna fara á reikning.` : ""}</span></div>`; } }
    // Tímavinna á móti áætlun (2.42.0): viðvörun þegar unnir tímar nálgast eða fara fram úr áætluðum tímum
    if (ih === "timar" && +p.aklst > 0 && (+p.timar || 0) >= 0.9 * p.aklst) { const pc = Math.round((+p.timar || 0) / p.aklst * 100), yfir = pc > 100;
      h = `<div class="uwarn${yfir ? "" : " info"}"><i></i><span><b>${yfir ? "Komið fram úr áætlun" : "Nálgast áætlun"}:</b> ${H(+p.timar || 0)} af ${H(p.aklst)} klst. (${pc} %)${yfir ? " – ræddu við viðskiptavininn áður en meira er unnið" : ""}</span></div>` + h; }
    if (lg.length) h += `<div class="ush2"><span>Búnaður á verkinu</span><a href="#" data-act="tab:lvorur">Framboð →</a></div>` + more(lg, ({ l, T }) => {
      const v = api.VR().find(x => String(x.id) === String(l.v)); let pl = pill("–");
      if (v && v.tegund !== "pakki") { const cap = (+v.fjoldi || 0) - (window.u1Ovirk ? u1Ovirk(v) : 0), oth = api.upptekid(v.id, T.fra, T.til || T.fra, T.id).max || 0, short = (+l.magn || 0) - (cap - oth); pl = short > 0 ? pill(short + " vantar", true) : pill("laust"); }
      return row(`${E(l.heiti || v?.heiti || "")} × ${E(String(l.magn))}${l.ein && l.ein !== "stk." ? " " + E(l.ein) : ""}`, pl); });
    if (sl.length) h += `<div class="ush2"><span>Vörur á verkinu</span><a href="#" data-act="tab:svorur">Lager →</a></div>` + more(sl, ({ l }) => { const v = api.VR().find(x => String(x.id) === String(l.v)), lag = +v?.fjoldi || 0;
      return row(`${E(l.heiti || v?.heiti || "")} × ${E(String(l.magn))}${l.ein && l.ein !== "stk." ? " " + E(l.ein) : ""}`, lag >= (+l.magn || 0) ? pill("á lager") : pill(((+l.magn || 0) - lag) + " vantar", true)); });
    if (vn.length && (sv.includes("Leiga") || sv.includes("Sala"))) h += `<div class="ush2"><span>${sv.includes("Leiga") ? "Tæknifólk" : "Vinna"}</span></div>` + more(vn, ({ l, T }) => row(`${E(l.heiti || "")}${rng(T) ? " · " + rng(T) : ""} · ${H(+l.magn || 0)} ${E(l.ein || "")}`, pill(T.stada === "Samþykkt" ? "staðfest" : T.stada.toLowerCase(), T.stada === "Samþykkt")));
    const ou = (p.undirverk || []).filter(u => u.stada !== "Done");
    // 2.133.0: undirverk sem spjöld – framvinda tíma á móti áætlun, skil, ábyrgð, skjöl og tilboð
    const ucard = u => { const tl = faerslur().filter(e => e.undirverkId === u.id), hh = tl.reduce((x, e) => x + (+e.timar || 0), 0) || +u.timar || 0, ak = +u.aklst || 0, pc = ak ? Math.round(hh / ak * 100) : 0;
      const nd = (S?.skjol || []).filter(x => x.undirverkId === u.id && x.snid).length, nt = window.tbUndir ? tbUndir(u.id).length : 0, ab = u.abyrgd ? (STARFS().find(x => x.sk === u.abyrgd)?.nafn || u.abyrgd).split(" ")[0] : "";
      return `<a class="uvc" ${tapAttr("sub", u.id)}><span class="uvct"><b>${E(subName(u))}</b>${pill(STL[u.stada] || u.stada, u.stada === "In progress")}</span><small class="nr">${E(u.nr || "")}</small>
        <span class="uvcp"><i style="width:${ak ? Math.min(100, pc) : 0}%;${pc > 100 ? "background:var(--t-red,#B13E36)" : ""}"></i></span>
        <span class="uvcm">${(() => { const M = [...new Set([u.abyrgd, ...(u.starfsmenn || [])].filter(Boolean))]; return M.length && window.atrAv ? `<span class="atavs" style="margin-right:6px">${M.map(sk => atrAv(sk, sk === u.abyrgd ? "ábyrgð" : "á undirverkinu")).join("")}</span>` : ""; })()}${H(hh)}${ak ? " af " + H(ak) : ""} klst.${u.skiladagur ? " · skil " + E(fmtD(u.skiladagur)) : ""}${nd ? " · " + nd + " skjöl" : ""}${nt ? " · " + nt + " tilboð" : ""}</span></a>`; };
    h += `<div class="ush2"><span>Undirverk${ou.length ? " · " + ou.length + " opin" : ""}</span><a href="#" data-act="dtab:undir">Öll undirverk →</a></div>` + (ou.length ? `<div class="uvcs">${ou.map(ucard).join("")}</div>` : `<div class="usub" style="padding:6px 0">Engin opin undirverk.</div>`);
    return `<div class="uvy">${h}</div>`;
  };

  /* ---------- Dagatal › Fundir (dálkalisti) ---------- */
  U.fundir = function () {
    const all = (S?.fundir || []).slice(), now = isoD(today), f = st.vf.fundir || "fram";
    const fram = all.filter(m => String(m.date).slice(0, 10) >= now), lidnir = all.filter(m => String(m.date).slice(0, 10) < now), endur = all.filter(m => m.seria);
    const xs = SQ() ? all.sort((a, b) => String(b.date).localeCompare(String(a.date))) : (f === "fram" ? fram.sort((a, b) => String(a.date).localeCompare(String(b.date))) : f === "lidnir" ? lidnir.sort((a, b) => String(b.date).localeCompare(String(a.date))) : endur);
    const top = lhead("Dagatal", "Fundir", nbtn("Fundur")) + `<div class="ulbar">${chips([["fram", "Framundan · " + fram.length], ["lidnir", "Liðnir · " + lidnir.length], ["endur", "Endurteknir" + (endur.length ? " · " + endur.length : "")]], f, "u1vf:fundir")}</div>`;
    if (WIDE()) return top + wl("110px 64px minmax(0,1.7fr) minmax(0,1.2fr) 96px 110px", wcols(["Dags.", "Kl.", "Fundur", "Verkefni", "Fundargerð", "Staða"])
      + (xs.map(m => { const p = m.projectId ? findProj(m.projectId) : null, n = daysTo(m.date);
        return wrow(tapAttr("fund", m.id), [wc(E(fmtD(m.date))), wc(E(hhmm(m.date) || "")), wc(wT(E(m.name || "Fundur"), E(m.stadsetning || (m.fundarhlekkur ? "Fjarfundur" : ""))), "t"), wc(p ? wT(E(p.nr), E(p.stutt || "")) : wNo), wc(m.fundargerd ? `<span class="wok">✓ Skráð</span>` : wNo), wc(n === 0 ? pill("Í dag", true) : n === 1 ? pill("Á morgun") : "", "r")]); }).join("") || tomt("fund", "Engir fundir framundan.")));
    return top
      + `<div class="ucols uf5"><span>Dags.</span><span>Fundur</span><span>Verkefni</span><span>Kl.</span><span class="r"></span></div>`
      + (xs.map(m => { const p = m.projectId ? findProj(m.projectId) : null, n = daysTo(m.date);
        return `<div class="urow uf5" ${tapAttr("fund", m.id)}><span class="m">${E(fmtD(m.date))}</span><span class="t">${E(m.name || "Fundur")}</span><span class="m">${E(p?.nr || m.stadsetning || "")}</span><span class="m">${E(hhmm(m.date) || "")}</span><span class="r">${n === 0 ? pill("Í dag", true) : n === 1 ? pill("Á morgun") : ""}</span></div>`; }).join("") || tomt("fund", "Engir fundir framundan."));
  };
  /* ---------- Reikningar (dálkalisti: óreikningsfært + reikningar) ---------- */
  U.trk = function () {
    // 2.118.2: tímabil óreikningsfærðra tíma (fyrsti–síðasti dagur) í Dags.-dálki; klst. í Verkefni-dálki
    const tbil = es => { const ds = (es || []).map(e => String(e.date || "").slice(0, 10)).filter(Boolean).sort(); return { d0: ds[0] || "", d1: ds[ds.length - 1] || "" }; };
    const f = st.vf.trk || "allt", R = (S?.reikningar || []).filter(r => r.stada !== "Ógilt"), RO = (S?.reikningar || []).filter(r => r.stada === "Ógilt"); // ógiltir (2.66.1): eigin sía, svo sjáist hvaðan tímarnir komu
    const ub = window.rkUnbilledKr ? verkefni().map(p => { const u = rkUnbilled(p.id); return { p, h: sumT(u.es), kr: rkUnbilledKr(p.id), ...tbil(u.es) }; }).filter(x => x.h >= 0.5 || x.kr > 0).sort((a, b) => b.kr - a.kr) : [];
    // 2.66.2: tímar og kostnaður án verkefnis (t.d. af ógiltum reikningi) – annars sáust þeir hvergi
    if (window.rkUnbilledKr) { const u0 = rkUnbilled(null), x0 = { p: null, h: sumT(u0.es), kr: rkUnbilledKr(null), ...tbil(u0.es) }; if (x0.h >= 0.5 || x0.kr > 0) ub.push(x0); }
    const tapU = x => x.p ? tapAttr("verk", x.p.id) : 'data-act="rknew:_" role="button" tabindex="0" title="Gera reikning úr tímum án verkefnis"';
    const og = R.filter(r => r.stada !== "Greitt"), gr = R.filter(r => r.stada === "Greitt");
    // 2.89.0: afhentar pantanir í reikningi sem eiga eftir að fá reikning
    const OI = window.rkOinnheimt ? rkOinnheimt() : { ub: 0, h: 0, gs: [], pn: [] };   // 2.150.2: ein skilgreining á óreikningsfærðu
    const PO = window.rkOrders ? rkOrders() : [], pnN = P => { try { return salaAPI.totals(P).net; } catch (e) { return 0; } };
    const tapP = P => `data-act="rkpn:${E(P.id)}" role="button" tabindex="0" title="Búa til reikning úr ${E(P.nr)}"`;
    const tot = ub.reduce((a, x) => a + x.kr, 0) + PO.reduce((a, P) => a + pnN(P), 0) + og.reduce((a, r) => a + (+r.tot || 0), 0), mkr = n => (Math.round(n / 1e5) / 10).toLocaleString("de-DE") + " m.kr.";
    const showU = SQ() || f === "allt" || f === "oreikn", showP = SQ() || f === "allt" || f === "pnr", rs = SQ() ? R.concat(RO) : f === "ogr" ? og : f === "gr" ? gr : f === "ogilt" ? RO.slice() : f === "allt" ? og : [];
    const rowU = x => `<div class="urow uf5" ${tapU(x)}><span class="m">Óreikn.</span><span class="t">${x.p ? `${E(x.p.nr)} ${E(x.p.stutt || "")}` : "Án verkefnis"}</span><span class="m">${x.h ? H(x.h) + " klst." : ""}</span><span class="m"></span><span class="r">${x.h && !x.kr ? '<span class="t-red" title="Ekkert tímagjald fannst – veldu verkþátt eða tímagjald á verkefninu">Ekkert tímagjald</span>' : E(kr(x.kr))}</span></div>`;
    const rowR = r => { const p = findProj(r.verkefniId || (r.verkefniIds || [])[0]), late = !["Greitt", "Ógilt"].includes(r.stada) && daysTo(r.gjalddagi) < 0;
      return `<div class="urow uf5" ${tapAttr("reikn", r.id)}><span class="m">${E(String(r.nr).padStart(3, "0"))}</span><span class="t">${E(r.kaupandi?.name || "")}${late ? ' <i class="udot" title="Fram yfir gjalddaga"></i>' : ""}${window.rkBkTag ? rkBkTag(r) : ""}</span><span class="m">${E(p?.nr || "")}</span><span class="m">${E(String(r.dags || "").slice(5).split("-").reverse().join("."))}</span><span class="r">${E(kr(r.tot))}</span></div>`; };
    const top = lhead("", "Reikningar", nbtn("Reikningur").replace(/data-act="fabnew[^"]*"/, 'data-act="rknew:"')) + `<div class="ulbar">${chips([["allt", "Óinnheimt · " + mkr(tot)], ["oreikn", "Óreikningsfært · " + ub.length], ...(PO.length ? [["pnr", "Pantanir án reiknings · " + PO.length]] : []), ["ogr", "Ógreitt · " + og.length], ["gr", "Greitt · " + gr.length], ...(RO.length ? [["ogilt", "Ógilt · " + RO.length]] : [])], f, "u1vf:trk")}</div>`;
    // Ró (ro-reikningar.js): sömu síur, hópar, röð og áfangastaðir – teiknað í nýju útliti
    if (document.documentElement.classList.contains("ro")) window.__roRK = { f, sq: SQ(), wide: WIDE(), nyr: 'data-act="rknew:"',
      sia: [["allt", "Óinnheimt", mkr(tot)], ["oreikn", "Óreikningsfært", ub.length], ...(PO.length ? [["pnr", "Pantanir án reiknings", PO.length]] : []), ["ogr", "Ógreitt", og.length], ["gr", "Greitt", gr.length], ...(RO.length ? [["ogilt", "Ógilt", RO.length]] : [])],
      anVerk: showU && !SQ() ? anVerkHTML() : "",
      ub: showU ? ub.map(x => ({ at: tapU(x), who: x.p?.vidskiptavinur || "Án viðskiptavinar", verk: x.p ? x.p.nr + " " + (x.p.stutt || "") : "Án verkefnis", h: x.h ? H(x.h) + " klst." : "", d0: x.d0, d1: x.d1, upph: x.kr ? kr(x.kr) : "", engin: !!(x.h && !x.kr) })) : [],
      pn: showP ? PO.map(P => ({ at: tapP(P), nr: P.nr || "", who: P.vidskiptavinur || "", heiti: P.heiti && P.heiti !== "Pöntun" ? P.heiti : "Pöntun", dags: String(P.til || P.fra || "").slice(0, 10), upph: kr(pnN(P)) })) : [],
      rk: rs.slice().sort((a, b) => b.nr - a.nr).map(r => { const p = findProj(r.verkefniId || (r.verkefniIds || [])[0]), opin = !["Greitt", "Ógilt"].includes(r.stada);
        return { at: tapAttr("reikn", r.id), nr: String(r.nr).padStart(3, "0"), who: r.kaupandi?.name || "", verk: p ? p.nr + " " + (p.stutt || "") : "", dags: String(r.dags || "").slice(0, 10), gjd: String(r.gjalddagi || "").slice(0, 10), stada: r.stada || "", late: opin && daysTo(r.gjalddagi) < 0, brat: opin && daysTo(r.gjalddagi) >= 0 && daysTo(r.gjalddagi) <= 3, upph: kr(r.net != null ? r.net : r.tot), bk: window.rkBkTag ? rkBkTag(r) : "" }; }) };
    if (WIDE()) { const dI = x => x ? dateIS(d(x)) : "";
      const wU = x => wrow(tapU(x), [wc("Óreikn.", "m vlnr"), wc(wT(E(x.p?.vidskiptavinur || "Án viðskiptavinar"), (x.p ? E(x.p.nr + " " + (x.p.stutt || "")) : "Án verkefnis") + (x.h ? " · " + E(H(x.h)) + " klst." : "")), "t"), wc(x.d0 ? E(x.d1 && x.d1 !== x.d0 ? dI(x.d0) + " – " + dI(x.d1) : dI(x.d0)) : wNo), wc(wNo), wc(pill("Óreikningsfært")), wc(x.h && !x.kr ? '<span class="t-red" title="Ekkert tímagjald fannst – veldu verkþátt eða tímagjald á verkefninu">Ekkert tímagjald</span>' : wKr(E(kr(x.kr))), "r")]);
      const wP = P => wrow(tapP(P), [wc(E(P.nr), "m vlnr"), wc(wT(E(P.vidskiptavinur || ""), E(P.heiti && P.heiti !== "Pöntun" ? P.heiti : "Pöntun")), "t"), wc(E(dI(P.til || P.fra))), wc(wNo), wc(pill("Án reiknings", true)), wc(wKr(E(kr(pnN(P)))), "r")]);
      const wR = r => { const p = findProj(r.verkefniId || (r.verkefniIds || [])[0]), late = !["Greitt", "Ógilt"].includes(r.stada) && daysTo(r.gjalddagi) < 0;
        return wrow(tapAttr("reikn", r.id), [wc(E(String(r.nr).padStart(3, "0")), "m vlnr"), wc(wT(E(r.kaupandi?.name || ""), p ? E(p.nr + " " + (p.stutt || "")) : "") + (window.rkBkTag ? rkBkTag(r) : ""), "t"), wc(E(dI(r.dags))), wc(wDt(r.gjalddagi, late ? "bad" : !["Greitt", "Ógilt"].includes(r.stada) && daysTo(r.gjalddagi) <= 3 ? "soon" : "")), wc(pill(late && r.stada !== "Ógilt" ? "Fram yfir" : r.stada || "", late && r.stada !== "Ógilt")), wc(wKr(E(kr(r.net != null ? r.net : r.tot))), "r")]); };
      return top + wl("76px minmax(0,2fr) 110px 120px 140px 130px", wcols(["Nr.", "Kaupandi", "Dags.", "Gjalddagi", "Staða", "Upphæð án VSK"])
        + (showU && !SQ() ? `<div style="padding:0 16px">${anVerkHTML()}</div>` : "") + (showU && ub.length ? (f === "allt" ? grpH("Óreikningsfært") : "") + ub.map(wU).join("") : "")
        + (showP && PO.length ? (f === "allt" ? grpH("Afhentar pantanir án reiknings") : "") + PO.map(wP).join("") : "")
        + (rs.length ? (f === "allt" ? grpH("Ógreiddir reikningar") : "") + rs.sort((a, b) => b.nr - a.nr).map(wR).join("") : "")
        + (!(showU && ub.length) && !(showP && PO.length) && !rs.length ? `<div class="uempty">Ekkert hér.</div>` : "")); }
    return top
      + `<div class="ucols uf5"><span>Nr.</span><span>Heiti</span><span>Verk / klst.</span><span>Dags.</span><span class="r">Upphæð</span></div>`
      + (showU && !SQ() ? `<div style="padding:0 16px">${anVerkHTML()}</div>` : "") + (showU && ub.length ? (f === "allt" ? grpH("Óreikningsfært") : "") + ub.map(rowU).join("") : "")
      + (showP && PO.length ? (f === "allt" ? grpH("Pantanir án reiknings") : "") + PO.map(P => `<div class="urow uf5" ${tapP(P)}><span class="m">${E(P.nr)}</span><span class="t">${E(P.vidskiptavinur || "")}</span><span class="m">${E(P.til || P.fra ? dateIS(d(P.til || P.fra)) : "")}</span><span class="m"></span><span class="r">${E(kr(pnN(P)))}</span></div>`).join("") : "")
      + (rs.length ? (f === "allt" ? grpH("Ógreiddir reikningar") : "") + rs.sort((a, b) => b.nr - a.nr).map(rowR).join("") : "")
      + (!(showU && ub.length) && !(showP && PO.length) && !rs.length ? `<div class="uempty">Ekkert hér.</div>` : "");
  };
  /* ---------- Spjall › Samstarfsfólk (listi og spjald hlið við hlið) ---------- */
  const ini = n => String(n || "").split(/\s+/).map(w => w[0] || "").join("").slice(0, 2).toUpperCase();
  U.teymi = function () {
    const us = (window.nuUsers ? nuUsers() : []).filter(u => u.virkur !== false), f = st.vf.teymi || "allir";
    const xs = us.filter(u => f === "allir" || u.virkur);
    const sel = xs.find(u => u.email === st.tm) || xs.find(u => u.email !== DB?.email) || xs[0];
    const RL = { admin: "Admin", starfsmadur: "Starfsmaður", vettvangur: "Vettvangur" };
    const wk = sk => { const a = mondayOf(today); return faerslur().filter(e => (e.starfsmadur || "") === sk && d(e.date) >= a).reduce((s, e) => s + (+e.timar || 0), 0); };
    const projs = u => verkefni().filter(p => iGangi(p) && (p.starfsmenn || []).some(x => (x.sk || x) === u.sk));
    const list = lhead("Starfsemi", "Starfsfólk") + `<div class="ulbar">${chips([["allir", "Allir · " + us.length], ["virkir", "Virkir"]], f, "u1vf:teymi")}</div>`
      + `<div class="ucols ut4"><span></span><span>Nafn</span><span>Hlutverk</span><span class="r">Síðast inni</span></div>`
      + xs.map(u => `<div class="urow ut4${u === sel ? " on" : ""}" data-act="u1tm:${E(u.email)}" role="button" tabindex="0"><span><span class="mav sm">${E(ini(u.nafn || ""))}</span></span><span class="t">${E(u.nafn || u.email)}${u.email === DB?.email ? '<span class="m"><i class="msep"> · </i>þú</span>' : ""}</span><span class="m">${E(RL[window.nh ? nh(u.hlutverk) : u.hlutverk] || u.hlutverk || "")}</span><span class="r m">${E(u.sidast ? fmtD(String(u.sidast).slice(0, 10)) : "")}</span></div>`).join("");
    let det = `<div class="spempty">Veldu manneskju úr listanum</div>`;
    if (sel) { const ps = projs(sel), me = sel.email === DB?.email;
      det = `<div class="udh2 fkhead"><span class="fkav" aria-hidden="true">${E(ini(sel.nafn || sel.email || ""))}</span><div class="udl"><div class="spsup">Starfsfólk · ${E(RL[window.nh ? nh(sel.hlutverk) : sel.hlutverk] || "")}</div><h2 class="ptitle">${E(sel.nafn || "")}</h2><div class="usub">${E(sel.netfang || sel.email)}${sel.sidast ? " · síðast inni " + E(fmtD(String(sel.sidast).slice(0, 10))) : ""}</div></div><div class="uact">${me ? "" : `<button type="button" class="btn primary" data-act="spto:${E(sel.email)}">Skilaboð</button><a class="btn" href="https://teams.microsoft.com/l/chat/0/0?users=${encodeURIComponent(sel.email)}" target="_blank" rel="noopener">Teams</a>`}</div></div>`
        + (() => { const n = window.vtPending ? vtPending(e => String(e.eigandi || "").toLowerCase() === String(sel.email).toLowerCase()).length : 0, h = wk(sel.sk);   // 2.153.2: starfsmannaspjald í útliti yfirlitanna
          return `<div class="uvy fkdet">` + yfk([["Verkefni í gangi", ps.length, "", ps.length ? E([...new Set(ps.map(p => p.vidskiptavinur).filter(Boolean))].length + " viðskiptavinir") : "Ekkert í gangi", "", "dk"], ["Klst. í þessari viku", H(h), "klst.", "frá mánudegi", ""], n ? ["Bíða staðfestingar", n, "", `<i class="warn">Tímar sem þarf að staðfesta</i>`, ""] : ["Hlutverk", E(RL[window.nh ? nh(sel.hlutverk) : sel.hlutverk] || "–"), "", sel.virkur === false ? "Óvirkur" : "Virkur", ""]]); })()
        + ycard("Verkefni", ps.length ? ps.map(p => yrow(tapAttr("verk", p.id) + ' data-tab="verk"', p.nr, p.stutt || p.nafn || "", E(p.vidskiptavinur || ""), pill(p.stada))).join("") : `<div class="usub" style="padding:6px 0">Ekki skráð á verkefni.</div>`, "", ps.length ? ps.length + " í gangi" : "", "fkc") + (window.folkExtra ? folkExtra(sel) : "") + `</div>`; }
    return `<div class="split ui1own"><div class="splist">${list}</div><div class="spdet"><div class="spdetin">${det}</div></div></div>`;
  };

  /* ---------- Viðskiptavinaspjald: flipar Verkefni · Tilboð · Pantanir · Reikningar · Upplýsingar ---------- */
  st.ct = "verk";
  window.u1VskTabs = function (id) {
    const c = (S?.vidskiptavinir || []).find(x => String(x.id) === String(id)); if (!c) return null;
    const api = window.salaAPI, mine = o => vskPar(c, o);
    const vs = verkefni().filter(p => String(p.vskId || "") === String(c.id) || String(p.vkId || "") === String(c.id) || p.vidskiptavinur === c.name).sort((a, b) => (isDone(a) - isDone(b)) || String(b.nr).localeCompare(String(a.nr), "is", { numeric: true }));
    const tb = api ? api.TB().filter(mine).sort((a, b) => String(b.dags).localeCompare(String(a.dags))) : [], pn = api ? api.PN().filter(mine) : [], rk = (S?.reikningar || []).filter(r => String(r.vskId || "") === String(c.id) || r.kaupandi?.name === c.name);
    const er = tr0(() => ON("erindi") && window.erindiAPI ? erindiAPI.ER().filter(x => String(x.vskId || "") === String(c.id) || (c.netfang && String(x.fra?.netfang || "").toLowerCase() === String(c.netfang).toLowerCase())).sort((a, b) => String(b.sidast || b.barst || "").localeCompare(String(a.sidast || a.barst || ""))) : []) || [];
    const keys = [["verk", "Verkefni " + vs.length], ...(api ? [["tb", "Tilboð " + tb.length]] : []), ...(api && pn.length ? [["pn", "Pantanir " + pn.length]] : []), ...(ON("reikningar") && tr0(() => can("fjarmal")) ? [["rk", "Reikningar " + rk.length]] : [])   /* aðeins admin sér reikninga */, ...(er.length ? [["er", "Erindi " + er.length]] : []), ["upp", "Tengiliðir"]];   // 2.216.0: erindi viðskiptavinar
    if (!keys.some(k => k[0] === st.ct)) st.ct = "verk";
    // 2.153.2: spjöld viðskiptavinar í útliti yfirlitanna – lyklaspjald (yfk) og listar í spjaldi (ycard/yrow)
    // 30.12.2026: upphæðir á skjá viðskiptavinar aðeins með réttinum fjarmal (admin) – sama regla og í tölvu (ro-vidskiptavinur-ny.js)
    const FJ = !!tr0(() => can("fjarmal"));
    const ti = isoD(today), dI = x => x ? fmtD(String(x).slice(0, 10)) : "", amt = n => FJ ? `<span class="yam">${E(kr(Math.round(n)))}</span>` : "";
    const R2 = (pl, dark, a) => `<span class="vsr">${a != null ? amt(a) : ""}${pill(pl, dark)}</span>`;
    const opV = vs.filter(iGangi), othV = vs.filter(p => !iGangi(p) && !isDone(p)), doneV = vs.filter(p => isDone(p));
    const hrsV = tr0(() => faerslur().filter(e => vs.some(p => p.id === e.verkefniId)).reduce((a, e) => a + (+e.timar || 0), 0)) || 0;
    const rkOk = rk.filter(r => r.stada !== "Ógilt"), rkTot = rkOk.reduce((a, r) => a + (+r.tot || 0), 0), ogr = rkOk.filter(r => r.stada !== "Greitt"), ogrK = ogr.reduce((a, r) => a + (+r.tot || 0), 0), late = ogr.filter(r => daysTo(r.gjalddagi) < 0);
    const m12 = isoD(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())), selt12 = api ? (tr0(() => api.seld()) || []).filter(T => mine(T) && String(T.fra || T.dags) >= m12 && String(T.fra || T.dags).slice(0, 10) <= isoD(today)).reduce((a, T) => a + (tr0(() => api.netOf(T)) || 0), 0) : 0;
    const tbOpen = tb.filter(T => ["Drög", "Sent"].includes(T.stada) || T.bidur), tbOK = tbOpen.reduce((a, T) => a + (tr0(() => api.netOf(T)) || 0), 0);
    const kps = yfk([["Verkefni í gangi", opV.length, "", vs.length ? "af " + vs.length + " alls" : "Engin verkefni", "", "dk"], ["Tímar", H(hrsV), "klst.", "á öllum verkefnum", ""],
      ...(ON("reikningar") && FJ ? [["Reikningsfært", krN(rkTot), "kr.", ogr.length ? (late.length ? `<i class="bad">${E(kr(ogrK))} ógreitt · ${late.length} fram yfir</i>` : E(kr(ogrK)) + " ógreitt") : rkOk.length ? `<i class="ok">Allt greitt</i>` : "Enginn reikningur", ""]] : []),
      // Skjáyfirferð 5.12 A13: sama tala og dálkurinn „Selt 12 mán.“ í listanum, með uppruna – svo „Reikningsfært 0 kr.“ og 1,5 m.kr. í listanum stangist ekki á án skýringar
      ...(api && tr0(() => can("fjarmal")) ? [["Selt 12 mán.", selt12 >= 1e6 ? (selt12 / 1e6).toFixed(1).replace(".", ",") : krN(Math.round(selt12)), selt12 >= 1e6 ? "m.kr." : "kr.", "tilboð og pantanir, án VSK", ""]] : []),
      ...(api ? [["Opin tilboð", tbOpen.length, "", tbOpen.length ? (FJ ? E(kr(Math.round(tbOK))) + " án vsk" : (tbOpen.length === 1 ? "opið tilboð" : "opin tilboð")) : "Ekkert opið", ""]] : [])]);
    const vRow = p => yrow(tapAttr("verk", p.id), p.nr, p.stutt || p.nafn || "", E([svidOf(p).join(", "), p.skiladagur ? "skil " + dI(p.skiladagur) : "", +p.timar ? H(+p.timar) + " klst." : ""].filter(Boolean).join(" · ")), pill(p.stada, !isDone(p) && p.stada === STODUR()[1]?.n));
    const body = st.ct === "verk" ? (vs.length ? ycard(opV.length ? "Í gangi" : "Verkefni", (opV.length ? opV.map(vRow).join("") : "") + (othV.length ? `<div class="ygrp">Fyrirspurnir og afhent · ${othV.length}</div>` + othV.map(vRow).join("") : "") + (doneV.length ? `<div class="ygrp">Lokin · ${doneV.length}</div>` + doneV.map(vRow).join("") : ""), "", opV.length + " í gangi") : "")
      : st.ct === "tb" ? (tb.length ? ycard("Tilboð", tb.map(T => yrow(tapAttr("tb", T.id), T.nr || "", T.heiti || "Tilboð", E([dI(T.fra || T.dags), (T.linur || []).length + " línur"].filter(Boolean).join(" · ")), R2(api.stTxt ? api.stTxt(T) : T.stada, T.stada === "Samþykkt", tr0(() => api.netOf(T)) || 0))).join(""), "", tbOpen.length ? tbOpen.length + " opin" : "") : "")
      : st.ct === "pn" ? (pn.length ? ycard("Pantanir", pn.map(P => yrow(tapAttr("tb", P.id), P.nr || "", P.heiti && P.heiti !== "Pöntun" ? P.heiti : "Pöntun", E([P.fra ? "afhending " + dI(P.fra) : "", P.til && P.til !== P.fra ? "skil " + dI(P.til) : ""].filter(Boolean).join(" · ")), R2(P.stada, P.stada === "Ný", tr0(() => api.netOf(P)) || 0))).join("")) : "")
      : st.ct === "er" ? (er.length ? ycard("Erindi", er.map(x => yrow(tapAttr("er", x.id), dI(x.sidast || x.barst), x.flokkun?.samantekt || x.efni || String(x.texti || "").slice(0, 70) || "Erindi", E([x.flokkun?.tegund, x.fra?.nafn].filter(Boolean).join(" · ")), pill(x.stada, x.stada === "Nýtt"))).join(""), "", er.filter(x => x.stada !== "Lokið").length + " opin") : "")
      : st.ct === "rk" ? (rk.length ? ycard("Reikningar", rk.map(r => { const lt = !["Greitt", "Ógilt"].includes(r.stada) && daysTo(r.gjalddagi) < 0, p = findProj(r.verkefniId || (r.verkefniIds || [])[0]);
          return yrow(tapAttr("reikn", r.id), String(r.nr).padStart(3, "0"), p ? (p.stutt || p.nafn || p.nr) : "Reikningur", (r.dags ? E(dI(r.dags)) : "") + (r.gjalddagi && !["Greitt", "Ógilt"].includes(r.stada) ? ` · <span class="${lt ? "t-red" : ""}">gjalddagi ${E(dI(r.gjalddagi))}</span>` : ""), R2(lt ? "Fram yfir" : r.stada || "", lt, +r.tot || 0)); }).join(""), "", ogr.length ? E(kr(ogrK)) + " ógreitt" : "") : "") : null;
    return { kps, tabs: tabsV(keys.map(([k, l]) => [k, l]), st.ct).replace(/u1vt:/g, "u1ct:"), body: body === null ? null : (body || ycard({ verk: "Verkefni", tb: "Tilboð", pn: "Pantanir", rk: "Reikningar" }[st.ct] || "", `<div class="usub" style="padding:6px 0">${{ verk: "Engin verkefni enn.", tb: "Engin tilboð enn.", pn: "Engar pantanir enn.", rk: "Enginn reikningur enn." }[st.ct] || "Ekkert hér enn."}</div>`)) };
  };

  /* ---------- Yfirlit hluta (Verkefni, Viðskiptavinir, Pantanir, Tilboð, Tímar) og viðskiptavinir eftir sviðum ---------- */
  const SV = ["Leiga", "Sala", "Þjónusta"], SVT = { Leiga: "leiga", Sala: "sala", "Þjónusta": "vinna" }, svH = x => window.svidHeiti ? svidHeiti(x) : x;
  const go = (t, k) => `data-act="u1go:${t}:${E(k || "")}" role="button" tabindex="0"`;
  // 2.69.1: þriðja stak = aðgerð (t.d. "ltilbod:opin") – reiturinn opnar listann síaðan, eins og í Pöntunum
  // 2.113.2: Eyða reikningi (admin) – ekki ef hann er kominn í bókhaldskerfið
  const rkDelB = R => window.can && can("eyda") && R.bokhald?.stada !== "sent" && !R.bokhaldNr ? `<button type="button" class="btn danger" data-act="rkdel:${E(R.id)}">Eyða</button>` : "";
  const kpY = arr => yfk(arr.map(([l, v, a]) => [l, v, "", "", a]));   // 2.152.3: yfirlit nota sama lyklaspjald (yfk)
  const kp4 = arr => `<div class="ukps k4">${arr.map(([l, v, a]) => a ? `<div class="ukp tap" data-act="u1kpf:${a}" role="button" tabindex="0" title="Sýna lista"><small>${E(l)}</small><b>${v}</b></div>` : `<div class="ukp"><small>${E(l)}</small><b>${v}</b></div>`).join("")}</div>`;
  const dcard = (title, rows, more, empty) => `<section class="card ucard uhc"><div class="uhch"><h3>${E(title)}</h3>${more ? `<a href="#" data-act="${String(more).includes(":") ? "u1kpf" : "tab"}:${more}">Sjá allt →</a>` : ""}</div>${rows.length ? rows.slice(0, 6).join("") : `<div class="usub" style="padding:10px 0">${E(empty || "Ekkert hér.")}</div>`}</section>`;
  const drow = (attr, a, b, pl, dark) => `<a class="uhrow" ${attr}><span><b>${a}</b><small>${b || ""}</small></span>${pl ? pill(pl, dark) : ""}</a>`;
  const svCards = (items, tabs, lab) => { const on = SV.filter(x => svidOn(x)); if (on.length < 2) return "";   /* 2.152.3: eitt svið endurtekur bara heildartöluna */ /* 2.113.1: Core – eitt svið, engin sundurliðun */ return `<div class="usvc n${on.length}">${on.map(x => { const it = items(x); return `<section class="card ucard" data-act="tab:${tabs[x]}" role="button" tabindex="0"><small class="m">${E(svH(x))}</small><b class="n">${it.n}</b><span class="usub">${E(it.t)}</span></section>`; }).join("")}</div>`; };   // 2.104.4: n1/n2 – færri svið fylla breiddina
  const tbSum = T => window.salaAPI.netOf(T); // án VSK, eftir afslátt á línum og skjali
  // Svið: tegund línanna + svið sem bætt hefur verið við pöntun (P.svid, 2.56.2)
  const hasTeg = (T, x) => (T.linur || []).some(l => l.teg === SVT[x]) || (!!T.pontun && (T.svid || []).includes(x));
  const mkr = n => (Math.round(n / 1e5) / 10).toLocaleString("de-DE") + " m.kr.";


  // 2.92.1: listi neðst á yfirlitum – allt opið, raðað eftir því sem er næst á dagskrá (seint efst)
  const nextList = (title, items, more) => { // items: [{ attr, when, what, nr, heiti, who, st, dark }]
    const xs = items.slice().sort((a, b) => (a.when ? 0 : 1) - (b.when ? 0 : 1) || String(a.when || "").localeCompare(String(b.when || "")));
    const dl = w => { if (!w) return "–"; const n = daysTo(w); return n === 0 ? "Í dag" : n === 1 ? "Á morgun" : fmtD(w); };
    const body = !xs.length ? `<div class="uempty">Ekkert opið.</div>` : WIDE()
      ? wl("130px 120px 90px minmax(0,1.4fr) minmax(0,1fr) 110px 130px", wcols(["Næst", "", "Nr.", "Heiti", "Viðskiptavinur", "Stofnandi", "Staða"])
        + xs.map(x => wrow(x.attr, [wc(`<b${x.when && daysTo(x.when) < 0 ? ' class="t-red"' : ""}>${E(dl(x.when))}</b>`), wc(E(x.what || "")), wc(E(x.nr || "")), wc(E(x.heiti || ""), "t"), wc(E(x.who || "")), wc(E(x.sf || "")), wc(pill(x.st, x.dark), "r")])).join(""))
      : xs.map(x => `<a class="uhrow" ${x.attr}><span><b>${E((x.nr ? x.nr + " " : "") + (x.heiti || ""))}</b><small>${E([dl(x.when) + (x.what ? " · " + x.what : ""), x.who].filter(Boolean).join(" · "))}</small></span>${pill(x.st, x.dark)}</a>`).join("");
    return `<section class="card ucard uhc unext"><div class="uhch"><h3>${E(title)} <span class="ucnt">${xs.length}</span></h3>${more ? `<a href="#" data-act="tab:${more}">Sjá allt →</a>` : ""}</div>${body}</section>`; };
  U.verkyf = function () {
    const ps = verkefni().filter(p => !isDone(p) && (!window.rlMatch || rlMatch(p))), ti = isoD(today);
    const late = ps.filter(p => p.skiladagur && !isSkilad(p) && p.skiladagur < ti), soon = ps.filter(p => p.skiladagur && !isSkilad(p) && daysTo(p.skiladagur) >= 0 && daysTo(p.skiladagur) <= 7).sort((a, b) => a.skiladagur.localeCompare(b.skiladagur));
    const unb = window.rkUnbilledKr ? ps.reduce((a, p) => a + rkUnbilledKr(p.id), 0) : 0;
    const subs = ps.flatMap(p => (p.undirverk || []).filter(u => u.stada !== "Done" && u.skiladagur).map(u => ({ p, u }))).sort((a, b) => a.u.skiladagur.localeCompare(b.u.skiladagur));
    const st0 = STODUR().filter(x => !x.falin);
    return head("Verkefni", "Yfirlit", nbtn("Verkefni")) + (window.rlBar ? rlBar() : "") + kp4([["Í gangi", ps.filter(iGangi).length, "verk:gangi"], ["Skil næstu 7 daga", soon.length, "verk:skil7"], ["Komið fram yfir", late.length, "verk:seint"], ...(ON("reikningar") ? [["Óreikningsfært", kr(unb), "trk:oreikn"]] : [["Óreikningsfært", kr(unb)]])])
      + svCards(x => { const xs = ps.filter(p => svidOf(p).includes(x)); return { n: xs.length, t: xs.length === 1 ? "verkefni í gangi" : "verkefni í gangi" }; }, { Leiga: "lverk", Sala: "sverk", "Þjónusta": "tverk" })
      + `<div class="udash">${dcard("Skil framundan", [...late, ...soon].map(p => drow(go("verk", "verk:" + p.id), E(p.nr + " " + (p.stutt || "")), E((p.vidskiptavinur || "") + " · " + fmtD(p.skiladagur)), daysTo(p.skiladagur) < 0 ? "Seint" : p.stada, daysTo(p.skiladagur) < 0)), "verk", "Engin skil næstu 7 daga.")}`
      + dcard("Undirverk framundan", subs.map(({ p, u }) => drow(go("verk", "verk:" + p.id), E(u.heiti || u.nr), E(p.nr + " · skil " + fmtD(u.skiladagur)), STL[u.stada] || u.stada, u.stada === "In progress")), "", "Engin opin undirverk.")
      + dcard("Eftir stöðu", st0.map(x => { const n = ps.filter(p => p.stada === x.n).length; return `<div class="ubr"><span>${E(x.n)}</span><div class="ubar"><i style="width:${ps.length ? n / ps.length * 100 : 0}%"></i></div><span>${n}</span></div>`; }), "verk") + `</div>`
      + nextList("Öll verkefni í gangi – næst efst", ps.map(p => { const d10 = x => x ? String(x).slice(0, 10) : "";
        const ev = [[d10(p.skiladagur), "Skil"], [d10(p.vidburdur), "Viðburður"], [d10(p.timabilFra), "Hefst"], [d10(p.timabilTil), "Lýkur"], ...(p.undirverk || []).filter(u => u.stada !== "Done" && u.skiladagur).map(u => [d10(u.skiladagur), "Undirverk"])].filter(x => x[0]);
        const late = ev.filter(x => x[0] < ti && x[1] === "Skil").sort((a, b) => a[0].localeCompare(b[0]))[0], up = ev.filter(x => x[0] >= ti).sort((a, b) => a[0].localeCompare(b[0]))[0], n = late || up;
        return { attr: go("verk", "verk:" + p.id), when: n?.[0] || "", what: n?.[1] || "", nr: p.nr, heiti: p.stutt || p.nafn, who: p.vidskiptavinur || "", sf: (p.starfsmenn || []).map(sk => (STARFS().find(x => x.sk === sk)?.nafn || sk).split(" ")[0]).join(", "), st: late ? "Seint" : p.stada, dark: !!late }; }), "verk");
  };

  const vskSvid = c => { const api = window.salaAPI, out = new Set(), mine = o => vskPar(c, o);
    verkefni().filter(p => String(p.vskId || "") === String(c.id) || p.vidskiptavinur === c.name).forEach(p => svidOf(p).forEach(x => out.add(x)));
    if (api) [...api.TB(), ...api.PN()].filter(mine).forEach(T => SV.forEach(x => { if (hasTeg(T, x)) out.add(x); }));
    return out; };
  window.u1Vsk = { par: vskPar, svid: vskSvid };   // ro-vidskiptavinir-ny.js: sömu reglur, ein útfærsla
  const vskList = (key, x) => function () {
    const all = (S?.vidskiptavinir || []).filter(c => vskSvid(c).has(x)).sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "is"));
    const cnt = c => verkefni().filter(p => p.vskId === c.id && iGangi(p)).length, f = st.vf[key] || "", xs = all.filter(c => SQ() || (f === "opin" ? cnt(c) : true));
    let h = "", last = "";
    xs.forEach(c => { const l = String(c.name || "?").charAt(0).toLocaleUpperCase("is"); if (l !== last) { h += grpH(l); last = l; } const n = cnt(c);
      h += `<div class="urow uv" ${tapAttr("vsk", c.id)}><span class="t">${E(c.name || "")}${c.tengilidur ? `<span class="m"><i class="msep"> · </i>${E(c.tengilidur)}</span>` : ""}</span><span class="m">${n ? n + " verkefni" : ""}</span>${n ? "" : `<span class="r">${pill("Óvirkur")}</span>`}</div>`; }); /* 2.207.0: „Í gangi“ sást á hverri línu – „N verkefni“ segir það sama */
    return lhead("Viðskiptavinir", svH(x), nbtn("Viðskiptavinur")) + `<div class="ulbar">${chips([["", "Allir · " + all.length], ["opin", "Með opin verkefni"]], f, "u1vf:" + key)}</div>`
      + `<div class="ucols uv"><span>Heiti · Tengiliður</span><span>Verkefni</span><span class="r">Staða</span></div>` + (h || `<div class="uempty">Engir viðskiptavinir á þessu sviði.</div>`);
  };
  U.vskl = vskMain("vskl", "Leiga"); U.vsks = vskMain("vsks", "Sala"); U.vskt = vskMain("vskt", "Þjónusta");
  U.vskyf_gamalt = function () {
    const fj = !!tr0(() => can("fjarmal")), api = fj ? window.salaAPI : null;   // velta aðeins fyrir admin
    const L = S?.vidskiptavinir || [], m12 = isoD(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate()));
    const rev = c => api ? api.seld().filter(T => String(T.fra || T.dags) >= m12 && String(T.fra || T.dags).slice(0, 10) <= isoD(today) && vskPar(c, T)).reduce((a, T) => a + tbSum(T), 0) : 0;
    const act = L.filter(c => verkefni().some(p => p.vskId === c.id && iGangi(p))), none = L.filter(c => !vskSvid(c).size);
    const top = L.map(c => ({ c, r: rev(c) })).filter(x => x.r).sort((a, b) => b.r - a.r), tot = top.reduce((a, x) => a + x.r, 0);
    const nyj = L.slice().sort((a, b) => String(b.stofnad || b.id).localeCompare(String(a.stofnad || a.id))).slice(0, 6);
    return head("Viðskiptavinir", "Yfirlit", nbtn("Viðskiptavinur")) + kpY([["Viðskiptavinir", L.length, "vsk:"], ["Með opin verkefni", act.length, "vsk:opin"], ...(fj ? [["Selt 12 mán. án vsk", api ? mkr(tot) : "–", "vsk:vid"]] : []), ["Án viðskipta", none.length, "vsk:anv"]])
      + svCards(x => { const n = L.filter(c => vskSvid(c).has(x)).length; return { n, t: "viðskiptavinir" }; }, { Leiga: "vskl", Sala: "vsks", "Þjónusta": "vskt" })
      + `<div class="udash">${fj ? dcard("Stærstu viðskiptavinir · 12 mán.", top.map(({ c, r }) => drow(go("vskt", "vsk:" + c.id), E(c.name), E(kr(r)), Math.round(r / Math.max(1, tot) * 100) + " %")), "", "Engin samþykkt tilboð síðustu 12 mánuði.") : ""}`
      + dcard("Með opin verkefni", act.map(c => { const n = verkefni().filter(p => p.vskId === c.id && iGangi(p)).length; return drow(go("vskt", "vsk:" + c.id), E(c.name), E(c.tengilidur || ""), n + " verkefni"); }), "", "Enginn með opin verkefni.")
      + dcard("Án viðskipta", none.map(c => drow(go("vsk", "vsk:" + c.id), E(c.name), E(c.tengilidur || ""), "Nýr")), "vsk:anv", "Allir viðskiptavinir eru með verkefni eða tilboð.") + `</div>`;
  };

  U.pnyf = function () {
    const api = window.salaAPI; if (!api) return head("Pantanir", "Yfirlit");
    const all = api.PN().filter(P => !window.rlMatch || rlMatch(P)), ti = isoD(today), ny = all.filter(P => P.stada === "Ný"), stf = all.filter(P => P.stada === "Staðfest"), af = all.filter(P => P.stada === "Afhent" && (!window.pnSkil || pnSkil(P)));
    const late = af.filter(P => (P.til || P.fra) < ti), wk = all.filter(P => ["Ný", "Staðfest"].includes(P.stada) && daysTo(P.fra) >= 0 && daysTo(P.fra) <= 7).sort((a, b) => String(a.fra).localeCompare(String(b.fra)));
    const skil = af.slice().sort((a, b) => String(a.til || a.fra).localeCompare(String(b.til || b.fra)));
    const nm = P => E((P.nr || "") + " " + (P.heiti && P.heiti !== "Pöntun" ? P.heiti : "")), who = P => E(P.vidskiptavinur || P.tengilidur || "");
    return head("Pantanir", "Yfirlit", nbtn("Pöntun")) + (window.rlBar ? rlBar() : "") + yfk([["Nýjar", ny.length, "", ny.length ? "þarf að staðfesta" : "Engar nýjar", "ny", "dk"], ["Staðfestar", stf.length, "", wk.length ? wk.length + " afhending" + (wk.length === 1 ? "" : "ar") + " næstu 7 daga" : "", "stf"], ["Úti / bíða skila", af.length, "", "", "afh"], ["Skil komin fram yfir", late.length, "", late.length ? `<i class="bad">Hafðu samband við leigjendur</i>` : `<i class="ok">Allt á tíma</i>`, "seint"]]).replace(/data-act="u1kpf:/g, 'data-act="u1pnf:')   // 2.152.3: sama lyklaspjald og önnur yfirlit
      + svCards(x => { const xs = all.filter(P => pnOpin(P) && hasTeg(P, x)); return { n: xs.length, t: "opnar pantanir" }; }, { Leiga: "pnl", Sala: "pns", "Þjónusta": "pnt" })
      + (window.vikuTolur ? vikuTolur() : "")   // 2.230.0: G6
      + `<div class="udash">${dcard("Nýjar – þarf að staðfesta", ny.map(P => drow(go("pantanir", "tb:" + P.id), nm(P), who(P) + " · " + E(fmtD(P.fra)), "Ný", true)), "pantanir", "Engar nýjar pantanir.")}`
      + dcard("Afhendingar næstu 7 daga", wk.map(P => drow(go("pantanir", "tb:" + P.id), nm(P), who(P) + " · " + E(fmtD(P.fra)), P.stada)), "pantanir", "Engar afhendingar næstu 7 daga.")
      + dcard("Bíða skila", skil.map(P => drow(go("pantanir", "tb:" + P.id), nm(P), who(P) + " · skil " + E(fmtD(P.til || P.fra)), (P.til || P.fra) < ti ? "Seint" : "Úti", (P.til || P.fra) < ti)), "pantanir", "Ekkert úti.") + `</div>`
      + nextList("Allar opnar pantanir – næst efst", all.filter(pnOpin).map(P => { const ut = P.stada === "Afhent", w = String((ut ? (P.til || P.fra) : P.fra) || "").slice(0, 10);
        return { attr: go("pantanir", "tb:" + P.id), when: w, what: ut ? "Skil" : "Afhending", nr: P.nr, heiti: P.heiti && P.heiti !== "Pöntun" ? P.heiti : "", who: P.vidskiptavinur || P.tengilidur || "", sf: window.tbStofnandi ? tbStofnandi(P) : "", st: ut && w && w < ti ? "Seint" : P.stada, dark: (ut && w && w < ti) || P.stada === "Ný" }; }), "pantanir");
  };

  U.tbyf_gamalt = function () {
    const api = window.salaAPI; if (!api) return head("Tilboð", "Yfirlit");
    const all = api.TB(), open = all.filter(T => ["Drög", "Sent"].includes(T.stada)), d90 = all.filter(T => daysTo(T.dags) >= -90);
    const won = d90.filter(T => T.stada === "Samþykkt"), lost = d90.filter(T => T.stada === "Hafnað"), rate = won.length + lost.length ? Math.round(won.length / (won.length + lost.length) * 100) + " %" : "–";
    const wait = all.filter(T => T.stada === "Sent").sort((a, b) => String(a.sent || a.dags).localeCompare(String(b.sent || b.dags))), drog = all.filter(T => T.stada === "Drög");
    return head("Tilboð", "Yfirlit", nbtn("Tilboð")) + kp4([["Opin tilboð", open.length + " · " + mkr(open.reduce((a, T) => a + tbSum(T), 0)), "ltilbod:opin"], ["Samþykkt 90 daga", won.length + " · " + mkr(won.reduce((a, T) => a + tbSum(T), 0)), "ltilbod:samth"], ["Hlutfall samþykkt", rate, "ltilbod:samth"], ["Bíða svars > 7 daga", wait.filter(T => daysTo(T.sent || T.dags) <= -7).length, "ltilbod:opin"]])
      + svCards(x => { const xs = open.filter(T => hasTeg(T, x)); return { n: xs.length, t: "opin tilboð · " + mkr(xs.reduce((a, T) => a + tbSum(T), 0)) }; }, { Leiga: "tbl", Sala: "tbs", "Þjónusta": "tbt" })
      // 2.135.0: ferillinn í þremur dálkum – Drög · Sent · Samþykkt/Hafnað (90 dagar)
      + (() => { const pn = T => (api.PN() || []).find(P => P.tilbodId === T.id), pr = T => T.verkefniId && findProj(T.verkefniId);
        const card = (T, o = {}) => { const sd = daysTo(T.sent || T.dags), gamalt = T.stada === "Sent" && !T.bidur && sd <= -7, P = pn(T), V = pr(T);
          const top = T.bidur ? `<span class="tfs ok">${E((T.bidur.nafn || "Viðskiptavinur") + " samþykkti")}</span>` : gamalt ? `<span class="tfs warn">Ósvarað í ${-sd} daga</span>` : T.stada === "Hafnað" ? `<span class="tfs no">Hafnað</span>` : T.stada === "Samþykkt" ? `<span class="tfs ok">Samþykkt</span>` : "";
          const nedst = T.stada === "Samþykkt" ? (P ? "→ pöntun " + E(P.nr || "") : V ? "→ verkefni " + E(V.nr || "") : "") : T.stada === "Hafnað" ? E(T.vidskHafnad?.athugasemd ? "Ástæða: " + T.vidskHafnad.athugasemd : "") : T.stada === "Sent" ? "sent " + E(fmtD(T.sent || T.dags)) : V ? "verkefni " + E(V.nr || "") : "";
          return `<a class="tfc${gamalt ? " warn" : ""}${T.bidur ? " bid" : ""}" ${go("ltilbod", "tb:" + T.id)}>${top}<small>${E((T.nr || "") + " · " + (T.vidskiptavinur || T.tengilidur || ""))}</small><b>${E(T.heiti || "Tilboð")}</b><span class="tfm">${E(kr(tbSum(T)))}${nedst ? " · " + nedst : ""}</span>${T.bidur ? `<span class="btn primary tfa">Skoða og staðfesta</span>` : ""}</a>`; };
        const col = (t, xs, empty, sam) => `<section class="tfcol"><div class="tfh"><b>${E(t)}</b><span>${sam != null ? E(sam) : xs.length + (xs.length ? " · " + E(mkr(xs.reduce((a, T) => a + tbSum(T), 0))) : "")}</span></div>${xs.length ? xs.map(T => card(T)).join("") : `<div class="tfe">${E(empty)}</div>`}</section>`;
        // Skjáyfirferð 5.12 A15: upphæð dálksins er aðeins samþykkt (eins og lykiltalan „Samþykkt 90 daga“) – hafnað er talið sér, ekki lagt við
        const lokid = [...won, ...lost].sort((a, b) => String(b.samthykkt?.dags || b.dags).localeCompare(String(a.samthykkt?.dags || a.dags)));
        return `<div class="tfgrid">${col("Drög", drog.sort((a, b) => String(b.dags).localeCompare(String(a.dags))), "Engin drög.")}${col("Sent – bíður svars", [...wait.filter(T => T.bidur), ...wait.filter(T => !T.bidur)], "Ekkert bíður svars.")}${col("Samþykkt / Hafnað · 90 dagar", lokid, "Ekkert síðustu 90 daga.", lokid.length ? [won.length ? won.length + " samþykkt · " + mkr(won.reduce((a, T) => a + tbSum(T), 0)) : "", lost.length ? lost.length + " hafnað" : ""].filter(Boolean).join(" · ") : null)}</div>`; })();
  };

  // 2.104.0: Yfirlit og listi eru aðskildir flipar (hausflipar.js) – yfirlitin eru aftur sér síður
  U.vskyf = () => U.vskyf_gamalt(); U.tbyf = () => U.tbyf_gamalt();
  U.rkyf = function () {
    const R = (S?.reikningar || []).filter(r => r.stada !== "Ógilt"), og = R.filter(r => r.stada !== "Greitt"), late = og.filter(r => r.gjalddagi && daysTo(r.gjalddagi) < 0);
    const d30 = R.filter(r => r.stada === "Greitt" && daysTo(r.greitt?.dags || r.dags) >= -30);
    const ub = window.rkUnbilledKr ? verkefni().map(p => { const u = rkUnbilled(p.id); return { p, h: sumT(u.es), kr: rkUnbilledKr(p.id) }; }).filter(x => x.h >= 0.5 || x.kr > 0).sort((a, b) => b.kr - a.kr) : [];
    const OI = window.rkOinnheimt ? rkOinnheimt() : { ub: 0, h: 0, gs: [], pn: [] };   // 2.150.2: ein skilgreining á óreikningsfærðu
    const PO = window.rkOrders ? rkOrders() : [], pnN = P => { try { return salaAPI.totals(P).net; } catch (e) { return 0; } };
    const sum = xs => xs.reduce((a, r) => a + (+r.tot || 0), 0), ubK = ub.reduce((a, x) => a + x.kr, 0) + PO.reduce((a, P) => a + pnN(P), 0);
    return head("Reikningar", "Yfirlit", nbtn("Reikningur").replace(/data-act="fabnew[^"]*"/, 'data-act="rknew:"'))
      + kp4([["Óreikningsfært", mkr(ubK), "trk:oreikn"], ["Ógreitt", og.length + " · " + mkr(sum(og)), "trk:ogr"], ["Fram yfir gjalddaga", late.length + (late.length ? " · " + mkr(sum(late)) : ""), "trk:ogr"], ["Greitt 30 daga", mkr(sum(d30)), "trk:gr"]])
      + `<div class="udash">${dcard("Óreikningsfært eftir verkefnum", ub.map(x => drow(tapAttr("verk", x.p.id), E((x.p.nr || "") + " " + (x.p.stutt || "")), E(H(x.h) + " klst. · " + (x.p.vidskiptavinur || "")), kr(x.kr))), "trk", "Allt reikningsfært.")}`
      + dcard("Ógreiddir reikningar", og.sort((a, b) => String(a.gjalddagi || "").localeCompare(String(b.gjalddagi || ""))).map(r => drow(tapAttr("reikn", r.id), E(String(r.nr).padStart(3, "0") + " " + (r.kaupandi?.name || "")), E(r.gjalddagi ? "gjalddagi " + fmtD(r.gjalddagi) : ""), kr(r.tot), r.gjalddagi && daysTo(r.gjalddagi) < 0)), "trk", "Engir ógreiddir reikningar.")
      + dcard("Pantanir án reiknings", PO.map(P => drow(`data-act="rkpn:${E(P.id)}" role="button" tabindex="0"`, E((P.nr || "") + " " + (P.heiti && P.heiti !== "Pöntun" ? P.heiti : "")), E(P.vidskiptavinur || ""), kr(pnN(P)))), "trk", "Engar afhentar pantanir bíða reiknings.")
      + veltaSvid(R) + `</div>` + (window.snjPulseHTML ? `<div class="rkpuls">${snjPulseHTML()}</div>` : "");
  };
  /* 2.125.0: Velta (án VSK) á árinu eftir sviði og undirflokki – lína reiknings fer á svið eftir tegund (vinna → Þjónusta, leiga, sala),
     undirflokkur úr pöntun eða verkefni reikningsins. Útlagður kostnaður telst ekki til veltu. */
  function veltaSvid(R) {
    const y = String(today.getFullYear()), SV = { vinna: "Þjónusta", leiga: "Leiga", sala: "Sala", auka: "Aukagjöld" }, by = {}, RLn = window.RL ? RL() : [];
    const subOf = r => { const P = (r.pontunIds || []).map(id => (window.salaAPI ? salaAPI.PN() : []).find(x => x.id === id)).find(Boolean); const p = findProj(r.verkefniId || (r.verkefniIds || [])[0]);
      const k = (P && window.rlOf && rlOf(P)) || (p && window.rlOf && rlOf(p)) || ""; return RLn.find(x => x.id === k)?.heiti || ""; };
    /* 2.151.0: lína án flokks (eldri eða handskráðir reikningar) fær svið úr pöntun reikningsins (tegund línunnar þar) eða einingu (dagar → leiga, klst. → þjónusta) */
    const flOf = (r, l) => { if (l.flokkur) return l.flokkur; const ly = String(l.lysing || "").toLowerCase();
      for (const id of r.pontunIds || []) { const P = (window.salaAPI ? salaAPI.PN() : []).find(x => x.id === id); const m = (P?.linur || []).find(x => x.heiti && ly.includes(String(x.heiti).toLowerCase())); if (m?.teg) return m.teg; }
      const e = String(l.eining || "").toLowerCase(); return /dag/.test(e) ? "leiga" : /klst/.test(e) ? "vinna" : ""; };
    R.filter(r => String(r.dags || "").startsWith(y)).forEach(r => { const sub = subOf(r);
      (r.linur || []).filter(l => !l.haus && l.flokkur !== "kostn").forEach(l => { const sv = SV[flOf(r, l)] || "Þjónusta", a = l.upph ?? Math.round((+l.magn || 0) * (+l.verd || 0)); if (!a) return;
        const o = by[sv] = by[sv] || { t: 0, s: {} }; o.t += a; if (sub) o.s[sub] = (o.s[sub] || 0) + a; }); });
    const keys = Object.keys(by).sort((a, b) => by[b].t - by[a].t), tot = keys.reduce((s, k) => s + by[k].t, 0);
    const bar = (l, v, sub) => `<div class="ubr"${sub ? ' style="padding-left:14px"' : ""}><span>${E(l)}</span><div class="ubar"><i style="width:${tot ? Math.max(2, v / tot * 100) : 0}%"></i></div><span>${E(kr(v))}</span></div>`;
    return dcard("Reikningsfært " + y + " eftir sviði" + (RLn.length ? " og undirflokki" : ""), keys.flatMap(k => [bar(window.svidHeiti ? svidHeiti(k) : k, by[k].t), ...Object.entries(by[k].s).sort((a, b) => b[1] - a[1]).map(([s, v]) => bar(s, v, 1))]), "trk", "Enginn reikningur á árinu.");
  }
  U.timyf = function () {
    const a = mondayOf(today), fs = fsS(), wk = fs.filter(e => d(e.date) >= a), g = goal();
    const staff = STARFS().filter(x => fs.some(e => e.starfsmadur === x.sk));
    const me = wk.filter(e => (e.starfsmadur || ME()) === ME()).reduce((s, e) => s + (+e.timar || 0), 0), team = wk.reduce((s, e) => s + (+e.timar || 0), 0);
    const m0 = new Date(today.getFullYear(), today.getMonth(), 1), mo = fs.filter(e => d(e.date) >= m0);
    const by = {}; mo.forEach(e => { const p = findProj(e.verkefniId), k = p ? svidOf(p)[0] : "Án verkefnis"; by[k] = (by[k] || 0) + (+e.timar || 0); });
    const moT = Object.values(by).reduce((s, x) => s + x, 0), unb = window.rkUnbilled ? verkefni().reduce((s, p) => s + sumT(rkUnbilled(p.id).es), 0) : 0;
    return head("Tímaskráning", "Yfirlit", btn("Opna vikuna", "tab:timar", "primary")) + kp4([["Þín vika", H(me) + " af " + H(g) + " klst."], ["Teymið í viku", H(team) + " klst."], ["Þessi mánuður", H(moT) + " klst."], ["Óreikningsfært", H(unb) + " klst."]])
      + `<div class="udash">${dcard("Vikan hjá teyminu", staff.map(x => { const h = wk.filter(e => e.starfsmadur === x.sk).reduce((s, e) => s + (+e.timar || 0), 0); return `<div class="ubr"><span>${E(x.nafn || x.sk)}</span><div class="ubar"><i style="width:${Math.min(100, h / g * 100)}%"></i></div><span>${H(h)} klst.</span></div>`; }), "tskyr", "Engir tímar skráðir.")}`
      + dcard("Hvert fer tíminn · " + MNs[today.getMonth()], [...SV, "Án verkefnis"].filter(k => by[k]).map(k => `<div class="ubr"><span>${E(k === "Án verkefnis" ? k : svH(k))}</span><div class="ubar"><i style="width:${moT ? by[k] / moT * 100 : 0}%"></i></div><span>${Math.round(moT ? by[k] / moT * 100 : 0)} %</span></div>`), "tskyr", "Engir tímar í mánuðinum.") + `</div>`;
  };

  /* ---------- 2.149.0: Yfirlit reikninga, verkefna, tíma og tilboða (skissa „Yfirlit – skissur“, 14.11) ----------
     Eitt form alls staðar: fjórar lykiltölur (.yfk – full upphæð í kr., fjöldi í undirlínu, eitt grafítspjald), svo það sem þarf að gera og loks þróun.
     Opnast fyrst í hlutanum (app-grunnur.js applyEin). Eigin klasar (.yfk/.yfkp) svo fagun.js setji ekki tákn í hornið. */
  const krN = n => Math.round(+n || 0).toLocaleString("de-DE");
  const yU = (v, u) => `${v}${u ? `<u>${E(u)}</u>` : ""}`;
  // [merki, gildi (html), eining, undirlína (html), aðgerð (u1kpf), klasi ("dk" = grafít)]
  const yfk = arr => `<div class="yfk">${arr.map(([l, v, u, s, a, c]) => `<div class="yfkp${c ? " " + c : ""}${a ? " tap" : ""}"${a ? ` data-act="u1kpf:${a}" role="button" tabindex="0" title="Sýna lista"` : ""}><small>${E(l)}</small><b>${yU(v, u)}</b>${s ? `<span>${s}</span>` : ""}</div>`).join("")}</div>`;
  const yrow = (attr, nr, t, sub, right) => `<a class="uhrow yrow" ${attr}><span><b>${nr ? `<em>${E(nr)}</em>` : ""}${E(t)}</b><small>${sub || ""}</small></span>${right || ""}</a>`;
  const yam = n => `<span class="yam">${E(kr(n))}</span>`;
  const ycard = (title, body, more, extra = "", cls = "") => `<section class="card ucard uhc ycard${cls ? " " + cls : ""}"><div class="uhch"><h3>${E(title)}</h3>${extra ? `<span class="yn">${extra}</span>` : ""}${more ? `<a href="#" data-act="${String(more).includes(":") ? "u1kpf" : "tab"}:${more}">Sjá allt →</a>` : ""}</div>${body}</section>`;
  const yempty = t => `<div class="usub" style="padding:10px 0">${E(t)}</div>`;
  const ybars = rows => `<div class="ybars">${rows.map(([l, v, max, right, o = {}]) => `<div class="ybr${o.sub ? " sub" : ""}"${o.title ? ` title="${E(o.title)}"` : ""}><span>${E(l)}</span><div class="ybt"><i class="${o.c || ""}" style="width:${max ? Math.max(v > 0 ? 2 : 0, Math.min(100, v / max * 100)) : 0}%"></i>${o.goal ? `<s style="left:${Math.min(100, o.goal)}%"></s>` : ""}</div><span>${right}</span></div>`).join("")}</div>`;
  const ycols = (cols, n) => { const mx = Math.max(1, ...cols.map(c => c.v)); return `<div class="ycols" style="--n:${n || cols.length}">${cols.map(c => `<div title="${E(c.t || "")}"><i class="${c.c || ""}" style="height:${c.c === "fut" ? 3 : Math.max(c.v > 0 ? 3 : 0, c.v / mx * 100)}%"></i><span>${E(c.l)}</span></div>`).join("")}</div>`; };
  const dgr = w => { const n = daysTo(w); return n === 0 ? "í dag" : n > 0 ? "eftir " + n + (n === 1 ? " dag" : " daga") : -n + (n === -1 ? " degi" : " dögum") + " of seint"; };
  const wd = w => { const x = d(w); return x ? ["sun", "mán", "þri", "mið", "fim", "fös", "lau"][x.getDay()] + " " + fmtD(w) : ""; };
  const lineSum = (r, y) => (r.linur || []).filter(l => !l.haus && l.flokkur !== "kostn").reduce((a, l) => a + (l.upph ?? Math.round((+l.magn || 0) * (+l.verd || 0))), 0);

  /* 2.160.0: VSK af greiddum reikningum – eftir VSK-tímabilum (tveir mánuðir) ársins, raðað eftir greiðsludegi.
     r.greitt er greiðsludagur (strengur) – eldri gögn geta haft { dags }. VSK eftir þrepum úr r.vskSund, annars r.vsk/r.vskP. */
  const pdOf = r => String((typeof r.greitt === "string" ? r.greitt : r.greitt?.dags) || r.bokhald?.greidsla?.greitt || r.dags || "").slice(0, 10);
  const vskOf = r => r.vskSund?.length ? r.vskSund.filter(x => x.net || x.vsk) : [{ p: r.vskP, vsk: +r.vsk || 0 }];
  function vskGreitt(R) {
    const y = today.getFullYear(), ys = String(y), cur = Math.floor(today.getMonth() / 2), P = [...Array(6)].map(() => ({ n: 0, vsk: 0, tot: 0, th: {} }));
    R.filter(r => r.stada === "Greitt" && pdOf(r).startsWith(ys)).forEach(r => { const i = Math.floor((+pdOf(r).slice(5, 7) - 1) / 2); if (!(i >= 0 && i < 6)) return; const o = P[i];
      o.n++; o.tot += +r.tot || 0; vskOf(r).forEach(x => { const v = +x.vsk || 0; o.vsk += v; const k = String(+x.p || 0); o.th[k] = (o.th[k] || 0) + v; }); });
    const T = P.reduce((a, o) => a + o.vsk, 0), TT = P.reduce((a, o) => a + o.tot, 0), th = {}; P.forEach(o => Object.entries(o.th).forEach(([k, v]) => th[k] = (th[k] || 0) + v));
    const thK = Object.keys(th).filter(k => +k > 0 && th[k]).sort((a, b) => b - a);
    const tiles = P.map((o, i) => { const fut = i > cur, lab = MNs[i * 2] + "–" + MNs[i * 2 + 1];
      const sub = fut ? "ekki hafið" : o.n ? `af ${E(kr(o.tot))} · ${o.n} ${o.n === 1 ? "reikningur" : "reikningar"}${thK.length > 1 ? "<br>" + thK.filter(k => o.th[k]).map(k => E(k + " %: " + kr(o.th[k]))).join(" · ") : ""}` : "ekkert greitt";
      return `<div class="yvskp${i === cur ? " cur" : ""}${fut ? " fut" : ""}" title="${E("VSK-tímabil " + lab + " " + ys)}"><small>${E(lab)}</small><b>${fut ? "–" : yU(krN(o.vsk), "kr.")}</b><span>${sub}</span></div>`; }).join("");
    const sumH = T ? `Samtals á árinu <b>${E(kr(T))}</b> í VSK af ${E(kr(TT))} greiddum${thK.length > 1 ? " (" + thK.map(k => E(k + " %: " + kr(th[k]))).join(" · ") + ")" : ""}. ` : "";
    return ycard("VSK af greiddum reikningum " + ys, `<div class="yvsk">${tiles}</div><div class="usub" style="padding:12px 0 0">${sumH}Eftir greiðsludegi og VSK-tímabilum (tveir mánuðir). Ógildir reikningar eru ekki með.</div>`, "trk:gr");
  }

  /* Yfirlit reikninga */
  U.rkyf = function () {
    const R = (S?.reikningar || []).filter(r => r.stada !== "Ógilt"), og = R.filter(r => r.stada !== "Greitt"), late = og.filter(r => r.gjalddagi && daysTo(r.gjalddagi) < 0);
    const d30 = R.filter(r => r.stada === "Greitt" && daysTo(pdOf(r)) >= -30);
    const ub = window.rkUnbilledKr ? verkefni().map(p => { const u = rkUnbilled(p.id); return { p, h: sumT(u.es), kr: rkUnbilledKr(p.id) }; }).filter(x => x.h >= 0.5 || x.kr > 0).sort((a, b) => b.kr - a.kr) : [];
    const OI = window.rkOinnheimt ? rkOinnheimt() : { ub: 0, h: 0, gs: [], pn: [] };   // 2.150.2: ein skilgreining á óreikningsfærðu
    const PO = window.rkOrders ? rkOrders() : [], pnN = P => { try { return salaAPI.totals(P).net; } catch (e) { return 0; } };
    const sum = xs => xs.reduce((a, r) => a + (+r.tot || 0), 0), ubK = ub.reduce((a, x) => a + x.kr, 0) + PO.reduce((a, P) => a + pnN(P), 0), ubH = ub.reduce((a, x) => a + x.h, 0);
    const ogs = og.slice().sort((a, b) => String(a.gjalddagi || "9").localeCompare(String(b.gjalddagi || "9")));
    const nxt = ogs.find(r => r.gjalddagi && daysTo(r.gjalddagi) >= 0);
    const dTo = (a, b) => { const x = d(a), y = d(b); return x && y ? Math.round((y - x) / 864e5) : null; }, pd = d30.map(r => dTo(r.dags, pdOf(r))).filter(x => x != null && x >= 0);
    const n = (k, a, b) => k + " " + (k === 1 ? a : b);
    const kps = yfk([
      ["Óreikningsfært", krN(OI.ub), "kr. án VSK", OI.ub > 0 ? E([OI.gs.length ? n(OI.gs.length, "verkefni", "verkefni") + " · " + H(OI.h) + " klst." : "", OI.pn.length ? n(OI.pn.length, "pöntun", "pantanir") : ""].filter(Boolean).join(" · ")) : "Allt reikningsfært", "trk:oreikn"],
      ["Ógreitt", krN(sum(og)), "kr. með VSK", og.length ? E(n(og.length, "reikningur", "reikningar")) + (nxt ? " · næsti gjalddagi " + E(fmtD(nxt.gjalddagi)) : "") : "Allt greitt", "trk:ogr", "dk"],
      ["Fram yfir gjalddaga", krN(sum(late)), "kr. með VSK", late.length ? `<i class="bad">${E(n(late.length, "reikningur", "reikningar"))} · elsti ${E(dgr(late.map(r => r.gjalddagi).sort()[0]))}</i>` : `<i class="ok">Allt á tíma</i>`, "trk:ogr"],
      /* 2.151.0: án Payday-tengingar og án greiðslna segir 0 kr. ekkert – þá er sagt hvernig greiðslur sjást */
      !d30.length && S?.stillingar?.reikn?.bokhald !== "payday" ? ["Greitt síðustu 30 daga", "–", "", `<a href="#" data-act="fsk:opna:fyrir">Tengdu Payday</a> til að sjá greiðslur`, ""] :
      ["Greitt síðustu 30 daga", krN(sum(d30)), "kr.", d30.length ? E(n(d30.length, "reikningur", "reikningar")) + " · þar af VSK " + E(kr(d30.reduce((a, r) => a + vskOf(r).reduce((b, x) => b + (+x.vsk || 0), 0), 0))) + (pd.length ? ` · <i class="bl">að meðaltali ${Math.round(pd.reduce((a, x) => a + x, 0) / pd.length)} dagar að greiðast</i>` : "") : "Ekkert greitt", "trk:gr"]]);
    // Ógreiddir eftir gjalddaga
    let ogH = "", lastG = null, shown = 0;
    ogs.slice(0, 6).forEach(r => { const g = r.gjalddagi || ""; if (g !== lastG) { lastG = g; ogH += `<div class="ygrp${g && daysTo(g) < 0 ? " bad" : ""}">${g ? "Gjalddagi " + E(fmtD(g)) + " · " + E(dgr(g)) : "Án gjalddaga"}</div>`; }
      shown++; ogH += yrow(tapAttr("reikn", r.id), String(r.nr || "").padStart(3, "0"), r.kaupandi?.name || "", r.sent ? "sendur " + E(fmtD(r.sent)) : r.dags ? "dags. " + E(fmtD(r.dags)) : "", yam(r.tot)); });
    if (og.length > shown) ogH += `<a class="uhrow yrow" data-act="u1kpf:trk:ogr" role="button" tabindex="0"><span><b><em>+${og.length - shown}</em>fleiri</b><small>${E(kr(sum(ogs.slice(shown))))} samtals</small></span></a>`;
    // Skulda mest
    const by = {}; og.forEach(r => { const k = r.kaupandi?.name || "Óþekktur"; (by[k] = by[k] || { n: 0, t: 0 }); by[k].n++; by[k].t += +r.tot || 0; });
    const skuld = Object.entries(by).sort((a, b) => b[1].t - a[1].t).slice(0, 4);
    // Velta eftir mánuðum (án VSK, kostnaður ekki með)
    const y = String(today.getFullYear()), mo = Array(12).fill(0); R.filter(r => String(r.dags || "").startsWith(y)).forEach(r => { const m = +String(r.dags).slice(5, 7) - 1; if (m >= 0) mo[m] += lineSum(r); });
    const tm = today.getMonth(), tot = mo.reduce((a, x) => a + x, 0);
    const col = ycard("Reikningsfært " + y + " eftir mánuðum", ycols(mo.map((v, i) => ({ v, l: MNs[i], t: MNs[i] + ": " + kr(v), c: i === tm ? "cur" : i > tm ? "fut" : "" }))), "", "án VSK · samtals " + E(kr(tot)));
    return head("Reikningar", "Yfirlit reikninga", nbtn("Reikningur").replace(/data-act="fabnew[^"]*"/, 'data-act="rknew:"')) + kps
      + `<div class="udash ydash">` + ycard("Tilbúið í reikning", ub.length ? ub.slice(0, 6).map(x => yrow(tapAttr("verk", x.p.id), x.p.nr, x.p.stutt || x.p.nafn || "", E((x.p.vidskiptavinur || "") + " · " + H(x.h) + " klst."), yam(x.kr))).join("") : yempty("Allt reikningsfært."), "trk:oreikn")
      + ycard("Ógreiddir reikningar", ogH || yempty("Engir ógreiddir reikningar."), "trk:ogr")
      + ycard("Pantanir án reiknings", (PO.length ? PO.slice(0, 4).map(P => yrow(`data-act="rkpn:${E(P.id)}" role="button" tabindex="0"`, P.nr, P.heiti && P.heiti !== "Pöntun" ? P.heiti : "", E(P.vidskiptavinur || ""), yam(pnN(P)))).join("") : yempty("Engar afhentar pantanir bíða reiknings."))
        + (skuld.length ? `<div class="uhch ysub"><h3>Skulda mest</h3></div>` + skuld.map(([k, o]) => yrow(`data-act="u1kpf:trk:ogr" role="button" tabindex="0"`, "", k, E(n(o.n, "reikningur", "reikningar")), yam(o.t))).join("") : ""), PO.length ? "trk" : "")
      + `</div><div class="udash ydash y21">` + col + veltaSvid(R) + `</div><div class="udash ydash y1">` + vskGreitt(R) + `</div>`;
  };

  /* Yfirlit verkefna */
  U.verkyf = function () {
    const ps = verkefni().filter(p => !isDone(p) && (!window.rlMatch || rlMatch(p))), ti = isoD(today);
    const late = ps.filter(p => p.skiladagur && !isSkilad(p) && p.skiladagur < ti).sort((a, b) => a.skiladagur.localeCompare(b.skiladagur)), soon = ps.filter(p => p.skiladagur && !isSkilad(p) && daysTo(p.skiladagur) >= 0 && daysTo(p.skiladagur) <= 7).sort((a, b) => a.skiladagur.localeCompare(b.skiladagur));
    const up14 = ps.filter(p => p.skiladagur && !isSkilad(p) && daysTo(p.skiladagur) >= 0 && daysTo(p.skiladagur) <= 14).sort((a, b) => a.skiladagur.localeCompare(b.skiladagur));
    const hBy = {}; faerslur().forEach(e => { if (e.verkefniId) hBy[e.verkefniId] = (hBy[e.verkefniId] || 0) + (+e.timar || 0); });
    const bud = ps.filter(p => +p.aklst > 0).map(p => ({ p, h: hBy[p.id] || 0, a: +p.aklst })).map(x => ({ ...x, r: x.h / x.a })).sort((a, b) => b.r - a.r), over = bud.filter(x => x.r >= 0.8);
    const subs = ps.flatMap(p => (p.undirverk || []).filter(u => u.stada !== "Done" && u.skiladagur && daysTo(u.skiladagur) <= 14).map(u => ({ p, u }))).sort((a, b) => a.u.skiladagur.localeCompare(b.u.skiladagur));
    const st0 = STODUR().filter(x => !x.falin && !x.lokid), cnt = s => ps.filter(p => p.stada === s).length;
    const lokSd = p => (p.saga || []).filter(s => s.k === "st").map(s => String(s.d || "").slice(0, 10)).sort().pop() || "";
    const done = verkefni().filter(p => isDone(p) && (!window.rlMatch || rlMatch(p))).map(p => ({ p, sd: lokSd(p) })).filter(x => x.sd && daysTo(x.sd) >= -30).sort((a, b) => b.sd.localeCompare(a.sd));
    const nm = p => p.stutt || p.nafn || "", sfn = p => (p.starfsmenn || []).map(sk => (STARFS().find(x => x.sk === sk)?.nafn || sk).split(" ")[0]).join(", ");
    const bi = ["Í bið", "Í yfirferð"].map(s => cnt(s) ? cnt(s) + " " + s.toLowerCase() : "").filter(Boolean).join(" · ");
    const kps = yfk([
      ["Í gangi", ps.filter(iGangi).length, "", E(bi || "í vinnslu og í bið"), "verk:gangi", "dk"],
      ["Skil næstu 7 daga", soon.length, "", soon[0] ? "næst: " + E(nm(soon[0]) + ", " + wd(soon[0].skiladagur)) : "Engin skil framundan", "verk:skil7"],
      ["Komið fram yfir skil", late.length, "", late[0] ? `<i class="bad">${E(nm(late[0]) + " · " + dgr(late[0].skiladagur))}</i>` : `<i class="ok">Ekkert komið fram yfir skiladag</i>`, "verk:seint"],   // 2.150.1: „Allt á áætlun“ stangaðist á við Yfir 80 % af áætlun
      ["Yfir 80 % af áætlun", over.length, "", over[0] ? `<i class="warn">${E(nm(over[0].p) + " " + Math.round(over[0].r * 100) + " %")}</i>` : bud.length ? "Öll innan áætlunar" : "Engin verkefni með áætlun"]]);
    return head("Verkefni", "Yfirlit verkefna", nbtn("Verkefni")) + (window.rlBar ? rlBar() : "") + kps
      + `<div class="udash ydash">` + ycard("Skil framundan", [...late, ...up14].length ? [...late, ...up14].slice(0, 6).map(p => yrow(go("verk", "verk:" + p.id), p.nr, nm(p), E((p.vidskiptavinur || "") + " · " + wd(p.skiladagur)), pill(daysTo(p.skiladagur) < 0 ? "Seint" : p.stada, daysTo(p.skiladagur) < 0))).join("") : yempty("Engin skil næstu 14 daga."), "verk:skil7")
      + ycard("Áætlun og notkun", bud.length ? ybars(bud.slice(0, 6).map(x => [x.p.nr + " " + nm(x.p), x.h, x.a, H(x.h) + " / " + H(x.a), { c: x.r >= 1 ? "bad" : x.r >= 0.8 ? "warn" : "", title: Math.round(x.r * 100) + " % af áætlun" }])) : yempty("Engin verkefni í gangi með áætlun (klst.)."), "", "klst. af áætlun")
      + ycard("Eftir stöðu", ybars(st0.map(x => [x.n, cnt(x.n), ps.length, String(cnt(x.n)), { c: x.n === "Í vinnslu" ? "g" : "" }])), "verk") + `</div>`
      + `<div class="udash ydash y11">` + ycard("Undirverk næstu 14 daga", subs.length ? subs.slice(0, 6).map(({ p, u }) => yrow(go("verk", "verk:" + p.id), "", u.heiti || u.nr || "", E([p.nr, (u.starfsmadur && (STARFS().find(x => x.sk === u.starfsmadur)?.nafn || u.starfsmadur).split(" ")[0]) || sfn(p), wd(u.skiladagur)].filter(Boolean).join(" · ")), pill(daysTo(u.skiladagur) < 0 ? "Seint" : STL[u.stada] || u.stada, daysTo(u.skiladagur) < 0))).join("") : yempty("Engin opin undirverk með skiladag næstu 14 daga."), "")
      + ycard("Nýlega lokið", done.length ? done.slice(0, 5).map(({ p, sd }) => yrow(go("verk", "verk:" + p.id), p.nr, nm(p), E((p.vidskiptavinur || "") + " · " + fmtD(sd) + (hBy[p.id] ? " · " + H(hBy[p.id]) + " klst." : "")), pill(p.stada))).join("") : yempty("Ekkert verkefni lokið síðustu 30 daga."), "", "30 dagar") + `</div>`;
  };

  /* Yfirlit tíma */
  U.timyf = function () {
    const a = mondayOf(today), fs = fsS(), wk = fs.filter(e => d(e.date) >= a), g = goal(), fin = window.can ? can("fjarmal") : true;
    const staff = STARFS().filter(x => fs.some(e => e.starfsmadur === x.sk)), hs = xs => xs.reduce((s, e) => s + (+e.timar || 0), 0);
    const mine = e => (e.starfsmadur || ME()) === ME(), me = hs(wk.filter(mine)), team = hs(wk), bill = hs(wk.filter(e => e.verkefniId || e.rukka));
    const m0 = new Date(today.getFullYear(), today.getMonth(), 1), mo = fs.filter(e => d(e.date) >= m0), moT = hs(mo);
    const p0 = new Date(today.getFullYear(), today.getMonth() - 1, 1), p1 = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate() + 1), prT = hs(fs.filter(e => { const x = d(e.date); return x >= p0 && x < p1 && x < m0; }));
    const by = {}; mo.forEach(e => { const p = findProj(String(e.verkefniId || "")), k = p ? svidOf(p)[0] : "Án verkefnis"; by[k] = (by[k] || 0) + (+e.timar || 0); });
    const pBy = {}; mo.forEach(e => { const k = e.verkefniId ? "p:" + e.verkefniId : e.rukka && e.vskId ? "v:" + e.vskId : "x"; pBy[k] = (pBy[k] || 0) + (+e.timar || 0); });
    const top = Object.entries(pBy).sort((x, y) => y[1] - x[1]).slice(0, 5);
    // 5.12.2026: „ekkert skráð á sama tíma í …“ í stað „fyrsti mánuðurinn með tímum“ (var ósatt); óreikningsfært: tímar og pantanir aðskilin
    const OI = window.rkOinnheimt ? rkOinnheimt() : { h: 0, ub: 0, pn: [] }, unbE = OI.h, unbK = OI.ub;   // 2.150.2: sama óreikningsfært og í Reikningum (tímar + kostnaður + pantanir, án VSK)
    const days = [...Array(7)].map((_, i) => { const x = new Date(a); x.setDate(x.getDate() + i); const k = isoD(x); return { k, l: ["mán", "þri", "mið", "fim", "fös", "lau", "sun"][i], h: hs(wk.filter(e => mine(e) && String(e.date).slice(0, 10) === k)), past: k < isoD(today), we: i > 4 }; });
    const gap = days.filter(x => x.past && !x.we && !x.h);
    const dmx = Math.max(8, ...days.map(x => x.h));
    const MN = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"], cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const kps = yfk([
      ["Þín vika", H(me), "af " + H(g) + " klst.", `<span class="ymeter"><i style="width:${Math.min(100, me / g * 100)}%"></i></span>`, "", "dk"],
      ALLIR() ? ["Teymið í vikunni", H(team), "klst.", E(staff.length + (staff.length === 1 ? " starfsmaður" : " starfsmenn")) + (team ? " · " + Math.round(bill / team * 100) + " % á verkefni" : "")]
        : ["Á verkefni í vikunni", H(bill), "klst.", team ? Math.round(bill / team * 100) + " % af þinni viku" : ""],   // 8.12.2026: starfsmaður sér aðeins sína tíma – ekkert „teymi“
      [cap(MN[today.getMonth()]), H(moT), "klst.", prT ? (moT >= prT ? `<i class="bl">+${H(moT - prT)} klst.</i>` : `${H(moT - prT)} klst.`) + " miðað við sama tíma í " + E(MN[p0.getMonth()]) : "ekkert skráð á sama tíma í " + E(MN[p0.getMonth()])],
      ["Óreikningsfært", H(unbE), "klst.", fin ? E(OI.pn.length ? kr(Math.max(0, unbK - (OI.pnKr || 0))) + " fyrir tíma og kostnað · auk " + kr(OI.pnKr || 0) + " í " + OI.pn.length + (OI.pn.length === 1 ? " pöntun" : " pöntunum") : kr(unbK)) : "bíður reiknings", fin ? "trk:oreikn" : ""]]);
    const dayCols = `<div class="ydays">${days.map(x => `<div title="${E(x.l + ": " + H(x.h) + " klst.")}"><i class="${!x.h && x.past && !x.we ? "miss" : x.k === isoD(today) ? "cur" : ""}" style="height:${x.h ? Math.max(4, x.h / dmx * 100) : 0}%"></i><b>${x.h ? H(x.h) : ""}</b><span>${x.l}</span></div>`).join("")}</div>`
      + `<div class="yleg"><span><i></i>skráð</span>${gap.length ? `<span class="warn"><i class="miss"></i>${gap.length === 1 ? "einn virkur dagur" : gap.length + " virkir dagar"} án skráningar</span>` : ""}</div>`;
    const lbl = k => { if (k === "x") return ["", "Án verkefnis", ""]; if (k.startsWith("v:")) { const c = (S?.vidskiptavinir || []).find(c => String(c.id) === k.slice(2)); return ["", "Án verkefnis · Rukka", c?.name || ""]; } const p = findProj(k.slice(2)); return [p?.nr || "", p ? (p.stutt || p.nafn || "") : "Verkefni", p?.vidskiptavinur || ""]; };
    return head("Tímaskráning", "Yfirlit tíma", btn("+ Skrá tíma", "tab:timar", "primary")) + kps
      + `<div class="udash ydash y21">` + ycard(ALLIR() ? "Vikan hjá teyminu" : "Vikan þín", (staff.length ? ybars(staff.map(x => { const h = hs(wk.filter(e => e.starfsmadur === x.sk)); return [(x.nafn || x.sk).split(" ")[0], h, g, H(h) + " klst.", { c: x.sk === ME() ? "g" : "", goal: 100 }]; })) : yempty("Engir tímar skráðir í vikunni."))
          + `<div class="uhch ysub"><h3>Þín vika eftir dögum</h3></div>` + dayCols, "tskyr", "strik = vikumarkmið")
      + ycard("Hvert fer tíminn · " + MN[today.getMonth()], (moT ? ybars([...SV, "Án verkefnis"].filter(k => by[k]).map(k => [k === "Án verkefnis" ? k : svH(k), by[k], moT, Math.round(by[k] / moT * 100) + " %", { c: k === "Án verkefnis" ? "" : "g" }])) : yempty("Engir tímar í mánuðinum."))
          + (top.length ? `<div class="uhch ysub"><h3>Mest unnið í</h3></div>` + top.map(([k, h]) => { const [nr, t, s] = lbl(k); return yrow(k.startsWith("p:") ? go("verk", "verk:" + k.slice(2)) : `data-act="tab:tfaer" role="button" tabindex="0"`, nr, t, E(s), `<span class="yam">${H(h)} klst.</span>`); }).join("") : ""), "tskyr") + `</div>`;
  };

  /* Yfirlit tilboða – Ferillinn (dálkarnir) er sér flipi (tbfer) */
  U.tbfer = () => { const h = U.tbyf_gamalt(), i = h.indexOf('<div class="tfgrid">'); return head("Tilboð", "Ferill", nbtn("Tilboð")) + (i < 0 ? "" : h.slice(i)); };   // aðeins dálkarnir – lykiltölur eru á Yfirliti
  U.tbyf = function () {
    const api = window.salaAPI; if (!api) return head("Tilboð", "Yfirlit tilboða");
    const all = api.TB().filter(T => !window.rlMatch || rlMatch(T)), open = all.filter(T => ["Drög", "Sent"].includes(T.stada)), drog = all.filter(T => T.stada === "Drög"), sent = all.filter(T => T.stada === "Sent");
    const d90 = all.filter(T => daysTo(T.samthykkt?.dags || T.vidskHafnad?.dags || T.dags) >= -90), won = d90.filter(T => T.stada === "Samþykkt"), lost = d90.filter(T => T.stada === "Hafnað");
    const S_ = xs => xs.reduce((a, T) => a + (tbSum(T) || 0), 0), rate = won.length + lost.length ? Math.round(won.length / (won.length + lost.length) * 100) : null;
    const dTo = (a, b) => { const x = d(a), y = d(b); return x && y ? Math.round((y - x) / 864e5) : null; }, ans = won.map(T => dTo(T.sent || T.dags, T.samthykkt?.dags)).filter(x => x != null && x >= 0);
    const old = sent.filter(T => !T.bidur && daysTo(T.sent || T.dags) <= -7);
    const n = (k, a, b) => k + " " + (k === 1 ? a : b);
    const kps = yfk([
      ["Opin tilboð", krN(S_(open)), "kr.", E(n(open.length, "tilboð", "tilboð")) + (open.length ? " · " + drog.length + " drög, " + sent.length + " send" : ""), "ltilbod:opin", "dk"],
      ["Samþykkt · 90 dagar", krN(S_(won)), "kr.", E(n(won.length, "tilboð", "tilboð")), "ltilbod:samth"],
      ["Hlutfall samþykkt", rate == null ? "–" : rate, rate == null ? "" : "%", rate == null ? "Engin svör síðustu 90 daga" : E(won.length + " af " + (won.length + lost.length)) + (ans.length ? " · að meðaltali " + Math.round(ans.reduce((a, x) => a + x, 0) / ans.length) + " dagar að svari" : "")],
      ["Ósvarað í 7+ daga", old.length, "", old.length ? `<i class="warn">${E(kr(S_(old)))} bíða svars</i>` : `<i class="ok">Ekkert gamalt</i>`, "ltilbod:sent"]]);
    const step = (l, xs, f, on) => `<a class="ystep${on ? " on" : ""}" data-act="u1kpf:ltilbod:${f}" role="button" tabindex="0"><small>${E(l)}</small><b>${xs.length}</b><span>${E(kr(S_(xs)))}</span></a>`;
    const funnel = ycard("Ferill · síðustu 90 dagar", `<div class="yfun">${step("Drög", drog, "drog")}${step("Sent – bíður svars", sent, "sent", 1)}${step("Samþykkt", won, "samth")}${step("Hafnað", lost, "allt")}</div>`, "", `<a href="#" data-act="tab:tbfer">Opna ferilinn →</a>`, "ywide");
    const fyl = [...sent.filter(T => T.bidur), ...sent.filter(T => !T.bidur).sort((a, b) => String(a.sent || a.dags).localeCompare(String(b.sent || b.dags)))];
    const pn = T => (api.PN() || []).find(P => P.tilbodId === T.id), pr = T => T.verkefniId && findProj(String(T.verkefniId));
    const wonS = won.slice().sort((a, b) => String(b.samthykkt?.dags || b.dags).localeCompare(String(a.samthykkt?.dags || a.dags)));
    const m6 = [...Array(6)].map((_, i) => { const x = new Date(today.getFullYear(), today.getMonth() - 5 + i, 1), k = isoD(x).slice(0, 7); const v = S_(all.filter(T => T.stada === "Samþykkt" && String(T.samthykkt?.dags || T.dags || "").slice(0, 7) === k)); return { v, l: MNs[x.getMonth()], t: MNs[x.getMonth()] + ": " + kr(v), c: i === 5 ? "cur" : "" }; });
    const why = lost.map(T => String(T.vidskHafnad?.athugasemd || "").trim()).filter(Boolean).slice(0, 3);
    return head("Tilboð", "Yfirlit tilboða", nbtn("Tilboð")) + (window.rlBar ? rlBar() : "") + kps + `<div class="ydash y1">${funnel}</div>`
      + `<div class="udash ydash">` + ycard("Þarf að fylgja eftir", fyl.length ? fyl.slice(0, 6).map(T => { const sd = -daysTo(T.sent || T.dags); return yrow(go("ltilbod", "tb:" + T.id), T.nr, T.heiti || "Tilboð", E((T.vidskiptavinur || T.tengilidur || "") + " · sent " + fmtD(T.sent || T.dags)), T.bidur ? pill("Samþykkt – staðfesta", true) : `<span class="upill ${sd >= 7 ? "t-amb" : ""}">${sd} ${sd === 1 ? "dagur" : "dagar"}</span>`); }).join("") : yempty("Ekkert tilboð bíður svars."), "ltilbod:sent")
      + ycard("Nýlega samþykkt", wonS.length ? wonS.slice(0, 5).map(T => { const P = pn(T), V = pr(T); return yrow(go("ltilbod", "tb:" + T.id), T.nr, T.heiti || "Tilboð", P ? "→ pöntun " + E(P.nr || "") : V ? "→ verkefni " + E(V.nr || "") : E(T.vidskiptavinur || ""), yam(tbSum(T))); }).join("") : yempty("Ekkert samþykkt síðustu 90 daga."), "ltilbod:samth")
      + ycard("Samþykkt eftir mánuðum", ycols(m6) + (why.length ? `<div class="uhch ysub"><h3>Síðustu ástæður höfnunar</h3></div>` + why.map(t => `<div class="ywhy">„${E(t)}“</div>`).join("") : "")) + `</div>`;
  };

  /* ---------- Heim: Yfirlit, Óklárað, Framundan, Tilkynningar ---------- */
  const fmtD = w => { const x = d(w); if (!x) return ""; return dateIS(x); };
  const att = it => String(it.open || "").startsWith("oreikn") ? `data-act="u1kpf:trk:oreikn" role="button" tabindex="0"` : it.open ? tapAttr(it.open.split(":")[0], it.open.slice(it.open.indexOf(":") + 1)) : `data-act="${it.act}" role="button" tabindex="0"`;
  const tbOn = () => (window.tbOK ? tbOK() : (ON("leiga") || ON("sala")));
  function oklItems(o) {
    const R = [], api = window.salaAPI;
    // Skjáyfirferð 5.12 A17: tegundin fer eftir því hvað atriðið er (reikningur var merktur „Verkefni“)
    const KT = { reikn: "Reikningur", fund: "Fundur", verk: "Verkefni", sub: "Verkefni" }, kt = i => KT[String(i.open || "").split(":")[0]] || (String(i.open || "").startsWith("tb:") ? (tr0(() => window.salaAPI.PN().some(P => "tb:" + P.id === i.open)) ? "Pöntun" : "Tilboð") : "Verkefni");
    upcoming().filter(i => daysTo(i.when) < 0).forEach(i => R.push({ grp: "Komið fram yfir", k: kt(i), title: i.title, sub: [i.kind, i.nr].filter(Boolean).join(" · "), date: i.when, pill: "Seint", dark: 1, open: i.open }));
    if (window.pnOpnar) { const ti = isoD(today); pnOpnar().forEach(P => { if (P.stada === "Ný" && !P.sjalfvirk) R.push({ grp: "Pantanir", k: "Pöntun", title: (P.nr || "") + " " + (P.heiti && P.heiti !== "Pöntun" ? P.heiti : ""), sub: P.vidskiptavinur || P.tengilidur || "", date: P.fra, pill: "Ný", dark: 1, open: "tb:" + P.id });
      else if (P.stada === "Afhent" && (!window.pnSkil || pnSkil(P)) && (P.til || P.fra) < ti) R.push({ grp: "Pantanir", k: "Pöntun", title: (P.nr || "") + " skil", sub: P.vidskiptavinur || "", date: P.til || P.fra, pill: "Seint", dark: 1, open: "tb:" + P.id }); }); }
    if (api?.vantarPontun) { const ti = isoD(today), vp = api.TB().filter(api.vantarPontun), old = vp.filter(T => String(T.til || T.fra || T.dags || "").slice(0, 10) < ti);
      vp.filter(T => !old.includes(T)).forEach(T => R.push({ grp: "Pantanir", k: "Tilboð", title: (T.nr || "") + " " + (T.heiti || ""), sub: "Samþykkt – vantar pöntun" + (T.vidskiptavinur ? " · " + T.vidskiptavinur : ""), date: T.fra || T.dags, pill: "Stofna pöntun", open: "tb:" + T.id }));
      if (old.length) R.push({ grp: "Pantanir", k: "Tilboð", title: old.length + " eldri samþykkt tilboð án pöntunar", sub: "Teljast ekki með í sölutölum fyrr en þau eru skráð sem pantanir", date: "", pill: "Skrá sem pantanir", act: "pntbAll:" }); }
    if (tbOn() && api) api.TB().filter(T => T.bidur && !["Samþykkt", "Hafnað"].includes(T.stada)).forEach(T => R.push({ grp: "Svör", k: "Tilboð", title: (T.nr || "") + " " + (T.heiti || ""), sub: (T.bidur.nafn || "Viðskiptavinur") + " samþykkti – bíður staðfestingar", date: String(T.bidur.dags || "").slice(0, 10), pill: "Staðfesta", dark: 1, open: "tb:" + T.id }));
    // 2.208.0 (áfangi 1): tilboð ósvarað í 2+ daga birtist hér; eftir 5 daga semur Huginn ítrekun (drög) – áður 7 dagar
    if (tbOn() && api) api.TB().filter(T => T.stada === "Sent" && !T.bidur && daysTo(T.sent || T.dags) <= -2).forEach(T => { const n = -daysTo(T.sent || T.dags), itr = n >= 5 && window.ACT_EXT?.hugitr && ON("claude");
      R.push({ grp: "Svör", k: "Tilboð", title: (T.nr || "") + " " + (T.heiti || ""), sub: "ósvarað í " + n + " daga · sent " + dateIS(d(T.sent || T.dags)), date: T.sent || T.dags, pill: itr ? "Ítreka" : "Svar", ...(itr ? { act: "hugitr:" + T.id } : { open: "tb:" + T.id }) }); });
    verkD().filter(p => p.stada === STODUR()[0]?.n && !isDone(p)).forEach(p => R.push({ grp: "Svör", k: "Verkefni", title: p.nr + " " + (p.stutt || ""), sub: p.vidskiptavinur || "", date: p.stofnad_t, pill: STODUR()[0].n, open: "verk:" + p.id }));
    if (ON("reikningar") && window.can && can("fjarmal")) {
      if (!o?.stika && window.rkOinnheimt) { const OI = rkOinnheimt(), fj = window.can ? can("fjarmal") : true, h = OI.h;   // 2.150.2: sama tala og í Reikningum
        if (h >= 1 || OI.ub > 0) R.push({ grp: "Fjármál", k: "Fjármál", title: "Óreikningsfært · " + (fj ? kr(OI.ub) : H(h) + " klst."), sub: [fj ? H(h) + " klst." : "", OI.pn.length ? OI.pn.length + (OI.pn.length === 1 ? " pöntun" : " pantanir") : ""].filter(Boolean).join(" · ") + (fj ? " · án VSK" : ""), date: "", pill: "Búa til", open: "oreikn:all" }); }
      const og = (S?.reikningar || []).filter(r => r.stada !== "Greitt" && r.stada !== "Ógilt"), late = og.some(r => daysTo(r.gjalddagi) < 0);
      if (og.length === 1) R.push({ grp: "Fjármál", k: "Fjármál", title: "1 ógreiddur reikningur · " + kr(og[0].tot), sub: og[0].kaupandi?.name || "", date: og[0].gjalddagi, pill: late ? "Seint" : "Opna", dark: late, open: "reikn:" + og[0].id });
      else if (og.length) R.push({ grp: "Fjármál", k: "Fjármál", title: og.length + " ógreiddir reikningar · " + kr(og.reduce((a, r) => a + (+r.tot || 0), 0)), sub: late ? "einn eða fleiri komnir fram yfir gjalddaga" : "", date: og.map(r => r.gjalddagi).sort()[0], pill: late ? "Seint" : "Opna", dark: late, act: "u1go:trk:" });
    }
    if (api) api.VR().forEach(v => { const n = window.u1OpinSkemmd ? u1OpinSkemmd(v) : 0; if (n) R.push({ grp: "Lager", k: "Lager", title: (v.nr || "") + " " + (v.heiti || ""), sub: n + " " + (n === 1 ? "skemmd bíður" : "skemmdir bíða") + " skoðunar", date: "", pill: "Ástand", open: "vara:" + v.id });
      if (api.vDeild(v) === "sala" && +v.lagmark && (+v.fjoldi || 0) < +v.lagmark) R.push({ grp: "Lager", k: "Lager", title: (v.nr || "") + " " + (v.heiti || ""), sub: (+v.fjoldi || 0) + " á lager · lágmark " + v.lagmark, date: "", pill: "Panta inn", open: "vara:" + v.id }); });
    (window.BM_EXT || []).forEach(f => { try { R.push(...(f() || [])); } catch (e) {} });   // 2.201.0: einingar í eigin skrám (t.d. erindi.js)
    const ofl = (window.MS_OFL || []).length; if (ON("postur") && ofl) R.push({ grp: "Póstur", k: "Póstur", title: ofl + " " + (ofl === 1 ? "póstur" : "póstar") + " til að tengja verkefni", sub: "Microsoft 365", date: "", pill: "Tengja", act: "tab:postur" });
    return R;
  }
  window.oklItems = oklItems;
  /* 2.150.2: fjöldinn í Bíður mín (sama tala í stikunni við Í dag) – atriðin + viðvaranir sem eru ekki þegar á listanum */
  /* 23.12.2026: í nýja útlitinu (n3) sýnir Bíður mín aðeins það sem notandinn þarf að gera sjálfur (bmSia í ro-idag-ny.js).
     bmLinur() er sami listi og spjaldið á Í dag vinnur úr, síaður eins, svo talan á flipanum og listinn (hfrag) passa við spjaldið. */
  const bmN3 = () => !!window.bmSia && document.documentElement.classList.contains("n3");
  const bmLinur = () => { const ok = oklItems(), wn = (() => { try { return window.snjWarnings ? snjWarnings() : []; } catch (e) { return []; } })(), seen = new Set(ok.map(it => it.open).filter(Boolean)), sj = new Set();
    return [...ok.filter(it => it.dark), ...wn.filter(w => !w.open || !seen.has(w.open)).map(w => ({ k: w.lvl === 1 ? "Svara" : "Viðvörun", title: w.title, sub: w.sub, open: w.open, act: w.act, pill: /Fundarboð/.test(w.title) ? "Svara" : "Opna", dark: w.lvl === 1, warn: w.lvl > 1 })), ...ok.filter(it => !it.dark)]
      .filter(window.bmSia).filter(it => { const k = it.open || it.act || ""; if (!k) return true; if (sj.has(k)) return false; sj.add(k); return true; }); };
  window.bmCount = () => { try { if (bmN3()) return bmLinur().length; const ok = oklItems(), wn = window.snjWarnings ? snjWarnings() : [], seen = new Set(ok.map(it => it.open).filter(Boolean)); return ok.length + wn.filter(w => !w.open || !seen.has(w.open)).length; } catch (e) { return 0; } };
  window.u1Att = att;
  function framItems(days = 14) {
    const ti = isoD(today), ud = (window.utlDocs && ON("leiga") ? utlDocs() : []).filter(u => !u.T || !window.tbMine || tbMine(u.T)), ux = [];
    ud.forEach(u => { if (u.fra >= ti) ux.push({ when: u.fra, title: u.nr + " " + u.heiti, kind: "Afhending", open: "tb:" + u.T.id, nr: u.vsk }); if (u.til >= ti && u.til !== u.fra) ux.push({ when: u.til, title: u.nr + " " + u.heiti, kind: "Skil", open: "tb:" + u.T.id, nr: u.vsk }); });
    return [...upcoming(), ...ux].filter(i => { const n = daysTo(i.when); return n !== null && n >= 0 && n <= days; }).sort((a, b) => String(a.when).localeCompare(String(b.when)))
      .map(i => ({ k: i.kind === "Fundur" ? "Fundur" : /Skil/.test(i.kind) ? "Skil" : i.kind, title: i.title, sub: [i.kind, i.nr].filter(Boolean).join(" · "), date: i.when, time: hhmm(i.when), pill: i.kind === "Fundur" ? "Fundur" : /Afhending/.test(i.kind) ? "Afhending" : /Skil/.test(i.kind) ? "Skil" : i.kind, open: i.open }));
  }
  function tilkItems() {
    const R = [], api = window.salaAPI;
    /* 2.152.0: verk á vikuplani sem einhver annar setti mig á (síðustu 14 daga, ólokið) */
    { const me = typeof ME === "function" ? ME() : "", meE = String(window.USER?.email || "").toLowerCase();
      (Array.isArray(S?.dagsverk) ? S.dagsverk : []).filter(D => !D.lokid && (D.menn || []).includes(me) && String(D.breytt_af || D.stofnad_af || "").toLowerCase() !== meE && daysTo(D.breytt_t || D.stofnad_t) >= -14 && String(D.til || D.dagur) >= isoD(today))
        .forEach(D => R.push({ k: "Verk", title: "Þú ert á verki: " + (D.heiti || ""), sub: window.dvLysing ? dvLysing(D) : D.dagur, date: D.breytt_t || D.stofnad_t, pill: "Opna", act: "dvopn:" + D.id })); }
    const pu = window.poUnread ? poUnread() : 0; if (ON("postur") && pu) R.push({ k: "Póstur", title: pu + " " + (pu === 1 ? "ólesinn póstur" : "ólesnir póstar"), sub: "Pósthólf", date: "", pill: "Nýtt", dark: 1, act: "tab:postur" });
    const su = window.spUnread ? spUnread() : 0; if (ON("spjall") && su) R.push({ k: "Spjall", title: su + " " + (su === 1 ? "ný skilaboð" : "ný skilaboð") + " í spjalli", sub: "Spjall", date: "", pill: "Nýtt", dark: 1, act: "tab:spjall" });
    if (api) {
      api.PN().filter(P => P.stada === "Ný" && !P.sjalfvirk && (!window.tbMine || tbMine(P))).forEach(P => R.push({ k: "Pantanir", title: "Ný pöntun " + (P.nr || ""), sub: [P.vidskiptavinur || P.tengilidur, P.uppruni ? ({ simi: "sími", postur: "tölvupóstur", shopify: "Shopify", vefur: "vefur", stadur: "á staðnum", tilbod: "úr tilboði" })[P.uppruni] || P.uppruni : ""].filter(Boolean).join(" · "), date: P.stofnad_t || P.dags, pill: "Pöntun", open: "tb:" + P.id }));
      // 2.85.0: viðbrögð viðskiptavina – aðeins það sem notandinn er skráður á (tbMine)
      const mine = T => !window.tbMine || tbMine(T), dd = x => String(x || "");
      api.TB().filter(mine).forEach(T => {
        (T.vidskSvor || []).filter(m => !(T.vidskSvorSvar || {})[dd(m.dags)] && daysTo(m.dags) >= -14).forEach(m => R.push({ k: "Tilboð", title: `Spurning frá ${m.nafn || "viðskiptavini"} · ${T.nr || ""}`, sub: String(m.texti || "").slice(0, 90), date: m.dags, pill: "Spurning", open: "tb:" + T.id }));
        if (T.bidur && !["Samþykkt", "Hafnað"].includes(T.stada)) R.push({ k: "Tilboð", title: `${T.bidur.nafn || "Viðskiptavinur"} samþykkti ${T.nr || ""} – staðfestu`, sub: [T.vidskiptavinur, T.heiti].filter(Boolean).join(" · "), date: T.bidur.dags, pill: "Samþykkt", dark: 1, open: "tb:" + T.id });
        if (T.vidskHafnad && daysTo(T.vidskHafnad.dags) >= -14) R.push({ k: "Tilboð", title: `${T.vidskHafnad.nafn || "Viðskiptavinur"} hafnaði ${T.nr || ""}`, sub: String(T.vidskHafnad.astaeda || T.heiti || "").slice(0, 90), date: T.vidskHafnad.dags, pill: "Hafnað", open: "tb:" + T.id });
      });
      // 2.86.0: viðskiptavinur svaraði tilboðs-/pöntunarpóstinum (nýjasti póstur í þræðinum er frá honum)
      if (window.poConvLast) [...api.TB(), ...api.PN()].filter(mine).filter(T => T.postConv && !["Hafnað", "Lokið", "Skilað", "Afpöntuð"].includes(T.stada)).forEach(T => { const m = poConvLast(T.postConv);
        if (m && !poIsOurs(m) && daysTo(m.receivedDateTime) >= -14) R.push({ k: T.pontun ? "Pantanir" : "Tilboð", title: `Svar frá ${m.from?.emailAddress?.name || m.from?.emailAddress?.address || "viðskiptavini"} · ${T.nr || ""}`, sub: String(m.bodyPreview || "").slice(0, 90), date: m.receivedDateTime, pill: "Póstur", dark: m.isRead === false ? 1 : 0, open: "post:" + m.id }); });
      api.PN().filter(mine).filter(P => P.vidskStadfest && daysTo(P.vidskStadfest.dags) >= -7).forEach(P => R.push({ k: "Pantanir", title: `${P.vidskStadfest.nafn || "Viðskiptavinur"} staðfesti ${P.nr || ""}`, sub: [P.vidskiptavinur || P.tengilidur, P.heiti && P.heiti !== "Pöntun" ? P.heiti : ""].filter(Boolean).join(" · "), date: P.vidskStadfest.dags, pill: "Staðfest", open: "tb:" + P.id }));
      api.TB().filter(mine).filter(T => T.stada === "Samþykkt" && daysTo(T.breytt_t || T.dags) >= -7 && daysTo(T.dags) >= -30).forEach(T => R.push({ k: "Tilboð", title: "Tilboð " + (T.nr || "") + " samþykkt", sub: [T.vidskiptavinur, T.heiti].filter(Boolean).join(" · "), date: T.breytt_t || T.dags, pill: "Samþykkt", open: "tb:" + T.id }));
      api.VR().forEach(v => (v.skemmdir || []).filter(x => x.stada === "opin" && daysTo(x.dags) >= -7).forEach(x => R.push({ k: "Lager", title: "Skemmd skráð · " + (x.eintak || v.nr || ""), sub: x.lysing || "", date: x.dags, pill: "Ástand", open: "vara:" + v.id })));
    }
    // 2.114.0: ég var sett(ur) á verkefni, tilboð eða pöntun af öðrum (síðustu 14 daga)
    { const me = typeof ME === "function" ? ME() : "", myE = String(window.USER?.email || "").toLowerCase(), nmU = e => (window.nuUsers ? nuUsers() : []).find(u => String(u.email || "").toLowerCase() === String(e || "").toLowerCase())?.nafn || String(e || "").split("@")[0];
      const uth = (x, k, op) => { const u = me && x?.uthlutad?.[me]; if (!u || !(x.starfsmenn || []).includes(me) || String(u.af || "").toLowerCase() === myE || daysTo(String(u.t).slice(0, 10)) < -14) return;
        R.push({ k, title: `Þú varst skráð(ur) á ${k === "Verkefni" ? "verkefni" : k === "Tilboð" ? "tilboð" : "pöntun"} ${x.nr || ""}`, sub: [x.stutt || (x.heiti && x.heiti !== "Pöntun" ? x.heiti : ""), x.vidskiptavinur || x.tengilidur, u.af ? "af " + nmU(u.af) : ""].filter(Boolean).join(" · "), date: u.t, pill: "Úthlutun", dark: 1, open: op }); };
      (S?.verkefni || []).filter(p => !p.prufa).forEach(p => uth(p, "Verkefni", "verk:" + p.id));
      if (api) { api.TB().forEach(T => uth(T, "Tilboð", "tb:" + T.id)); api.PN().forEach(P => uth(P, "Pantanir", "tb:" + P.id)); } }
    // 2.91.0: pantanir sem þurfa reikning – aðeins þeir sem sjá um reikninga (fjarmal)
    if (window.rkOrders && window.can && can("fjarmal")) rkOrders().forEach(P => { const sg = window.rkPnStadg && rkPnStadg(P), dt = sg ? P.greitt?.dags : (P.mottekid?.dags || P.afhent?.dags || P.til || P.fra);
      if (daysTo(dt) < -30) return;
      R.push({ k: "Reikningar", title: sg ? `${P.nr || ""} staðgreidd – gera þarf reikning (kvittun)` : `${P.nr || ""} afhent – reikningur ekki gerður`, sub: [P.vidskiptavinur || P.tengilidur, P.heiti && P.heiti !== "Pöntun" ? P.heiti : ""].filter(Boolean).join(" · "), date: dt, pill: "Reikningur", dark: 1, open: "tb:" + P.id }); });
    // 2.96.0: sjálfvirk reikningsdrög sem eru tilbúin en ekki komin í bókhald
    if (window.can && can("fjarmal")) (S?.reikningar || []).filter(r => r.sjalf && r.tilbuid && !r.lifandi && !r.bokhald && !r.bokhaldNr && r.stada !== "Ógilt" && daysTo(String(r.tilbuid).slice(0, 10)) >= -30).forEach(r => {
      R.push({ k: "Reikningar", title: `Reikningsdrög ${r.nr} tilbúin til bókunar`, sub: [r.kaupandi?.name, r.stadgreitt ? "staðgreitt" : ""].filter(Boolean).join(" · "), date: String(r.tilbuid).slice(0, 10), pill: "Reikningur", dark: 1, open: "reikn:" + r.id }); });
    (S?.thraedir || []).filter(t => daysTo(t.tengt) >= -3).forEach(t => { const p = t.verkefniId ? findProj(t.verkefniId) : null;   // 2.153.2: opnar póstinn sjálfan (eða Samskipti verkefnisins)
      R.push({ k: "Póstur", title: "Póstur tengdur " + (p ? (p.nr + " " + (p.stutt || p.nafn || "")).trim() : "verkefni"), sub: t.efni || "(ekkert efni)", date: t.tengt, pill: "Póstur", act: "tkpo:" + t.id }); });
    return R.sort((a, b) => String(b.date || "9").localeCompare(String(a.date || "9")));
  }
  const relW = w => fmtD(w);
  const hcard = (title, n, sub, items, more, rowTxt) => `<section class="card ucard uhc"><div class="uhch"><h3>${E(title)}${n ? ` <span class="ucnt">${n}</span>` : ""}</h3><a href="#" data-act="tab:${more}">${E(title)} →</a></div>`
    + (items.length ? items.slice(0, 5).map(it => `<a class="uhrow s1" ${att(it)}><span>${E(rowTxt(it))}</span>${pill(it.k)}</a>`).join("") : `<div class="usub" style="padding:10px 0">${E(sub)}</div>`) + `</section>`;
  U.yfirlit = function () {
    const hr = new Date().getHours(), first = (STARFS().find(x => x.sk === ME())?.nafn || window.USER?.nafn || "").split(" ")[0];
    const greet = hr < 5 ? "Góða nótt" : hr < 11 ? "Góðan daginn" : hr < 18 ? "Góðan dag" : "Gott kvöld";
    const g = goal(), k = klukka(), me = ME(), a = mondayOf(today);
    const days = [...Array(7)].map((_, i) => { const x = new Date(a); x.setDate(x.getDate() + i); const di = isoD(x); return [["má", "þr", "mi", "fi", "fö", "la", "su"][i], faerslur().filter(e => (e.starfsmadur || me) === me && e.date === di).reduce((s, e) => s + (+e.timar || 0), 0), di === isoD(today)]; });
    const wk = days.reduce((s, x) => s + x[1], 0) + (k && window.liveWeekH ? liveWeekH(k.start) : 0), mx = Math.max(8, ...days.map(x => x[1]));
    const vik = ON("timar") ? `<section class="card ucard"><div class="uhch"><h3>Vikan þín</h3><a href="#" data-act="tab:timar">Tímar →</a></div><div class="uwk"><b>${H(wk)}</b><span class="m">/ ${H(g)} klst.</span></div><div class="ubar" style="height:8px"><i style="width:${Math.min(100, wk / g * 100)}%;background:#2A3441"></i></div><div class="usl"><span>${Math.round(Math.min(1, wk / g) * 100)} % af markmiði vikunnar</span></div>`
      + `<div class="uwkb">${days.map(([l, h, t]) => `<div><i style="height:${Math.max(h ? 6 : 0, Math.round(h / mx * 46))}px;background:${t ? "#2A3441" : "#DFE3E8"}"></i><span>${l}</span></div>`).join("")}</div></section>` : "";
    const today2 = faerslur().filter(e => (e.starfsmadur || me) === me && e.date === isoD(today)), last = today2.slice().sort((x, y) => String(y.til || y.fra || "").localeCompare(String(x.til || x.fra || "")))[0];
    const tinfo = `Í dag: ${H(today2.reduce((s, e) => s + (+e.timar || 0), 0))} klst. skráðar${last ? " · síðast " + E((last.fra || "") + (last.til ? "–" + last.til : "")) + " " + E(last.lysing || "") : ""}`;
    const ps = verkefni().filter(iGangi).sort((x, y) => String(y.nr).localeCompare(String(x.nr), "is", { numeric: true }));
    const kl = ON("timar") ? (k ? (() => { const q = findProj(k.pid); return `<section class="card ucard uklk on"><small>Klukka í gangi${q ? " · " + E([q.nr, q.stutt].filter(Boolean).join(" ")) : ""} · <button type="button" class="klink" data-act="kedit" title="Breyta upphafstíma, verkefni eða lýsingu">frá kl. ${E(hhmm(k.start))} ✎</button></small><div class="uklr"><b class="kt" data-start="${E(k.start)}">${elapsed(k)}</b><div class="uklb"><button type="button" class="btn" onclick="stopKlukka()">■ Stoppa og skrá</button><button type="button" class="btn" data-act="kedit" title="Breyta klukku">✎ Breyta</button><button type="button" class="btn uklx" data-act="kcancel" title="Hætta við – skrá ekki tímann" aria-label="Hætta við klukku">✕</button></div></div><small class="m2">${tinfo}</small></section>`; })()
      : `<section class="card ucard uklk"><small>Stimpilklukka · engin klukka í gangi</small><div class="uklr"><b>0:00:00</b><button type="button" class="btn" onclick="const v=document.getElementById('u1klp')?.value;v?doAct('kstart:'+v):(kind='tima',PREFILL={timer:true},openSheet())">▶ Byrja klukku</button></div><label class="uklp"><small>Verkefni</small><select id="u1klp"><option value="">Velja verkefni…</option>${ps.map(p => `<option value="${E(p.id)}">${E(p.nr + " " + (p.stutt || ""))}</option>`).join("")}</select></label><small class="m2">${tinfo}</small></section>`) : "";
    const ok = oklItems(), fr = framItems(7), tk = tilkItems().filter(x => !u1Seen(x));
    // 2.131.0: Í dag eins og á skjámyndunum – Bíður mín (allt sem þarf að bregðast við, einn smellur hvert) · Vikan þín · Dagurinn
    const wn = (() => { try { return window.snjWarnings ? snjWarnings() : []; } catch (e) { return []; } })();
    const seen = new Set(ok.map(it => it.open).filter(Boolean)), bm = [...ok.filter(it => it.dark), ...wn.filter(w => !w.open || !seen.has(w.open)).map(w => ({ k: w.lvl === 1 ? "Svara" : "Viðvörun", title: w.title, sub: w.sub, open: w.open, act: w.act, pill: /Fundarboð/.test(w.title) ? "Svara" : "Opna", dark: w.lvl === 1, warn: w.lvl > 1 })), ...ok.filter(it => !it.dark)];
    // Hnappurinn segir hvað gerist; staðan (Ný, Seint …) fer í efstu línuna
    const VERB = { "Ný": "Afgreiða", "Seint": "Skoða", "Svar": "Fylgja eftir", "Ástand": "Skoða", "Reikningur": "Opna", "Póstur": "Opna", "Opna": "Opna" }, PRIM = new Set(["Staðfesta", "Stofna pöntun", "Búa til", "Skrá sem pantanir", "Svara"]);
    const stat = it => it.pill && !["Opna", "Póstur", "Reikningur", "Búa til", "Tengja", "Staðfesta", "Stofna pöntun", "Skrá sem pantanir", "Svara", "Panta inn"].includes(it.pill) ? it.pill : "";
    // 2.131.1: hver lína leiðir á heimastað efnisins – ekkert er framkvæmt beint; hnappurinn segir hvert hann fer
    const isPn = id => (window.salaAPI?.PN?.() || []).some(P => P.id === id);
    const dest = it => { const o = String(it.open || ""), [t] = o.split(":"), id = o.slice(o.indexOf(":") + 1), g = (tb, v) => [`data-act="u1go:${tb}:${E(o)}"`, v];
      if (t === "verk") return g("verk", "Opna verkefni");
      if (t === "tb") return isPn(id) ? g("pantanir", it.pill === "Ný" ? "Opna pöntun" : "Skoða pöntun") : g("ltilbod", it.pill === "Staðfesta" ? "Skoða og staðfesta" : it.pill === "Stofna pöntun" ? "Skoða tilboðið" : "Opna tilboð");
      if (t === "reikn") return g("trk", "Opna reikning");
      if (t === "vara") return g("lvorur", it.pill === "Panta inn" ? "Skoða vöru" : "Skoða ástand");
      if (t === "fund") return g("dagatal", it.pill === "Svara" ? "Svara" : "Opna fund");
      if (t === "sub") return g("verk", "Opna undirverk");
      if (t === "oreikn") return [`data-act="u1kpf:trk:oreikn"`, "Sjá hvað er óreikningsfært"];
      if (o) return [`data-open="${E(o)}"`, "Opna"];
      const a = String(it.act || "");
      if (a === "tab:postur") return [`data-act="tab:postur"`, "Opna pósthólfið"];
      if (/^u1go:trk/.test(a)) return [`data-act="${E(a)}"`, "Sjá reikningana"];
      if (/^pntbAll/.test(a)) return [`data-act="${E(a)}"`, "Skrá sem pantanir…"];
      return [`data-act="${E(a)}"`, "Opna"]; };
    const verb = it => dest(it)[1];
    const tag = it => [it.grp === "Komið fram yfir" ? "Komið fram yfir" : it.k, stat(it)].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(" · ");
    const bmRow = it => `<div class="ubm" ${dest(it)[0]} role="button" tabindex="0"><i class="ubmd${it.dark ? " d" : it.warn ? " w" : ""}"></i><div class="ubmx"><small>${E(tag(it))}</small><b>${E(it.title)}</b>${it.sub ? `<span>${E(it.sub)}</span>` : ""}</div>${it.fela ? `<button type="button" class="btn ubmno" data-act="bmfela:${E(it.fela)}">Ekki núna</button>` : ""}<button type="button" class="btn${it.dark ? " primary" : ""}" ${dest(it)[0]}>${E(verb(it))}</button></div>`;
    window.__roBM = bm.map(it => ({ tag: tag(it), title: it.title, sub: it.sub || "", dark: !!it.dark, warn: !!it.warn, late: it.grp === "Komið fram yfir", fela: it.fela || "", at: dest(it)[0], verb: verb(it), k: it.k || "", open: it.open || "", act: it.act || "" }));   // Ró (ro-idag.js) les sömu línur; k/open/act fyrir bmSia
    const bmH = `<section class="card ucard ubmc" aria-label="Bíður mín"><div class="uhch"><h3>Bíður mín${bm.length ? ` <span class="ucnt">${bm.length}</span>` : ""}</h3>${bm.length > 6 ? `<a href="#" data-act="tab:hfrag">Sjá öll ${bm.length} →</a>` : ""}</div>${bm.length ? bm.slice(0, 6).map(bmRow).join("") : `<div class="uempty">Ekkert bíður þín – vel gert.</div>`}</section>`;
    // 2.139.0 (U2d): Í dag sem einingar sem hver notandi getur raðað, falið og breikkað (Sérsníða). Sjálfgefið: Vikan framundan · Bíður mín (⅔) + Vikan þín (⅓) · Verkefni í gangi
    const tdI = today2.reduce((x, e) => x + (+e.timar || 0), 0), pc = Math.min(1, wk / g), C = 2 * Math.PI * 31;
    const wd = days.slice(0, 5), mx5 = Math.max(8, ...wd.map(x => x[1]));
    const vikH = ON("timar") ? `<section class="card ucard u2vik"><div class="u2vt">Vikan þín</div><div class="u2vr"><svg width="96" height="96" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="31" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="8"/><circle cx="38" cy="38" r="31" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(pc * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 38 38)"/></svg><div><b>${H(wk)} klst.</b><span>af ${H(g)} · ${H(Math.max(0, g - wk))} eftir</span></div></div>`
      + `<div class="u2bars">${wd.map(([l, h0, t]) => `<div class="${t ? "on" : ""}"><i style="height:${Math.max(4, Math.round(h0 / mx5 * 60))}px"></i><span>${l}</span></div>`).join("")}</div>`
      + `<div class="u2vf"><div><small>Í dag</small><b>${H(tdI)} klst.</b></div><div><small>Eftir</small><b>${H(Math.max(0, g - wk))} klst.</b></div><div><small>Markmið</small><b>${H(g)} klst.</b></div></div>`
      + `<a class="u2vl" href="#" data-act="tab:timar">Tímar →</a></section>` : "";
    const vfH = (() => { if (!window.dtVerkItems) return "";
      /* 2.150.1: um helgi sýnir Vikan framundan næstu viku (ekki þá sem er liðin); verk á mörgum dögum birtast einu sinni („til fim“) og með hverjir taka þau */
      const wd0 = today.getDay(), helgi = wd0 === 6 || wd0 === 0, a5 = mondayOf(new Date(today.getTime() + (wd0 === 6 ? 2 : wd0 === 0 ? 1 : 0) * 864e5)), dd = [...Array(5)].map((_, i) => { const x = new Date(a5); x.setDate(x.getDate() + i); return isoD(x); }), VB = [], R = dtVerkItems(dd, { band: VB }), VT = window.dtVT || {}, DN = ["Mán", "Þri", "Mið", "Fim", "Fös"], DNL = ["sun", "mán", "þri", "mið", "fim", "fös", "lau"];
      VB.forEach(it => { const d0 = it.a < dd[0] ? dd[0] : it.a; if (R.has(d0)) R.get(d0).unshift({ ...it, t: "", til: "til " + DNL[new Date(it.b + "T12:00:00").getDay()] + (it.b > dd[4] ? " " + +it.b.slice(8, 10) + "." : "") }); });
      const SKN = new Map((typeof STARFS === "function" ? STARFS() : []).map(x => [x.sk, String(x.nafn || x.sk).split(" ")[0]])), hver = it => it.k === "dv" && (it.menn || []).length ? `<em class="u2wn">${E(it.menn.map(sk => SKN.get(sk) || sk).join(", "))}</em>` : it.k === "dv" ? `<em class="u2wn u2wno">Enginn á verkinu</em>` : "";
      return `<section class="card ucard u2vf2"><div class="uhch"><h3>${helgi ? "Næsta vika" : "Vikan framundan"}</h3><a href="#" data-act="tab:pndag">Vikuplan →</a></div><div class="u2wk">${dd.map((d, i) => { const xs = R.get(d) || [], on = d === isoD(today);
        return `<div class="u2wc${on ? " on" : ""}${d < isoD(today) ? " past" : ""}"><div class="u2wh">${DN[i]} ${+d.slice(8, 10)}.${on ? ` <em>Í dag</em>` : ""}</div>${xs.slice(0, 4).map(it => { const [lab0, c0] = VT[it.k] || ["", "var(--kacc)"], lab = it.k === "dv" ? it.lab : lab0, c = it.k === "dv" ? it.rail : c0; return `<div class="u2wi${it.done ? " u2wdone" : ""}" data-act="${E(it.go)}" role="button" tabindex="0" style="border-left-color:${c}"><small>${E(lab)}${it.t ? " · " + E(it.t) : ""}${it.til ? " · " + E(it.til) : ""}</small>${E(it.txt)}${hver(it)}</div>`; }).join("")}${xs.length > 4 ? `<div class="u2wm">+ ${xs.length - 4} í viðbót</div>` : ""}${xs.length ? "" : `<div class="u2we">${on ? "Ekkert á dagskrá í dag" : d < isoD(today) ? "Ekkert skráð" : "Ekkert á dagskrá"}</div>`}</div>`; }).join("")}</div></section>`; })();
    const CATC = ["#2B63A6", "#C47A3A", "#3E8E7E", "#7A6BB8"], catOf = p => { const n = (window.rlName && rlName(p)) || (p.thjonusta || [])[0] || ""; let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return [n, n ? CATC[h % 4] : "var(--line2)"]; };
    // 2.145.5 (útlitsstriginn „Í dag › Verkefni í gangi“ A): raðað eftir virkni, staða, næsta skref, vikan, flýtihnappar
    const myP = ps.filter(p => !me || (p.starfsmenn || []).includes(me)), base = (myP.length ? myP : ps);
    const PJS = (() => { try { return localStorage.getItem("idag-pjsort") || "virkni"; } catch (e) { return "virkni"; } })();
    const inf = new Map(base.map(p => [p.id, window.vs3Info ? (() => { try { return vs3Info(p); } catch (e) { return null; } })() : null]));
    const bidIds = new Set((window.oklItems ? (() => { try { return oklItems({ stika: 1 }); } catch (e) { return []; } })() : []).map(i => String(i.open || "")).filter(o => o.startsWith("verk:")).map(o => o.slice(5)));
    const relD = iso => { if (!iso) return ""; const n = Math.round((new Date(String(iso).slice(0, 10) + "T12:00:00") - new Date(isoD(today) + "T12:00:00")) / 864e5); return n === 0 ? "í dag" : n === -1 ? "í gær" : n < 0 && n > -7 ? "fyrir " + -n + " dögum" : fmtD(String(iso).slice(0, 10)); };
    const skilT = iso => { const n = daysTo(iso); return n < 0 ? ["skil liðin", "red"] : n === 0 ? ["skil í dag", "amb"] : n <= 7 ? ["skil eftir " + n + (n === 1 ? " dag" : " daga"), "amb"] : n <= 56 ? ["skil eftir " + Math.round(n / 7) + (Math.round(n / 7) === 1 ? " viku" : " vikur"), ""] : ["skil " + fmtD(iso), ""]; };
    const sorted = base.slice().sort(PJS === "skil" ? (x, y) => String(x.skiladagur || "9").localeCompare(String(y.skiladagur || "9"))
      : PJS === "bidur" ? (x, y) => (bidIds.has(y.id) - bidIds.has(x.id)) || String(inf.get(y.id)?.last || "").localeCompare(String(inf.get(x.id)?.last || ""))
      : (x, y) => String(inf.get(y.id)?.last || "").localeCompare(String(inf.get(x.id)?.last || "")));
    const pl = sorted.slice(0, 6);
    const klP = (() => { try { return klukka(); } catch (e) { return null; } })();
    const stTone = (p, f) => f?.first || /bið|tilbo|fyrirsp|beiðni/i.test(p.stada || "") ? "wait" : "";
    const pjH = ps.length ? `<section class="card ucard u2pj u2pjA"><div class="uhch"><h3>Verkefni í gangi <span class="ucnt">${base.length}</span></h3><div class="u2pjs" role="group" aria-label="Röðun">${[["virkni", "Nýlega unnið"], ["skil", "Skil"], ["bidur", "Bíður mín"]].map(([k, l]) => `<button type="button" data-act="u1pjs:${k}" aria-pressed="${PJS === k}">${l}</button>`).join("")}</div><a href="#" data-act="tab:verk">Öll verkefni →</a></div><div class="u2pg">${pl.map(p => { const [cn, cc] = catOf(p), f = inf.get(p.id), a0 = +p.aklst || 0, r0 = +p.timar || 0, pcx = a0 ? Math.round(r0 / a0 * 100) : 0;
        const others = (p.starfsmenn || []).filter(sk => sk !== me), sk = p.skiladagur && !isSkilad(p) ? skilT(p.skiladagur) : null, onK = klP && klP.pid === p.id;
        return `<div class="u2p u2pA" ${tapAttr("verk", p.id)} style="--cc:${cc}"><div class="u2ph"><small>${E(p.nr || "")}${cn ? " · " + E(cn) : ""}</small><span class="u2pst ${stTone(p, f)}">${E(p.stada || "")}</span></div>
          <b class="u2pt">${E(p.stutt || p.nafn || "")}</b>
          ${f?.next ? `<div class="u2pn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h12M13 6l6 6-6 6"/></svg><span>${E(f.next)}</span></div>` : ""}
          ${a0 ? `<div class="u2pr"><i style="width:${Math.min(100, pcx)}%;${pcx > 100 ? "background:var(--t-red)" : pcx > 80 ? "background:var(--t-amb)" : ""}"></i></div>` : ""}
          <div class="u2pf"><span><b>${H(f?.wk || 0)} klst.</b> í vikunni${f?.live || onK ? ' <em class="u2plive">● í gangi</em>' : ""}</span>${f?.last ? `<span>· ${E(relD(f.last))}</span>` : ""}${others.length ? `<span class="atavs">${[me, ...others].filter(Boolean).slice(0, 3).map(s2 => window.atrAv ? atrAv(s2) : "").join("")}</span>` : ""}${sk ? `<span class="u2psk ${sk[1]}">${E(sk[0])}</span>` : ""}
          ${MCP && ON("timar") ? `<span class="u2pq">${onK ? `<button type="button" class="dk" data-act="kedit">Klukka í gangi</button>` : klP ? "" : `<button type="button" class="dk" data-act="kstart:${E(p.id)}"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>Klukka</button>`}<button type="button" data-act="u1pjt:${E(p.id)}">+ Tími</button></span>` : ""}</div></div>`; }).join("")}</div></section>` : "";
    /* 2.178.0 (U4, áfangi 2): Í dag – lykiltölur efst og verkefni sem línulisti (aðeins í nýja útlitinu) */
    const U4 = typeof UTLIT !== "undefined" && UTLIT === "u4";
    const lykH = U4 ? (() => { const fin = window.can ? can("fjarmal") : true, api = window.salaAPI, T7 = [];
      const ico = d => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
      const cell = (ic, l, v, u, sub, act, tone) => `<div class="u4k${act ? " tap" : ""}${tone ? " " + tone : ""}"${act ? ` data-act="${E(act)}" role="button" tabindex="0"` : ""}><span class="u4ki">${ico(ic)}</span><b>${v}${u ? `<u>${E(u)}</u>` : ""}</b><small>${E(l)}</small>${sub ? `<span>${sub}</span>` : ""}</div>`;
      if (ON("timar")) { const wd = days.slice(0, 5), m5 = Math.max(8, ...wd.map(x => x[1]));
        T7.push(cell("M12 7v5l3 2M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "Klst. í vikunni", E(H(wk)), "", `af ${E(H(g))} · <i class="u4sp" aria-hidden="true">${wd.map(([, h0, t]) => `<i class="${t ? "on" : ""}" style="height:${Math.max(2, Math.round(h0 / m5 * 16))}px"></i>`).join("")}</i>`, "tab:timar")); }
      if (api && (window.tbOK ? tbOK() : true)) { const tb = (() => { try { return api.TB().filter(T => T.stada === "Sent" && (!window.rlMatch || rlMatch(T))); } catch (e) { return []; } })();
        T7.push(cell("M6 3.5h9l3.5 3.5v13.5H6zM9 11h6M9 14.5h6", tb.length === 1 ? "Tilboð bíður svars" : "Tilboð bíða svars", String(tb.length), "", fin && tb.length && typeof tbSum === "function" ? E(kr(tb.reduce((a, T) => a + (+tbSum(T) || 0), 0))) : "", "u1kpf:ltilbod:sent", tb.length ? "amb" : "")); }
      if (fin && ON("reikningar")) { const OI = (() => { try { return window.rkOinnheimt ? rkOinnheimt() : null; } catch (e) { return null; } })();
        if (OI) T7.push(cell("M3.5 6h17v12h-17zM3.5 10h17", "Óreikningsfært", OI.ub >= 1e6 ? E((Math.round(OI.ub / 1e5) / 10).toFixed(1).replace(".", ",")) : E(Math.round(OI.ub / 1000).toLocaleString("de-DE")), OI.ub >= 1e6 ? "m.kr." : "þús. kr.", OI.h ? E(H(OI.h)) + " klst." : "", "u1kpf:trk:oreikn")); }
      { const ap = ps.filter(p => p.skiladagur && !isSkilad(p)), late = ap.filter(p => daysTo(p.skiladagur) < 0), s7 = ap.filter(p => daysTo(p.skiladagur) >= 0 && daysTo(p.skiladagur) <= 7).sort((x, y) => String(x.skiladagur).localeCompare(String(y.skiladagur)));
        T7.push(cell("M5 21V4.5h11l-1.5 3.5L16 11.5H5", "Skil næstu 7 daga", String(s7.length), "", late.length ? `<em>${late.length} ${late.length === 1 ? "komið" : "komin"} fram yfir</em>` : s7[0] ? E((s7[0].stutt || s7[0].nafn || "") + " · " + (daysTo(s7[0].skiladagur) === 0 ? "í dag" : fmtD(s7[0].skiladagur))) : "", late.length ? "u1kpf:verk:seint" : "u1kpf:verk:skil7", late.length ? "red" : "")); }
      return `<section class="u4kpi" aria-label="Lykiltölur">${T7.join("")}</section>`; })() : "";
    /* 2.181.0 (U4): Tillaga – ein gagnadrifin ábending efst á Í dag með aðgerð. Reiknuð í appinu (engin föll);
       „Seinna“ felur hana út daginn, „Hunsa“ í 14 daga (localStorage u4till) */
    const tilH = U4 ? (() => { let D = {}; try { D = JSON.parse(localStorage.getItem("u4till") || "{}") || {}; } catch (e) {}
      const now = Date.now(), C = [], fin = window.can ? can("fjarmal") : true;
      const late = ps.filter(p => p.skiladagur && !isSkilad(p) && daysTo(p.skiladagur) < 0).sort((a, b) => String(a.skiladagur).localeCompare(String(b.skiladagur)));
      if (late.length) C.push({ id: "seint:" + late.map(p => p.id).join(","), t: late.length === 1 ? `<b>${E(late[0].nr || "")} ${E(late[0].stutt || late[0].nafn || "")}</b> er komið fram yfir skil (${E(fmtD(late[0].skiladagur))}).` : `<b>${late.length} verkefni</b> eru komin fram yfir skil.`, s: late.length === 1 ? "Uppfærðu skiladag eða láttu viðskiptavininn vita." : "Elst: " + E((late[0].nr || "") + " " + (late[0].stutt || late[0].nafn || "")) + " · " + E(fmtD(late[0].skiladagur)), a: late.length === 1 ? ["Opna verkefni", `data-open="verk:${E(late[0].id)}"`] : ["Sjá verkefnin", `data-act="u1kpf:verk:seint"`], tone: "red", h: late.length === 1 ? ["seint:" + late[0].id, "Semja póst"] : null });
      const ov = ps.filter(p => !isDone(p) && +p.aklst > 0 && +p.timar / +p.aklst > 1).map(p => [p, Math.round(+p.timar / +p.aklst * 100)]).sort((a, b) => b[1] - a[1]);
      if (ov.length) { const [p, pc] = ov[0]; C.push({ id: "aetl:" + p.id + ":" + Math.floor(pc / 25), t: `<b>${E(p.nr || "")} ${E(p.stutt || p.nafn || "")}</b> er komið í ${pc} % af áætlun.`, s: `${E(H(+p.timar))} af ${E(H(+p.aklst))} klst.${ov.length > 1 ? ` · ${ov.length - 1} ${ov.length === 2 ? "annað verkefni" : "önnur verkefni"} yfir áætlun` : ""}`, a: ["Opna verkefni", `data-open="verk:${E(p.id)}"`], tone: "amb", h: ["aetl:" + p.id, "Taka saman"] }); }
      if (window.salaAPI && (window.tbOK ? tbOK() : true)) { const w = (() => { try { return salaAPI.TB().filter(T => T.stada === "Sent" && daysTo(T.sent || T.dags) <= -7).sort((a, b) => String(a.sent || a.dags).localeCompare(String(b.sent || b.dags))); } catch (e) { return []; } })();
        if (w.length) C.push({ id: "tb7:" + w.map(T => T.id || T.nr).join(","), t: w.length === 1 ? `Tilboðið <b>${E(w[0].nr || "")}${w[0].heiti ? " " + E(w[0].heiti) : ""}</b> hefur beðið svars í ${-daysTo(w[0].sent || w[0].dags)} daga.` : `<b>${w.length} tilboð</b> hafa beðið svars í meira en viku.`, s: w.length === 1 ? "Gott að fylgja því eftir með stuttri áminningu." : "Elst: " + E((w[0].nr || "") + (w[0].heiti ? " " + w[0].heiti : "")) + " · " + (-daysTo(w[0].sent || w[0].dags)) + " dagar", a: ["Sjá tilboðin", `data-act="u1kpf:ltilbod:sent"`], tone: "", h: w.length === 1 ? ["tb7:" + (w[0].id || w[0].nr), "Semja áminningu"] : null }); }
      if (fin && ON("reikningar")) { const OI = (() => { try { return window.rkOinnheimt ? rkOinnheimt() : null; } catch (e) { return null; } })();
        if (OI && OI.ub >= 500000) C.push({ id: "oi:" + Math.floor(OI.ub / 1e6), t: `<b>${E(kr(OI.ub))}</b> eru óreikningsfærðar.`, s: OI.h ? E(H(OI.h)) + " klst. sem eftir á að setja á reikning." : "Tímar og kostnaður sem eftir á að setja á reikning.", a: ["Fara í reikninga", `data-act="u1kpf:trk:oreikn"`], tone: "", h: ["oi:", "Spyrja Hugin"] }); }
      const c = C.find(x => !(D[x.id] > now)); if (!c) return "";
      const n = C.filter(x => !(D[x.id] > now)).length;
      return `<section class="u4till${c.tone ? " " + c.tone : ""}" aria-label="Tillaga"><span class="u4tili" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1-5.1-1.9 5.1-1.9z"/><path d="M19 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg></span><div class="u4tilt"><small>Tillaga${n > 1 ? ` · 1 af ${n}` : ""}</small><p>${c.t}</p><span>${c.s}</span></div><div class="u4tila"><button type="button" class="btn primary" ${c.a[1]} role="button">${c.a[0]}</button>${c.h && window.hugOnTill && hugOnTill() ? `<button type="button" class="btn u4tilh" data-act="u4hug:${E(c.h[0])}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/></svg>${E(c.h[1])}</button>` : ""}<button type="button" class="btn" data-act="u4till:${E(c.id)}:seinna">${n > 1 ? "Næsta" : "Seinna"}</button><button type="button" class="u4tilx" data-act="u4till:${E(c.id)}:hunsa" aria-label="Hunsa þessa tillögu" title="Hunsa"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></section>`; })() : "";
    const pjH4 = U4 && ps.length ? (() => {
      const icon = (p, f) => { const st0 = String(p.stada || ""), late = p.skiladagur && !isSkilad(p) && daysTo(p.skiladagur) < 0;
        const [c, d] = /bið/i.test(st0) ? ["amb", `<circle cx="8" cy="8" r="6.25"/><path d="M6.4 5.8v4.4M9.6 5.8v4.4"/>`] : /fyrirsp|beiðni|tilbo/i.test(st0) ? ["mut", `<circle cx="8" cy="8" r="6.25" stroke-dasharray="2.4 2.2"/>`] : [late ? "red" : "acc", `<circle cx="8" cy="8" r="6.25"/><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" stroke="none"/>`];
        return `<span class="u4st ${c}" title="${E(st0)}"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${d}</svg></span>`; };
      return `<section class="card ucard u4pj"><div class="uhch"><h3>Verkefni í gangi <span class="ucnt">${base.length}</span></h3><div class="u2pjs" role="group" aria-label="Röðun">${[["virkni", "Nýlega unnið"], ["skil", "Skil"], ["bidur", "Bíður mín"]].map(([k, l]) => `<button type="button" data-act="u1pjs:${k}" aria-pressed="${PJS === k}">${l}</button>`).join("")}</div><a href="#" data-act="tab:verk">Öll verkefni →</a></div><div class="u4rows">`
        + pl.map(p => { const f = inf.get(p.id), a0 = +p.aklst || 0, r0 = +p.timar || 0, pcx = a0 ? Math.round(r0 / a0 * 100) : 0, n = p.skiladagur && !isSkilad(p) ? daysTo(p.skiladagur) : null, onK = klP && klP.pid === p.id;
          const sk = n === null ? `<span class="u4d mut">–</span>` : `<span class="u4d${n < 0 ? " red" : n <= 3 ? " amb" : ""}">${n === 0 ? "Í dag" : n === 1 ? "Á morgun" : n < 0 ? fmtD(p.skiladagur) : fmtD(p.skiladagur)}</span>`;
          const team = [...new Set([me, ...(p.starfsmenn || [])].filter(sk2 => (p.starfsmenn || []).includes(sk2)))].slice(0, 3);
          return `<div class="u4r" ${tapAttr("verk", p.id)}>${icon(p, f)}<span class="u4nr">${E(p.nr || "")}</span><span class="u4t"><b>${E(p.stutt || p.nafn || "")}</b>${p.vidskiptavinur ? `<small>${E(p.vidskiptavinur)}</small>` : ""}${f?.live || onK ? `<em class="u4live">Klukka í gangi</em>` : ""}</span>`
            + (a0 ? `<span class="u4pr" title="${E(H(r0) + " af " + H(a0) + " klst.")}"><i><i style="width:${Math.min(100, pcx)}%"${pcx > 100 ? ' class="red"' : pcx > 80 ? ' class="amb"' : ""}></i></i><span>${pcx} %</span></span>` : `<span class="u4pr u4pr0"><span>${E(H(r0))} klst.</span></span>`)
            + sk + `<span class="u4av">${team.map(s2 => window.atrAv ? atrAv(s2) : "").join("")}</span>`
            + (MCP && ON("timar") ? `<span class="u4q">${onK ? `<button type="button" data-act="kedit">Klukka í gangi</button>` : klP ? "" : `<button type="button" data-act="kstart:${E(p.id)}" aria-label="Byrja klukku á ${E(p.nr || "")}"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>Klukka</button>`}<button type="button" data-act="u1pjt:${E(p.id)}">+ Tími</button></span>` : "") + `</div>`; }).join("")
        + `</div></section>`; })() : "";
    const MOD = { vika: ["Vikan framundan", "Skil, fundir og afhendingar vikunnar", 3, vfH], bidur: ["Bíður mín", "Það sem krefst aðgerðar", 2, bmH], vikan: ["Vikan þín", "Tímar á móti markmiði", 1, vikH], verkefni: ["Verkefni í gangi", "Framvinda og skil", 3, pjH4 || pjH], lykil: ["Lykiltölur", "Tímar, tilboð, óreikningsfært og skil", 3, lykH], till: ["Tillaga", "Ein ábending með aðgerð, reiknuð úr gögnunum", 3, tilH],
      dagurinn: ["Dagurinn", "Fundir, skil og afhendingar dagsins", 1, dagskraHTML()], framundan: ["Framundan", "Næstu 7 dagar", 2, hcard("Framundan", fr.length, "Ekkert næstu 7 daga.", fr, "hfram", it => relW(it.date) + (it.time ? " " + it.time : "") + " · " + it.title)] };
    // 2.223.0: einingar í eigin skrám bæta við spjöldum (IDAG_EXT: k → [heiti, lýsing, breidd, () => html, sjálfgefið á?])
    // Nýtt útlit (9.12.2026): „Dagurinn í dag“ (samantekt) endurtekur Dagskrá og Næst – sjálfgefið slökkt, kveikt í Sérsníða ef notandi vill
    const n3x = document.documentElement.classList.contains("n3");
    Object.entries(window.IDAG_EXT || {}).forEach(([k, v]) => { if (!MOD[k]) { let h = ""; try { h = v[3](); } catch (e) {} MOD[k] = [v[0], v[1], v[2], h, n3x && k === "samantekt" ? 0 : v[4]]; } });
    window.__idagMOD = Object.fromEntries(Object.entries(MOD).map(([k, v]) => [k, [v[0], v[1], v[2], v[4]]]));
    const L = idagLayout();
    Object.keys(MOD).forEach(k => { if (!L.order.includes(k)) L.order.splice(1, 0, k); });
    const body = L.order.filter(k => MOD[k] && (L.on[k] ?? MOD[k][4]) && MOD[k][3]).map(k => `<div class="u2m s${L.span[k] || MOD[k][2]}" data-idag="${k}">${MOD[k][3]}</div>`).join("");
    return `<div class="uhead uhh"><div><div class="spsup">${E(dayTitle(today))} <button type="button" class="btn u2sers" onclick="idagSersnida()"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>Sérsníða</button></div><h2 class="ptitle">${greet}${first ? ", <b>" + E(first) + "</b>" : ""}</h2></div></div>`
      + (window.vidveraBar ? vidveraBar() : "")   // 2.212.0: stimpilklukka efst á Í dag (líka í síma)
      + `<div class="u2grid">${body || `<div class="u2m s3"><section class="card ucard"><div class="uempty">Allar einingar eru faldar. <a href="#" onclick="idagSersnida();return false">Sérsníða Í dag</a></div></section></div>`}</div>`;
  };
  // ---- 2.139.0: uppsetning Í dag (á þessu tæki, fyrir hvern notanda) ----
  const IDAGK = () => "idag5:" + (window.ORG?.lsForskeyti || "") + ((typeof ME === "function" && ME()) || "");
  const IDEF0 = { order: ["vika", "bidur", "vikan", "verkefni", "dagurinn", "framundan", "lykil", "till"], on: { vika: 1, bidur: 1, vikan: 1, verkefni: 1 }, span: {} };
  /* 2.178.0: í U4 eru lykiltölur efst og Vikan framundan neðst (sjálfgefið); vistuð uppsetning fær lykiltölur efst einu sinni */
  /* 2.211.0: Í dag einfaldað – þrír hlutar: Bíður mín (⅔) og Vikan þín með klukku (⅓), svo Dagurinn. Lykiltölur, Tillaga, Verkefni í gangi
     og Vikan framundan eru áfram í Sérsníða en slökkt sjálfgefið (tölurnar eiga heima á sínum skjám). Ný lykilforskeyti (idag5:) svo allir fá
     nýju sjálfgefnu uppsetninguna einu sinni; hver og einn getur svo breytt henni. */
  const IDEF4 = { order: ["bidur", "vikan", "dagurinn", "verkefni", "vika", "framundan", "lykil", "till"], on: { bidur: 1, vikan: 1, dagurinn: 1 }, span: { bidur: 2, vikan: 1, dagurinn: 3 } };
  const u4on = () => typeof UTLIT !== "undefined" && UTLIT === "u4";
  // Ró (8.12.2026): Dagurinn sjálfgefið ⅓ (í mjóa dálkinum við hlið Bíður mín), eins og Ró-skjárinn hefur alltaf sýnt hann
  const IDEFro = { order: IDEF4.order, on: IDEF4.on, span: { bidur: 2, vikan: 1, dagurinn: 1 } };
  const IDEFx = () => document.documentElement.classList.contains("ro") ? IDEFro : u4on() ? IDEF4 : IDEF0;
  function idagLayout() { let L = null; try { L = JSON.parse(localStorage.getItem(IDAGK()) || "null"); } catch (e) {}
    const D = IDEFx(); if (!L || !Array.isArray(L.order)) return JSON.parse(JSON.stringify(D));
    L.on = L.on || {}; L.span = L.span || {};
    D.order.forEach(k => { if (!L.order.includes(k)) L.order.push(k); }); return L; }
  window.idagSersnida = () => { const M = window.__idagMOD || {}; let L = idagLayout();
    Object.keys(M).forEach(k => { if (!L.order.includes(k)) L.order.push(k); });   // 8.12.2026: einingar úr eigin skrám (IDAG_EXT) vantaði á listann
    const draw = () => `<div class="adh"><h2>Sérsníða Í dag</h2><button type="button" class="adx" aria-label="Loka" data-adclose>✕</button></div><p class="adp">Raðaðu, kveiktu og slökktu á einingum og veldu breidd. Breytingin gildir bara fyrir þig.</p><div class="adl">`
      + L.order.filter(k => M[k]).map((k, i) => `<div class="idr${(L.on[k] ?? M[k][3]) ? " on" : ""}" data-k="${k}"><span class="idmv"><button type="button" data-mv="-1" aria-label="Færa upp"${i ? "" : " disabled"}>▲</button><button type="button" data-mv="1" aria-label="Færa niður">▼</button></span><div class="idt"><b>${E(M[k][0])}</b><small>${E(M[k][1])}</small></div>`
        + `<select data-sp aria-label="Breidd">${[[3, "Full"], [2, "⅔"], [1, "⅓"]].map(([v, l]) => `<option value="${v}"${(L.span[k] || M[k][2]) == v ? " selected" : ""}>${l}</option>`).join("")}</select><label class="idsw"><input type="checkbox" data-on${(L.on[k] ?? M[k][3]) ? " checked" : ""} aria-label="Sýna ${E(M[k][0])}"><i></i></label></div>`).join("")
      + `</div><div class="adf"><a href="#" data-idreset>Endurstilla í sjálfgefið</a><span><button type="button" class="btn" data-adclose>Hætta við</button><button type="button" class="btn primary" data-idsave>Vista</button></span></div>`;
    const d = atrDrawer(draw(), "Sérsníða Í dag");
    const wire = () => { d.querySelectorAll(".idr").forEach(r => { const k = r.dataset.k;
        r.querySelectorAll("[data-mv]").forEach(b => b.onclick = () => { const o = L.order.filter(x => M[x]), j = o.indexOf(k), t = j + +b.dataset.mv; if (t < 0 || t >= o.length) return; [o[j], o[t]] = [o[t], o[j]]; L.order = [...o, ...L.order.filter(x => !M[x])]; d.innerHTML = draw(); wire(); });
        r.querySelector("[data-on]").onchange = e => { L.on[k] = e.target.checked ? 1 : 0; r.classList.toggle("on", e.target.checked); };
        r.querySelector("[data-sp]").onchange = e => { L.span[k] = +e.target.value; }; });
      d.querySelector("[data-idreset]").onclick = e => { e.preventDefault(); L = JSON.parse(JSON.stringify(IDEFx())); d.innerHTML = draw(); wire(); };
      d.querySelector("[data-idsave]").onclick = () => { try { localStorage.setItem(IDAGK(), JSON.stringify(L)); } catch (e) {} atrDrawerClose(); render(); }; };
    wire(); };
  // ---- 2.139.0: hliðarspjald frá hægri (tilkynningar, sérsníða) ----
  window.atrDrawer = (html, label) => { atrDrawerClose(true); const sc = document.createElement("div"); sc.className = "adscrim"; const d = document.createElement("aside"); d.className = "adrw"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", label || ""); d.innerHTML = html;
    document.body.append(sc, d); sc.onclick = () => atrDrawerClose(); d.addEventListener("click", e => {
      // 2.154.1: spjaldið er utan #view – smellir á data-act/data-open voru hvergi gripnir svo tilkynningar leiddu ekki neitt
      const a = e.target.closest("[data-act]"), o = !a && e.target.closest("[data-open]");
      if (a || o) { e.preventDefault(); atrDrawerClose(); setTimeout(() => { try { a ? doAct(a.dataset.act, a) : openDetail(o.dataset.open); } catch (er) { console.warn("drawer", er); } }, 0); return; }
      if (e.target.closest("[data-adclose]")) atrDrawerClose(); });
    window.__adKey = e => { if (e.key === "Escape") atrDrawerClose(); }; document.addEventListener("keydown", window.__adKey); setTimeout(() => (d.querySelector("input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea") || d.querySelector(".adx") || d.querySelector("button,a"))?.focus(), 30); return d; };   // ekki fyrsti hnappur: í Tilkynningum var það „Merkja allt lesið“ – Enter við opnun merkti allt
  window.atrDrawerClose = quick => { document.querySelectorAll(".adrw,.adscrim").forEach(x => { if (quick) x.remove(); else { x.classList.add("out"); setTimeout(() => x.remove(), 220); } }); if (window.__adKey) document.removeEventListener("keydown", window.__adKey); };
  // ---- 2.139.0: bjalla (lengst til hægri) og tilkynningar í spjaldi frá hægri ----
  const TKIC = { "Verk": "M8 4h8v3H8zM6 5.5H5v15h14v-15h-1M9 13l2 2 4-4", "Póstur": "M3.5 6h17v12h-17zM3.5 6l8.5 7 8.5-7", "Spjall": "M4 6.5h16v10H9l-5 4z", "Tilboð": "M6 3.5h9l3.5 3.5v13.5H6zM9 11h6M9 14.5h6", "Pantanir": "M5 7.5h14l-1.3 11a1.5 1.5 0 0 1-1.5 1.3H7.8a1.5 1.5 0 0 1-1.5-1.3zM9 10V6.5a3 3 0 0 1 6 0V10", "Verkefni": "M3.5 7h17v12.5h-17zM8 7V4.5h8V7", "Reikningar": "M3.5 6h17v12h-17zM3.5 10h17", "Lager": "M4 8l8-4 8 4v8l-8 4-8-4z" };
  window.u1TilkN = () => { try { return tilkItems().filter(x => !u1Seen(x)).length; } catch (e) { return 0; } };
  window.u1Bell = () => { let un = 0; try { un = tilkItems().filter(x => !u1Seen(x)).length; } catch (e) {}
    let b = document.getElementById("u2bell"); if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "u2bell"; b.className = "u2bell"; b.onclick = () => u1Tilk(); document.body.append(b); }
    b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>${un ? `<span>${un > 99 ? "99+" : un}</span>` : ""}`;
    b.setAttribute("aria-label", "Tilkynningar" + (un ? ", " + un + " ólesnar" : "")); };
  window.u1Tilk = (f = "") => { const xs = tilkItems(), un = xs.filter(x => !u1Seen(x)), t0 = isoD(today);
    const L2 = f === "un" ? un : xs, td = L2.filter(x => String(x.date || "").slice(0, 10) >= t0 || !x.date), fy = L2.filter(x => !(String(x.date || "").slice(0, 10) >= t0 || !x.date));
    const row = it => `<div class="tkr${u1Seen(it) ? "" : " un"}" ${att(it)} data-tkid="${E(tkId(it))}"><span class="tki"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${TKIC[it.k] || "M12 3v18M3 12h18"}"/></svg></span><div class="tkx"><b>${E(it.title)}</b>${it.sub && it.sub !== it.k ? `<span>${E(it.sub)}</span>` : ""}<small>${E(it.k)}${it.date ? " · " + E(tkWhen(it.date)) : ""}</small></div>${u1Seen(it) ? "" : "<i></i>"}</div>`;
    const html = `<div class="adh"><h2>Tilkynningar</h2><span><a href="#" data-tkall>Merkja allt lesið</a><button type="button" class="adx" aria-label="Loka" data-adclose>✕</button></span></div><div class="adtabs"><button type="button" data-tkf=""${f ? "" : ' class="on"'}>Allt</button><button type="button" data-tkf="un"${f === "un" ? ' class="on"' : ""}>Ólesið${un.length ? " <b>" + un.length + "</b>" : ""}</button></div>`
      + `<div class="adl">${td.length ? `<div class="adg">Í dag</div>${td.map(row).join("")}` : ""}${fy.length ? `<div class="adg">Fyrr</div>${fy.map(row).join("")}` : ""}${L2.length ? "" : `<div class="uempty">Engar ${f ? "ólesnar " : ""}tilkynningar.</div>`}</div><div class="adf"><a href="#" data-act="tab:hnyl" data-adclose>Sjá allar tilkynningar →</a></div>`;
    const d = atrDrawer(html, "Tilkynningar");
    d.querySelectorAll("[data-tkf]").forEach(b => b.onclick = () => u1Tilk(b.dataset.tkf));
    d.querySelector("[data-tkall]").onclick = e => { e.preventDefault(); u1MarkSeen(); u1Tilk(f); };
    d.querySelectorAll(".tkr").forEach(r => r.addEventListener("click", () => { const s0 = seenSet(); s0.add(r.dataset.tkid); try { localStorage.setItem(SEENK, JSON.stringify([...s0].slice(-500))); } catch (e) {} setTimeout(() => { atrDrawerClose(); u1Bell(); }, 0); })); };
  /* ---------- 2.194.0 (U4): innskráning – fyrirsögn, skýrari hnappar og skýring. Sömu hnappar (login-ms / login-gestur), sama virkni. ---------- */
  const u4Login = () => { const L = document.getElementById("login"); if (!L || L.dataset.u4 || typeof UTLIT === "undefined" || UTLIT !== "u4") return; L.dataset.u4 = "1";
    const p = L.querySelector(".login-in > p"), ms = document.getElementById("login-ms"), g = document.getElementById("login-gestur"), co = window.ORG?.nafn || "";
    if (p) { p.insertAdjacentHTML("beforebegin", `<h1 class="u4lh">Velkomin</h1>`); p.textContent = co ? `Skráðu þig inn hjá ${co}.` : "Skráðu þig inn."; }
    const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    if (ms) ms.innerHTML = ico('<path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14M10 16l4-4-4-4M14 12H4.5"/>') + "Skrá inn með Microsoft";
    if (g) g.textContent = "Ég er gestur";
    // Merkin (myndir) hlaðin áður en spjaldið birtist – annars birtast þau hvert á eftir öðru (allt að 1,2 s bið)
    const im = [...L.querySelectorAll(".login-in img")].filter(i => i.getAttribute("src"));
    if (im.some(i => !i.complete)) { L.classList.add("u4wait"); const done = () => L.classList.remove("u4wait");
      Promise.all(im.map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve())).then(done); setTimeout(done, 1200); }
    L.querySelector(".lval")?.insertAdjacentHTML("afterend", `<small class="u4lf">Starfsfólk${co ? " " + E(co) : ""} notar vinnunetfangið sitt. Gestir nota netfangið sem þeim var boðið með.</small>`); };
  u4Login(); document.addEventListener("DOMContentLoaded", u4Login);
  /* ---------- 9.12.2026: innskráning C2 í nýja útlitinu (html.ro.n3) – beint á bakgrunni, engin spjöld ----------
     Sömu einingar og áður (#login-ms, #login-msg, merkin) eru færðar í tvo hluta: .nyl-art (merki, setning, fyrirtæki) og .nyl-form.
     Gestahnappurinn er falinn (Dagur 9.12.2026: „til að byrja með“) en helst í DOM svo firebase.js sé óbreytt. Útlit: ro-nytt.css. */
  const n3Login = () => { const L = document.getElementById("login"), H = document.documentElement;
    if (!L || L.dataset.nyl || !L.dataset.u4 || !H.classList.contains("n3")) return; L.dataset.nyl = "1";
    const In = L.querySelector(".login-in"), co = window.ORG?.nafn || "", lg = L.querySelector(".llogo"), lco = document.getElementById("login-colog"),
      h1 = L.querySelector(".u4lh"), p = L.querySelector(".login-in > p"), lval = L.querySelector(".lval"), lf = L.querySelector(".u4lf"), msg = document.getElementById("login-msg"),
      ms = document.getElementById("login-ms"), g = document.getElementById("login-gestur");
    if (!In || !lval) return;
    const art = document.createElement("div"); art.className = "nyl-art";
    if (lg) art.append(lg);
    art.insertAdjacentHTML("beforeend", `<p class="nyl-tag">Allt sem skiptir máli <b>á&nbsp;einum&nbsp;stað.</b></p>`);
    /* Tölva: sýnispjöld úr Í dag (+ Huginn þar sem hann er í boði, ORG.claude) í auða svæðinu (Dagur 9.12.2026, kostur A – almenn sýnigögn, snyrtileg grind).
       Aðeins skraut (aria-hidden); ro-nytt.css sýnir þau á breiðum og nógu háum skjá, og tvö + Hugin í síma (P1). */
    art.querySelector(".nyl-tag").insertAdjacentHTML("beforebegin", `<div class="nyl-sp" aria-hidden="true">
      <div class="nyl-k"><small>Næst</small><b><i style="--c:#5682BB"></i>Verkefni A – Harpa</b><span>10:00 – 12:00</span><b style="margin-top:6px"><i style="--c:#519160"></i>Fundur – Verkefni B</b><span>14:00 – 15:00</span></div>
      <div class="nyl-k"><small>Vikan þín</small><em>31,5<u>klst.</u></em><p class="nyl-bar"><i style="height:70%"></i><i style="height:92%"></i><i style="height:56%"></i><i class="nyl-of" style="height:36%"></i><i class="nyl-of" style="height:18%"></i></p></div>
      <div class="nyl-k"><small>Pantanir í dag</small><p class="nyl-ev" style="--c:#519160"><b>Búnaður</b><span>afhent 14:00</span></p><p class="nyl-ev" style="--c:#AB723C"><b>Svið</b><span>sótt 16:30</span></p></div>
      <div class="nyl-k"><small>Bíður mín</small><em>4</em><span>2 tilboð · 2 erindi</span></div>${window.ORG && ORG.claude ? `
      <div class="nyl-k nyl-hg"><small><i></i>Huginn</small><p class="nyl-q">Hvað fer út á morgun?</p><p class="nyl-a">Þrjár pantanir: Búnaður, Svið og Ljós. Allar staðfestar.</p></div>` : ""}</div>`);
    /* Sími: tilkynningastafli í stað spjaldanna (Dagur 9.12.2026 kl. 16:20) – fremsta tilkynningin og tvær á bak við, eins og á lásskjá. */
    const nm = (lg && lg.querySelector(".lmark")) ? lg.querySelector(".lmark").outerHTML.replace('class="lmark"', 'class="nyl-nim"').replace(/ role="img" aria-label="[^"]*"/, "") : "";
    art.querySelector(".nyl-tag").insertAdjacentHTML("beforebegin", `<div class="nyl-tk" aria-hidden="true">
      <div class="nyl-nt"><span class="nyl-ni">${nm}</span><div><p><b>Atrium</b><span>núna</span></p><b>Ný pöntun frá viðskiptavini</b><span>Búnaður og svið · afhending fös. 14:00</span></div></div>
      <div class="nyl-nt"></div><div class="nyl-nt"></div></div>`);
    if (lco && lco.getAttribute("src") && co && co !== "Atrium") { const c = document.createElement("div"); c.className = "nyl-co"; c.append(lco); c.insertAdjacentHTML("beforeend", `<span>Vinnusvæði ${E(co)}</span>`); art.append(c); }
    else if (lco) lco.hidden = true;
    const f = document.createElement("div"); f.className = "nyl-form";
    if (h1) { h1.textContent = "Skráðu þig inn"; f.append(h1); }
    if (p) { p.textContent = co && co !== "Atrium" ? `Með vinnuaðgangi ${co} hjá Microsoft.` : "Með vinnuaðganginum þínum hjá Microsoft."; f.append(p); }
    f.append(lval);
    if (lf) { lf.textContent = co && co !== "Atrium" ? `Notaðu vinnunetfangið þitt hjá ${co}.` : "Notaðu vinnunetfangið þitt."; f.append(lf); }
    if (msg) f.append(msg);
    if (ms) ms.innerHTML = `<span class="nyl-ms" aria-hidden="true"><svg viewBox="0 0 21 21"><rect width="10" height="10" fill="#F25022"/><rect x="11" width="10" height="10" fill="#7FBA00"/><rect y="11" width="10" height="10" fill="#00A4EF"/><rect x="11" y="11" width="10" height="10" fill="#FFB900"/></svg></span>Skrá inn með Microsoft`;
    if (g) g.hidden = true;
    In.querySelector(".lpair")?.remove();   // tómur eftir að merkin voru færð
    In.prepend(art); In.append(f);
    /* iPhone-heimaskjásapp (iOS 26): föst lög ná ekki niður fyrir svæði heimastikunnar. Norðurljósin liggja því á html (ro-nytt.css).
       Hér er aðeins mælt hve mikið vantar upp á (skjárinn − innerHeight → --nyl-d), svo neðra bil formsins tvöfaldist ekki:
       heimastikan er þá þegar fyrir neðan innskráninguna. Aðeins í uppréttu heimaskjásappi. */
    const gap = () => { let d = 0; try { if ((navigator.standalone || matchMedia("(display-mode: standalone)").matches) && innerHeight > innerWidth) d = Math.max(0, Math.min(80, Math.max(screen.height, screen.width) - innerHeight)); } catch (e) {} L.style.setProperty("--nyl-d", d + "px"); let sh = 0; try { if (navigator.standalone || matchMedia("(display-mode: standalone)").matches) sh = innerHeight > innerWidth ? Math.max(screen.height, screen.width) : Math.min(screen.height, screen.width); } catch (e) {}
      H.style.setProperty("--nyl-sh", sh + "px"); };   // heimaskjásapp: norðurljósin á html ná yfir allan skjáinn (100lvh nær þar ekki niður – skjámynd Dags 9.12 kl. 17:49)
    gap(); addEventListener("resize", gap);
    /* Sími og spjaldtölva upprétt: hæð formsins → --nyl-fh (staflinn/spjöldin miðjast í auða svæðinu ofan við það); staflinn falinn ef hann kemst ekki fyrir með 24 px bili. */
    const fit = () => { if (L.hidden) return; L.style.setProperty("--nyl-fh", (innerWidth < 900 ? f.offsetHeight : 0) + "px");
      const tk = art.querySelector(innerWidth < 600 ? ".nyl-tk" : ".nyl-sp"); art.querySelectorAll(".nyl-x").forEach(e => e.classList.remove("nyl-x"));   // sími: stafli · spjaldtölva upprétt: spjöld
      if (!tk || innerWidth >= 900) return; const t = tk.getBoundingClientRect(), up = (art.querySelector(".nyl-co") || art.querySelector(".nyl-tag")).getBoundingClientRect().bottom, dn = f.getBoundingClientRect().top;
      const lb = innerWidth < 600 && lg ? art.querySelector(".nyl-tag").getBoundingClientRect().top - lg.getBoundingClientRect().bottom : 99;   /* 10.12.2026: í síma liggja setning og stafli saman – bilið upp að merkinu má ekki hverfa */
      if (t.top - up < 24 || dn - t.bottom < 24 || lb < 24) tk.classList.add("nyl-x"); };
    fit(); addEventListener("resize", fit); new MutationObserver(fit).observe(L, { attributes: true, attributeFilter: ["hidden"] });
    /* Greining (Dagur 9.12): ?diag, eða 5 smellir á Atrium-merkið (heimaskjásapp getur ekki bætt við ?diag), sýnir mælingar efst. */
    const diag = () => { const v = u => { const e = document.createElement("div"); e.style.cssText = "position:fixed;top:0;left:-9px;width:1px;height:" + u + ";visibility:hidden"; L.append(e); const h = e.getBoundingClientRect().height; e.remove(); return Math.round(h); };
      const sb = (() => { const e = document.createElement("div"); e.style.cssText = "position:fixed;bottom:0;height:env(safe-area-inset-bottom,0px);width:1px;visibility:hidden"; L.append(e); const h = e.getBoundingClientRect().height; e.remove(); return Math.round(h); })();
      let sa = "?"; try { sa = matchMedia("(display-mode: standalone)").matches ? "já" : "nei"; } catch (e) {}
      const r = [["útgáfa", typeof APP_VERSION !== "undefined" ? APP_VERSION : "?"], ["SW stýrir", navigator.serviceWorker && navigator.serviceWorker.controller ? "já" : "nei"],
        ["innerHeight", innerHeight], ["outerHeight", outerHeight], ["screen", screen.width + "×" + screen.height], ["visualViewport", window.visualViewport ? Math.round(visualViewport.height) : "?"],
        ["100lvh / svh / dvh", v("100lvh") + " / " + v("100svh") + " / " + v("100dvh")], ["safe-area bottom", sb], ["skjal (scrollHeight)", document.documentElement.scrollHeight], ["display-mode standalone", sa], ["navigator.standalone", String(navigator.standalone)],
        ["nyl-sa", H.classList.contains("nyl-sa") ? "já" : "nei"], ["--nyl-sh", H.style.getPropertyValue("--nyl-sh") || "–"], ["þema", H.dataset.theme]];
      let d = document.getElementById("nyl-diag"); if (!d) { d = document.createElement("pre"); d.id = "nyl-diag"; d.style.cssText = "position:absolute;z-index:99;top:calc(env(safe-area-inset-top,0px) + 6px);right:6px;margin:0;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.78);color:#fff;font:11px/1.45 ui-monospace,Menlo,monospace;pointer-events:auto;white-space:pre"; L.append(d); d.onclick = () => d.remove(); }
      d.textContent = r.map(x => x[0] + ": " + x[1]).join("\n"); };
    try { if (new URLSearchParams(location.search).has("diag")) setTimeout(diag, 600); } catch (e) {}
    let nT = 0, nN = 0; lg && lg.addEventListener("click", () => { const t = Date.now(); nN = t - nT < 600 ? nN + 1 : 1; nT = t; if (nN >= 5) { nN = 0; diag(); } }); };
  n3Login(); document.addEventListener("DOMContentLoaded", n3Login);

  /* ---------- 2.192.0 (U4, áfangi 3): strjúkaðgerðir í síma ----------
     Strokið til vinstri á línu sýnir aðgerðir hægra megin (eins og í iOS):
     - Verkefni í gangi (Í dag): sömu flýtiaðgerðir og birtast við hover á tölvu (.u4q – Klukka / + Tími).
     - Tilkynningar: „Lesið“ á ólesinni tilkynningu.
     Aðeins snerting (touch), aðeins U4. Smellur á línu virkar eins og áður; strokur opnar ekki línuna. */
  const SWP = [
    { sel: "#view .u4r", acts: r => [...r.querySelectorAll(".u4q button[data-act]")].map((b, i) => ({ l: b.textContent.trim() || "Aðgerð", t: i === 0 ? "acc" : "", run: () => doAct(b.dataset.act, b) })) },
    // 2.200.0: verkefnalisti og tímafærslur í síma
    { sel: "#view .smlc > .urow[data-open^='verk:']", acts: r => { const id = r.dataset.open.slice(5), k = (() => { try { return klukka(); } catch (e) { return null; } })();
        if (!MCP || !ON("timar")) return [];
        return [...(k ? [] : [{ l: "Klukka", t: "acc", run: () => doAct("kstart:" + id) }]), { l: "+ Tími", t: "", run: () => doAct("u1pjt:" + id) }]; } },
    { sel: "#view .smlc > .urow[data-open^='time:']", acts: r => { const id = r.dataset.open.slice(5); if (!MCP) return [];
        return [{ l: "Afrita", t: "", run: () => doAct("u1tcp:" + id) }, { l: "Eyða", t: "red", run: () => doAct("del:time:" + id) }]; } },
    { sel: ".adrw .tkr.un", acts: r => [{ l: "Lesið", t: "acc", run: () => { const s0 = seenSet(); s0.add(r.dataset.tkid); try { localStorage.setItem(SEENK, JSON.stringify([...s0].slice(-500))); } catch (e) {}
        const f = r.closest(".adrw")?.querySelector("[data-tkf].on")?.dataset.tkf || ""; u1Bell(); u1Tilk(f); } }] }
  ];
  const swOn = () => typeof UTLIT !== "undefined" && UTLIT === "u4" && innerWidth < 1024;
  let SW = null, swOpen = null, swEat = 0;
  const swSet = (r, x, anim) => { r.classList.toggle("u4swa", !!anim); r.style.setProperty("--sw", x + "px"); const t = r.querySelector(":scope > .u4sw"); if (t) t.style.width = Math.max(0, -x) + "px"; };
  const swClose = (r, anim = true) => { if (!r) return; swSet(r, 0, anim); setTimeout(() => { if (r !== swOpen && r !== SW?.r) { r.querySelector(":scope > .u4sw")?.remove(); r.classList.remove("u4swon", "u4swa"); } }, anim ? 260 : 0); if (swOpen === r) swOpen = null; };
  document.addEventListener("touchstart", e => {
    if (!swOn() || e.touches.length !== 1) return; const t0 = e.touches[0];
    if (swOpen && !e.target.closest(".u4sw")) { const o = swOpen; swClose(o); if (o.contains(e.target)) { swEat = Date.now(); return; } }
    const cfg = SWP.find(c => e.target.closest(c.sel)); if (!cfg || e.target.closest(".u4sw")) return;
    const r = e.target.closest(cfg.sel), A = cfg.acts(r); if (!A.length) return;
    SW = { r, A, x0: t0.clientX, y0: t0.clientY, dx: 0, on: false, dead: false };
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (!SW || SW.dead) return; const t0 = e.touches[0], dx = t0.clientX - SW.x0, dy = t0.clientY - SW.y0;
    if (!SW.on) { if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { SW.dead = true; return; } if (Math.abs(dx) < 10) return;
      SW.on = true; const r = SW.r; if (!r.querySelector(":scope > .u4sw")) { const tr0 = document.createElement("div"); tr0.className = "u4sw"; tr0.setAttribute("role", "group"); tr0.setAttribute("aria-label", "Aðgerðir");
        tr0.innerHTML = SW.A.map((a, i) => `<button type="button" class="${a.t}" data-swi="${i}">${E(a.l)}</button>`).join(""); tr0._A = SW.A; r.append(tr0); }
      r.classList.add("u4swon"); SW.w = SW.A.length * 84; }
    const base = swOpen === SW.r ? -SW.w : 0; let x = Math.min(0, base + dx); if (x < -SW.w) x = -SW.w - (-SW.w - x) * 0.25;
    SW.dx = x; swSet(SW.r, x, false);
  }, { passive: true });
  document.addEventListener("touchend", () => {
    if (!SW) return; const s = SW; SW = null; if (!s.on) return; swEat = Date.now();
    if (s.dx < -Math.min(56, s.w / 2)) { swSet(s.r, -s.w, true); swOpen = s.r; } else swClose(s.r);
  }, { passive: true });
  document.addEventListener("touchcancel", () => { if (SW?.on) swClose(SW.r); SW = null; }, { passive: true });
  document.addEventListener("click", e => {
    const b = e.target.closest(".u4sw [data-swi]");
    if (b) { e.preventDefault(); e.stopPropagation(); const tr0 = b.closest(".u4sw"), a = tr0._A?.[+b.dataset.swi], r = tr0.parentElement; swClose(r, false); try { a?.run(); } catch (x) { console.warn("swipe", x); } return; }
    if (Date.now() - swEat < 400) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  window.addEventListener("scroll", () => { if (swOpen) swClose(swOpen); }, { passive: true, capture: true });

  // Dagskrá dagsins neðst á Heim › Yfirlit (2.52.1): fundir, skil og viðburðir dagsins + afhendingar og skil pantana, í tímaröð
  function dagskraHTML() {
    const t = isoD(today), hm = w => { const m = String(w || "").match(/T(\d\d:\d\d)/) || String(w || "").match(/^(\d\d:\d\d)/); return m ? m[1] : ""; }, ag = [];
    let cal = new Map(); try { cal = calItems(); } catch (e) {}
    (cal.get(t) || []).filter(i => !i.span && !i.done).forEach(i => ag.push({ time: hm(i.when), title: i.title || "", sub: i.nr || "", kind: i.kind || "", open: i.open }));
    (window.salaAPI?.PN?.() || []).filter(P => !window.tbMine || tbMine(P)).forEach(P => { // 2.86.1: aðeins pantanir sem notandinn er skráður á
      const fra = String(P.fra || "").slice(0, 10), til = String(P.til || P.fra || "").slice(0, 10), who = P.tengilidur || P.vidskiptavinur || "";
      if (fra === t && ["Ný", "Staðfest"].includes(P.stada)) ag.push({ time: hm(P.fra), title: [P.nr, P.heiti].filter(Boolean).join(" "), sub: who, kind: "Afhending", open: "tb:" + P.id });
      if (P.stada === "Afhent" && (!window.pnSkil || pnSkil(P)) && til && til <= t) ag.push({ time: hm(P.til), title: [P.nr, P.heiti].filter(Boolean).join(" "), sub: who, kind: til < t ? "Skil – seint" : "Skil pöntunar", open: "tb:" + P.id, late: til < t });
    });
    ag.sort((x, y) => (x.time || "99").localeCompare(y.time || "99"));
    window.__roDag = ag;   // Ró (ro-idag.js) les sömu dagskrá
    // 2.238.0 (U1): Dagurinn sem tímalína – lóðrétt lína, liðið dofnar, blá núna-lína milli liðins og komandi
    let nuEnd = ""; { const n = new Date(), nu = String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0"); let sett = false;
      ag.forEach(a => { if (a.time && a.time < nu && !a.late) a.past = true; if (!sett && (!a.time || a.time >= nu)) { a.nu = nu; sett = true; } });
      if (!sett && ag.length) nuEnd = nu; }
    const rows = ag.map(a => `${a.nu ? `<div class="udnow" aria-label="Núna"><span>${E(a.nu)}</span></div>` : ""}<div class="udsr${a.late ? " late" : ""}${a.past ? " past" : ""} k-${/Afhending|Leiga út/.test(a.kind) ? "afh" : /Skil/.test(a.kind) && !/seint/.test(a.kind) ? "skil" : /seint/.test(a.kind) ? "late" : /Fund/i.test(a.kind) ? "fund" : "ann"}" ${a.open ? `data-open="${E(a.open)}" role="button" tabindex="0"` : ""}><span class="udst">${E(a.time || "–")}</span><span class="udsx"><b>${E(a.title)}</b>${a.sub ? `<small>${E(a.sub)}</small>` : ""}</span><span class="r">${pill(a.kind, a.late ? "late" : "")}</span></div>`).join("");
    const rowsN = rows + (nuEnd ? `<div class="udnow" aria-label="Núna"><span>${E(nuEnd)}</span></div>` : "");
    return `<section class="card ucard udags"><div class="uhch"><h3>Dagurinn${ag.length ? ` <span class="m">${ag.length}</span>` : ""}</h3><a href="#" data-act="tab:dteymi">Dagatal →</a></div>${rowsN || `<div class="uempty">Ekkert á dagskrá í dag.</div>`}</section>`;
  }
  // Lesnar tilkynningar (á þessu tæki)
  const SEENK = "u1seen:" + (window.ORG?.lsForskeyti || "");
  const seenSet = () => { try { return new Set(JSON.parse(localStorage.getItem(SEENK) || "[]")); } catch (e) { return new Set(); } };
  const tkId = x => [x.k, x.title, x.date || ""].join("|");
  const u1Seen = x => seenSet().has(tkId(x));
  window.u1MarkSeen = () => { const s0 = seenSet(); tilkItems().forEach(x => s0.add(tkId(x))); try { localStorage.setItem(SEENK, JSON.stringify([...s0].slice(-500))); } catch (e) {} render(); };
  const hlist = (title, items, chipsArr, key, opt = {}) => {
    const f = st.vf[key] ?? (opt.def || ""), xs = items.filter(it => SQ() || !f || (opt.flt ? opt.flt(it, f) : it.k === f));
    const cols = opt.cols || ["Tegund", "Atriði", "Dags.", ""];
    return lhead("Heim", title, opt.btn || "") + `<div class="ulbar">${chips(opt.chips || [["", "Allt · " + items.length], ...chipsArr.map(c => [c, c])], f, "u1vf:" + key)}</div>`
      + `<div class="ucols uh"><span>${cols[0]}</span><span>${cols[1]}</span><span>${cols[2]}</span><span class="r">${cols[3]}</span></div>`
      + (xs.map(it => opt.row ? opt.row(it) : `<div class="urow uh" ${att(it)}><span class="m">${E(it.k)}</span><span class="t">${E(it.title)}${it.sub ? `<span class="m"><i class="msep"> · </i>${E(it.sub)}</span>` : ""}</span><span class="m">${E(it.date ? fmtD(it.date) + (it.time ? " " + it.time : "") : "")}</span><span class="r">${pill(it.pill, it.dark)}</span></div>`).join("") || `<div class="uempty">Ekkert hér.</div>`);
  };
  /* Tiltekt 23.12.2026 (Dagur „já“ kl. 16:07): það sem sían tekur úr Bíður mín en á hvergi annars staðar leið frá Í dag
     (vörur undir lágmarki, óreikningsfært, ógreiddir reikningar) fær eina gráa línu neðst. Hún er ekki talin með í tölunni. */
  const bmEinnig = () => { const ok = (() => { try { return oklItems(); } catch (e) { return []; } })(), b = (act, t) => `<button type="button" data-act="${act}">${E(t)}</button>`, x = [];
    const lg = ok.filter(it => it.k === "Lager" && /lágmark/.test(it.sub || "")).length; if (lg) x.push(b("u1kpf:svorur:low", lg === 1 ? "1 vara undir lágmarki" : lg + " vörur undir lágmarki"));
    if (ok.some(it => /^oreikn:/.test(String(it.open || "")))) x.push(b("u1kpf:trk:oreikn", "Óreikningsfært"));
    const og = ok.find(it => it.act === "u1go:trk:"); if (og) x.push(b("u1go:trk:", String(og.title || "").split(" · ")[0]));
    return x.length ? `<p class="ubme">Einnig: ${x.join('<i class="msep"> · </i>')}</p>` : ""; };
  U.hfrag = () => { const n3 = bmN3(), xs = n3 ? bmLinur() : oklItems(); return hlist(n3 ? "Bíður mín" : "Óklárað", xs, [...new Set(xs.map(x => x.k))], "hfrag") + (n3 ? bmEinnig() : ""); };
  U.hfram = () => { const xs = framItems(14), w7 = xs.filter(x => daysTo(x.date) <= 7);
    return hlist("Framundan", xs, [], "hfram", { def: "7", btn: nbtn("Fundur").replace(/data-act="fabnew[^"]*"/, 'data-act="add:fund"'), cols: ["Dags.", "Atriði · Verkefni", "Kl.", "Tegund"],
      chips: [["7", "7 dagar · " + w7.length], ["Fundur", "Fundir"], ["Skil", "Skil"], ["Afhending", "Afhendingar"], ["", "14 dagar · " + xs.length]],
      flt: (it, f) => f === "7" ? daysTo(it.date) <= 7 : it.pill === f || it.k === f,
      row: it => `<div class="urow uh" ${att(it)}><span class="m">${E(fmtD(it.date))}</span><span class="t">${E(it.title)}${it.sub ? `<span class="m"><i class="msep"> · </i>${E(it.sub.replace(/^(Fundur|Skil[^·]*|Afhending) · ?/, ""))}</span>` : ""}</span><span class="m">${E(it.time || "")}</span><span class="r">${pill(it.pill)}</span></div>` }); };
  // 2.88.8: tími tilkynningar – í dag: kl. 21:40 · í gær: Í gær kl. 18:15 · annars dagsetning
  const tkWhen = v => { if (!v) return ""; const s0 = String(v), x = new Date(s0.length <= 10 ? s0 + "T12:00:00" : s0); if (isNaN(x)) return "";
    const t0 = new Date(); t0.setHours(0, 0, 0, 0); const dd = Math.round((new Date(x.getFullYear(), x.getMonth(), x.getDate()) - t0) / 864e5), hasT = s0.length > 10;
    const kl = hasT ? "kl. " + String(x.getHours()).padStart(2, "0") + ":" + String(x.getMinutes()).padStart(2, "0") : "";
    if (dd === 0) return kl || "Í dag"; if (dd === -1) return "Í gær" + (kl ? " " + kl : ""); return fmtD(s0.slice(0, 10)); };
  window.tkWhen = tkWhen;
  U.hnyl = () => { const xs = tilkItems(), un = xs.filter(x => !u1Seen(x));
    return hlist("Tilkynningar", xs, [], "hnyl", { def: "unread", btn: `<button type="button" class="btn primary" onclick="u1MarkSeen()">Merkja lesið</button>`, cols: ["Uppruni", "Frá · Efni", "Tími", ""],
      chips: [["unread", "Ólesið · " + un.length], ...[...new Set(xs.map(x => x.k))].map(c => [c, c]), ["", "Allt · " + xs.length]],
      flt: (it, f) => f === "unread" ? !u1Seen(it) : it.k === f,
      row: it => `<div class="urow uh" ${att(it)}><span class="m">${E(it.k)}</span><span class="t">${E(it.title)}${it.sub ? `<span class="m"><i class="msep"> · </i>${E(it.sub)}</span>` : ""}</span><span class="m">${E(tkWhen(it.date))}</span><span class="r">${pill(u1Seen(it) ? "Lesið" : "Nýtt", !u1Seen(it))}</span></div>` }); };

  /* ---------- aðgerðir ---------- */
  // 2.153.2: tilkynning um tengdan póst – opnar nýjasta póstinn í þræðinum; annars Samskipti verkefnisins; annars pósthólfið
  window.ACT_EXT = window.ACT_EXT || {};
  ACT_EXT.u4till = function (k, r) { const id = r.slice(0, -1).join(":"), how = r[r.length - 1]; let D = {}; try { D = JSON.parse(localStorage.getItem("u4till") || "{}") || {}; } catch (e) {}
    const t = new Date(); t.setHours(23, 59, 59, 0); D[id] = how === "hunsa" ? Date.now() + 14 * 864e5 : t.getTime(); Object.keys(D).forEach(x => { if (D[x] < Date.now()) delete D[x]; });
    try { localStorage.setItem("u4till", JSON.stringify(D)); } catch (e) {} render(); };
  ACT_EXT.tkpo = function (k, r) { const t = (S?.thraedir || []).find(x => x.id === r.join(":")); if (!t) { doAct("tab:postur"); return; }
    const m = tr0(() => window.poConvLast && poConvLast(t.conv));
    if (m && m.id) { openDetail("post:" + m.id); return; }
    if (t.verkefniId && findProj(t.verkefniId)) { openDetail("verk:" + t.verkefniId); setTimeout(() => { if (typeof setDtab === "function" && DTAB !== "fundir") setDtab("fundir"); render(); }, 0); return; }
    doAct("tab:postur"); };
  Object.assign(window.ACT_EXT = window.ACT_EXT || {}, {
    u1: async function (k, r) {
      const v = r.join(":");
      if (k === "u1wk") { st.wk = v === "0" ? 0 : st.wk + (+v); render(); return; }
      if (k === "u1ff") { st.ff = v; st.sel.clear(); render(); return; }
      if (k === "u1innra") { st.ff = "Án verkefnis"; st.sel.clear(); tab = "tfaer"; DETAIL = null; render(); return; }
      if (k === "u1tproj") { const [id, pid] = r, q0 = findProj(pid); if (!q0) return;
        await saveSnapshot(s => { const e = (s.timar?.faerslur || []).find(x => String(x.id) === id); if (!e) return; e.verkefniId = q0.id; e.nr = q0.nr; e.undirverkId = null; e.lysing = String(e.lysing || "").replace(/^Innra – /, ""); });
        toast("Tíminn færður á " + q0.nr + " – hann birtist nú í Reikningum"); render(); return; }
      if (k === "u1sel") { if (!v) st.sel.clear(); else st.sel.has(v) ? st.sel.delete(v) : st.sel.add(v); render(); return; }
      if (k === "u1rep") { st.rep = v; render(); return; }
      if (k === "u1rp") { st.rp = v; render(); return; }
      if (k === "u1grp") { st.grp = v; render(); return; }
      if (k === "u1vt") { st.vt = v; render(); return; }
      if (k === "u1mkE") { const q = VRget(v); if (!q) return; const n = +q.fjoldi || 0, pre = q.nr || "X"; await saveV(v, x => { x.eintok = [...Array(n)].map((_, i) => ({ nr: pre + "-" + String(i + 1).padStart(2, "0"), stada: "ok" })); }); st.vt = "eintok"; render(); return; }
      if (k === "u1es") { const [id, i, val] = [r[0], +r[1], r[2]]; await saveV(id, x => { if (x.eintok?.[i]) x.eintok[i].stada = val; }); render(); return; }
      if (k === "u1qr") { const q = VRget(v); if (q) printQR(q); return; }
      if (k === "u1scan") { scanQR(); return; }
      if (k === "u1dmg") { st.dmg = v || null; render(); return; }
      if (k === "u1dmgS") { const e = document.getElementById("u1dE")?.value || "", l = document.getElementById("u1dL")?.value || "", rf = document.getElementById("u1dR")?.value || ""; if (!l.trim()) { toast?.("Skrifaðu lýsingu"); return; }
        await saveV(v, x => { (x.skemmdir = x.skemmdir || []).push({ id: (crypto.randomUUID?.() || String(Date.now())).replace(/-/g, ""), eintak: e, lysing: l.trim(), ref: rf.trim(), dags: new Date().toISOString(), af: ME(), stada: "opin" }); const u = (x.eintok || []).find(y => y.nr === e); if (u) u.stada = "skodun"; });
        st.dmg = null; render(); return; }
      if (k === "u1dmgX") { const [id, did, val] = r; await saveV(id, x => { const q = (x.skemmdir || []).find(y => String(y.id) === did); if (q) { q.stada = val; q[val === "lokid" ? "lokid" : "sent"] = new Date().toISOString(); const u = (x.eintok || []).find(y => y.nr === q.eintak); if (u) u.stada = val === "lokid" ? "ok" : "vidgerd"; } }); render(); return; }
      if (k === "u1tal") { st.tal = v || null; render(); return; }
      if (k === "u1talS") { const n = +document.getElementById("u1tN")?.value; if (!(n >= 0)) return; await saveV(v, x => { const df = n - (+x.fjoldi || 0); x.fjoldi = n; (x.hreyfingar = x.hreyfingar || []).push({ dags: new Date().toISOString(), teg: "Talning", magn: df, stada: n, af: ME() }); }); st.tal = null; render(); return; }
      if (k === "u1ink") { st.ink = v || null; render(); return; }
      if (k === "u1inkS") { const b = document.getElementById("u1iB")?.value || "", m = +document.getElementById("u1iM")?.value || 0, ve = document.getElementById("u1iV")?.value || ""; if (!m) return;
        await saveV(v, x => { const n = (x.innkaup || []).length + 1; (x.innkaup = x.innkaup || []).push({ id: String(Date.now()), nr: "IP-" + String(n).padStart(3, "0"), birgir: b, magn: m, vaent: ve, dags: new Date().toISOString(), stada: "Pantað" }); if (b) x.birgir = b; }); st.ink = null; toast?.("Innkaup skráð"); render(); return; }
      if (k === "u1inkM") { const [id, iid] = r; await saveV(id, x => { const q = (x.innkaup || []).find(y => String(y.id) === iid); if (!q) return; q.stada = "Móttekið"; q.mott = new Date().toISOString(); x.fjoldi = (+x.fjoldi || 0) + (+q.magn || 0); (x.hreyfingar = x.hreyfingar || []).push({ dags: q.mott, teg: "Móttekið", ref: q.nr + (q.birgir ? " " + q.birgir : ""), magn: +q.magn || 0, stada: x.fjoldi }); }); toast?.("Móttekið á lager"); render(); return; }
      if (k === "u1qrv") { const q = window.salaAPI.VR().find(x => String(x.id) === String(r[0])); if (q) window.qrPrintVara(q, 3); return; }
      if (k === "u1lm") { const [id, val] = r; await saveV(id, x => { x.lagmark = +val || 0; }); render(); return; }
      if (k === "u1svo") { const [key, on] = r; await cfgSave(c => { c.svid = c.svid || {}; c.svid[key] = { ...(c.svid[key] || {}), off: on !== "1" }; }); try { _einSig = null; applyEin(); } catch (e) {} drawMenu(); toast?.(svidHeiti(key) + (on === "1" ? " virkt" : " falið")); render(); return; }
      if (k === "u1svh") { const [key, ...rest] = r, val = rest.join(":").trim(); await cfgSave(c => { c.svid = c.svid || {}; c.svid[key] = { ...(c.svid[key] || {}), heiti: val }; }); toast?.("Vistað"); render(); return; }
      if (k === "u1cal") { st.cal = v === "0" ? 0 : st.cal + (+v || 0); render(); return; }
      if (k === "u1d2") { const [id, di] = r; if (!di) { st.rng = null; render(); return; } const R = st.rng && st.rng.v === id ? st.rng : null;
        st.rng = R && !R.b && di > R.a ? { v: id, a: R.a, b: di } : R && !R.b && di === R.a ? null : { v: id, a: di }; render(); return; }
      if (k === "u1tf") { const R = st.rng && st.rng.v === v ? st.rng : null; window.salaAPI.pnForm({ vara: v, magn: 1, fra: R?.a, til: R?.b || R?.a }); return; }
      if (k === "u1tb") { addToTb(v); return; }
      if (k === "u1tbN") { const R = st.rng && st.rng.v === v ? st.rng : null, q = VRget(v), m = +document.getElementById("u1tbM")?.value || 1; closeSheet(); window.salaAPI.tbForm(window.ORG?.pakkaval ? "blandad" : window.salaAPI.vDeild(q), { vara: v, magn: m, fra: R?.a, til: R?.b || R?.a }); return; }
      if (k === "u1tbA") { const [id, tid] = r, q = VRget(id), m = +document.getElementById("u1tbM")?.value || 1, api = window.salaAPI, T = api.TB().find(x => x.id === tid); if (!q || !T) return;
        await api.saveT(tid, t => { (t.linur = t.linur || []).push({ ...api.lineFrom(q, t), magn: m }); }); closeSheet(); toast?.((q.heiti || "Lína") + " sett á " + (T.nr || "tilboð")); render(); return; }
      if (k === "u1vg") { st.vt = "astand"; st.af = "opin"; st.dmg = v; render(); return; }
      if (k === "u1pi") { st.vt = "innk"; st.ink = v; render(); return; }
      if (k === "u1af") { st.af = v || "opin"; render(); return; }
      if (k === "u1rk") { const [id, did] = r; rukka(id, did); return; }
      if (k === "u1rkp") { const [pc] = r, b = +document.getElementById("rk-base")?.value || 0, el = document.getElementById("rk-upp"); if (el) el.value = Math.round(b * (+pc) / 100 / 100) * 100; return; }
      if (k === "u1day") { st.day = v && v !== st.day ? v : null; render(); return; }
      if (k === "u1kpf") { const [t2, f2] = String(v || "").split(":"); const vk = /^vsk/.test(t2) ? "vsk" : /^(ltilbod|tb[lst])$/.test(t2) ? "ltilbod" : t2; if (f2 === "vid") { st.vf.vsksort = "vid"; st.vf.vsk = ""; } else st.vf[vk] = f2 || ""; tab = t2; DETAIL = null; window.STSUB = null; render(); return; }
      if (k === "u1pnf") { st.vf.pn = v || "opnar"; tab = "pantanir"; DETAIL = null; window.STSUB = null; render(); return; }
      if (k === "u1vf") { const [key, val] = [r[0], r.slice(1).join(":")]; st.vf[key] = val; render(); return; }
      if (k === "u1mv") { const p = findProj(v), ids = new Set([...st.sel].filter(x => x.startsWith("time:")).map(x => x.slice(5))), kids = new Set([...st.sel].filter(x => x.startsWith("kostn:")).map(x => x.slice(6)));
        if (!p || (!ids.size && !kids.size)) return;
        await saveSnapshot(s => { (s.timar?.faerslur || []).forEach(e => { if (ids.has(String(e.id))) { e.verkefniId = p.id; e.nr = p.nr; } }); (s.kostnadur || []).forEach(x => { if (kids.has(String(x.id))) x.verkefniId = p.id; }); });
        toast?.(`${ids.size + kids.size} færslur færðar á ${p.nr}`); st.sel.clear(); render(); return; }
      if (k === "u1ct") { st.ct = r[0]; render(); return; }
      if (k === "u1pjs") { try { localStorage.setItem("idag-pjsort", r[0] || "virkni"); } catch (e) {} render(); return; }
      if (k === "u1pjt") { kind = "tima"; PREFILL = { pid: r[0] }; openSheet(); return; }
      if (k === "u1go") { const t = r[0], key = r.slice(1).join(":"); tab = t; DETAIL = key || null; window.STSUB = null; render(); return; }
      if (k === "u1pnconf") { const P = window.salaAPI.PN().find(x => x.id === v); if (!P) return; const t = window.salaAPI.totals(P) || {};
        const A = window.salaAPI; (A.pdf ? A.pdf(P).then(b => [{ name: A.fileBase(P) + ".pdf", type: "application/pdf", size: b.length, data: b }]).catch(() => []) : Promise.resolve([])).then(atts => poCompose({ to: P.netfang, subject: "Staðfesting pöntunar " + (P.nr || "") + (P.heiti && P.heiti !== "Pöntun" ? " – " + P.heiti : ""), body: `Sæl/l,\n\nPöntun ${P.nr || ""} er staðfest.${P.fra ? "\nAfhending: " + u1D.dIS(P.fra) : ""}${P.til ? "\nSkil: " + u1D.dIS(P.til) : ""}\nSamtals með VSK: ${Math.round(t.tot || 0).toLocaleString("de-DE")} kr.\n\nKveðja,\n${window.USER?.nafn || ""}`, atts })); return; }
      if (k === "u1uf") { st.uf = v || "opin"; st.usel = null; render(); return; }
      if (k === "u1us") { st.usel = st.usel === v ? null : v; render(); return; }
      if (k === "u1cf") { st.cf = v || ""; render(); return; }
      if (k === "u1tsub") { const [id, sid] = r; await saveSnapshot(s => { const e = (s.timar?.faerslur || []).find(x => String(x.id) === id); if (e) e.undirverkId = sid || null; }); render(); return; }
      if (k === "u1tvsk") { const [id, vid] = r; await saveSnapshot(s => { const e = (s.timar?.faerslur || []).find(x => String(x.id) === id); if (!e) return; if (vid) e.vskId = vid; else delete e.vskId; }); render(); return; }
      if (k === "u1trk") { const [id, on] = r; const e0 = faerslur().find(x => String(x.id) === id), fast = e0 && window.innheimtaOf && innheimtaOf(findProj(e0.verkefniId)) !== "timar";
        await saveSnapshot(s => { const e = (s.timar?.faerslur || []).find(x => String(x.id) === id); if (!e) return; if (fast) { if (on === "1") e.rukka = true; else { delete e.rukka; if (!e.verkefniId) delete e.vskId; } } else { if (on === "1") delete e.ekkiRk; else e.ekkiRk = true; } }); render(); return; }
      if (k === "u1tcp") { const e = faerslur().find(x => String(x.id) === v); if (!e) return; kind = "tima"; PREFILL = { date: isoD(today), pid: e.verkefniId || "", lysing: e.lysing || "", timar: e.timar }; openSheet(); return; }
      if (k === "u1cpw") { const a = d(v), p0 = new Date(a); p0.setDate(p0.getDate() - 7); const me = ME();
        /* Yfirferð Tíma 14.12, atriði 6: afritar aðeins á liðna daga og daginn í dag sem hafa engar færslur,
           svo endurtekinn smellur tvítekur ekki og ekkert er skráð á ókomna daga. Staðfestingin nefnir dagana. */
        const mine = faerslur().filter(e => (e.starfsmadur || me) === me), plus7 = di0 => { const x = d(di0); x.setDate(x.getDate() + 7); return isoD(x); }, tIso = isoD(today);
        const prev = mine.filter(e => d(e.date) >= p0 && d(e.date) < a); if (!prev.length) return toast?.("Engir tímar í síðustu viku");
        const hafa = new Set(mine.map(e => e.date)), nyjar = prev.filter(e => { const di = plus7(e.date); return di <= tIso && !hafa.has(di); });
        if (!nyjar.length) return toast?.("Ekkert að afrita: dagarnir hafa þegar færslur eða eru ekki komnir");
        const DLc = ["sunnudag", "mánudag", "þriðjudag", "miðvikudag", "fimmtudag", "föstudag", "laugardag"], MNc = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sept.", "okt.", "nóv.", "des."];
        const dl = [...new Set(nyjar.map(e => plus7(e.date)))].sort().map(di => { const x = d(di); return DLc[x.getDay()] + " " + x.getDate() + ". " + MNc[x.getMonth()]; }), dagar = dl.length > 1 ? dl.slice(0, -1).join(", ") + " og " + dl[dl.length - 1] : dl[0];
        const slepp = prev.length - nyjar.length;
        const einn = nyjar.length === 1, klst = H(nyjar.reduce((x, e) => x + (+e.timar || 0), 0)), hvenaer = dagar.replace(/(\d)\. /g, "$1.\u00a0").replace(/\.$/, "");  // fast bil: „15. des.“ slitnar ekki milli lína
        // „\n\n“ skilur fyrirsögn frá texta í atrJa; án þess klofnar fyrirsögnin við fyrsta punkt í dagsetningu
        if (!await atrJa(`Afrita ${nyjar.length} ${einn ? "færslu" : "færslur"} (${klst} klst.) úr síðustu viku?\n\n${einn ? "Færslan fer" : "Færslurnar fara"} á ${hvenaer}.${slepp ? `\n\n${slepp} ${slepp === 1 ? "færsla er ekki afrituð" : "færslur eru ekki afritaðar"}, þar sem dagurinn hefur þegar færslur eða er ekki kominn.` : ""}`)) return;
        await saveSnapshot(s0 => { s0.timar = s0.timar || {}; s0.timar.faerslur = s0.timar.faerslur || []; nyjar.forEach(e => { const di = plus7(e.date); s0.timar.faerslur.push({ ...e, id: newId(), date: di, timabil: timabilOf(di), reikningur: null, live: undefined }); }); });
        toast?.(nyjar.length + (nyjar.length === 1 ? " færsla afrituð" : " færslur afritaðar")); render(); return; }
      if (k === "u1xl") { const rows = [[{ v: "Hvert fer tíminn · " + (st.hvLab || ""), s: 1 }], [], ["Flokkur", "Klst.", "%"], ...(st.hvRows || []).map(([n, h, pc]) => [n, +h, pc])];
        const b = makeXlsx({ sheet: "Hvert fer tíminn", cols: [36, 10, 8], rows }); saveDoc({ data: b, name: "Hvert fer tíminn " + (st.hvLab || "") + ".xlsx", type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", kind: "Skýrslur" }); return; }
      if (k === "u1rksv") { window.rkSaveDoc?.(v); return; }
      if (k === "u1tm") { st.tm = r.join(":"); render(); return; }
      // „Skila viku“ (u1skil) tekið út 2.46.1 – eldri skil í timar.skil eru látin ósnert
    }
  });
})();
