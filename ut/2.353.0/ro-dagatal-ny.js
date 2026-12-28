/* Nýtt útlit – Mitt dagatal (umferð 2, Dagur 8.12.2026: „byrjum að vinna með þetta“; tillaga https://claude.ai/artifact/5txTVAuQS2RVJtbzc321HQ).
   Aðeins þegar html hefur .n3 (dev) og sýnin er Vika eða Dagur; Mánuður er eldri sýnin (ro-dagatal.js) þar til hún fær sitt PR.
   Hliðarspjald: Mitt dagatal · Verkdagatal, Fólk (hvers dagatal – sama val og áður, fbSetWho), Flokkar (litaskýring), lítill mánuður.
   Grind: heill dagur efst (skil, afhendingar, viðburðir, fjöldaga verk sem stika), svo klukkutímar með atburðum sem glerflísum
   í lit flokks (fundir bláir, pantanir grænar, verk í lit verkefnaflokks), skráðir tímar með skástrikum, núna-lína.
   Helgin er mjó nema hún hafi tímasettan atburð eða sé opnuð (Dagur 8.12 kl. 20:22).
   Gögn: calItems() (fundir, skil, undirverk, viðburðir, fundarboð), S.dagsverk (verk á vikuplani), salaAPI.PN() (afhending/skil), faerslur(). Engu breytt í gögnum. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N3 = () => document.documentElement.classList.contains("n3");
  const MNL = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
  const MNS = ["jan.", "feb.", "mars", "apr.", "maí", "jún.", "júl.", "ág.", "sep.", "okt.", "nóv.", "des."];
  const DS = ["Mán", "Þri", "Mið", "Fim", "Fös", "Lau", "Sun"];
  const P2 = n => String(n).padStart(2, "0");
  const H = n => String(Math.round((+n || 0) * 10) / 10).replace(".", ",");
  const iso = x => x.getFullYear() + "-" + P2(x.getMonth() + 1) + "-" + P2(x.getDate());
  const HM = s => { const m = String(s || "").match(/(\d{1,2}):(\d\d)/); return m ? +m[1] * 60 + +m[2] : null; };
  const kl = m => P2(Math.floor(m / 60)) + ":" + P2(m % 60);
  const vikuNr = x => { const t = new Date(Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())), n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / 864e5 + 1) / 7); };
  const CHL = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  const CHR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const IC_CAL = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  const IC_VK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/></svg>';
  const st = { helgi: false };

  // Litir (palletta 8.12): fundir, pantanir, persónulegt, annað; verk í lit verkefnaflokks (rlinur.js) ef hann er skráður
  const LIT = { fund: "var(--ny-k-fund)", pn: "var(--ny-k-pn)", pers: "var(--ny-k-pers)", gr: "var(--ny-k-gr)", vk: "var(--ny-k-vk)" };
  const flokkLitur = o => tr(() => { const id = window.rlOf && o && rlOf(o); const r = id && window.RL && RL().find(x => x.id === id); return r && r.litur; }, "") || "";
  function litur(i) {
    if (i.t === "fund") return i.o?.persona ? LIT.pers : LIT.fund;
    if (/^(teymi|msev|fbod)$/.test(i.t)) return /einka|persón/i.test(i.kind || "") ? LIT.pers : LIT.fund;
    if (i.t === "pn") return LIT.pn;
    if (i.t === "dv") return flokkLitur(i.proj) || LIT.vk;
    if (i.t === "skil" || i.t === "vidb" || i.t === "span") return flokkLitur(i.o) || LIT.vk;
    if (i.t === "undir") return flokkLitur(tr(() => findProj(i.o?.projectId || i.o?.verkefniId), null)) || LIT.vk;
    return LIT.gr;
  }

  /* ---------- Gögn vikunnar ---------- */
  function hver() { return tr(() => calW(), ""); }
  function minnSk() {
    const w = hver(); if (!w) return tr(() => ME(), "");
    if (w === "*") return "*";
    return tr(() => (nuUsers() || []).find(u => String(u.email).toLowerCase() === w)?.sk, "") || "";
  }
  function atridi(dagar) {
    const w = hver(), sk = minnSk(), items = tr(() => calItems(w), new Map());
    const D = new Map(dagar.map(x => [iso(x), { heill: [], timi: [], skrad: [] }]));
    const span = [];
    dagar.forEach(x => {
      const k = iso(x), b = D.get(k);
      (items.get(k) || []).forEach(i => {
        if (i.span) { if (!span.some(s => s.o === i.o)) span.push(i); return; }
        const m = HM(tr(() => hhmm(i.when), ""));
        if (m == null) b.heill.push(i);
        else { const en = HM(tr(() => hhmm(i.o?.dateEnd), "")); b.timi.push(Object.assign({}, i, { st: m, en: en && en > m ? en : m + 60 })); }
      });
    });
    // Verk á vikuplani (dagteymi.js): mín verk, eða allra þegar „Allir“ er valið
    tr(() => (S.dagsverk || []).filter(Dv => !Dv.lokid && (sk === "*" || (Dv.menn || []).map(x => String(x).toUpperCase()).includes(String(sk).toUpperCase()))).forEach(Dv => {
      const proj = Dv.verkefniId ? tr(() => findProj(Dv.verkefniId), null) : null;
      // Rýni 5 (Dagur 11.12): verk yfir marga daga er ein stika, eins og í Verkdagatali
      if (Dv.til && Dv.til > Dv.dagur) { if (Dv.dagur <= iso(dagar[dagar.length - 1]) && Dv.til >= iso(dagar[0])) span.push({ t: "dv", kind: "Verk", title: Dv.heiti || "Verk", nr: proj?.nr || "", act: "dvopn:" + Dv.id, proj, menn: Dv.menn || [], o: { timabilFra: Dv.dagur, timabilTil: Dv.til } }); return; }
      dagar.forEach(x => { const k = iso(x); if (!(Dv.dagur <= k && (Dv.til || Dv.dagur) >= k)) return; const m = HM(Dv.kl), en = HM(Dv.klTil || Dv.klTil);
        const it = { t: "dv", kind: "Verk", title: Dv.heiti || "Verk", nr: proj?.nr || "", act: "dvopn:" + Dv.id, proj, menn: Dv.menn || [] };
        if (m == null) D.get(k).heill.push(it); else D.get(k).timi.push(Object.assign(it, { st: m, en: en && en > m ? en : m + 60 })); });
    }), 0);
    // Pantanir: afhending og skil (sömu reglur og síminn, simi2.js)
    tr(() => salaAPI.PN().filter(P => !window.tbMine || sk === "*" || tbMine(P)).forEach(P => {
      const f = String(P.fra || "").slice(0, 10), t = String(P.til || "").slice(0, 10);
      if (D.has(f) && !["Skilað", "Lokið", "Hætt við"].includes(P.stada)) D.get(f).heill.push({ t: "pn", kind: "Afhending", title: [P.nr, P.heiti].filter(Boolean).join(" "), sub: P.vidskiptavinur || P.tengilidur || "", open: "tb:" + P.id, menn: P.starfsmenn || [] });
      if (D.has(t) && t !== f && P.stada === "Afhent") D.get(t).heill.push({ t: "pn", kind: "Skil", title: [P.nr, P.heiti].filter(Boolean).join(" "), sub: P.vidskiptavinur || P.tengilidur || "", open: "tb:" + P.id, menn: P.starfsmenn || [] });
    }), 0);
    // Skráðir tímar (með klukku): aðeins þess sem dagatalið sýnir
    const em = w && w !== "*" ? w : tr(() => fbMe(), "");
    tr(() => faerslur().filter(e => D.has(String(e.date || "").slice(0, 10)) && e.fra && e.til && (sk === "*" ? false : (e.starfsmadur ? e.starfsmadur === sk : String(e.eigandi || "").toLowerCase() === em))).forEach(e => {
      const a = HM(e.fra), b = HM(e.til); if (a == null || b == null || b <= a) return;
      D.get(String(e.date).slice(0, 10)).skrad.push({ t: "skrad", st: a, en: b, title: tr(() => cleanLys(e.lysing), e.lysing || ""), nr: e.nr || "", timar: e.timar, open: "time:" + e.id });
    }), 0);
    return { D, span };
  }

  /* ---------- Hliðarspjald ---------- */
  function hlidar(valinn, opt) {
    opt = opt || {};
    const me = tr(() => fbMe(), ""), w = hver(), us = tr(() => (nuUsers() || []).filter(u => u.email && u.virkur !== false), []);
    const ini = n => String(n || "?").split(/\s+/).map(x => x[0]).join("").slice(0, 2).toUpperCase();
    const folk = opt.mid != null ? opt.mid : us.length > 1 ? `<div class="ny-dgp-h">Fólk</div>
      ${[{ email: "", nafn: "Ég", sk: tr(() => ME(), "") }, ...us.filter(u => String(u.email).toLowerCase() !== me)].map(u => { const v = String(u.email || "").toLowerCase(), on = w === v;
        return `<button type="button" class="ny-dgp-r" data-ny-who="${E(v)}" aria-pressed="${on}"><span class="ny-av${!v ? " ny-me" : ""}">${E(u.sk || ini(u.nafn))}</span><span>${E(!v ? "Ég" : String(u.nafn || u.email).split(" ")[0])}</span><i class="ny-chk" aria-hidden="true"></i></button>`; }).join("")}
      <button type="button" class="ny-dgp-r" data-ny-who="*" aria-pressed="${w === "*"}"><span class="ny-av">∗</span><span>Allir</span><i class="ny-chk" aria-hidden="true"></i></button>` : "";
    const RLs = tr(() => (window.RL ? RL() : []).filter(r => r.litur), []);
    const flokkar = opt.flokkar || [["Fundir", LIT.fund], ...RLs.map(r => [r.heiti, r.litur]), ...(RLs.length ? [] : [["Verk og skil", LIT.vk]]), ["Pantanir", LIT.pn], ["Persónulegt", LIT.pers], ["Skráðir tímar", ""]];
    // Lítill mánuður
    const a = new Date(valinn.getFullYear(), valinn.getMonth(), 1), off = (a.getDay() + 6) % 7, s = new Date(a); s.setDate(1 - off);
    const vA = opt.manudur ? new Date(a) : tr(() => mondayOf(valinn), valinn), vB = opt.manudur ? new Date(a.getFullYear(), a.getMonth() + 1, 0) : new Date(vA); if (!opt.manudur) vB.setDate(vA.getDate() + 6);
    const manA = k => opt.dagAct ? `data-act="${E(opt.dagAct(k))}"` : `data-ny-dag="${k}"`;
    const manN = n => { if (!opt.dagAct) return `data-ny-man="${n}"`; const x = new Date(a); x.setMonth(x.getMonth() + n); return `data-act="${E(opt.dagAct(iso(x)))}"`; };
    const cells = [...Array(42)].map((_, k) => { const x = new Date(s); x.setDate(s.getDate() + k); return x; });
    const rows = cells[35].getMonth() !== a.getMonth() ? 35 : 42;
    const mini = `<div class="ny-mini"><div class="ny-mini-h"><b>${E(MNL[a.getMonth()][0].toUpperCase() + MNL[a.getMonth()].slice(1))} ${a.getFullYear()}</b><span class="ny-sp"></span>
        <button type="button" ${manN(-1)} aria-label="Fyrri mánuður">${CHL}</button><button type="button" ${manN(1)} aria-label="Næsti mánuður">${CHR}</button></div>
      <div class="ny-mini-g">${["M", "Þ", "M", "F", "F", "L", "S"].map(l => `<span>${l}</span>`).join("")}${cells.slice(0, rows).map(x => { const k = iso(x), iv = x >= vA && x <= vB;
        return `<button type="button" ${manA(k)} class="${x.getMonth() !== a.getMonth() ? "ny-ut " : ""}${iv ? "ny-iv " : ""}${k === iso(today) ? "ny-td" : ""}" aria-label="${x.getDate()}. ${MNL[x.getMonth()]}">${x.getDate()}</button>`; }).join("")}</div></div>`;
    return `<aside class="ny-dgp" aria-label="Dagatöl"><div class="ny-dgp-t">Dagatal</div>
      <button type="button" class="ny-dgp-n"${opt.vk ? ' data-act="tab:dagatal"' : ' aria-current="page"'}>${IC_CAL}<span>Mitt dagatal</span></button>
      ${tr(() => secOf("dagatal").tabs.some(x => x[0] === "pndag") && (!window.tabOn || tabOn("pndag")), false) ? `<button type="button" class="ny-dgp-n"${opt.vk ? ' aria-current="page"' : ' data-act="tab:pndag"'}>${IC_VK}<span>Verkdagatal</span></button>` : ""}
      ${folk}
      <div class="ny-dgp-h">${opt.vk ? "Litir" : "Flokkar"}</div>${flokkar.map(([l, c]) => `<div class="ny-dgp-f"><i class="ny-dot${c ? "" : " ny-dot-sk"}" style="${c ? "--c:" + E(c) : ""}"></i><span>${E(l)}</span></div>`).join("")}
      ${mini}</aside>`;
  }

  /* ---------- Mánuður (tillaga 9.12.2026): sameiginleg mánaðargrind fyrir Mitt dagatal og Verkdagatal ----------
     linur(iso) → [{c, t, txt, attr, lok}]; dagAct(iso) → aðgerð þegar smellt er á dagsetningu; helgin mjórri. */
  function manGrind(anker, linur, dagAct, opt) {
    opt = opt || {};
    const a = new Date(anker.getFullYear(), anker.getMonth(), 1), off = (a.getDay() + 6) % 7, s0 = new Date(a); s0.setDate(1 - off);
    const n = (() => { const x = new Date(s0); x.setDate(s0.getDate() + 35); return x.getMonth() === a.getMonth() ? 42 : 35; })();
    const tdk = iso(today), MAX = opt.max || 4;
    const cells = [...Array(n)].map((_, k) => { const x = new Date(s0); x.setDate(s0.getDate() + k); const kk = iso(x), L = linur(kk) || [], ut = x.getMonth() !== a.getMonth(), helgi = k % 7 >= 5;
      const syn = L.length > MAX ? L.slice(0, MAX - 1) : L;
      return `<div class="ny-mg-c${ut ? " ny-ut" : ""}${helgi ? " ny-helg" : ""}${kk === tdk ? " ny-td" : ""}${opt.val === kk ? " ny-val" : ""}">
        <button type="button" class="ny-mg-d" data-act="${E(dagAct(kk))}" aria-label="${x.getDate()}. ${MNL[x.getMonth()]}"><b>${x.getDate()}</b></button>
        ${syn.map(l => `<div class="ny-mg-l${l.lok ? " ny-lok" : ""}" style="--c:${l.c}" ${l.attr || ""}${/title=/.test(l.attr || "") ? "" : ` title="${E((l.t ? l.t + " " : "") + l.txt)}"`}><i class="ny-dot"></i><span>${l.t ? `<em>${E(l.t)}</em> ` : ""}${E(l.txt)}</span></div>`).join("")}
        ${L.length > MAX ? `<button type="button" class="ny-mg-m" data-act="${E(dagAct(kk))}">${L.length - syn.length} í viðbót</button>` : ""}</div>`; }).join("");
    return `<div class="ny-mg"><div class="ny-mg-h">${DS.map((l, k) => `<span class="${k >= 5 ? "ny-helg" : ""}">${l}</span>`).join("")}</div><div class="ny-mg-g">${cells}</div></div>`;
  }
  // Sími: mánuður sem punktar (litir þess sem er á deginum), valinn dagur upplýstur
  function manPunktar(anker, litir, val, dagAttr) {
    const a = new Date(anker.getFullYear(), anker.getMonth(), 1), off = (a.getDay() + 6) % 7, s0 = new Date(a); s0.setDate(1 - off);
    const n = (() => { const x = new Date(s0); x.setDate(s0.getDate() + 35); return x.getMonth() === a.getMonth() ? 42 : 35; })(), tdk = iso(today);
    return `<div class="ny-mp"><div class="ny-mp-h">${["M", "Þ", "M", "F", "F", "L", "S"].map(l => `<span>${l}</span>`).join("")}</div><div class="ny-mp-g">${[...Array(n)].map((_, k) => { const x = new Date(s0); x.setDate(s0.getDate() + k); const kk = iso(x), C = (litir(kk) || []).slice(0, 3);
      return `<button type="button" ${dagAttr(kk)} class="${x.getMonth() !== a.getMonth() ? "ny-ut " : ""}${kk === tdk ? "ny-td " : ""}${kk === val ? "ny-val" : ""}" aria-pressed="${kk === val}" aria-label="${x.getDate()}. ${MNL[x.getMonth()]}"><b>${x.getDate()}</b><span>${C.map(c => `<i style="--c:${c}"></i>`).join("")}</span></button>`; }).join("")}</div></div>`;
  }

  /* ---------- Hver á atburðinn (rýni 5): upphafsstafir þegar dagatal allra er sýnt ---------- */
  const lcE = x => String(x || "").trim().toLowerCase();
  function eigendur(i) {
    if (Array.isArray(i.menn) && i.menn.length) return i.menn;
    const o = i.o || {}, us = tr(() => nuUsers() || [], []), skOf = em => tr(() => us.find(u => lcE(u.email) === lcE(em))?.sk, "") || "";
    if (i.t === "fund") { const att = tr(() => window.fbAtt ? fbAtt(o) : [], []).filter(a => a.svar !== "nei").map(a => skOf(a.netfang) || tr(() => us.find(u => lcE(u.nafn) === lcE(a.nafn))?.sk, "")); return [...new Set([skOf(o.stofnandi), ...att].filter(Boolean))]; }
    if (i.t === "undir") return [...new Set([o.abyrgd, ...(o.starfsmenn || [])].filter(Boolean))];
    return o.starfsmenn || [];
  }
  const upph = i => { if (hver() !== "*") return ""; const M = eigendur(i); return M.length ? `<span class="ny-ev-av">${M.slice(0, 3).map(x => E(String(x).slice(0, 2).toUpperCase())).join(" ")}${M.length > 3 ? " +" + (M.length - 3) : ""}</span>` : ""; };

  /* ---------- Grindin ---------- */
  const flis = (i, cls, stil) => {
    const opn = i.open ? `data-open="${E(i.open)}" role="button" tabindex="0"` : i.act ? `data-act="${E(i.act)}" role="button" tabindex="0"` : "";
    const tm = i.st != null ? (i.en - i.st > 45 || i.t === "skrad" ? kl(i.st) + "–" + kl(i.en) : kl(i.st)) : (i.kind || "");
    const aukalina = i.t === "skrad" ? ["Skráð", i.nr].filter(Boolean).join(" · ") : i.sub || i.nr || "";
    return `<div class="ny-ev ${cls || ""}${i.t === "skrad" ? " ny-ev-sk" : ""}${i.done ? " ny-ev-lok" : ""}" style="--c:${i.t === "skrad" ? LIT.gr : litur(i)};${stil || ""}" ${opn}>
      <small><i class="ny-dot"></i>${E(tm)}${i.st == null && i.nr ? " · " + E(i.nr) : ""}${i.t === "skrad" ? "" : upph(i)}</small><b>${E(i.title)}</b>${aukalina && !(i.st == null && i.nr && !i.sub) ? `<span>${E(aukalina)}</span>` : ""}${i.t === "skrad" && i.timar ? `<span>${E(H(i.timar))} klst.</span>` : ""}</div>`;
  };
  // Atburðir sem skarast fá hver sína braut (einfaldur dálkaskiptir)
  function brautir(L) {
    L = L.slice().sort((a, b) => a.st - b.st || b.en - a.en); const end = []; let hop = [], hEnd = -1;
    const loka = () => { const n = Math.max(1, ...hop.map(x => x.b + 1)); hop.forEach(x => x.n = n); hop = []; };
    L.forEach(x => { if (x.st >= hEnd) { loka(); end.length = 0; } let b = end.findIndex(e => e <= x.st); if (b < 0) b = end.length; end[b] = x.en; x.b = b; hop.push(x); hEnd = Math.max(hEnd, x.en); });
    loka(); return L;
  }
  function grind(dagar, gogn, einnDagur) {
    const { D, span } = gogn, tdk = iso(today);
    const allt = [...D.values()].flatMap(b => [...b.timi, ...b.skrad]);
    const h0 = Math.min(8, ...allt.map(x => Math.floor(x.st / 60))), h1 = Math.max(18, ...allt.map(x => Math.ceil(x.en / 60))), PX = 64;
    const helgiOpin = einnDagur || st.helgi || dagar.slice(5).some(x => { const b = D.get(iso(x)); return b && (b.timi.length || b.skrad.length); });
    const breidd = dagar.map((x, k) => !einnDagur && k >= 5 && !helgiOpin ? "64px" : "minmax(0, 1fr)").join(" ");
    const cols = `56px ${breidd}`;
    const nu = new Date(), nuM = nu.getHours() * 60 + nu.getMinutes();
    const haus = dagar.map((x, k) => { const k2 = iso(x), mjo = !einnDagur && k >= 5 && !helgiOpin;
      return `<button type="button" class="ny-dh${k2 === tdk ? " ny-td" : ""}${mjo ? " ny-mjo" : ""}" data-act="calday:${k2}"><b>${x.getDate()}</b><span>${DS[(x.getDay() + 6) % 7]}</span></button>`; }).join("");
    // Heill dagur: fjöldaga verk sem stikur yfir dálkana, svo atriði hvers dags
    const fyrsti = iso(dagar[0]), sidasti = iso(dagar[dagar.length - 1]);
    const stikur = span.map(i => { const a = String(i.o?.timabilFra || "").slice(0, 10), b = String(i.o?.timabilTil || i.o?.timabilFra || "").slice(0, 10);
      const s0 = Math.max(0, dagar.findIndex(x => iso(x) >= a)), e0 = (() => { let k = dagar.length - 1; while (k > 0 && iso(dagar[k]) > b) k--; return k; })();
      if (a > sidasti || b < fyrsti) return "";
      return `<div class="ny-stika" style="grid-column:${s0 + 2} / ${e0 + 3};--c:${litur(i)}" ${i.open ? `data-open="${E(i.open)}" role="button" tabindex="0"` : i.act ? `data-act="${E(i.act)}" role="button" tabindex="0"` : ""}><i class="ny-dot"></i><b>${E(i.title)}</b>${i.nr ? `<span>${E(i.nr)}</span>` : ""}${upph(i)}</div>`; }).join("");
    const heill = dagar.map((x, k) => { const b = D.get(iso(x)), mjo = !einnDagur && k >= 5 && !helgiOpin;
      const MAX = 2, umfram = mjo ? 0 : Math.max(0, b.heill.length - MAX), syn = mjo ? b.heill : b.heill.slice(0, umfram ? MAX - 1 : MAX);
      return `<div class="ny-hd-c${mjo ? " ny-mjo" : ""}" style="grid-column:${k + 2}">${umfram ? "" : ""}${syn.map(i => mjo ? `<i class="ny-bar" style="--c:${litur(i)}" title="${E((i.kind ? i.kind + ": " : "") + i.title)}"></i>` : flis(Object.assign({}, i, { st: null, sub: "", kind: ({ skil: "Skil", undir: "Skil", vidb: "Viðburður", pn: i.kind, dv: "Verk" })[i.t] || i.kind }), "ny-ev-hd")).join("")}${umfram ? `<button type="button" class="ny-fleiri" data-act="calday:${iso(x)}">${umfram + 1} í viðbót</button>` : ""}</div>`; }).join("");
    const erHeill = span.length || [...D.values()].some(b => b.heill.length);
    const timar = [...Array(h1 - h0)].map((_, k) => `<span class="ny-kl" style="top:${k * PX}px">${P2(h0 + k)}:00</span>`).join("");
    const dalkar = dagar.map((x, k) => { const k2 = iso(x), b = D.get(k2), mjo = !einnDagur && k >= 5 && !helgiOpin;
      // Skráðir tímar liggja undir í fullri breidd (skástrik); atburðir ofan á, hver í sinni braut ef þeir skarast
      const sk = mjo ? "" : b.skrad.map(i => { const top = (i.st - h0 * 60) / 60 * PX, h = Math.max(30, (i.en - i.st) / 60 * PX - 6);
        return flis(i, "ny-ev-t ny-ev-u" + (h < 44 ? " ny-ev-xs" : h < 70 ? " ny-ev-st" : ""), `top:${top + 3}px;height:${h}px;left:3px;right:3px`); }).join("");
      const ev = mjo ? "" : brautir(b.timi).map(i => { const top = (i.st - h0 * 60) / 60 * PX, h = Math.max(30, (i.en - i.st) / 60 * PX - 6), skr = b.skrad.some(x => x.st < i.en && x.en > i.st);
        return flis(i, "ny-ev-t" + (h < 44 ? " ny-ev-xs" : h < 50 ? " ny-ev-st" : ""), `top:${top + 3}px;min-height:${h}px;left:calc(${(i.b / i.n) * 100}% + ${skr ? 22 : 3}px);width:calc(${100 / i.n}% - ${skr ? 25 : 6}px)`); }).join("");
      const nuna = k2 === tdk && nuM >= h0 * 60 && nuM <= h1 * 60 ? `<div class="ny-nul" style="top:${(nuM - h0 * 60) / 60 * PX}px"></div>` : "";
      return `<div class="ny-dc${mjo ? " ny-mjo" : ""}${k2 === tdk ? " ny-td" : ""}" style="grid-column:${k + 2}">${sk}${ev}${nuna}</div>`; }).join("");
    const nuMerki = dagar.some(x => iso(x) === tdk) && nuM >= h0 * 60 && nuM <= h1 * 60 ? `<span class="ny-nut" style="top:${(nuM - h0 * 60) / 60 * PX}px">${kl(nuM)}</span>` : "";
    const helgiTakki = !einnDagur && !dagar.slice(5).some(x => { const b = D.get(iso(x)); return b && (b.timi.length || b.skrad.length); }) ? `<button type="button" class="ny-helgi" data-ny-helgi aria-pressed="${st.helgi}">${st.helgi ? "Fela helgina" : "Helgin"}</button>` : "";
    return `<div class="ny-grind" style="--cols:${cols};--h:${(h1 - h0) * PX}px">
      <div class="ny-g-haus"><span class="ny-g-horn">${helgiTakki}</span>${haus}</div>
      ${erHeill ? `<div class="ny-g-heill"><span class="ny-g-hl">heill<br>dagur</span>${stikur}${heill}</div>` : ""}
      <div class="ny-g-skrun"><div class="ny-g-tima"><div class="ny-g-kl">${timar}${nuMerki}</div>${dalkar}</div></div>
    </div>`;
  }

  /* ---------- Skjárinn ---------- */
  function manLinur(dagar) {
    const g = atridi(dagar), M = new Map();
    g.D.forEach((b, k) => M.set(k, [...b.heill.map(i => Object.assign({}, i, { st: null })), ...b.timi.slice().sort((x, y) => x.st - y.st)].map(i => ({ c: litur(i), t: i.st != null ? kl(i.st) : "", txt: i.title,
      attr: i.open ? `data-open="${E(i.open)}" role="button" tabindex="0"` : i.act ? `data-act="${E(i.act)}" role="button" tabindex="0"` : "" }))));
    g.span.forEach(i => { const a = String(i.o?.timabilFra || "").slice(0, 10), b = String(i.o?.timabilTil || a).slice(0, 10); M.forEach((L, k) => { if (k >= a && k <= b) L.unshift({ c: litur(i), t: "", txt: i.title, attr: i.open ? `data-open="${E(i.open)}" role="button" tabindex="0"` : i.act ? `data-act="${E(i.act)}" role="button" tabindex="0"` : "" }); }); });
    return M;
  }
  const manDagar = sel => { const a = new Date(sel.getFullYear(), sel.getMonth(), 1), s0 = new Date(a); s0.setDate(1 - (a.getDay() + 6) % 7); return [...Array(42)].map((_, k) => { const x = new Date(s0); x.setDate(s0.getDate() + k); return x; }); };
  function dagatal() {
    if (tr(() => calMode, "v") === "m") return manudurT();
    const vika = tr(() => calMode, "v") !== "d", sel = tr(() => d(calSel), null) || new Date(today);
    const a = vika ? tr(() => mondayOf(sel), sel) : sel, dagar = vika ? [...Array(7)].map((_, k) => { const x = new Date(a); x.setDate(a.getDate() + k); return x; }) : [new Date(sel)];
    const g = atridi(dagar), e = dagar[dagar.length - 1];
    const nFund = [...g.D.values()].reduce((s, b) => s + b.timi.filter(i => i.t === "fund" || /^(teymi|msev|fbod)$/.test(i.t)).length, 0);
    const klst = [...g.D.values()].reduce((s, b) => s + b.skrad.reduce((t, x) => t + (+x.timar || (x.en - x.st) / 60), 0), 0);
    const fyrir = vika ? `${MNL[a.getMonth()][0].toUpperCase() + MNL[a.getMonth()].slice(1)}${a.getMonth() !== e.getMonth() ? " – " + MNL[e.getMonth()] : ""} ${e.getFullYear()}`
      : `${["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"][sel.getDay()]} ${sel.getDate()}. ${MNL[sel.getMonth()]}`;
    const undir = [vika ? `Vika ${vikuNr(a)} · ${a.getDate()}.${a.getMonth() !== e.getMonth() ? " " + MNS[a.getMonth()] : ""}–${e.getDate()}. ${MNS[e.getMonth()]}` : `Vika ${vikuNr(sel)}`,
      nFund ? `${nFund} ${nFund === 1 ? "fundur" : "fundir"}` : "", klst ? `${H(klst)} klst. skráð` : ""].filter(Boolean).join(" · ");
    const sjon = `<span class="ny-seg ny-seg-dg" role="group" aria-label="Sýn">${[["d", "Dagur"], ["v", "Vika"], ["m", "Mánuður"]].map(([k, l]) => `<button type="button" data-act="calmode:${k}" aria-pressed="${(vika ? "v" : "d") === k}">${l}</button>`).join("")}</span>`;
    const nav = `<button type="button" class="ro-btn ny-ic" data-act="calnav:-1" aria-label="${vika ? "Fyrri vika" : "Fyrri dagur"}">${CHL}</button><button type="button" class="ro-btn" data-act="calnav:0">Í dag</button><button type="button" class="ro-btn ny-ic" data-act="calnav:1" aria-label="${vika ? "Næsta vika" : "Næsti dagur"}">${CHR}</button>`;
    const hug = document.getElementById("rohug") ? `<button type="button" class="ny-hug" data-ny-hug aria-label="Spyrja Hugin" title="Huginn"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/></svg></button>` : "";
    return `<div class="ro-skjar ny-dg">
      ${hlidar(sel)}
      <section class="ny-dgm">
        <div class="ny-hd ny-dg-hd"><div><h1 class="ny-h1">${E(fyrir)}</h1><p>${E(undir)}</p></div><span class="ny-sp"></span>
          ${sjon}<span class="ny-nav">${nav}</span><button type="button" class="ro-btn ro-p" data-ro-t="nytt" aria-label="Nýtt">+ Nýtt</button>${hug}</div>
        ${grind(dagar, g, !vika)}
      </section>
    </div>`;
  }
  function manudurT() {
    const sel = tr(() => d(calSel), null) || new Date(today), M = manLinur(manDagar(sel));
    const nFund = [...M.entries()].filter(([k]) => k.slice(0, 7) === iso(sel).slice(0, 7)).reduce((s, [, L]) => s + L.length, 0);
    const sjon = `<span class="ny-seg ny-seg-dg" role="group" aria-label="Sýn">${[["d", "Dagur"], ["v", "Vika"], ["m", "Mánuður"]].map(([k, l]) => `<button type="button" data-act="calmode:${k}" aria-pressed="${k === "m"}">${l}</button>`).join("")}</span>`;
    const nav = `<button type="button" class="ro-btn ny-ic" data-act="calnav:-1" aria-label="Fyrri mánuður">${CHL}</button><button type="button" class="ro-btn" data-act="calnav:0">Í dag</button><button type="button" class="ro-btn ny-ic" data-act="calnav:1" aria-label="Næsti mánuður">${CHR}</button>`;
    return `<div class="ro-skjar ny-dg">
      ${hlidar(sel, { manudur: true })}
      <section class="ny-dgm">
        <div class="ny-hd ny-dg-hd"><div><h1 class="ny-h1">${E(MNL[sel.getMonth()][0].toUpperCase() + MNL[sel.getMonth()].slice(1))} ${sel.getFullYear()}</h1><p>${E(["Mitt dagatal", hver() === "*" ? "allir" : hver() ? String(tr(() => (nuUsers() || []).find(u => lcE(u.email) === hver())?.nafn, hver())).split(" ")[0] : "", nFund ? nFund + " atriði" : "ekkert á dagskrá"].filter(Boolean).join(" · "))}</p></div><span class="ny-sp"></span>
          ${sjon}<span class="ny-nav">${nav}</span><button type="button" class="ro-btn ro-p" data-ro-t="nytt" aria-label="Nýtt">+ Nýtt</button></div>
        ${manGrind(sel, k => M.get(k), k => "calday:" + k)}
      </section>
    </div>`;
  }
  /* ---------- Sími (tillaga 9.12.2026): dagaræma sem pillur, tímalína dagsins með fljótandi spjöldum og núna-línu ---------- */
  function simi() {
    const sel = tr(() => d(calSel), null) || new Date(today), a = tr(() => mondayOf(sel), sel), tdk = iso(today), sk = iso(sel);
    const vika = [...Array(7)].map((_, k) => { const x = new Date(a); x.setDate(a.getDate() + k); return x; });
    const gv = atridi(vika), fj = k => { const b = gv.D.get(k); return b ? b.heill.length + b.timi.length : 0; };
    const punktar = k => { const b = gv.D.get(k); if (!b) return ""; const C = [...new Set([...b.heill, ...b.timi].map(litur))].slice(0, 3); return C.map(c => `<i style="--c:${c}"></i>`).join(""); };
    // Helgin aðeins ef eitthvað er á henni eða hún er valin (eins og í tölvu)
    const syn = vika.filter((x, k) => k < 5 || fj(iso(x)) || iso(x) === sk), man = tr(() => calMode, "v") === "m";
    const pillur = syn.map(x => { const k = iso(x), n = fj(k);
      return `<button type="button" class="ny-pil${k === sk ? " ny-val" : ""}${k === tdk ? " ny-td" : ""}" data-ny-dag="${k}" aria-pressed="${k === sk}" aria-label="${DS[(x.getDay() + 6) % 7]} ${x.getDate()}.${n ? " " + n + " atriði" : ""}"><span>${DS[(x.getDay() + 6) % 7]}</span><b>${x.getDate()}</b><span class="ny-pp">${punktar(k)}</span></button>`; }).join("");
    const g = atridi([sel]), b = g.D.get(sk), n = b.heill.length + b.timi.length;
    const klst = b.skrad.reduce((t, x) => t + (+x.timar || (x.en - x.st) / 60), 0);
    const us = tr(() => (nuUsers() || []).filter(u => u.email && u.virkur !== false), []), me = tr(() => fbMe(), ""), w = hver();
    const hver_ = us.length > 1 ? `<label class="ny-veljari"><span class="ny-sr">Dagatal hvers</span><select data-ny-whos aria-label="Dagatal hvers">${[["", "Ég"], ...us.filter(u => String(u.email).toLowerCase() !== me).map(u => [String(u.email).toLowerCase(), String(u.nafn || u.email).split(" ")[0]]), ["*", "Allir"]].map(([v, l]) => `<option value="${E(v)}"${w === v || (!w && !v) ? " selected" : ""}>${E(l)}</option>`).join("")}</select></label>` : "";
    const vk = tr(() => secOf("dagatal").tabs.some(x => x[0] === "pndag") && (!window.tabOn || tabOn("pndag")), false) ? `<button type="button" class="ro-btn ny-ic" data-act="tab:pndag" aria-label="Verkdagatal" title="Verkdagatal">${IC_VK}</button>` : "";
    const dl = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"][sel.getDay()];
    return `<div class="ro-skjar ny-dg ny-dgs">
      <div class="ny-hd ny-dg-hd"><div><p>${E(MNL[a.getMonth()][0].toUpperCase() + MNL[a.getMonth()].slice(1))} ${a.getFullYear()} · vika ${vikuNr(a)}</p><h1 class="ny-h1">Dagatal</h1></div>${hver_}${vk}</div>
      <div class="ny-sm-seg"><span class="ny-seg" role="group" aria-label="Sýn"><button type="button" data-act="calmode:v" aria-pressed="${!man}">Vika</button><button type="button" data-act="calmode:m" aria-pressed="${man}">Mánuður</button></span>${man ? `<span class="ny-sp"></span><button type="button" class="ny-pil-n" data-ny-man="-1" aria-label="Fyrri mánuður">${CHL}</button><b class="ny-sm-man">${E(MNL[sel.getMonth()][0].toUpperCase() + MNL[sel.getMonth()].slice(1))}</b><button type="button" class="ny-pil-n" data-ny-man="1" aria-label="Næsti mánuður">${CHR}</button>` : ""}</div>
      ${man ? (() => { const M = manLinur(manDagar(sel)); return manPunktar(sel, k => (M.get(k) || []).map(l => l.c), sk, k => `data-ny-dag="${k}"`); })()
      : `<div class="ny-pillur"><button type="button" class="ny-pil-n" data-ny-vika="-1" aria-label="Fyrri vika">${CHL}</button><div class="ny-pil-r">${pillur}</div><button type="button" class="ny-pil-n" data-ny-vika="1" aria-label="Næsta vika">${CHR}</button></div>`}
      <div class="ny-dgs-t"><b>${E(dl)} ${sel.getDate()}. ${MNS[sel.getMonth()]}</b><span>${[n ? n + (n === 1 ? " atriði" : " atriði") : "Ekkert á dagskrá", klst ? H(klst) + " klst. skráðar" : ""].filter(Boolean).join(" · ")}</span>${sk !== tdk ? `<button type="button" class="ro-btn" data-ny-dag="${tdk}">Í dag</button>` : ""}</div>
      ${grind([sel], g, true)}
    </div>`;
  }
  const simiNu = () => { try { return !matchMedia("(min-width:1024px)").matches; } catch (e) { return false; } };
  const tolva = dagatal;
  const dagatalS = () => simiNu() ? simi() : tolva();
  dagatalS.nota = () => N3();
  window.nyDg = { eigendur, hlidar, manGrind, manPunktar, litur, LIT, flokkLitur, IC_CAL, IC_VK, CHL, CHR, vikuNr, simiNu };
  const dagatal_ = dagatalS;
  // Tvö dagatöl (Dagur 14.12): í nýja útlitinu eru aðeins Mitt dagatal og Verkdagatal. Gamli Fólk-skjárinn (dteymi) og
  // fundalistinn (fundir) vísa á Mitt dagatal – gamlir tenglar („Dagatal →“, „Fundalisti →“) og vistaður flipi lenda þar líka.
  // Gögnum og eldra útliti er ekki breytt; utan nýja útlitsins eru skjáirnir óbreyttir.
  const tilMitt = () => { try { tab = "dagatal"; localStorage.setItem("aera-tab", "dagatal"); } catch (e) {} return dagatalS(); };
  tilMitt.nota = () => N3();
  window.roSkjair = Object.assign(window.roSkjair || {}, { dagatal: dagatal_, dteymi: tilMitt, fundir: tilMitt });

  /* ---------- Smellir ---------- */
  document.addEventListener("click", e => {
    const t = e.target.closest?.("[data-ny-who],[data-ny-dag],[data-ny-man],[data-ny-helgi],[data-ny-vika]"); if (!t || !t.closest(".ny-dg")) return;
    e.preventDefault();
    if (t.dataset.nyWho !== undefined) { const v = t.dataset.nyWho; return window.fbSetWho ? fbSetWho(v) : (window.CALWHO = v, render()); }
    if (t.dataset.nyDag) { try { calSel = t.dataset.nyDag; calMonth = new Date(d(calSel).getFullYear(), d(calSel).getMonth(), 1); } catch (er) {} return render(); }
    if (t.dataset.nyMan) { try { const x = d(calSel); x.setDate(1); x.setMonth(x.getMonth() + +t.dataset.nyMan); calSel = isoDay(x); calMonth = new Date(x.getFullYear(), x.getMonth(), 1); } catch (er) {} return render(); }
    if (t.dataset.nyHelgi !== undefined) { st.helgi = !st.helgi; return render(); }
    if (t.dataset.nyVika) { try { const x = d(calSel); x.setDate(x.getDate() + 7 * +t.dataset.nyVika); calSel = isoDay(x); calMonth = new Date(x.getFullYear(), x.getMonth(), 1); } catch (er) {} return render(); }
  });
  document.addEventListener("change", e => {
    const t = e.target.closest?.("[data-ny-whos]"); if (!t) return; const v = t.value;
    return window.fbSetWho ? fbSetWho(v) : (window.CALWHO = v, render());
  });
})();
