/* Nýtt útlit – Pantanir (Yfirferð Pantana 15.12.2026, atriði 1–7; Dagur: Já við öllum 28.12.2026).
   Tillaga: https://claude.ai/artifact/D5RyGo3WcaSXRpcLzasiwj (skissa sk6.js). Aðeins þegar html hefur .n3; annars teiknar ro-pantanir.js eins og áður.
   1 Haus eins og Í dag, Dagatal og Tímar (Listi · Dálkar · Yfirlit, „+ Pöntun“, „Úr pósti / sniðmáti“). Dökki borðinn fer.
   2 Síur (Staða · Svið · Stofnandi) í spjaldi vinstra megin frá 1280 px. Undir því, í síma og þegar pöntun er opin við hliðina: röð ofan við listann.
   3 „Þarf aðgerð“ (lykilspjald) og „Næstu 7 dagar“ (vikurönd og valinn dagur frá 30.12.2026). Opið virði og afhentar án reiknings eru á Yfirliti.
   4 Taflan í einu spjaldi með hópheitum inni í; tímabil í einum dálki; stofnandi sem upphafsstafir.
   5 Næsta skref úr listanum: Ný → Staðfesta, Staðfest → Afhenda, Úti → Skrá skil.
     - Ekkert er skráð fyrr en BID ms eftir smellinn; hnappurinn er „Afturkalla“ á meðan. Þá þarf ekkert að bakfæra (lager, reikningsdrög).
     - Staðfesting sendir viðskiptavini póst ef netfang er skráð (functions/index.js › pontunStadfestPostur). Þá opnast pöntunin í staðinn;
       líka ef búnaður er ekki laus.
     - Með einingunni „pferli“ fer Afhenda/Skrá skil beint í afhendingarferlið (pantanir2.js: greiðsla, skönnun, undirskrift), sem skráir ekkert fyrr en í lokin.
   6 Yfirlit: Vikan í tölum, opið virði, afhentar án reiknings, innkaup frá birgjum (og Ferð dagsins ef kveikt er á henni).
   7 „Afhentar án reiknings“ fylgir sviði og stofnanda.
   Listinn sjálfur (síur, röð, leit) kemur áfram úr ui1-skjair.js › pnList (window.__roPN) og flokkunin úr ro-pantanir.js (window.roPantanirApi).
   Engin ný gögn. Ný klasanöfn (athuguð við eldri kóða): ny-pan og ny-pan-*. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N3 = () => document.documentElement.classList.contains("n3");
  const A = () => window.roPantanirApi;
  const DS = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const IC = (p, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ORN = IC('<path d="M9 6l6 6-6 6"/>', 12), VEF = IC('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>', 13);
  // Svið: [flipi, heiti, litur (sami og í Verkdagatali), teg línu, lykill í vikutolur.js]
  const SV = [["pantanir", "Öll svið"], ["pnl", "Leiga", "#5682BB", "leiga", "L"], ["pns", "Sala", "#AB723C", "sala", "S"], ["pnt", "Þjónusta", "#519160", "vinna", "V"]];
  const d10 = x => String(x || "").slice(0, 10);
  const dd = s => { const x = s ? new Date(d10(s) + "T12:00:00") : null; return x && !isNaN(x) ? x : null; };
  const ini = n => String(n || "").trim().split(/\s+/).map(x => x[0]).slice(0, 2).join("").toUpperCase();
  const flt = n => (n === 1 ? "pöntun" : "pantanir");
  const kr = n => n >= 1e6 ? (Math.round(n / 1e5) / 10).toFixed(1).replace(".", ",") + " m.kr." : n >= 1e3 ? Math.round(n / 1e3).toLocaleString("de-DE") + " þ.kr." : Math.round(n || 0).toLocaleString("de-DE") + " kr.";
  const net = P => tr(() => window.salaAPI.totals(P).net, 0) || 0;
  const nafn = P => (P.heiti && P.heiti !== "Pöntun" ? P.heiti : "") || P.vidskiptavinur || P.tengilidur || "Pöntun";
  const breytir = () => tr(() => !!MCP, false);
  const fjarmal = () => tr(() => can("fjarmal"), false);
  const BREITT = window.matchMedia ? matchMedia("(min-width: 1280px)") : { matches: true };
  const TOLVA = window.matchMedia ? matchMedia("(min-width: 1024px)") : { matches: true };
  BREITT.addEventListener?.("change", () => { if (document.querySelector("#view .ny-pan")) tr(() => render(), 0); });

  /* ---------- Úrtakið: svið, undirflokkur og stofnandi ---------- */
  let ST = "";       // stofnandi: "" allir · "min" · "vef" (ekki vistað – falin sía frá í gær ruglar)
  let YSV = "pantanir";   // svið á Yfirliti (Listi og Dálkar nota flipana pnl/pns/pnt)
  let OLL = false;   // lykilspjaldið: allar aðgerðir sýndar
  const lc = s => String(s || "").trim().toLowerCase();
  const eg = () => lc(window.VIEWAS?.email || window.USER?.email);
  const stSia = (P, st) => st === "min" ? !!eg() && lc(P.stofnad_af) === eg() : st === "vef" ? ["shopify", "vefur"].includes(P.uppruni) : true;
  window.roPnSt = P => !N3() || stSia(P, ST);   // pnList (ui1-skjair.js) síar líka með þessu svo fjöldi og listi stemmi
  const iSvidi = (P, sv) => { const s = SV.find(x => x[0] === sv); return !s?.[3] || (P.linur || []).some(l => l.teg === s[3]) || (P.svid || []).includes(s[1]); };
  const PN = () => tr(() => window.salaAPI.PN(), []);
  const urtak = (sv, st) => PN().filter(P => iSvidi(P, sv) && (!window.rlMatch || rlMatch(P)) && stSia(P, st));
  const skil = P => !window.pnSkil || pnSkil(P);
  const opin = P => window.pnOpin ? pnOpin(P) : ["Ný", "Staðfest"].includes(P.stada) || (P.stada === "Afhent" && skil(P));
  const uti = P => P.stada === "Afhent" && skil(P);
  // Afhentar og óreikningsfærðar. rkOrders() telur líka staðgreiddar pantanir sem eru ekki farnar út; þær eru ekki „afhentar“
  const anReiknings = (sv, st) => { const m = new Set(urtak(sv, st).map(P => P.id)); return tr(() => rkOrders(), []).filter(P => m.has(P.id) && ["Afhent", "Skilað", "Lokið"].includes(P.stada)); };

  /* ---------- 5 · Næsta skref ---------- */
  const BID = 6000, PEND = new Map();   // id → { fra, til, t }
  const SKREF = P => P.stada === "Ný" ? ["Staðfesta", "Staðfest"] : P.stada === "Staðfest" ? ["Afhenda", "Afhent"] : uti(P) ? ["Skrá skil", "Skilað"] : null;
  const netfang = P => P.netfang || tr(() => findVsk(P.vskId)?.netfang, "") || "";
  // Hvers vegna pöntunin opnast í stað þess að staðan breytist strax ("" = má skrá beint)
  function fyrirstada(P, til) {
    if (til === "Staðfest" && !P.stadfPostur && netfang(P)) return "Viðskiptavinurinn fær staðfestinguna í tölvupósti. Staðfestu í pöntuninni.";
    if (til === "Staðfest" && tr(() => window.salaAPI.arekstrar0(P).length, 0)) return "Búnaður er ekki laus á þessum dögum. Skoðaðu pöntunina áður en þú staðfestir.";
    if (til === "Afhent" && window.pnGreidsla && !tr(() => window.pnGreidsla.ok(P), true)) return "Pöntunin er í staðgreiðslu og ógreidd. Skráðu greiðslu í pöntuninni.";
    return "";
  }
  function skrefHnappur(P) {
    const s = P && breytir() ? SKREF(P) : null; if (!s) return "";
    if (PEND.has(P.id)) return `<button type="button" class="ny-pan-sk ny-pan-aft" data-ny-pan="aft:${E(P.id)}" aria-label="Afturkalla: ${E(s[0])} ${E(P.nr)}">Afturkalla</button>`;
    const nafnid = `aria-label="${E(s[0] + " " + (P.nr || ""))}"`;
    if (s[1] !== "Staðfest" && P.pontun && tr(() => ON("pferli"), false)) return `<button type="button" class="ny-pan-sk" data-act="tbst:${E(P.id)}:${s[1]}" ${nafnid}>${s[0]}</button>`;
    return `<button type="button" class="ny-pan-sk" data-ny-pan="skref:${E(P.id)}" ${nafnid}>${s[0]}</button>`;
  }
  function skra(id) {
    const x = PEND.get(id); if (!x) return; clearTimeout(x.t); PEND.delete(id);
    const P = PN().find(q => q.id === id); if (!P || P.stada !== x.fra) { tr(() => render(), 0); return; }   // breytt annars staðar á meðan
    const f = fyrirstada(P, x.til); if (f) { render(); toast(P.nr + ": " + f); return; }   // t.d. netfang skráð í millitíðinni
    doAct("tbst:" + id + ":" + x.til);
  }
  const skraAllt = () => [...PEND.keys()].forEach(skra);
  // Appinu lokað eða skipt frá því á meðan beðið er: skráð strax, annars týndist smellurinn
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") skraAllt(); });
  window.addEventListener("pagehide", skraAllt);

  // Á window í capture: á undan opnun línunnar og fjölvali (fjolval.js)
  window.addEventListener("click", e => {
    const b = e.target.closest?.("[data-ny-pan]"); if (!b) return; e.preventDefault(); e.stopPropagation();
    const [op, a] = b.dataset.nyPan.split(":");
    if (op === "skref") { const P = PN().find(q => q.id === a), s = P && SKREF(P); if (!s) return; const f = fyrirstada(P, s[1]);
      if (f) { openDetail("tb:" + a); toast(f); return; }
      PEND.set(a, { fra: P.stada, til: s[1], t: setTimeout(() => skra(a), BID) }); render(); return; }
    if (op === "aft") { const x = PEND.get(a); if (x) { clearTimeout(x.t); PEND.delete(a); render(); toast("Hætt við"); } return; }
    if (op === "syn") return syn(a);
    if (op === "sv") return svid(a);
    if (op === "st") return stofnandi(a);
    if (op === "oll") { OLL = !OLL; render(); return; }
    if (op === "dagur") return veljaDag(a);
    if (op === "dagoll") { V7O = !V7O; render(); document.querySelector('#view [data-ny-pan="dagoll"]')?.focus({ preventScroll: true }); return; }
    if (op === "rk") { doAct("u1vf:trk:pnr"); doAct("tab:trk"); }
  }, true);
  document.addEventListener("change", e => { const s = e.target.closest?.("[data-ny-pan-val]"); if (!s) return; s.dataset.nyPanVal === "sv" ? svid(s.value) : stofnandi(s.value); });
  const flipi = () => tr(() => tab, "pantanir");
  function syn(v) {
    const t = flipi();
    if (v === "yfirlit") { if (t !== "pnyf") { YSV = t; doAct("tab:pnyf"); } return; }
    A().setSyn(v); const D = window.__roPN;
    if (v === "dalkar" && D && D.f !== "opnar") doAct("u1vf:pn:opnar");   // dálkarnir sýna opnar pantanir
    if (t === "pnyf") doAct("tab:" + YSV); else render();
  }
  function svid(k) { if (flipi() === "pnyf") { YSV = k; render(); } else doAct("tab:" + k); }
  function stofnandi(k) { ST = k; render(); }

  /* ---------- 1 · Haus ---------- */
  function haus(sv, valin) {
    const xs = urtak(sv, ST).filter(opin), ny = xs.filter(P => P.stada === "Ný").length, s = SV.find(x => x[0] === sv);
    const undir = [s?.[3] ? s[1] : "", ST === "min" ? "Mínar" : ST === "vef" ? "Úr vefverslun" : "", `${xs.length} ${xs.length === 1 ? "opin" : "opnar"}`, ny ? `${ny} ${ny === 1 ? "bíður" : "bíða"} staðfestingar` : "", "upphæðir án VSK"].filter(Boolean).join(" · ");
    const yf = tr(() => secOf("pantanir").tabs, []).some(x => x[0] === "pnyf"), opid = !!tr(() => DETAIL, null);
    const F = [["listi", "Listi"], ...(TOLVA.matches ? [["dalkar", "Dálkar"]] : []), ...(yf ? [["yfirlit", "Yfirlit"]] : [])];
    const seg = !opid && F.length > 1 ? `<span class="ny-seg ny-pan-seg" role="tablist" aria-label="Pantanir">${F.map(([k, l]) => `<button type="button" role="tab" data-ny-pan="syn:${k}" aria-pressed="${k === valin}" aria-selected="${k === valin}">${l}</button>`).join("")}</span>` : "";
    const postur = !opid && breytir() && tr(() => ON("pferli"), false) ? `<button type="button" class="ro-btn ny-pan-post" data-pf="mail:" title="Ný pöntun úr pósti eða sniðmáti">Úr pósti / sniðmáti</button>` : "";
    return `<div class="ny-hd ro-head ny-pan-hd"><div><h1 class="ny-h1"><span class="ny-kv">Pantanir</span></h1><p>${E(undir)}</p></div><span class="ny-sp"></span>${seg}${postur}${breytir() ? `<button type="button" class="ro-btn ro-p ny-pan-ny" data-act="fabnew:pantanir" aria-label="Nýtt: Pöntun">+ Pöntun</button>` : ""}</div>`;
  }

  /* ---------- 2 · Síur ---------- */
  function siur(sv, D, dalkar) {   // D aðeins á Lista og Dálkum
    const fn = D && !dalkar && !D.sq && D.fn ? D.fn : opin, tabs = tr(() => secOf("pantanir").tabs, []);
    const svidin = SV.filter(([k]) => k === "pantanir" || tabs.some(x => x[0] === k)).map(([k, l, c]) => ({ k, l, c, n: urtak(k, ST).filter(fn).length }));
    const stof = [["", "Allir"], ["min", "Mínar"], ["vef", "Úr vefverslun"]].map(([k, l]) => ({ k, l, n: urtak(sv, k).filter(fn).length }));
    return { stada: D && !dalkar ? D.sia.map(([k, l, n]) => ({ k, l, n, val: k === D.f && !D.sq })) : [], svid: svidin.length > 2 ? svidin : [], stof, rl: tr(() => window.roRL.sel(), "") };
  }
  function spjald(F, sv) {
    const h = (at, val, inn, l, n) => `<button type="button" class="ny-pan-f" ${at} aria-pressed="${!!val}">${inn}<span>${E(l)}</span><em>${n ?? ""}</em></button>`;
    return `<aside class="ny-pan-p" aria-label="Síur">${F.stada.length ? `<div class="ny-pan-ph">Staða</div>${F.stada.map(x => h(`data-act="u1vf:pn:${x.k}"`, x.val, "", x.l, x.n)).join("")}` : ""}
      ${F.svid.length ? `<div class="ny-pan-ph">Svið</div>${F.svid.map(x => h(`data-ny-pan="sv:${x.k}"`, x.k === sv, x.c ? `<i style="background:${x.c}"></i>` : "", x.l, x.n)).join("")}` : ""}
      <div class="ny-pan-ph">Stofnandi</div>${F.stof.slice(1).map(x => h(`data-ny-pan="st:${ST === x.k ? "" : x.k}"`, ST === x.k, `<b class="ny-pan-av">${x.k === "min" ? E(ini(window.VIEWAS?.nafn || window.USER?.nafn || "")) : VEF}</b>`, x.l, x.n)).join("")}
      ${F.rl ? `<div class="ny-pan-ph">Undirflokkur</div>${F.rl}` : ""}</aside>`;
  }
  function rodSiur(F, sv) {
    const val = (k, l, xs, cur) => `<label class="ro-pnsvid"><span class="ro-sr">${l}</span><select data-ny-pan-val="${k}" aria-label="${l}">${xs.map(x => `<option value="${x.k}"${x.k === cur ? " selected" : ""}>${E(x.l)} (${x.n})</option>`).join("")}</select></label>`;
    return `<div class="ro-pnbar ny-pan-rod">${F.stada.length ? `<div class="ro-chips" role="group" aria-label="Staða">${F.stada.map(x => `<button type="button" class="ro-chip" data-act="u1vf:pn:${x.k}" aria-pressed="${x.val}">${E(x.l)}${x.n != null ? ` <span>${x.n}</span>` : ""}</button>`).join("")}</div>` : ""}
      <div class="ny-pan-val">${F.svid.length ? val("sv", "Svið", F.svid, sv) : ""}${val("st", "Stofnandi", F.stof.map(x => x.k ? x : { ...x, l: "Allir stofnendur" }), ST)}${F.rl}</div></div>`;
  }

  /* ---------- 3 · Þarf aðgerð og Næstu 7 dagar ---------- */
  // Sein skil sem aðrir bíða eftir: „· P-0912 þarf búnaðinn“
  const vantar = P => { const L = tr(() => window.salaAPI.seinHefta(P), []); return L.length ? " · " + L[0].nr + (L.length > 1 ? " +" + (L.length - 1) : "") + (L.length > 1 ? " þurfa búnaðinn" : " þarf búnaðinn") : ""; };
  function adgerdir(xs) {
    const n = P => A().dagar(d10(uti(P) ? P.til || P.fra : P.fra)), nær = P => A().stutt(d10(P.fra)).toLowerCase();
    const L = xs.map(P => { const x = n(P);
      if (uti(P)) return x < 0 ? [0, x, P, "skil komin fram yfir" + vantar(P)] : x === 0 ? [2, x, P, "skil í dag"] : null;
      if (P.stada === "Staðfest") return x == null ? null : x < 0 ? [1, x, P, "afhending liðin"] : x === 0 ? [3, x, P, "afhending í dag"] : null;
      if (P.stada === "Ný") return [4, x ?? 9999, P, x == null ? "ný" : x < 0 ? "ný · afhending liðin" : "ný · afhending " + nær(P)];
      return null; }).filter(Boolean);
    return L.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , P, s]) => ({ P, s }));
  }
  function lykill(xs) {
    const L = adgerdir(xs), mx = TOLVA.matches ? 4 : 3, syna = OLL || L.length <= mx ? L : L.slice(0, mx);
    return `<div class="ro-grp ny-w ny-lyk ny-pan-adg"><div class="ny-wh"><b>Þarf aðgerð</b></div>
      ${L.length ? `<div class="ny-big">${L.length}<small>${flt(L.length)}</small></div>
      <div class="ny-pan-al">${syna.map(({ P, s }) => `<div ${tapAttr("tb", P.id)}><span><b>${E(nafn(P))}</b><small>${E(P.nr + " · " + (PEND.has(P.id) ? "skráist eftir augnablik" : s))}</small></span>${skrefHnappur(P)}</div>`).join("")}</div>
      ${L.length > mx ? `<button type="button" class="ny-pan-oll" data-ny-pan="oll">${OLL ? "Sýna færri" : `${L.length - mx} til viðbótar`}</button>` : ""}`
      : `<div class="ny-big ny-txt">Ekkert sem bíður</div>`}</div>`;
  }
  // Næstu 7 dagar (30.12.2026, Dagur valdi „C · Vikurönd og dagur“: https://claude.ai/artifact/R8at2XMcrzqr477bzL5xFP).
  // Lág rönd með sjö dögum og teljurum; valinn dagur fyrir neðan með fullum heitum. Ekkert er klippt þótt margar pantanir séu sama dag.
  let V7D = "", V7O = false;   // valinn dagur (iso) og hvort allar línur hans eru sýndar (ekki vistað)
  const UT = IC('<path d="M7 17L17 7M9 7h8v8"/>', 13), INN = IC('<path d="M17 7L7 17M15 17H7V9"/>', 13);
  const VD = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];
  const hver = P => (P.heiti && P.heiti !== "Pöntun" ? P.vidskiptavinur || P.tengilidur || tr(() => findVsk(P.vskId)?.nafn, "") : "") || "";
  // „Fer út“ er búnaður og vörur: leigu- eða sölulínur. Hrein þjónusta (hljóðmaður, forritun) fer ekki út; hún er áfram í listanum og Verkdagatalinu.
  const buid = P => { const L = P.linur || []; return L.length ? L.some(l => l.teg === "leiga" || l.teg === "sala") : !(P.svid || []).length || (P.svid || []).some(x => x === "Leiga" || x === "Sala"); };
  function vikuDagar(xs) {
    const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
    return [...Array(7)].map((_, i) => { const x = new Date(t0); x.setDate(x.getDate() + i); const k = isoDay(x);
      return { i, k, l: i ? `${DS[x.getDay()].replace(".", "")} ${x.getDate()}.` : "Í dag", langt: i === 0 ? "Í dag" : i === 1 ? "Á morgun" : `${VD[x.getDay()]} ${x.getDate()}. ${MN[x.getMonth()]}`,
        ut: xs.filter(P => ["Ný", "Staðfest"].includes(P.stada) && buid(P) && d10(P.fra) === k),
        inn: xs.filter(P => skil(P) && ["Ný", "Staðfest", "Afhent"].includes(P.stada) && d10(P.til || P.fra) === k) }; });   // sama regla og Verkdagatalið: líka skil pantana sem eru ekki farnar út
  }
  function vika(xs) {
    const D = vikuDagar(xs), val = D.find(d => d.k === V7D) || D[0], mx = 4, dagatal = tr(() => !!window.UI1V?.pndag || !!secOf("pndag"), false);
    const nUt = D.reduce((a, d) => a + d.ut.length, 0), nInn = D.reduce((a, d) => a + d.inn.length, 0);
    const rond = D.map(d => `<button type="button" role="tab" id="ny-pan-7-${d.k}" class="${d.i ? "" : "ny-pan-7i"}" aria-selected="${d === val}" aria-controls="ny-pan-7-dagur" tabindex="${d === val ? 0 : -1}" data-ny-pan="dagur:${d.k}" aria-label="${E(d.langt + ": " + d.ut.length + " út, " + d.inn.length + " inn")}"><i>${d.l}</i><span>${d.ut.length ? `<b>${UT}${d.ut.length}</b>` : ""}${d.inn.length ? `<b>${INN}${d.inn.length}</b>` : ""}</span></button>`).join("");
    const lina = P => `<div class="ny-pan-7r" ${tapAttr("tb", P.id)}><b>${E(nafn(P))}</b>${hver(P) ? `<small>${E(hver(P))}</small>` : ""}${P.stada === "Ný" ? `<span class="ro-pnbg ro-pnbg-n">Óstaðfest</span>` : ""}<span class="ny-sp"></span><em>${E(P.nr || "")}</em></div>`;
    const dalkur = (h, ic, L, tomt) => { const syna = V7O ? L : L.slice(0, mx);
      return `<div class="ny-pan-7k"><div class="ny-pan-7h">${ic}<span>${h}</span><em>${L.length}</em></div>${L.length ? syna.map(lina).join("") : `<div class="ny-pan-7e">${tomt}</div>`}</div>`; };
    const fleiri = Math.max(val.ut.length, val.inn.length) > mx;
    return `<div class="ro-grp ny-w ny-pan-7"><div class="ny-wh"><b>Næstu 7 dagar</b><span class="ny-pan-7m">${nUt} út · ${nInn} inn</span><span class="ny-sp"></span>${dagatal ? `<button type="button" class="ro-btn ro-t ny-lnk" data-pdc="goto:${val.k}">Verkdagatal</button>` : ""}</div>
      <div class="ny-pan-7s" role="tablist" aria-label="Næstu 7 dagar">${rond}</div>
      <div class="ny-pan-7v" role="tabpanel" id="ny-pan-7-dagur" aria-labelledby="ny-pan-7-${val.k}"><div class="ny-pan-7t">${val.langt}</div>
        <div class="ny-pan-7l">${dalkur("Fer út", UT, val.ut, "Ekkert fer út")}${dalkur("Kemur inn", INN, val.inn, "Ekkert kemur inn")}</div>
        ${fleiri ? `<button type="button" class="ny-pan-oll" data-ny-pan="dagoll" aria-expanded="${V7O}">${V7O ? "Sýna færri" : `Sýna allar · ${val.ut.length + val.inn.length}`}</button>` : ""}</div></div>`;
  }
  const veljaDag = k => { V7D = k; V7O = false; render(); document.getElementById("ny-pan-7-" + k)?.focus({ preventScroll: true }); };
  // Örvar, Home og End færa valið á röndinni (tablist)
  document.addEventListener("keydown", e => { const b = e.target.closest?.(".ny-pan-7s > button"); if (!b || e.altKey || e.ctrlKey || e.metaKey) return;
    const L = [...b.parentNode.children], i = L.indexOf(b), n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? L.length - 1 : -1;
    if (n < 0 || n >= L.length || n === i) return; e.preventDefault(); veljaDag(L[n].dataset.nyPan.split(":")[1]); });

  /* ---------- 4 · Taflan ---------- */
  function timabil(it) {
    const a = dd(it.fra), b = dd(it.til), S = A().stutt; if (!a) return "–"; if (!b || +a === +b) return S(it.fra);
    if (Math.abs(A().dagar(it.fra)) <= 1) return S(it.fra) + " – " + S(it.til).toLowerCase();
    return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear() ? `${a.getDate()}.–${b.getDate()}. ${MN[b.getMonth()]}` : `${a.getDate()}. ${MN[a.getMonth()]} – ${b.getDate()}. ${MN[b.getMonth()]}`;
  }
  const undir = it => [it.heiti ? it.who : "", it.linur ? it.linur + (it.linur === 1 ? " lína" : " línur") : "", it.verk].filter(Boolean).join(" · ");
  const rond = it => tr(() => window.roRL.rond(it.rl), "");
  function tafla(D) {
    const G = A().flokka(D.xs, D.sq ? "" : D.f), M = new Map(PN().map(P => [P.id, P]));
    if (!G.length) return tomt(D);
    const rod = it => { const s = skrefHnappur(M.get(it.id)), nu = A().seint(it) || A().yfir(it);
      return `<div class="ro-row ny-pan-r${PEND.has(it.id) ? " ny-pan-bid" : ""}" ${it.at}${rond(it)}><span class="ro-pnnr ny-pan-nr">${E(it.nr)}</span><span class="ny-pan-t"><b>${E(A().titill(it))}</b><small>${E(undir(it))}</small></span>
        <span class="ny-pan-d${nu ? " ro-late" : ""}">${E(timabil(it))}</span><span class="ny-pan-s${s ? " ny-pan-sm" : ""}">${A().merki(it)}${s}</span><span class="ny-pan-kr">${E(it.upph || "–")}</span>${it.sf ? `<span class="ny-pan-av" title="Stofnandi: ${E(it.sf)}">${E(ini(it.sf))}</span>` : "<span></span>"}</div>`; };
    return `<div class="ro-grp ny-w ny-pan-tb"><div class="ro-pnh ny-pan-r ny-pan-h"><span>Nr.</span><span>Pöntun</span><span>Tímabil</span><span>Staða</span><span class="ny-pan-kr">Upphæð án VSK</span><span></span></div>
      ${G.map(([h, L]) => `<div class="ny-pan-g${h === "Í dag" ? " ny-pan-gi" : h === "Seint" || h === "Ekki afhent" ? " ny-pan-gr" : ""}">${E(h)}<em>${L.length}</em></div>${L.map(rod).join("")}`).join("")}</div>`;
  }
  const simalisti = D => A().flokka(D.xs, D.sq ? "" : D.f).map(([h, L]) => `<div class="ro-gh"><span><b class="${h === "Seint" || h === "Ekki afhent" ? "ro-late" : h === "Í dag" ? "ro-idag" : ""}">${E(h)}</b> · ${L.length}</span></div><div class="ro-grp">${L.map(A().simaRod).join("")}</div>`).join("") || tomt(D);
  const tomt = D => `<div class="ro-grp ny-w ny-pan-0"><b>${D.sq ? "Engin pöntun passar við leitina" : "Engar pantanir hér"}</b>${D.sq ? "" : `<span>Skráðu pöntun eða veldu aðra síu.</span>`}</div>`;

  /* ---------- Skjárinn ---------- */
  // Frá 1280 px: síuspjald og skjárinn hlið við hlið. .ro-skjar er innri dálkurinn svo leit í lista og fjölval finni haus og línur eins og áður.
  const rammi = (F, sv, efni, D) => { const opid = !!tr(() => DETAIL, null), hlid = BREITT.matches && !opid;
    const [hd, rest] = efni, skj = `<div class="ro-skjar ny-idag ny-pan${opid ? " ny-pan-mjo" : ""}">${hd}${hlid ? "" : rodSiur(F, sv)}${rest}</div>`;
    return hlid ? `<div class="ny-pan-y">${spjald(F, sv)}${skj}</div>` : skj; };
  function listi() {
    const t = flipi(), D = A().gogn(t); if (!D) return null;
    const opid = !!tr(() => DETAIL, null), W = !!D.wide && !opid, dk = W && A().syn() === "dalkar" && !D.sq, xs = urtak(t, ST);
    const leit = D.sq ? `<div class="ro-sub2 ro-pnleit">Leit í öllum stöðum · ${D.xs.length} ${flt(D.xs.length)}</div>` : "";
    return rammi(siur(t, D, dk), t, [haus(t, dk ? "dalkar" : "listi"), (opid || D.sq || dk ? "" : `<div class="ny-pan-top">${lykill(xs)}${vika(xs, t)}</div>`) + leit + (dk ? A().dalkaSyn(D) : W ? tafla(D) : simalisti(D))]);
  }

  /* ---------- 6 · Yfirlit ---------- */
  function yfirlit() {
    const sv = YSV, xs = urtak(sv, ST), op = xs.filter(opin), s = SV.find(x => x[0] === sv), fj = fjarmal();
    const vk = fj ? tr(() => window.vikuTolur({ k: s?.[4], f: T => stSia(T, ST) && (!window.rlMatch || rlMatch(T)) }), "") : "", an = fj ? anReiknings(sv, ST) : [];
    const ink = tr(() => window.ikStrip(), ""), ferd = tr(() => window.pnFerd(), "");
    const tala = (kl, h, stor, litil, n) => `<div class="ro-grp ny-w ${kl}"><div class="ny-wh"><b>${h}</b><span class="ny-sp"></span>${n || ""}</div><div class="ny-big">${E(stor)}<small>${E(litil)}</small></div></div>`;
    const hægri = fj ? tala("ny-lyk", "Opið virði", kr(op.reduce((a, P) => a + net(P), 0)), `${op.length} ${flt(op.length)} · án VSK`)
      + tala("", "Afhentar án reiknings", String(an.length), an.length ? kr(an.reduce((a, P) => a + net(P), 0)) + " án VSK" : "allt reikningsfært", an.length ? `<button type="button" class="ro-btn ro-t ny-lnk" data-ny-pan="rk">Opna í Reikningum</button>` : "") : "";
    const efni = (fj ? `<div class="ny-pan-yf"><div class="ny-pan-vk">${vk || `<div class="ro-grp ny-w ny-pan-0"><b>Engin velta síðustu 8 vikur</b><span>Hér birtist velta vikunnar eftir sviði.</span></div>`}</div><div class="ny-pan-yh">${hægri}</div></div>` : "") + (ink ? `<div class="ny-pan-ink">${ink}</div>` : "") + ferd;
    return rammi(siur(sv, null, false), sv, [haus(sv, "yfirlit"), efni || `<div class="ro-grp ny-w ny-pan-0"><b>Ekkert hér núna</b><span>Tölur Yfirlits eru aðeins fyrir admin. Pantanirnar eru undir Lista.</span></div>`]);
  }

  const R = window.roSkjair = window.roSkjair || {};
  ["pantanir", "pnl", "pns", "pnt"].forEach(k => { const fyrri = R[k]; R[k] = () => { if (N3() && A()) { try { const h = listi(); if (h) return h; } catch (e) { console.warn("pantanir ny", e); } } return fyrri(); }; });
  R.pnyf = yfirlit; R.pnyf.nota = () => N3() && !!window.salaAPI && !tr(() => DETAIL, null);   // annars teiknar eldra Yfirlit (ui1-skjair.js, ro-yfirlit.js)
})();
