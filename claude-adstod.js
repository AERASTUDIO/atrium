/* claude-adstod.js (2.164.0) – Claude-aðstoð: spurningar og skráningar í mæltu máli.
   - Hnappur við hlið bjöllunnar (tölva) og í haus símans; samtalið opnast í spjaldi frá hægri (atrDrawer), á heilum skjá í síma.
   - Appið sendir samtalið á Cloud Function „claude“ (functions/claude.js) sem ræður líkani, fyrirmælum og verkfærum og skráir notkun.
   - Verkfærin keyra HÉR á gögnum sem notandinn hefur þegar (S – Firestore-reglurnar ráða), svo Claude sér aldrei meira en notandinn.
   - skra_tima vistar ekkert: tillaga birtist sem spjald með „Staðfesta“ (vistar eins og Skrá tíma) og „Breyta“ (opnar formið útfyllt).
   - skra_vidburd (2.209.0) vistar ekkert: tillaga að viðburði eða fundi. „Staðfesta“ vistar í Dagatal (eins og Nýr fundur / Nýr viðburður)
     og setur í Outlook-dagatal notandans ef Microsoft 365 er tengt – þá fara líka boð á þátttakendur. „Breyta“ opnar formið útfyllt.
   - Samtalið er aðeins í minni (ekki í Firestore). Eining: claude (kjarni.js), sjálfgefið óvirk; aðeins þar sem ORG.claude = true. */
(function () {
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const on = () => { try { return !!window.ORG?.claude && typeof ON === "function" && ON("claude") && !!window.USER; } catch (e) { return false; } };
  const st = () => { try { return typeof S !== "undefined" ? S : null; } catch (e) { return null; } };
  const p2 = n => String(n).padStart(2, "0"), iso = x => x.getFullYear() + "-" + p2(x.getMonth() + 1) + "-" + p2(x.getDate());
  const DN = ["sunnudagur", "mánudagur", "þriðjudagur", "miðvikudagur", "fimmtudagur", "föstudagur", "laugardagur"];
  const N1 = n => String(Math.round((+n || 0) * 100) / 100).replace(".", ",");
  const KRf = n => Math.round(+n || 0).toLocaleString("de-DE") + " kr.";
  const IC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/></svg>';
  const C = window.__CL = window.__CL || { msgs: [], ui: [], busy: false, props: {} }; C.ev = C.ev || {};

  /* ---------- Verkfæri (keyra í appinu) ---------- */
  const tr = (f, d) => { try { return f(); } catch (e) { return d; } };
  const VK = () => tr(() => verkefni(), []), F = () => tr(() => faerslur(), []);
  const pName = p => [p.nr, p.stutt || p.nafn].filter(Boolean).join(" ");
  const findP = q => { q = String(q || "").trim(); const L = VK(); return L.find(p => p.id === q) || L.find(p => String(p.nr) === q) || L.find(p => (pName(p) + " " + (p.nafn || "")).toLowerCase().includes(q.toLowerCase())); };
  const done = p => /lokið|done|klárað|afhent|lokað/i.test(p.stada || "");
  const range = (a, b) => { const f = String(a || "0000"), t = String(b || "9999"); return x => { const d = String(x || "").slice(0, 10); return d >= f && d <= t; }; };
  const TOOLS = {
    // 2.191.0: drög að pósti – birt sem spjald (Afrita / Opna í pósti); ekkert sent
    drog_ad_posti(a) {
      const id = "dr" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), p = a.verkefni ? findP(a.verkefni) : null;
      C.drafts = C.drafts || {}; C.drafts[id] = { id, til: String(a.til || "").trim(), nafn: String(a.nafn || "").trim(), efni: String(a.efni || "").trim(), texti: String(a.texti || "").trim(), pid: p?.id || "" };
      C.ui.push({ drog: id });
      return { birt: "Drögin eru birt notandanum – ekkert sent." };
    },
    leita_verkefni({ leit, stada }) {
      const q = String(leit || "").toLowerCase(), s = String(stada || "").toLowerCase();
      const L = VK().filter(p => !q || [p.nr, p.stutt, p.nafn, p.vidskiptavinur, p.verkkaupi].join(" ").toLowerCase().includes(q))
        .filter(p => !s || (s === "virk" ? !done(p) : s.startsWith("lok") ? done(p) : String(p.stada || "").toLowerCase().includes(s)));
      return { fjoldi: L.length, verkefni: L.slice(0, 40).map(p => ({ id: p.id, nr: p.nr, heiti: p.stutt || p.nafn, stada: p.stada, vidskiptavinur: p.vidskiptavinur || null, skiladagur: p.skiladagur || null, timar_skradir: +p.timar || 0, aaetlun_klst: +p.aklst || null })) };
    },
    verkefni({ id }) {
      const p = findP(id); if (!p) return { villa: "Fann ekki verkefnið " + id };
      const T = F().filter(e => e.verkefniId === p.id), per = {}, ob = T.filter(e => !e.reikningur && !e.live);
      T.forEach(e => { const k = tr(() => starfName(e.starfsmadur), e.starfsmadur) || "?"; per[k] = (per[k] || 0) + (+e.timar || 0); });
      const K = (st()?.kostnadur || []).filter(k => k.verkefniId === p.id && !k.reikningur);
      return { id: p.id, nr: p.nr, heiti: p.stutt || p.nafn, fullt_heiti: p.nafn, stada: p.stada, vidskiptavinur: p.vidskiptavinur, verkkaupi: p.verkkaupi, skiladagur: p.skiladagur, tilbod_kr: p.tilbod || null,
        aaetlun_klst: +p.aklst || null, timar_skradir: Math.round(T.reduce((a, e) => a + (+e.timar || 0), 0) * 100) / 100, timar_eftir_starfsmanni: per,
        oreikningsfaert: { klst: Math.round(ob.reduce((a, e) => a + (+e.timar || 0), 0) * 100) / 100, faerslur: ob.length, kostnadur_kr: K.reduce((a, k) => a + (+k.upphaed || +k.kr || 0), 0) },
        lysing: p.lysing || null, naesta_skref: p.naest || null, athuga: p.athuga || null,
        undirverk: (p.undirverk || []).map(u => ({ id: u.id, nr: u.nr, heiti: u.heiti || u.nafn, stada: u.stada, timar: +u.timar || 0, skil: u.skil || u.dags || null })),
        athugasemdir: (p.athugasemdir || []).slice(-5).map(a => ({ texti: a.t, dags: a.d, af: a.sk })) };
    },
    timar({ fra, til, verkefni: v, starfsmadur, oreikningsfaert }) {
      const p = v ? findP(v) : null; if (v && !p) return { villa: "Fann ekki verkefnið " + v };
      const inR = range(fra, til), L = F().filter(e => !e.live && inR(e.date) && (!p || e.verkefniId === p.id) && (!starfsmadur || String(e.starfsmadur).toLowerCase() === String(starfsmadur).toLowerCase()) && (!oreikningsfaert || !e.reikningur));
      const byP = {}, byS = {}; L.forEach(e => { const pp = VK().find(x => x.id === e.verkefniId), k = pp ? pName(pp) : "Án verkefnis"; byP[k] = (byP[k] || 0) + (+e.timar || 0); const s = tr(() => starfName(e.starfsmadur), e.starfsmadur); byS[s] = (byS[s] || 0) + (+e.timar || 0); });
      return { samtals_klst: Math.round(L.reduce((a, e) => a + (+e.timar || 0), 0) * 100) / 100, fjoldi: L.length, eftir_verkefni: byP, eftir_starfsmanni: byS,
        faerslur: L.slice(0, 60).map(e => ({ dags: e.date, fra: e.fra, til: e.til, klst: +e.timar || 0, verkefni: e.nr || null, lysing: String(e.lysing || "").replace(/^\d\d\.\d\d – /, "").replace(/ \([\d,.]+ klst\.\)$/, ""), starfsmadur: e.starfsmadur, reikningsfaert: !!e.reikningur })) };
    },
    reikningar({ stada, fra, til }) {
      if (!tr(() => can("fjarmal"), false)) return { villa: "Aðeins admin sér reikninga." };
      const inR = range(fra, til), s = String(stada || "").toLowerCase();
      const L = (st()?.reikningar || []).filter(r => inR(r.dags) && (!s || String(r.stada || "").toLowerCase().includes(s)));
      const sum = k => L.reduce((a, r) => a + (+r[k] || 0), 0);
      return { fjoldi: L.length, samtals_an_vsk: sum("net"), samtals_vsk: sum("vsk"), samtals_med_vsk: sum("tot"),
        reikningar: L.slice(0, 60).map(r => ({ id: r.id, nr: r.bokhaldNr || r.nr, vidskiptavinur: r.vidskiptavinur || r.kaupandi?.name, dags: r.dags, gjalddagi: r.gjalddagi || null, stada: r.stada, an_vsk: +r.net || 0, vsk: +r.vsk || 0, med_vsk: +r.tot || 0, greitt: typeof r.greitt === "string" ? r.greitt : r.greitt?.dags || null, verkefni: r.verkefniNr || r.nr_verk || null })) };
    },
    tilbod({ stada, leit }) {
      const q = String(leit || "").toLowerCase(), s = String(stada || "").toLowerCase();
      const L = (st()?.tilbod || []).filter(t => (!q || [t.nr, t.heiti, t.vidskiptavinur].join(" ").toLowerCase().includes(q)) && (!s || String(t.stada || "").toLowerCase().includes(s)));
      return { fjoldi: L.length, tilbod: L.slice(0, 40).map(t => ({ id: t.id, nr: t.nr, heiti: t.heiti, vidskiptavinur: t.vidskiptavinur, tengilidur: t.tengilidur || null, netfang: t.netfang || null, sent: t.sent || null, stada: t.stada, upphaed_med_vsk: +t.tot || +t.samtals || null, dags: t.dags || t.stofnad || null, gildir_til: t.gildir || t.gildirTil || null })) };
    },
    // 2.201.0 (Erindi): pantanir og hvað er laust af búnaði – svo Huginn geti lagt til pöntun eða svar við erindi
    pantanir({ leit, stada }) {
      const q = String(leit || "").toLowerCase(), s = String(stada || "").toLowerCase(), A = window.salaAPI; if (!A) return { villa: "Pantanir eru ekki virkar" };
      const L = A.PN().filter(P => (!q || [P.nr, P.heiti, P.vidskiptavinur, P.tengilidur, P.netfang].join(" ").toLowerCase().includes(q)) && (!s || (s === "opnar" ? (window.pnOpin ? pnOpin(P) : !["Skilað", "Lokið", "Afpöntuð"].includes(P.stada)) : String(P.stada || "").toLowerCase().includes(s))));
      return { fjoldi: L.length, pantanir: L.slice(0, 30).map(P => ({ id: P.id, nr: P.nr, heiti: P.heiti, vidskiptavinur: P.vidskiptavinur || null, tengilidur: P.tengilidur || null, netfang: P.netfang || null, stada: P.stada, afhending: P.fra || null, skil: P.til || null, uppruni: P.uppruni || null, linur: (P.linur || []).slice(0, 15).map(l => (+l.magn || 1) + " × " + l.heiti) })) };
    },
    bunadur({ leit, fra, til }) {
      const A = window.salaAPI; if (!A) return { villa: "Vörulisti er ekki virkur" };
      const q = String(leit || "").toLowerCase().split(/\s+/).filter(Boolean), f = /^\d{4}-\d\d-\d\d$/.test(fra || "") ? fra : iso(new Date()), t = /^\d{4}-\d\d-\d\d$/.test(til || "") ? til : f;
      const L = A.VR().filter(v => v.tegund !== "vinna" && (!q.length || q.every(w => [v.nr, v.heiti, v.flokkur].join(" ").toLowerCase().includes(w))));
      return { fra: f, til: t, fjoldi: L.length, bunadur: L.slice(0, 30).map(v => { const fj = +v.fjoldi || 0, u = tr(() => A.upptekid(v.id, f, t).max, 0) || 0;
        return { id: v.id, nr: v.nr || null, heiti: v.heiti, flokkur: v.flokkur || null, deild: tr(() => A.vDeild(v), null), tegund: v.tegund || "hlutur", til_alls: fj, fratekid: u, laust: Math.max(0, fj - u), verd: +v.verd || null, eining: v.eining || null }; }) };
    },
    dagskra({ fra, til }) {
      const a = new Date(fra), b = new Date(til); if (isNaN(a) || isNaN(b)) return { villa: "Ógild dagsetning" };
      const out = [], m = tr(() => calItems(), new Map()), P = tr(() => window.salaAPI?.PN?.() || [], []);
      for (let d = new Date(a), i = 0; d <= b && i < 62; d.setDate(d.getDate() + 1), i++) {
        const k = iso(d), it = (m.get(k) || []).filter(x => !x.span).map(x => ({ tegund: x.kind || "", heiti: x.title || "", verkefni: x.nr || "", kl: (String(x.when || "").match(/(\d\d:\d\d)/) || [])[1] || null }));
        P.forEach(p => { if (String(p.fra || "").slice(0, 10) === k) it.push({ tegund: "Afhending pöntunar", heiti: [p.nr, p.heiti].filter(Boolean).join(" "), kl: (String(p.fra).match(/T(\d\d:\d\d)/) || [])[1] || null }); if (String(p.til || "").slice(0, 10) === k) it.push({ tegund: "Skil pöntunar", heiti: [p.nr, p.heiti].filter(Boolean).join(" ") }); });
        if (it.length) out.push({ dags: k, vikudagur: DN[d.getDay()], atridi: it });
      }
      return { dagar: out };
    },
    vidskiptavinir({ leit }) {
      const q = String(leit || "").toLowerCase();
      const L = (st()?.vidskiptavinir || []).filter(v => !q || [v.name, v.kennitala, v.netfang, v.simi].join(" ").toLowerCase().includes(q));
      return { fjoldi: L.length, vidskiptavinir: L.slice(0, 30).map(v => ({ id: v.id, nafn: v.name, kennitala: v.kennitala || null, netfang: v.netfang || null, simi: v.simi || null, verkefni: VK().filter(p => p.vskId === v.id || p.vidskiptavinur === v.name).map(pName).slice(0, 10) })) };
    },
    skra_tima(a) {
      const p = findP(a.verkefni); if (!p) return { villa: "Fann ekki verkefnið " + a.verkefni + " – notaðu leita_verkefni fyrst." };
      if (!/^\d{4}-\d\d-\d\d$/.test(a.dags || "") || !/^\d\d?:\d\d$/.test(a.fra || "") || !/^\d\d?:\d\d$/.test(a.til || "")) return { villa: "Vantar dags (ÁÁÁÁ-MM-DD) og fra/til (hh:mm)." };
      const u = (p.undirverk || []).find(x => x.id === a.undirverk || String(x.nr) === String(a.undirverk));
      const id = "pr" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), fr = a.fra.padStart(5, "0"), to = a.til.padStart(5, "0");
      C.props[id] = { id, pid: p.id, sid: u?.id || null, pnafn: pName(p), unafn: u ? (u.heiti || u.nafn) : "", dags: a.dags, fra: fr, til: to, lysing: String(a.lysing || "").trim(), klst: tr(() => hoursBetween(fr, to), 0), stada: "bidur" };
      C.ui.push({ prop: id });
      return { tillaga: "Birt notandanum til staðfestingar – ekkert vistað enn.", verkefni: pName(p), dags: a.dags, fra: fr, til: to, klst: C.props[id].klst };
    },
    // 2.209.0: viðburður eða fundur í dagatal – aðeins tillaga; ekkert vistað, ekkert í Outlook og engin boð fyrr en notandinn staðfestir
    skra_vidburd(a) {
      const hmOk = v => /^\d\d?:\d\d$/.test(String(v || "")), nt = v => String(v).padStart(5, "0"), lo = v => String(v || "").trim().toLowerCase();
      if (!/^\d{4}-\d\d-\d\d$/.test(a.dags || "")) return { villa: "Vantar dags (ÁÁÁÁ-MM-DD)." };
      const heiti = String(a.heiti || "").trim().slice(0, 200); if (!heiti) return { villa: "Vantar heiti." };
      const hd = !!a.allan_daginn || (!a.fra && !a.til);
      if (!hd && !hmOk(a.fra)) return { villa: "Vantar fra (hh:mm) – eða allan_daginn: true." };
      const fr = hd ? "" : nt(a.fra); let to = hd ? "" : hmOk(a.til) ? nt(a.til) : "";
      if (!hd && !to) { const [h, m] = fr.split(":").map(Number); to = p2(Math.min(23, h + 1)) + ":" + p2(h >= 23 ? 59 : m); }
      if (!hd && (+fr.slice(0, 2) > 23 || +to.slice(0, 2) > 23 || to <= fr)) return { villa: "Ógildur tími – til þarf að vera á eftir fra (hh:mm)." };
      const p = a.verkefni ? findP(a.verkefni) : null; if (a.verkefni && !p) return { villa: "Fann ekki verkefnið " + a.verkefni + " – notaðu leita_verkefni fyrst." };
      const me = lo(tr(() => fbMe(), "")), U = tr(() => nuUsers(), []).filter(u => u.email && u.virkur !== false), V = st()?.vidskiptavinir || [];
      const att = [], vantar = [];
      (Array.isArray(a.thatttakendur) ? a.thatttakendur : []).slice(0, 30).forEach(x => {
        let nafn = String(x?.nafn || "").trim(), nf = lo(x?.netfang); const q = lo(nafn);
        if (nf && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(nf)) nf = "";
        if (!nf && q) {
          const u = U.find(u => lo(u.nafn) === q) || U.find(u => lo(u.nafn).startsWith(q + " ")) || U.find(u => lo(u.sk) === q);
          if (u) { nf = lo(u.email); nafn = u.nafn || nafn; }
          else { const c = V.find(c => lo(c.tengilidur) === q && c.netfangT) || V.find(c => lo(c.name) === q && (c.netfangT || c.netfang)); if (c) nf = lo(c.netfangT || c.netfang); }
        }
        if (nf && nf === me) return;
        if (!nf) { if (nafn) vantar.push(nafn); return; }
        if (att.some(y => y.netfang === nf)) return;
        const u = U.find(u => lo(u.email) === nf); att.push({ nafn: u?.nafn || nafn || nf, netfang: nf, innri: !!u });
      });
      if (vantar.length) return { villa: "Vantar netfang fyrir: " + vantar.join(", ") + ". Finndu það með vidskiptavinir eða spurðu notandann." };
      const persona = !att.length && !p, id = "ev" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      C.ev[id] = { id, heiti, dags: a.dags, fra: fr, til: to, hd, stadsetning: String(a.stadsetning || "").trim().slice(0, 200), lysing: String(a.lysing || "").trim().slice(0, 2000),
        pid: p?.id || null, pnafn: p ? pName(p) : "", att, persona, einka: persona ? a.einka !== false : false, stada: "bidur" };
      C.ui.push({ ev: id });
      const ol = tr(() => !!(window.MS && MS.on() && !window.AERA_DEMO), false);
      return { tillaga: "Birt notandanum til staðfestingar – ekkert vistað og engin boð send enn.", tegund: persona ? "eigin viðburður" : "fundur", dags: a.dags, fra: fr || null, til: to || null,
        allan_daginn: hd, thatttakendur: att.map(x => x.nafn), outlook: ol ? "fer líka í Outlook-dagatalið þegar notandinn staðfestir" + (att.length ? " og boð á þátttakendur" : "") : "Microsoft 365 ekki tengt – aðeins í dagatali Atrium" };
    },
    // 2.214.0: stimpilklukka (vidvera.js) – stimpla notandann inn eða út, eða segja stöðuna. Aðeins notandinn sjálfur.
    stimpilklukka(a) {
      if (!tr(() => ON("vidvera"), false)) return { villa: "Stimpilklukkan er ekki virk í þessari uppsetningu." };
      const em = String(tr(() => (window.VIEWAS || USER).email, "") || "").toLowerCase(), o = tr(() => (S.vidvera || []).find(x => x.eigandi === em && !x.ut), null);
      const ad = String(a.adgerd || "stada");
      if (ad === "stada") return o ? { inni: true, sidan: o.inn } : { inni: false };
      if (ad === "inn") { if (o) return { villa: "Notandinn er þegar stimplaður inn síðan " + o.inn }; doAct("vidv:inn"); return { gert: "Stimplaður inn" }; }
      if (ad === "ut") { if (!o) return { villa: "Notandinn er ekki stimplaður inn." }; doAct("vidv:ut"); return { gert: "Stimplaður út", inn: o.inn }; }
      return { villa: "adgerd á að vera inn, ut eða stada" };
    },
    // 2.208.0 (áfangi 1): tillaga að tilboði úr erindi – vistast á erindinu (erindi.js), ekkert tilboð stofnað fyrr en starfsmaður samþykkir
    leggja_til_tilbod(a) {
      if (!window.erindiAPI?.tillaga) return { villa: "Erindi eru ekki virk í þessari uppsetningu." };
      const r = window.erindiAPI.tillaga(a); if (r?.villa) return r;
      if (!C.headless) C.ui.push({ a: "Tillagan að tilboði er komin á erindið – opnaðu það til að fara yfir og senda." });
      return { birt: "Tillagan er vistuð á erindinu – starfsmaður fer yfir og sendir. Ekkert sent." };
    },
    opna({ tegund, id }) {
      const k = { verkefni: "verk:", tilbod: "tb:", reikningur: "reikn:", vidskiptavinur: "vsk:" }[tegund]; let x = id;
      if (tegund === "verkefni") { const p = findP(id); if (!p) return { villa: "Fann ekki verkefnið" }; x = p.id; }
      if (!k) return { villa: "Óþekkt tegund" };
      setTimeout(() => { tr(() => { if (innerWidth < 1024) atrDrawerClose(); openDetail(k + x); }); }, 50);
      return { opnad: true };
    }
  };

  /* ---------- Samskipti við fallið ---------- */
  const URL_ = () => `https://europe-west1-${window.ORG?.firebase?.projectId}.cloudfunctions.net/claude`;
  const skjar = () => tr(() => {
    const d = String(DETAIL || ""); if (d.startsWith("verk:")) { const p = VK().find(x => x.id === d.slice(5)); return p ? `verkefnið ${pName(p)} (id ${p.id})` : ""; }
    if (d) return d; return "flipinn " + (typeof tab !== "undefined" ? tab : "");
  }, "");
  async function post(messages, ctx) {
    if (window.AERA_DEMO) return demoSvar(messages);
    const tok = await window.__DB?.idToken?.(); if (!tok) throw new Error("Ekki innskráð(ur)");
    // 2.165.2: samhengið er fryst fyrir hverja spurningu (C.ctx) – kerfisfyrirmælin mega ekki breytast í miðri verkfæraumferð
    const n = new Date(); if (!ctx) C.ctx = C.ctx || { dags: iso(n), vikudagur: DN[n.getDay()], skjar: skjar(), org: window.ORG?.nafn || "" };
    const r = await fetch(URL_(), { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok },
      body: JSON.stringify({ messages, samhengi: ctx || C.ctx }) });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error(j?.villa || (r.status === 404 ? "Huginn er ekki uppsettur í þessari uppsetningu." : "Villa " + r.status));
    return j;
  }
  // Sýniútgáfan er ekki tengd Claude – stutt skýring í stað svars
  function demoSvar(messages) {
    const last = messages[messages.length - 1]; const txt = typeof last.content === "string" ? last.content : "";
    if (/áminning|drög|semdu/i.test(txt) && messages.length === 1) { const L0 = tr(() => window.salaAPI?.TB() || [], []), T = L0.find(x => txt.includes(x.id)) || L0.find(x => x.stada === "Sent");
      return Promise.resolve({ content: [{ type: "text", text: "Í sýniútgáfunni er Huginn ekki tengdur, en svona líta drög að pósti út:" }, { type: "tool_use", id: "demo2", name: "drog_ad_posti", input: { til: T?.netfang || "", nafn: T?.tengilidur || T?.vidskiptavinur || "", efni: "Tilboð " + (T?.nr || "") + (T?.heiti ? " – " + T.heiti : ""), texti: "Sæl/l,\n\nÉg vildi fylgja eftir tilboðinu sem við sendum ykkur. Endilega látið mig vita ef einhverjar spurningar vakna eða ef þið viljið breyta einhverju.\n\nBestu kveðjur" } }], stop_reason: "tool_use" }); }
    if (/dagatal|viðburð|fund/i.test(txt) && messages.length === 1) { const t = new Date(); t.setDate(t.getDate() + 1); return Promise.resolve({ content: [{ type: "text", text: "Í sýniútgáfunni er Huginn ekki tengdur, en svona lítur tillaga að viðburði út:" }, { type: "tool_use", id: "demo3", name: "skra_vidburd", input: { heiti: "Fundur með verkkaupa", dags: iso(t), fra: "10:00", til: "11:00", stadsetning: "Skrifstofan", verkefni: VK()[0]?.id } }], stop_reason: "tool_use" }); }
    if (/tím|skrá/i.test(txt) && messages.length === 1) { const p = VK()[0]; return Promise.resolve({ content: [{ type: "text", text: "Í sýniútgáfunni er Huginn ekki tengdur, en svona lítur tillaga að skráningu út:" }, { type: "tool_use", id: "demo1", name: "skra_tima", input: { verkefni: p?.id, dags: iso(new Date()), fra: "09:00", til: "11:30", lysing: "Teiknivinna" } }], stop_reason: "tool_use" }); }
    if (messages.length > 1 && /demo3/.test(JSON.stringify(last))) return Promise.resolve({ content: [{ type: "text", text: "Ég lagði til fund á morgun kl. 10–11. Staðfestu hér fyrir ofan eða breyttu." }], stop_reason: "end_turn" });
    if (messages.length > 1 && /drog_ad_posti|birt/.test(JSON.stringify(last))) return Promise.resolve({ content: [{ type: "text", text: "Drögin eru tilbúin – farðu yfir þau og sendu þegar þér hentar." }], stop_reason: "end_turn" });
    if (messages.length > 1) return Promise.resolve({ content: [{ type: "text", text: "Ég lagði til **2,5 klst.** á " + (VK()[0] ? pName(VK()[0]) : "verkefnið") + " í dag. Staðfestu hér fyrir ofan eða breyttu." }], stop_reason: "end_turn" });
    return Promise.resolve({ content: [{ type: "text", text: "Í sýniútgáfunni er Huginn ekki tengdur. Í raunverulegu appi svarar hann spurningum um verkefni, tíma, reikninga, tilboð og dagskrá – og leggur til tímaskráningar sem þú staðfestir." }], stop_reason: "end_turn" });
  }

  async function run() {
    C.busy = true; draw(); const n0 = C.msgs.length;
    try {
      for (let i = 0; i < 8; i++) {
        const j = await post(C.msgs);
        C.msgs.push({ role: "assistant", content: j.content });
        j.content.filter(b => b.type === "text" && b.text.trim()).forEach(b => C.ui.push({ a: b.text }));
        if (j.notkun) C.notkun = j.notkun;
        if (j.stop_reason !== "tool_use") break;
        const res = j.content.filter(b => b.type === "tool_use").map(b => {
          let out; try { out = TOOLS[b.name] ? TOOLS[b.name](b.input || {}) : { villa: "Óþekkt verkfæri" }; } catch (e) { out = { villa: String(e.message || e) }; }
          let s = JSON.stringify(out); if (s.length > 50000) s = s.slice(0, 50000) + "…(stytt)";
          return { type: "tool_result", tool_use_id: b.id, content: s };
        });
        C.msgs.push({ role: "user", content: res }); draw();
      }
    } catch (e) { C.ui.push({ err: String(e.message || e) }); C.msgs.length = n0; /* spurningin stendur eftir svo hægt sé að reyna aftur */ }
    C.busy = false; draw();
  }
  /* 2.208.0: Huginn án spjallglugga (Útbúa tilboð á erindi) – sama fall, sömu verkfæri og sama þak; samtalið er ekki vistað.
     Skilar { texti, kollud: [nöfn verkfæra] }. Drög að pósti og tímatillögur fara ekki í spjallið. */
  window.hugKeyra = async function (q, skjarTxt) {
    const n = new Date(), ctx = { dags: iso(n), vikudagur: DN[n.getDay()], skjar: String(skjarTxt || "").slice(0, 300), org: window.ORG?.nafn || "" };
    const msgs = [{ role: "user", content: String(q) }], kollud = [], texti = [];
    C.headless = true;
    try {
      for (let i = 0; i < 10; i++) {
        const j = await post(msgs, ctx); msgs.push({ role: "assistant", content: j.content }); if (j.notkun) C.notkun = j.notkun;
        j.content.filter(b => b.type === "text" && b.text.trim()).forEach(b => texti.push(b.text.trim()));
        if (j.stop_reason !== "tool_use") break;
        msgs.push({ role: "user", content: j.content.filter(b => b.type === "tool_use").map(b => { kollud.push(b.name);
          let out; try { out = b.name === "drog_ad_posti" || b.name === "skra_tima" || b.name === "skra_vidburd" || b.name === "opna" || b.name === "stimpilklukka" ? { villa: "Ekki í boði hér – notaðu leggja_til_tilbod." } : TOOLS[b.name] ? TOOLS[b.name](b.input || {}) : { villa: "Óþekkt verkfæri" }; } catch (e) { out = { villa: String(e.message || e) }; }
          let s2 = JSON.stringify(out); if (s2.length > 50000) s2 = s2.slice(0, 50000) + "…(stytt)"; return { type: "tool_result", tool_use_id: b.id, content: s2 }; }) });
      }
    } finally { C.headless = false; }
    return { texti: texti.join("\n\n"), kollud };
  };
  function spyrja(t, synt) {   // synt: styttri texti sem birtist notandanum (t.d. frá Tillögu); t fer til Hugins
    t = String(t || "").trim(); if (!t || C.busy) return;
    // samtal verður að enda á svari Claude áður en ný spurning bætist við
    while (C.msgs.length && C.msgs[C.msgs.length - 1].role === "user") C.msgs.pop();
    C.ctx = null; C.msgs.push({ role: "user", content: t }); C.ui.push({ u: synt || t }); run();
  }

  /* ---------- Staðfesta / breyta tillögu ---------- */
  async function stadfesta(id) {
    const P = C.props[id]; if (!P || P.stada !== "bidur") return;
    try {
      const sk = ME(), ov = tr(() => overlaps(P.dags, P.fra, P.til, sk, null), null);
      if (ov) { P.villa = `Skarast við „${tr(() => cleanLys(ov.lysing), ov.lysing)}“ kl. ${ov.fra}–${ov.til}. Breyttu tímanum.`; draw(); return; }
      const t = hoursBetween(P.fra, P.til), lys = `${P.dags.slice(8, 10)}.${P.dags.slice(5, 7)} – ${P.lysing} (${N1(t)} klst.)`, nid = newId();
      P.stada = "vistar"; draw();
      await saveSnapshot(s => { const p = sFindP(s, P.pid), u = P.sid ? sFindU(s, P.sid)[1] : null; if (p) p.timar = (p.timar || 0) + t; if (u) u.timar = (u.timar || 0) + t;
        s.timar = s.timar || {}; s.timar.samtals = (s.timar.samtals || 0) + t; if (!s.timar.timabil || timabilOf(P.dags) === s.timar.timabil) s.timar.timabilSamtals = (s.timar.timabilSamtals || 0) + t;
        const L = sTimes(s); L.unshift({ id: nid, date: P.dags, lysing: lys, nr: u?.nr || p?.nr, verkefniId: P.pid, undirverkId: P.sid || null, fra: P.fra, til: P.til, timar: t, starfsmadur: sk, timabil: timabilOf(P.dags), taxti: null, claude: true });
        L.sort((a, b) => String(b.date + (b.fra || "")).localeCompare(String(a.date + (a.fra || "")))); s.timar.nyjast = L.slice(0, 10); });
      P.stada = "vistad"; P.villa = ""; toast(`Skráð: ${N1(t)} klst.`);
    } catch (e) { P.stada = "bidur"; P.villa = tr(() => errText(e), String(e.message || e)); }
    draw();
  }
  function breyta(id) {
    const P = C.props[id]; if (!P) return;
    tr(() => atrDrawerClose(true)); PREFILL = { pid: P.pid, sid: P.sid, desc: P.lysing, date: P.dags, fra: P.fra, til: P.til, timer: false }; kind = "tima"; openSheet();
    P.stada = "breytt"; }

  /* ---------- 2.209.0: Staðfesta / breyta tillögu að viðburði ---------- */
  async function stadfestaEv(id) {
    const P = C.ev[id]; if (!P || P.stada !== "bidur") return;
    const s0 = P.dags + "T" + (P.hd ? "00:00" : P.fra), e0 = P.dags + "T" + (P.hd ? "23:59" : P.til);
    try {
      if (!P.hd && window.fbConflicts && !P.ovr) {
        P.stada = "vistar"; draw();
        const c = await tr(() => fbConflicts({ slots: [{ s: s0 + ":00", e: e0 + ":00" }], att: P.att }), []); P.stada = "bidur";
        if (c && c.length) { P.ovr = 1; P.villa = "Árekstur: " + c.slice(0, 3).join(" · ") + ". Smelltu aftur á Staðfesta til að bóka samt."; draw(); return; }
      }
      P.stada = "vistar"; P.villa = ""; draw();
      const nid = newId(), me = String(tr(() => fbMe(), "") || "").toLowerCase(), p = P.pid ? tr(() => findProj(P.pid), null) : null;
      const rec = P.persona
        ? { name: P.einka ? "Upptekinn" : P.heiti, date: s0, dateEnd: e0, heilldagur: P.hd || null, persona: true, einka: P.einka, stofnandi: me, attendees: [], projectId: null, stadsetning: P.stadsetning || null, lysing: P.lysing || null, claude: true }
        : { name: P.heiti, date: s0 + ":00", dateEnd: e0 + ":00", heilldagur: P.hd || null, stadsetning: P.stadsetning || null, fundarhlekkur: null, fundargerd: null, projectId: P.pid || null, verknr: p?.nafn || null, mappa: p?.mappa || null, attendees: P.att, seria: null, stofnandi: me, lysing: P.lysing || null, claude: true };
      if (P.persona && P.einka) window.EINKA = { ...(window.EINKA || {}), [nid]: { heiti: P.heiti } };
      await saveSnapshot(s => { (s.fundir = s.fundir || []).push({ id: nid, ...rec }); });
      if (P.persona && P.einka) { try { await window.heimSaveDoc?.(); } catch (x) {} }
      P.fid = nid; P.stada = "vistad";
      const ol = tr(() => !!(window.MS && MS.on() && !window.AERA_DEMO), false);
      if (ol && window.fbSend) { draw(); P.outlook = !!(await fbSend(nid, { heiti: P.heiti })); }
      else toast(P.persona ? "Viðburður vistaður í dagatalinu" : "Fundur vistaður í dagatalinu");
      tr(() => render());
    } catch (e) { P.stada = "bidur"; P.villa = tr(() => errText(e), String(e.message || e)); }
    draw();
  }
  function breytaEv(id) {
    const P = C.ev[id]; if (!P) return;
    tr(() => atrDrawerClose(true));
    const set = (k, v) => { const el = document.getElementById(k); if (el && v != null) el.value = v; };
    if (P.persona && window.vidbForm) {
      vidbForm(P.dags, P.fra || "");
      setTimeout(() => { set("vb-h", P.heiti); if (P.hd) { const c = document.getElementById("vb-hd"); if (c) { c.checked = true; c.onchange?.(); } } else set("vb-t", P.til);
        const r = document.querySelector(`input[name="vb-s"][value="${P.einka ? "einka" : "allir"}"]`); if (r) r.checked = true; }, 0);
    } else {
      PREFILL = { fund: { attendees: P.att } }; kind = "fund"; openSheet();
      setTimeout(() => { set("f-name", P.heiti); set("f-date", P.dags); set("f-time", P.fra || "09:00"); set("f-end", P.til || ""); set("f-place", P.stadsetning); set("f-proj", P.pid || "");
        if (P.att.length || P.stadsetning) { const m = document.querySelector("details.more"); if (m) m.open = true; } }, 0);
    }
    P.stada = "breytt"; }

  /* ---------- Teikning ---------- */
  function md(t) {
    const lines = E(t).split("\n"), out = []; let ul = false, tb = [];
    const inl = s => s.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
    const flushT = () => { if (!tb.length) return; const rows = tb.filter(r => !/^\s*\|?\s*:?-{2,}/.test(r)).map(r => r.replace(/^\s*\||\|\s*$/g, "").split("|").map(c => inl(c.trim())));
      out.push(`<div class="cltw"><table class="clt"><thead><tr>${rows[0].map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); tb = []; };
    lines.forEach(l => {
      if (/^\s*\|.*\|\s*$/.test(l)) { if (ul) { out.push("</ul>"); ul = false; } tb.push(l); return; } flushT();
      const m = l.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)/);
      if (m) { if (!ul) { out.push("<ul>"); ul = true; } out.push(`<li>${inl(m[1])}</li>`); return; }
      if (ul) { out.push("</ul>"); ul = false; }
      const h = l.match(/^#{1,4}\s+(.*)/); if (h) { out.push(`<p><b>${inl(h[1])}</b></p>`); return; }
      if (l.trim()) out.push(`<p>${inl(l)}</p>`);
    });
    flushT(); if (ul) out.push("</ul>"); return out.join("");
  }
  const propHTML = P => {
    const head = P.stada === "vistad" ? "Skráð" : P.stada === "breytt" ? "Opnað í formi" : "Tillaga að tímaskráningu";
    return `<div class="clp ${P.stada}" data-pid="${E(P.id)}"><small>${E(head)}</small><b>${E(P.pnafn)}${P.unafn ? ` <span>· ${E(P.unafn)}</span>` : ""}</b>
      <div class="clpr"><span>${E(P.dags.slice(8, 10) + "." + P.dags.slice(5, 7) + "." + P.dags.slice(0, 4))} · ${E(P.fra)}–${E(P.til)}</span><b>${E(N1(P.klst))} klst.</b></div><p>${E(P.lysing)}</p>
      ${P.villa ? `<div class="clperr">${E(P.villa)}</div>` : ""}
      ${P.stada === "bidur" || P.stada === "vistar" ? `<div class="clpb"><button type="button" class="btn" data-clb="${E(P.id)}">Breyta</button><button type="button" class="btn primary" data-cls="${E(P.id)}"${P.stada === "vistar" ? " disabled" : ""}>${P.stada === "vistar" ? "Vista…" : "Staðfesta"}</button></div>` : ""}</div>`;
  };
  const evHTML = P => {
    const head = P.stada === "vistad" ? (P.persona ? "Viðburður vistaður" : "Fundur vistaður") + (P.outlook ? " · í Outlook" : "") : P.stada === "breytt" ? "Opnað í formi" : P.persona ? "Tillaga að viðburði" : "Tillaga að fundi";
    const ol = tr(() => !!(window.MS && MS.on() && !window.AERA_DEMO), false), d = P.dags.slice(8, 10) + "." + P.dags.slice(5, 7) + "." + P.dags.slice(0, 4);
    const rows = [P.stadsetning ? ["Staður", P.stadsetning] : null, P.pnafn ? ["Verkefni", P.pnafn] : null, P.att.length ? ["Boðaðir", P.att.map(a => a.nafn + (a.innri ? "" : " (" + a.netfang + ")")).join(", ")] : null,
      P.persona ? ["Aðrir sjá", P.einka ? "Upptekinn" : "Heitið"] : null].filter(Boolean);
    const nota = P.stada !== "bidur" && P.stada !== "vistar" ? "" : ol ? (P.att.length ? "Fer í Outlook-dagatalið þitt og boð á " + P.att.length + (P.att.length === 1 ? " þátttakanda" : " þátttakendur") + " þegar þú staðfestir." : "Fer líka í Outlook-dagatalið þitt.") : "Microsoft 365 er ekki tengt – vistast aðeins í dagatali Atrium.";
    return `<div class="clp clv ${P.stada}" data-evid="${E(P.id)}"><small>${E(head)}</small><b>${E(P.heiti)}</b>
      <div class="clpr"><span>${E(d)}</span><b>${P.hd ? "Allan daginn" : E(P.fra + "–" + P.til)}</b></div>
      ${rows.length ? `<div class="cldh">${rows.map(r => `<span>${E(r[0])}</span><b>${E(r[1])}</b>`).join("")}</div>` : ""}${P.lysing ? `<p>${E(P.lysing)}</p>` : ""}
      ${nota ? `<div class="clpn">${E(nota)}</div>` : ""}${P.villa ? `<div class="clperr">${E(P.villa)}</div>` : ""}
      ${P.stada === "bidur" || P.stada === "vistar" ? `<div class="clpb"><button type="button" class="btn" data-clvb="${E(P.id)}">Breyta</button><button type="button" class="btn primary" data-clvs="${E(P.id)}"${P.stada === "vistar" ? " disabled" : ""}>${P.stada === "vistar" ? "Vista…" : P.ovr ? "Staðfesta samt" : "Staðfesta"}</button></div>` : ""}</div>`;
  };
  const drogHTML = D => `<div class="cld" data-did="${E(D.id)}"><small>Drög að pósti</small>
      <div class="cldh">${D.til || D.nafn ? `<span>Til</span><b>${E([D.nafn, D.til ? "<" + D.til + ">" : ""].filter(Boolean).join(" "))}</b>` : ""}<span>Efni</span><b>${E(D.efni)}</b></div>
      <div class="cldt">${E(D.texti)}</div>
      <div class="clpb"><button type="button" class="btn" data-cldc="${E(D.id)}">${D.afritad ? "Afritað" : "Afrita"}</button><button type="button" class="btn primary" data-cldo="${E(D.id)}">Opna í pósti</button></div></div>`;
  async function drogAfrita(id) { const D = C.drafts?.[id]; if (!D) return; try { await navigator.clipboard.writeText((D.efni ? D.efni + "\n\n" : "") + D.texti); D.afritad = 1; draw(); } catch (e) { tr(() => toast("Gat ekki afritað")); } }
  function drogOpna(id) { const D = C.drafts?.[id]; if (!D) return;
    const ms = tr(() => window.poCompose && window.MS && MS.on(), false);
    if (ms) { tr(() => atrDrawerClose(true)); poCompose({ to: D.til, subject: D.efni, body: D.texti + tr(() => "\n\n" + (window.poSig ? poSig() : ""), ""), pid: D.pid }); return; }
    location.href = "mailto:" + encodeURIComponent(D.til || "") + "?subject=" + encodeURIComponent(D.efni) + "&body=" + encodeURIComponent(D.texti); }
  const TIL = ["Hvað á ég eftir að reikningsfæra?", "Hvernig er vikan mín?", "Skráðu 2 tíma í dag á …", "Settu fund í dagatalið mitt …"];
  function bodyHTML() {
    const L = C.ui.map(x => x.u ? `<div class="clm u">${E(x.u)}</div>` : x.a ? `<div class="clm a">${md(x.a)}</div>` : x.err ? `<div class="clm e">${E(x.err)}<button type="button" class="smlnk" data-clretry>Reyna aftur</button></div>` : x.prop && C.props[x.prop] ? propHTML(C.props[x.prop]) : x.drog && C.drafts?.[x.drog] ? drogHTML(C.drafts[x.drog]) : x.ev && C.ev[x.ev] ? evHTML(C.ev[x.ev]) : "").join("");
    const empty = `<div class="cle"><div class="clei">${IC}</div><b>Hvað get ég gert fyrir þig?</b><span>Spurðu um verkefni, tíma, reikninga, tilboð eða dagskrá – eða biddu mig að skrá tíma eða setja viðburð í dagatalið.</span><div class="clsug">${(tr(() => ON("vidvera"), false) ? ["Stimplaðu mig inn", ...TIL.slice(0, 3)] : TIL).map(t => `<button type="button" data-clq="${E(t)}">${E(t)}</button>`).join("")}</div></div>`;
    return (L || empty) + (C.busy ? `<div class="clm a cldots"><i></i><i></i><i></i></div>` : "");
  }
  function draw() {
    const d = document.querySelector(".adrw.cldrw"); if (!d) return;
    const b = d.querySelector(".clbody"); if (b) { b.innerHTML = bodyHTML(); b.scrollTop = b.scrollHeight; }
    const s = d.querySelector(".clsend"); if (s) s.disabled = C.busy;
    const n = d.querySelector(".clnk"); if (n) n.textContent = C.notkun && tr(() => can("stillingar"), false) ? `${KRf(C.notkun.kr)} af ${KRf(C.notkun.thak)} í mánuðinum` : "";
  }
  window.claudeOpna = function (q, synt) {
    if (!on()) return;
    const html = `<div class="adh"><h2><span class="clhi">${IC}</span>Huginn</h2><span><button type="button" class="smlnk" data-clnew>Nýtt samtal</button><button type="button" class="adx" aria-label="Loka" data-adclose>✕</button></span></div>
      <div class="clbody" aria-live="polite"></div>
      <form class="clin"><textarea rows="1" placeholder="Spurðu Hugin…" aria-label="Spurning til Hugins"></textarea><button type="submit" class="clsend" aria-label="Senda"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg></button></form>
      <div class="clft"><span>Huginn getur gert mistök – athugaðu tölur áður en þú notar þær.</span><span class="clnk"></span></div>`;
    const d = atrDrawer(html, "Huginn"); d.classList.add("cldrw");
    const ta = d.querySelector("textarea"), fit = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; };
    ta.addEventListener("input", fit);
    ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); d.querySelector(".clin").requestSubmit(); } });
    d.querySelector(".clin").onsubmit = e => { e.preventDefault(); const t = ta.value; ta.value = ""; fit(); spyrja(t); };
    d.querySelector("[data-clnew]").onclick = () => { if (C.busy) return; C.msgs = []; C.ui = []; C.props = {}; C.drafts = {}; C.ev = {}; draw(); ta.focus(); };
    d.addEventListener("click", e => {
      const q0 = e.target.closest("[data-clq]"); if (q0) { const t = q0.dataset.clq; if (t.endsWith("…")) { ta.value = t.slice(0, -1); ta.focus(); fit(); } else spyrja(t); return; }
      const dc = e.target.closest("[data-cldc]"); if (dc) { drogAfrita(dc.dataset.cldc); return; }
      const dO = e.target.closest("[data-cldo]"); if (dO) { drogOpna(dO.dataset.cldo); return; }
      const s = e.target.closest("[data-cls]"); if (s) { stadfesta(s.dataset.cls); return; }
      const b = e.target.closest("[data-clb]"); if (b) { breyta(b.dataset.clb); return; }
      const vs = e.target.closest("[data-clvs]"); if (vs) { stadfestaEv(vs.dataset.clvs); return; }
      const vb = e.target.closest("[data-clvb]"); if (vb) { breytaEv(vb.dataset.clvb); return; }
      if (e.target.closest("[data-clretry]") && !C.busy) { C.ui = C.ui.filter(x => !x.err); if (C.msgs.length && C.msgs[C.msgs.length - 1].role === "user") run(); }
    });
    draw(); setTimeout(() => ta.focus(), 60);
    if (q) spyrja(q, synt);
  };

  /* ---------- 2.191.0 (U4): Huginn á Tillögu – semur texta út frá ábendingunni ----------
     data-act="u4hug:<tegund>:<id>" á Tillaga-spjaldinu (ui1-skjair.js). Spurningin vísar í id svo Huginn sæki staðreyndirnar sjálfur. */
  window.hugOnTill = () => on();
  const hugL = (t, id) => { const p = id ? findP(id) : null, T = t === "tb7" ? tr(() => [...salaAPI.TB()].find(x => x.id === id || x.nr === id), null) : null;
    return t === "tb7" && T ? `Semja áminningu um tilboð ${[T.nr, T.heiti].filter(Boolean).join(" ")}` : t === "seint" && p ? `Semja póst um stöðu ${pName(p)}` : t === "aetl" && p ? `Taka saman stöðu ${pName(p)}` : ""; };
  const hugQ = (t, id) => {
    const p = id ? findP(id) : null, T = t === "tb7" ? tr(() => [...salaAPI.TB()].find(x => x.id === id || x.nr === id), null) : null;
    if (t === "tb7" && T) return `Semdu stutta og kurteisa áminningu til viðskiptavinarins um tilboð ${T.nr || ""}${T.heiti ? " " + T.heiti : ""} (id ${T.id}) sem var sent ${T.sent || T.dags || ""} og hefur ekki verið svarað. Notaðu drog_ad_posti.`;
    if (t === "seint" && p) return `Verkefnið ${pName(p)} (id ${p.id}) er komið fram yfir skiladag. Skoðaðu stöðuna og semdu stuttan póst til viðskiptavinarins um stöðu og hvenær má búast við skilum (skildu dagsetninguna eftir opna ef hún liggur ekki fyrir). Notaðu drog_ad_posti.`;
    if (t === "aetl" && p) return `Taktu saman stöðu verkefnisins ${pName(p)} (id ${p.id}) sem er komið yfir áætlun: tímar á móti áætlun, hverjir hafa unnið, óreikningsfært – og leggðu til næstu skref í 3–4 punktum.`;
    if (t === "oi") return "Hvað á ég eftir að reikningsfæra? Raðaðu eftir verkefnum, stærst fyrst, og nefndu hvað er elst.";
    return "";
  };
  const addHug = () => { if (!window.ACT_EXT) return false; ACT_EXT.u4hug = (k, r) => { const q = hugQ(r[0], r.slice(1).join(":")); if (q) claudeOpna(q, hugL(r[0], r.slice(1).join(":")) || undefined); }; return true; };
  if (!addHug()) { const iv2 = setInterval(() => { if (addHug()) clearInterval(iv2); }, 200); setTimeout(() => clearInterval(iv2), 10000); }

  /* ---------- Stillingar › Claude-aðstoð (admin): þak, líkan og notkun ---------- */
  let NK = null, NKerr = "", NKt = 0;
  async function saekjaNotkun() {
    if (window.AERA_DEMO) { NK = { manudur: iso(new Date()).slice(0, 7), notkun: [{ manudur: iso(new Date()).slice(0, 7), kr: 412, n: 38, notendur: { "jona@demo·example": { nafn: "Jóna", kr: 412, n: 38 } } }] }; return; }
    try { const tok = await window.__DB?.idToken?.(); const r = await fetch(URL_(), { headers: { Authorization: "Bearer " + tok } }); const j = await r.json().catch(() => null); if (!r.ok) throw new Error(j?.villa || (r.status === 404 ? "Fallið claude er ekki uppsett enn (deploy)." : "Villa " + r.status)); NK = j; NKerr = ""; }
    catch (e) { NKerr = String(e.message || e); }
  }
  function stillHTML() {
    if (Date.now() - NKt > 60000) { NKt = Date.now(); saekjaNotkun().then(() => tr(() => render())); }
    const Cs = st()?.stillingar?.claude || {}, thak = +Cs.thak || 3000, tn = +Cs.thakNotandi || 0, lk = Cs.likan || "sonnet", cur = NK?.notkun?.find(x => x.manudur === NK.manudur);
    const sec = (t, b) => `<div class="card" style="margin-top:12px"><div class="viewtitle">${t}</div>${b}</div>`;
    const users = cur ? Object.values(cur.notendur || {}).sort((a, b) => b.kr - a.kr) : [];
    const pct = cur ? Math.min(100, Math.round((cur.kr || 0) / thak * 100)) : 0;
    return sec("Notkun í mánuðinum", NKerr ? `<div class="msg err">${E(NKerr)}</div>` : !NK ? `<div class="empty">Sæki notkun…</div>` :
      `<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><span style="font-size:30px;font-weight:500;font-variant-numeric:tabular-nums">${E(KRf(cur?.kr))}</span><span style="color:var(--muted)">af ${E(KRf(thak))} þaki · ${cur?.n || 0} köll</span></div>
       <div class="clbar"><i style="width:${pct}%"></i></div>
       ${users.length ? `<div class="llist" style="margin-top:10px">${users.map(u => `<div class="lrow"><div class="lm"><div class="lt">${E(u.nafn)}</div></div><div class="lr">${E(KRf(u.kr))} · ${u.n} köll</div></div>`).join("")}</div>` : ""}
       ${(NK.notkun || []).filter(x => x.manudur !== NK.manudur).length ? `<div class="hint" style="margin-top:10px">Fyrri mánuðir: ${(NK.notkun || []).filter(x => x.manudur !== NK.manudur).map(x => E(x.manudur + ": " + KRf(x.kr))).join(" · ")}</div>` : ""}
       <p class="hint" style="margin:10px 0 0">Krónur eru reiknaðar gróft úr dollaraverði Anthropic (gengi ${E(NK.gengi || 140)}). Reikningurinn sjálfur kemur frá Anthropic til AERA Studio.</p>`)
      + sec("Þak og líkan", `<form id="clst" class="form" style="display:grid;gap:12px;max-width:520px">
        <label>Mánaðarþak fyrir fyrirtækið (kr.)<input id="cl-thak" type="number" min="100" step="100" value="${E(thak)}"></label>
        <label>Þak á hvern notanda á mánuði (kr., tómt = ekkert)<input id="cl-tn" type="number" min="0" step="100" value="${tn ? E(tn) : ""}"></label>
        <label>Líkan<select id="cl-lk"><option value="sonnet"${lk === "sonnet" ? " selected" : ""}>Claude Sonnet – bestu svörin (sjálfgefið)</option><option value="haiku"${lk === "haiku" ? " selected" : ""}>Claude Haiku – hraðara og um 20× ódýrara</option></select></label>
        </form>
        <p class="hint" style="margin:10px 0 0">Breytingar vistast strax. Þegar þaki er náð svarar Huginn ekki fyrr en í næsta mánuði. Samantekt mánaðarins berst admin sem tilkynning 1. hvers mánaðar.</p>`)
      + sec("Um gögnin", `<p style="margin:0">Huginn byggir á gervigreindinni Claude frá Anthropic. Spurningar og þau gögn sem Huginn sækir til að svara (verkefni, tímar o.fl. sem notandinn sér í appinu) fara til Anthropic til vinnslu. Anthropic notar ekki gögn sem send eru um API-ið til að þjálfa líkön. Samtöl eru ekki vistuð í Atrium.</p>`);
  }
  // 2.164.2: vistað um leið og breytt er (skjárinn teiknast oft upp á nýtt þegar gögn berast – þá týndist val sem beið eftir „Vista“)
  const vistaSt = () => { const t = document.getElementById("cl-thak"), u = document.getElementById("cl-tn"), l = document.getElementById("cl-lk"); if (!t || !l) return;
    const thak = Math.max(100, +t.value || 3000), tn = Math.max(0, +u?.value || 0), lk = l.value;
    saveSnapshot(s => { s.stillingar = s.stillingar || {}; s.stillingar.claude = { ...(s.stillingar.claude || {}), thak, thakNotandi: tn || null, likan: lk }; }).then(() => toast("Vistað")).catch(err => toast(tr(() => errText(err), String(err)))); };
  document.addEventListener("submit", e => { if (e.target?.id !== "clst") return; e.preventDefault(); vistaSt(); });
  document.addEventListener("change", e => { if (["cl-thak", "cl-tn", "cl-lk"].includes(e.target?.id)) vistaSt(); });
  const addSt = () => { if (typeof STPAGES === "undefined") return false; STPAGES.claude = { l: "Huginn", d: "Aðstoð í mæltu máli – notkun, mánaðarþak og líkan", s: ["Huginn", "Huginn", "Aðstoð", "Claude", "Notkun", "Þak"], adm: 1, fn: () => stillHTML() }; return true; };
  if (!addSt()) { const iv = setInterval(() => { if (addSt()) clearInterval(iv); }, 200); setTimeout(() => clearInterval(iv), 10000); }

  /* ---------- Hnappar: við bjölluna (tölva) og í haus símans ---------- */
  /* 2.201.0 (U4): Huginn fljótandi neðst – glerpilla fyrir miðju (tölva) og fyrir ofan flipastikuna (sími). Kemur í stað hnappanna í hausnum. */
  const U4h = () => tr(() => typeof UTLIT !== "undefined" && UTLIT === "u4", false);
  function pilla() {
    let b = document.getElementById("u4hug");
    if (!on() || !U4h()) { b?.remove(); document.body.classList.remove("u4hugon"); return; }
    document.body.classList.add("u4hugon");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "u4hug"; b.setAttribute("aria-label", "Spyrja Hugin");
      const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
      b.innerHTML = IC + `<span>Spyrja Hugin</span><kbd>${mac ? "⌘K" : "Ctrl K"}</kbd>`; b.onclick = () => claudeOpna(); document.body.append(b); }
    staða(b);
  }
  // Neðst til hægri í því sem er opið: hliðarspjaldinu ef atriði er opið, annars aðalsvæðinu (tölva)
  function staða(b) { if (!b || innerWidth < 1024) { if (b) { b.style.left = ""; b.style.right = ""; } return; }
    const t = document.querySelector("#view .split:not(.nodet) > .spdet:not(:has(.u2emp))") || document.getElementById("view"); if (!t) return;
    const r = t.getBoundingClientRect(); if (r.width) { b.style.left = ""; b.style.right = Math.max(16, Math.round(innerWidth - r.right + 24)) + "px"; } }
  addEventListener("resize", () => staða(document.getElementById("u4hug")));
  document.addEventListener("click", () => setTimeout(() => staða(document.getElementById("u4hug")), 350), true);
  function hnappur() {
    pilla();
    let b = document.getElementById("u2claude");
    if (!on()) { b?.remove(); return; }
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "u2claude"; b.className = "u2claude"; b.setAttribute("aria-label", "Huginn"); b.title = "Huginn"; b.innerHTML = IC; b.onclick = () => claudeOpna(); document.body.append(b); }
  }
  const wrapBell = () => { if (window.u1Bell && !window.u1Bell.__cl) { const o = window.u1Bell; window.u1Bell = function () { const r = o.apply(this, arguments); hnappur(); return r; }; window.u1Bell.__cl = 1; } };
  const wrapSM = () => { if (window.SM?.bell && !SM.bell.__cl) { const o = SM.bell; SM.bell = function () { return (on() ? `<button type="button" class="smib smclaude" onclick="claudeOpna()" aria-label="Huginn">${IC}</button>` : "") + o.apply(this, arguments); }; SM.bell.__cl = 1; } };
  wrapBell(); wrapSM();
  document.addEventListener("DOMContentLoaded", () => { wrapBell(); wrapSM(); });
  setInterval(() => { wrapBell(); wrapSM(); hnappur(); }, 1500);
})();

/* ---------- 2.190.0 (U4, áfangi 3): ⌘K – skipanaspjald ----------
   ⌘K / Ctrl+K í nýja útlitinu opnar spjald efst á skjánum: leit í verkefnum, viðskiptavinum, tilboðum, fundum og reikningum,
   aðgerðir (Skrá tíma, klukka, nýtt …), „Fara í“ hluta appsins – og „Spyrja Hugin“ þar sem Huginn er virkur.
   Ekkert er vistað hér; hver liður kallar á sömu föll og hnapparnir í appinu (openSheet, doAct, openDetail, claudeOpna).
   Í eldri útlitum heldur ⌘K áfram að setja bendilinn í leitina. */
(function () {
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tr = (f, d) => { try { return f(); } catch (e) { return d; } };
  const U4 = () => tr(() => typeof UTLIT !== "undefined" && UTLIT === "u4", false);
  const fo = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ð/g, "d").replace(/þ/g, "th").replace(/æ/g, "ae").replace(/ö/g, "o");
  const ic = d => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    leit: ic('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
    hug: ic('<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>'),
    timi: ic('<circle cx="12" cy="12.5" r="8"/><path d="M12 8v5l3 2M9.5 2.5h5"/>'),
    play: ic('<path d="M8 5.5v13l11-6.5z"/>'), stop: ic('<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'), fara: ic('<path d="M5 12h12M13 6l6 6-6 6"/>'),
    verk: ic('<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),
    vsk: ic('<path d="M4 20.5V5.5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 14 5.5v15M14 10h4.5a1.5 1.5 0 0 1 1.5 1.5v9M2.5 20.5h19"/>'),
    tb: ic('<path d="M6 3.5h9l3.5 3.5v13.5H6zM9 11h6M9 14.5h6"/>'), fund: ic('<circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M2.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M14 15c2.8-.6 6 .6 7 4"/>'),
    rk: ic('<path d="M3.5 6h17v12h-17zM3.5 10h17"/>'), bell: ic('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>')
  };
  const hugOn = () => tr(() => !!window.ORG?.claude && ON("claude") && !!window.USER && typeof claudeOpna === "function", false);
  const can0 = k => tr(() => !window.can || can(k), true);
  const edit = () => tr(() => !!MCP, false);
  const run = js => () => { tr(js); };

  /* Aðgerðir – aðeins það sem notandinn má og einingarnar leyfa */
  function adgerdir() {
    const A = [], on = k => tr(() => ON(k), true), kOn = k => tr(() => !window.kindOn || kindOn(k), true), kl = tr(() => klukka(), null);
    if (!edit()) return A;
    if (on("timar")) {
      A.push({ i: I.timi, l: "Skrá tíma", k: "skra timi timar", f: run(() => { kind = "tima"; PREFILL = null; openSheet(); }) });
      A.push(kl ? { i: I.stop, l: "Stöðva klukku og skrá", k: "klukka stodva", f: run(() => doAct("kstop")) }
                : { i: I.play, l: "Byrja klukku", k: "klukka byrja timer", f: run(() => { kind = "tima"; PREFILL = { timer: true }; openSheet(); }) });
      if (on("kostnadur")) A.push({ i: I.plus, l: "Útlagður kostnaður", k: "kostnadur utlagdur nyr", f: run(() => { kind = "kostn"; openSheet(); }) });
    }
    if (kOn("verk")) A.push({ i: I.plus, l: "Nýtt verkefni", k: "nytt verkefni", f: run(() => { kind = "verk"; openSheet(); }) });
    if (kOn("vsk")) A.push({ i: I.plus, l: "Nýr viðskiptavinur", k: "nyr vidskiptavinur", f: run(() => { kind = "vsk"; openSheet(); }) });
    if (kOn("fund")) A.push({ i: I.plus, l: "Nýr fundur", k: "nyr fundur", f: run(() => { kind = "fund"; openSheet(); }) });
    if (window.FAB_EXT?.ltilbod && tr(() => !window.tbOK || tbOK(), true)) A.push({ i: I.plus, l: "Nýtt tilboð", k: "nytt tilbod", f: run(() => FAB_EXT.ltilbod()) });
    if (window.FAB_EXT?.pantanir) A.push({ i: I.plus, l: "Ný pöntun", k: "ny pontun", f: run(() => FAB_EXT.pantanir()) });
    if (window.vidveraBar && tr(() => ON("vidvera"), false)) { const inn = tr(() => (S.vidvera || []).some(x => !x.ut && x.eigandi === String((window.VIEWAS || USER).email || "").toLowerCase()), false);   // 2.214.0
      A.push({ i: I.plus, l: inn ? "Stimpla út" : "Stimpla inn", k: "stimpla stimpilklukka vidvera inn ut maeting", f: run(() => doAct(inn ? "vidv:ut" : "vidv:inn")) }); }
    if (window.FAB_EXT?.erindi && tr(() => ON("erindi"), false)) A.push({ i: I.plus, l: "Nýtt erindi", k: "nytt erindi simtal heimsokn", f: run(() => FAB_EXT.erindi()) });   // 2.201.0
    if (window.poCompose && on("postur")) A.push({ i: I.plus, l: "Nýr póstur", k: "nyr postur tolvupostur", f: run(() => poCompose({})) });
    if (window.u1Tilk) A.push({ i: I.bell, l: "Tilkynningar", k: "tilkynningar bjalla", f: run(() => u1Tilk()) });
    return A;
  }
  /* Fara í – hlutar og undirsíður sem sjást í stikunni */
  function fara() {
    const L = [], SEC = tr(() => SECTIONS, []);
    SEC.forEach(x => (x.tabs || []).filter(t => !t[2]).forEach(([k, l], i) => {
      if (tr(() => window.tabOn && !tabOn(k), false)) return;
      const lab = i === 0 || l === x.l ? x.l : x.l + " › " + l;
      L.push({ i: x.ic ? x.ic.replace(/width="\d+"/, 'width="16"').replace(/height="\d+"/, 'height="16"') : I.fara, l: lab, k: "fara " + x.l + " " + l, f: run(() => doAct("tab:" + k)) });
    }));
    return L;
  }
  /* Leit í gögnum – sama efni og leitin í appinu, styttri listar */
  function gogn(q) {
    const w = fo(q).split(/\s+/).filter(Boolean); if (!w.length) return [];
    const hit = (...xs) => { const t = fo(xs.filter(Boolean).join(" ")); return w.every(x => t.includes(x)); };
    const open = key => run(() => { DETAIL = null; openDetail(key); });
    const G = [];
    const P = tr(() => verkefni(), []).filter(p => hit(p.nr, p.nafn, p.stutt, p.vidskiptavinur, p.verkkaupi)).sort((a, b) => (tr(() => isDone(a) - isDone(b), 0)) || String(b.nr).localeCompare(String(a.nr))).slice(0, 5);
    if (P.length) G.push(["Verkefni", P.map(p => ({ i: I.verk, l: (p.nr ? p.nr + "  " : "") + (p.stutt || p.nafn || ""), s: [p.vidskiptavinur, p.stada].filter(Boolean).join(" · "), f: open("verk:" + p.id) }))]);
    const V = tr(() => vskList(), []).filter(c => hit(c.name, c.tengilidur, c.netfang, c.kennitala)).slice(0, 4);
    if (V.length) G.push(["Viðskiptavinir", V.map(c => ({ i: I.vsk, l: c.name || "", s: [c.tengilidur, c.stadur].filter(Boolean).join(" · "), f: open("vsk:" + c.id) }))]);
    if (window.salaAPI && tr(() => !window.tbOK || tbOK(), true)) {
      const T = tr(() => [...salaAPI.TB(), ...(salaAPI.PN ? salaAPI.PN() : [])], []).filter(t => hit(t.nr, t.heiti, t.vidskiptavinur)).sort((a, b) => String(b.nr || "").localeCompare(String(a.nr || ""))).slice(0, 4);
      if (T.length) G.push(["Tilboð og pantanir", T.map(t => ({ i: I.tb, l: [t.nr, t.heiti].filter(Boolean).join("  "), s: [t.vidskiptavinur, t.stada].filter(Boolean).join(" · "), f: open("tb:" + t.id) }))]);
    }
    // 2.219.0: erindi og vörur í ⌘K
    if (tr(() => ON("erindi"), false) && window.erindiAPI) { const ER = tr(() => erindiAPI.ER(), []).filter(x => hit(x.efni, x.texti, x.fra?.nafn, x.fra?.netfang, x.vidskiptavinur, x.flokkun?.samantekt)).sort((a, b) => String(b.sidast || b.barst || "").localeCompare(String(a.sidast || a.barst || ""))).slice(0, 4);
      if (ER.length) G.push(["Erindi", ER.map(x => ({ i: I.tb, l: x.flokkun?.samantekt || x.efni || String(x.texti || "").slice(0, 70) || "Erindi", s: [x.fra?.nafn || x.vidskiptavinur, x.stada].filter(Boolean).join(" · "), f: open("er:" + x.id) }))]); }
    if (window.salaAPI) { const VR = tr(() => salaAPI.VR(), []).filter(v => hit(v.nr, v.heiti, v.flokkur)).slice(0, 4);
      if (VR.length) G.push(["Vörur", VR.map(v => ({ i: I.tb, l: [v.nr, v.heiti].filter(Boolean).join("  "), s: [v.flokkur, v.fjoldi != null ? v.fjoldi + " stk." : ""].filter(Boolean).join(" · "), f: open("vara:" + v.id) }))]); }
    const F = (tr(() => S.fundir, null) || []).filter(f => hit(f.name, f.verknr, f.stadsetning)).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3);
    if (F.length) G.push(["Fundir", F.map(f => ({ i: I.fund, l: f.name || "Fundur", s: [tr(() => fmtDate(f.date), f.date), f.stadsetning].filter(Boolean).join(" · "), f: open("fund:" + f.id) }))]);
    if (can0("fjarmal")) {
      const R = (tr(() => S.reikningar, null) || []).filter(r => hit(String(r.nr || ""), r.kaupandi?.name, r.vidskiptavinur)).sort((a, b) => (b.nr || 0) - (a.nr || 0)).slice(0, 3);
      if (R.length) G.push(["Reikningar", R.map(r => ({ i: I.rk, l: "Nr. " + (r.nr || "") + "  " + (r.kaupandi?.name || r.vidskiptavinur || ""), s: [tr(() => fmtDate(r.dags), r.dags), r.stada].filter(Boolean).join(" · "), f: open("reikn:" + r.id) }))]);
    }
    return G;
  }
  const spurning = q => /\?\s*$/.test(q) || q.trim().split(/\s+/).length >= 4 || /^(hvað|hver|hverj|hvenær|hvernig|hve |hvaða|hvar|af hverju|skráðu|búðu|semdu|teldu|berðu|sýndu)/i.test(q.trim());

  let K = null; // { el, items, sel }
  function teikna() {
    if (!K) return; const q = K.inp.value, w = fo(q).trim(), G = [];
    // samsvörun: hvert orð finnst í heiti/lyklum – eða sem stafaröð í heitinu (t.d. „ská“ → Skrá tíma)
    const sub = (x, t) => { let j = 0; for (const ch of t) if (ch === x[j]) j++; return j === x.length; };
    const m = it => { if (!w) return true; const t = fo(it.l + " " + (it.k || "")), ws = w.split(/\s+/); return ws.every(x => t.includes(x)) || ws.every(x => x.length >= 2 && fo(it.l).split(/[^a-z0-9]+/).some(t => t[0] === x[0] && sub(x, t))); };
    const hug = hugOn() ? [{ i: I.hug, l: q.trim() ? `Spyrja Hugin: „${q.trim()}“` : "Spyrja Hugin…", s: q.trim() ? "" : "Spurningar um verkefni, tíma, reikninga – eða skráning í mæltu máli", hug: 1, f: () => claudeOpna(q.trim() || undefined) }] : [];
    const D = gogn(q), A = adgerdir().filter(m), Fr = fara().filter(m).slice(0, w ? 5 : 8);
    if (w && hug.length && spurning(q)) G.push(["Huginn", hug]);
    D.forEach(g => G.push(g));
    if (A.length) G.push(["Aðgerðir", A]);
    if (Fr.length) G.push(["Fara í", Fr]);
    if (w && hug.length && !spurning(q)) G.push(["Huginn", hug]);
    if (!w && hug.length) G.unshift(["Huginn", hug]);
    if (w) G.push(["", [{ i: I.leit, l: `Leita að „${q.trim()}“ í öllu`, f: run(() => { leitQ = q.trim(); const t = document.getElementById("topq"); if (t) t.value = leitQ; tab = "leit"; DETAIL = null; render(); }) }]]);
    K.items = G.flatMap(g => g[1]); K.sel = Math.min(K.sel, Math.max(0, K.items.length - 1));
    let n = 0;
    K.list.innerHTML = G.map(([h, L]) => (h ? `<div class="kmh" role="presentation">${E(h)}</div>` : `<div class="kmh kmh0" role="presentation"></div>`) + L.map(it => { const i = n++;
      return `<div class="kmi${it.hug ? " hug" : ""}" role="option" id="kmi${i}" data-i="${i}" aria-selected="${i === K.sel}"><span class="kmic">${it.i || ""}</span><span class="kmt">${E(it.l)}</span>${it.s ? `<span class="kms">${E(it.s)}</span>` : ""}${i === K.sel ? '<kbd class="kmk">↵</kbd>' : ""}</div>`; }).join("")).join("")
      || `<div class="kme">Ekkert fannst${w ? ` fyrir „${E(q.trim())}“` : ""}.</div>`;
    K.inp.setAttribute("aria-activedescendant", K.items.length ? "kmi" + K.sel : "");
    K.list.querySelector(`[data-i="${K.sel}"]`)?.scrollIntoView({ block: "nearest" });
  }
  function velja(i) { const it = K?.items[i]; if (!it) return; loka(true); setTimeout(() => it.f(), 0); }
  function loka(quick) {
    if (!K) return; const { el, prev } = K; K = null; document.removeEventListener("keydown", lykill, true);
    if (quick) el.remove(); else { el.classList.add("out"); setTimeout(() => el.remove(), 160); }
    if (!quick && prev && document.contains(prev)) tr(() => prev.focus());
  }
  function lykill(e) {
    if (!K) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); loka(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || (e.ctrlKey && (e.key === "n" || e.key === "p"))) { e.preventDefault(); const d = e.key === "ArrowDown" || e.key === "n" ? 1 : -1; K.sel = (K.sel + d + K.items.length) % Math.max(1, K.items.length); teikna(); return; }
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); e.stopPropagation(); velja(K.sel); }
  }
  window.skipunOpna = function (q) {
    if (K) { K.inp.focus(); K.inp.select(); return; }
    const el = document.createElement("div"); el.className = "kmw";
    el.innerHTML = `<div class="kmd" role="dialog" aria-modal="true" aria-label="Skipanir og leit"><div class="kmin">${I.leit}<input type="text" role="combobox" aria-expanded="true" aria-controls="kml" autocomplete="off" spellcheck="false" placeholder="${hugOn() ? "Leita, skipun eða spurning til Hugins…" : "Leita eða skipun…"}"><kbd>esc</kbd><button type="button" class="kmx">Hætta</button></div><div class="kml" id="kml" role="listbox"></div>
      <div class="kmf"><span><kbd>↑</kbd><kbd>↓</kbd> velja</span><span><kbd>↵</kbd> opna</span><span><kbd>esc</kbd> loka</span></div></div>`;
    document.body.append(el);
    K = { el, inp: el.querySelector("input"), list: el.querySelector(".kml"), items: [], sel: 0, prev: document.activeElement };
    K.inp.value = q || "";
    K.inp.addEventListener("input", () => { K.sel = 0; teikna(); });
    el.addEventListener("mousedown", e => { if (e.target === el) { e.preventDefault(); loka(); } });
    el.querySelector(".kmx").addEventListener("click", () => loka());
    K.list.addEventListener("mousemove", e => { const r = e.target.closest("[data-i]"); if (r && +r.dataset.i !== K.sel) { K.sel = +r.dataset.i; K.list.querySelectorAll(".kmi").forEach(x => { const s = +x.dataset.i === K.sel; x.setAttribute("aria-selected", s); x.querySelector(".kmk")?.remove(); if (s) x.insertAdjacentHTML("beforeend", '<kbd class="kmk">↵</kbd>'); }); } });
    K.list.addEventListener("click", e => { const r = e.target.closest("[data-i]"); if (r) velja(+r.dataset.i); });
    document.addEventListener("keydown", lykill, true);
    teikna(); K.inp.focus();
  };
  /* Vísbending í leitarreitnum í stikunni (tölva, U4): „⌘K“ – smellur opnar spjaldið */
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
  setInterval(() => { const l = document.querySelector(".side .topsearch"); if (!l) return; let h = l.querySelector(".kmhint");
    if (!U4()) { h?.remove(); return; }
    if (!h) { h = document.createElement("kbd"); h.className = "kmhint"; h.title = "Skipanir og leit"; h.textContent = MAC ? "⌘K" : "Ctrl K";
      h.addEventListener("mousedown", e => { e.preventDefault(); e.stopPropagation(); const v = l.querySelector("input")?.value || ""; skipunOpna(v); }); l.append(h); } }, 1500);
  /* 2.200.0: í síma og á iPad (U4) opnar leitarhnappurinn í hausnum þetta spjald – leit, aðgerðir og Huginn á einum stað */
  window.addEventListener("click", e => {
    if (!e.target.closest?.(".smib[data-tab=\"leit\"], #searchbtn") || !U4() || innerWidth >= 1024 || !window.USER) return;
    e.preventDefault(); e.stopImmediatePropagation(); skipunOpna();
  }, true);
  window.addEventListener("keydown", e => {
    if (!((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && String(e.key).toLowerCase() === "k")) return;
    if (!U4() || !window.USER || typeof S === "undefined" || !S) return;      // eldri útlit: ⌘K fer í leitina eins og áður
    e.preventDefault(); e.stopImmediatePropagation();
    if (K) loka(); else skipunOpna();
  }, true);
})();
