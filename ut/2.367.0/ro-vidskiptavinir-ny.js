/* Nýtt útlit – Viðskiptavinir (atrium-verk #32; Dagur: Já 30.12.2026). Aðeins þegar html hefur .n3; annars teiknar ro-vidskiptavinir.js eins og áður.
   1 Haus og síuspjald eins og í Pöntunum (sömu ny-pan-klasar). Listi og Yfirlit sjást alltaf; Yfirlit (vskyf) er nú líka teiknað hér.
   2 Síur: Allir · Virkir · Án viðskipta. Virkur = á opið verkefni, pöntun sem er ekki skilað eða lokið, eða tilboð í gildi (í drögum eða sent, ekki útrunnið).
   3 Leit í tölvu efst í síuspjaldinu: heiti, tengiliður, netfang, sími og kennitala, líka án íslenskra stafa. Leitin í síma er áfram í ro-listaleit.js.
   Gögnin koma úr ui1-skjair.js › vskMain (window.__roVS); reglur um tengingu og svið úr window.u1Vsk. Sía og röðun eru geymdar þar (u1vf:vsk, u1vf:vsksort).
   Upphæðir (Selt 12 mán.) aðeins fyrir admin, án VSK. Engin ný gögn. Ný klasanöfn: ny-vsk og ny-vsk-*. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N3 = () => document.documentElement.classList.contains("n3");
  const SV = [["vsk", "Öll svið"], ["vskl", "Leiga", "#5682BB"], ["vsks", "Sala", "#AB723C"], ["vskt", "Þjónusta", "#519160"]];   // litir: sömu og í Pöntunum
  const BREITT = matchMedia("(min-width: 1280px)"), TOLVA = matchMedia("(min-width: 1024px)");
  const RODUN = new Intl.Collator("is");
  const upph = n => { const L = String(n || "?").split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)); return (L.length > 1 ? L[0][0] + L[1][0] : String(n || "?").slice(0, 2)).toLocaleUpperCase("is"); };
  const staf = n => String(n || "?").charAt(0).toLocaleUpperCase("is");
  const mkr = n => n >= 1e6 ? (Math.round(n / 1e5) / 10).toFixed(1).replace(".", ",") + " m.kr." : Math.round(n / 1e3) + " þ.kr.";
  const flipi = () => tr(() => tab, "vsk"), opid = () => !!tr(() => DETAIL, null);
  const q0 = () => String(window.u1Q || "");
  const idAf = it => (it.at.match(/vsk:([^"&]+)/) || [])[1];
  let YSV = "vsk";     // svið á Yfirliti, og flipinn sem „Listi“ fer aftur á
  let SIDAST = null;   // viðskiptavinirnir úr síðustu teikningu, svo leitin reikni þá ekki aftur við hvern staf

  /* ---------- Gögnin ---------- */
  // Alltaf allir viðskiptavinir óháð síu og leit: á meðan leitað er skilar vskMain öllum, og reglurnar um síurnar eru hér fyrir neðan
  function gogn() {
    const v = document.getElementById("view"), D = window.__roVS;
    if (flipi() === "vsk" && D && D.key === "vsk" && !["opin", "an", "anv"].includes(D.f) && v && !v.querySelector(".ro-skjar")) return D;   // appið var að reikna þau
    const q = window.u1Q; window.__roVS = null;
    try { window.u1Q = q0().trim() || "*"; window.UI1V.vsk(); } finally { window.u1Q = q; }
    return window.__roVS;
  }
  function saekja() {
    const D = gogn(); if (!D || !window.u1Vsk) return null;
    const C = new Map(tr(() => S.vidskiptavinir, []).map(c => [String(c.id), c])), { par, svid } = window.u1Vsk, api = window.salaAPI;
    const P = api && tr(() => ON("pantanir"), true) ? api.PN().filter(x => window.pnOpin ? pnOpin(x) : ["Ný", "Staðfest", "Afhent"].includes(x.stada)) : [];
    const T = api && tr(() => tbOK(), true) ? api.TB().filter(x => ["Drög", "Sent"].includes(x.stada) && !(x.gildir && daysTo(x.gildir) < 0)) : [];
    const xs = D.xs.map(it => { const c = C.get(String(idAf(it))) || {}, p = P.filter(o => par(c, o)).length, t = T.filter(o => par(c, o)).length;
      const L = [[it.n, "verkefni", "verkefni"], [p, "pöntun", "pantanir"], [t, "tilboð", "tilboð"]].filter(x => x[0]).map(([n, e, f]) => n + "\u00a0" + (n % 10 === 1 && n % 100 !== 11 ? e : f));
      return { ...it, c, sv: svid(c), i: it.n + p + t, L }; });
    return { fj: D.fj, so: D.so, f: { opin: "virkir", an: "" }[D.f] ?? D.f, xs };
  }
  const virkur = x => x.i > 0, an = x => !x.sv.size && !x.i;

  /* ---------- Leit í tölvu ---------- */
  const fold = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ð/g, "d").replace(/þ/g, "th").replace(/æ/g, "ae");
  function passar(q) {
    const ord = fold(q).split(/\s+/).filter(Boolean), t = q.replace(/[\s+-]/g, ""), tala = /^\d{3,}$/.test(t);
    return ({ nafn, c }) => { const s = fold([nafn, c.tengilidur, c.netfang, c.netfangT].join(" "));
      return ord.every(o => s.includes(o)) || (tala && [c.simi, c.simiT, c.kennitala].some(x => String(x || "").replace(/\D/g, "").includes(t))); };
  }
  const leit = () => `<label class="ny-vsk-leit"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg><input type="search" value="${E(q0())}" placeholder="Leita" title="Heiti, tengiliður, netfang, sími eða kennitala" aria-label="Leita að viðskiptavini" autocomplete="off"></label>`;

  // Það sem skjárinn sýnir: svið, sía, röðun og leit. Í síma síar ro-listaleit.js línurnar sjálf, svo þar eru allar teiknaðar.
  function lesa(sv, B) {
    const s = SV.find(x => x[0] === sv), alls = s[2] ? B.xs.filter(x => x.sv.has(s[1])) : B.xs, q = q0().trim(), tq = q && TOLVA.matches;
    const val = q ? (tq ? alls.filter(passar(q)) : alls) : B.f === "virkir" ? alls.filter(virkur) : B.f === "anv" ? alls.filter(an) : alls;
    const nafn = (a, b) => RODUN.compare(a.nafn, b.nafn);
    return { sv, s, alls, fj: B.fj, so: B.so, f: B.f, q, tq, virkir: alls.filter(virkur).length, mx: Math.max(1, ...alls.map(x => x.rv)),
      xs: val.slice().sort(B.so === "vid" && !q ? (a, b) => b.rv - a.rv || nafn(a, b) : nafn),
      sia: [["", "Allir", alls.length], ["virkir", "Virkir", alls.filter(virkur).length], ["anv", "Án viðskipta", alls.filter(an).length]] };
  }
  const svidin = B => { const tabs = tr(() => secOf("vsk").tabs, []), L = SV.filter(([k]) => k === "vsk" || tabs.some(x => x[0] === k));
    return L.length > 2 ? L.map(([k, l, c]) => [k, l, c, c ? B.xs.filter(x => x.sv.has(l)).length : B.xs.length]) : []; };

  /* ---------- Haus og síur ---------- */
  function haus(D, YF) {
    const u = D.tq && !YF ? `Leit í ${D.s[2] ? D.s[1] : "öllum"} · ${D.xs.length} ${D.xs.length === 1 ? "fannst" : "fundust"}`
      : [D.s[2] ? D.s[1] : "", `${D.alls.length} alls`, `${D.virkir} ${D.virkir === 1 ? "virkur" : "virkir"}`, D.fj && TOLVA.matches ? "upphæðir án VSK" : ""].filter(Boolean).join(" · ");
    const yf = tr(() => secOf("vsk").tabs, []).some(x => x[0] === "vskyf");
    const seg = yf && !opid() ? `<span class="ny-seg ny-pan-seg" role="tablist" aria-label="Viðskiptavinir">${[[D.sv, "Listi", !YF], ["vskyf", "Yfirlit", YF]].map(([k, l, v]) => `<button type="button" role="tab" data-act="tab:${k}" aria-pressed="${v}" aria-selected="${v}">${l}</button>`).join("")}</span>` : "";
    return `<div class="ny-hd ro-head ny-pan-hd"><div><h1 class="ny-h1"><span class="ny-kv">Viðskiptavinir</span></h1><p>${E(u)}</p></div><span class="ny-sp"></span>${TOLVA.matches ? "" : document.querySelector("#view .smbell")?.outerHTML || ""}
      ${seg}<button type="button" class="ro-btn ro-p ny-pan-ny" data-act="fabnew:vsk" aria-label="Nýtt: Viðskiptavinur">+ Viðskiptavinur</button></div>`;
  }
  const RADA = [["nafn", "Eftir nafni"], ["vid", "Eftir viðskiptum"]];
  const svAt = (k, YF) => YF ? `data-ny-vsk="${k}"` : `data-act="tab:${k}"`;
  function spjald(D, F, YF) {
    const h = (at, val, inn, l, n) => `<button type="button" class="ny-pan-f" ${at} aria-pressed="${!!val}">${inn}<span>${E(l)}</span><em>${n ?? ""}</em></button>`;
    return `<aside class="ny-pan-p" aria-label="Síur">${YF ? "" : leit() + `<div class="ny-pan-ph">Staða</div>${D.sia.map(([k, l, n]) => h(`data-act="u1vf:vsk:${k}"`, k === D.f && !D.q, "", l, n)).join("")}`}
      ${F.length ? `<div class="ny-pan-ph">Svið</div>${F.map(([k, l, c, n]) => h(svAt(k, YF), k === D.sv, c ? `<i style="background:${c}"></i>` : "", l, n)).join("")}` : ""}
      ${D.fj && !YF ? `<div class="ny-pan-ph">Röðun</div>${RADA.map(([k, l]) => h(`data-act="u1vf:vsksort:${k}"`, D.so === k, "", l)).join("")}` : ""}</aside>`;
  }
  function rodSiur(D, F, YF) {
    const val = (l, at, xs) => `<label class="ro-pnsvid"><span class="ro-sr">${l}</span><select aria-label="${l}" ${at}>${xs.map(([k, x, v]) => `<option value="${k}"${v ? " selected" : ""}>${E(x)}</option>`).join("")}</select></label>`;
    const V = (TOLVA.matches && !YF ? leit() : "") + (F.length ? val("Svið", 'data-ny-vsk-val="sv"', F.map(([k, l, , n]) => [k, `${l} (${n})`, k === D.sv])) : "")
      + (D.fj && !YF ? val("Röðun", 'data-ny-vsk-val="rada"', RADA.map(([k, l]) => [k, l, D.so === k])) : "");
    return `<div class="ro-pnbar ny-pan-rod">${YF ? "" : `<div class="ro-chips" role="group" aria-label="Staða">${D.sia.map(([k, l, n]) => `<button type="button" class="ro-chip" data-act="u1vf:vsk:${k}" aria-pressed="${k === D.f && !D.q}">${E(l)} <span>${n}</span></button>`).join("")}</div>`}
      ${V ? `<div class="ny-pan-val">${V}</div>` : ""}</div>`;
  }

  /* ---------- Listinn ---------- */
  const av = it => `<span class="ny-pan-av ny-vsk-av" aria-hidden="true">${E(upph(it.nafn))}</span>`;
  const no = `<span class="ny-vsk-no">–</span>`;
  const tomt = D => `<div class="ro-grp ny-w ny-pan-0"><b>${D.q ? "Enginn viðskiptavinur passar við leitina" : D.f || D.s[2] ? "Enginn viðskiptavinur í þessari síu" : "Engir viðskiptavinir ennþá"}</b>${D.q || D.f || D.s[2] ? "" : `<span>Skráðu þann fyrsta, eða fluttu inn lista úr Excel í Stillingum.</span>`}</div>`;
  // Upphafsstafur aðeins við fyrstu línu hvers stafs (í stafrófsröð, ekki í leit)
  const stafir = D => { const st = D.so === "nafn" && !D.q; let sid = null; return it => { if (!st) return null; const l = staf(it.nafn), ny = l !== sid; sid = l; return ny ? l : ""; }; };
  function tafla(D) {
    const sf = stafir(D), kl = D.fj ? "" : " ny-vsk-anfj";
    const rod = it => { const l = sf(it), a = it.nf || it.sm;
      return `<div class="ro-row ny-pan-r ny-vsk-r${kl}" ${it.at}><span class="ny-vsk-st" aria-hidden="true">${E(l || "")}</span>${av(it)}
        <span class="ny-pan-t"><b>${E(it.nafn)}</b><small>${E(it.teng)}</small></span>${a ? `<span class="ny-pan-t ny-vsk-sam"><b>${E(a)}</b><small>${E(it.nf ? it.sm : "")}</small></span>` : no}
        <span class="ny-pan-d">${it.L.length ? E(it.L.join(" · ")) : no}</span>${D.fj ? `<span class="ny-vsk-v">${it.rv ? `<b>${E(it.kr)}</b><span class="ny-vsk-b" aria-hidden="true"><i style="width:${Math.max(3, Math.round(it.rv / D.mx * 100))}%"></i></span>` : no}</span>` : ""}</div>`; };
    return `<div class="ro-grp ny-w ny-pan-tb"><div class="ro-pnh ny-pan-r ny-pan-h ny-vsk-r${kl}"><span></span><span></span><span>Heiti</span><span>Samskipti</span><span>Í gangi</span>${D.fj ? `<span class="ny-vsk-v">Selt 12 mán. án VSK</span>` : ""}</div>${D.xs.map(rod).join("")}</div>`;
  }
  function simi(D) {
    const sf = stafir(D);
    return `<div class="ro-grp ny-vsk-sg">${D.fj ? `<div class="ny-vsk-sh"><span>Heiti</span><span>Selt 12 mán. án VSK</span></div>` : ""}${D.xs.map(it => { const l = sf(it);
      return `<div class="ro-row ny-vsk-s" ${it.at}>${l == null ? "" : `<span class="ny-vsk-st" aria-hidden="true">${E(l)}</span>`}${av(it)}<span class="ny-vsk-h"><b>${E(it.nafn)}</b><small>${E(it.teng || it.nf || it.sm)}</small></span>
        <span class="ny-vsk-e">${it.kr ? `<b>${E(it.kr)}</b>` : ""}<small>${it.L.length > 2 ? it.i + " í gangi" : it.L.length ? E(it.L.join(" · ")) : "Ekkert í gangi"}</small></span></div>`; }).join("")}</div>`;
  }
  const listinn = D => !D.xs.length ? tomt(D) : TOLVA.matches && !opid() ? tafla(D) : simi(D);

  /* ---------- Yfirlit ---------- */
  function yfirlitid(D) {
    const mest = D.alls.filter(x => x.rv > 0).sort((a, b) => b.rv - a.rv), tot = mest.reduce((a, x) => a + x.rv, 0), op = D.alls.filter(virkur).sort((a, b) => b.i - a.i || RODUN.compare(a.nafn, b.nafn)), anv = D.sia[2][2];
    const virk = `<div class="ro-grp ny-w"><div class="ny-wh"><b>Virkir viðskiptavinir</b></div><div class="ny-big">${op.length}<small>af ${D.alls.length}</small></div>
      <div class="ny-pan-al">${op.slice(0, 4).map(x => `<div ${x.at}><span><b>${E(x.nafn)}</b><small>${E(x.L.join(" · "))}</small></span><em class="ny-vsk-n">${x.i} í gangi</em></div>`).join("")}</div>${op.length > 4 ? `<button type="button" class="ny-pan-oll" data-act="u1kpf:${D.sv}:virkir">${op.length - 4} til viðbótar</button>` : ""}</div>`;
    if (!D.fj) return virk;
    const staerstu = mest.length ? `<div class="ro-grp ny-w"><div class="ny-wh"><b>Stærstu viðskiptavinir</b><span class="ny-sp"></span><span>síðustu 12 mánuði · án VSK</span></div>
      <div class="ny-vsk-top">${mest.slice(0, 8).map(x => `<div ${x.at}>${av(x)}<span class="ny-vsk-h"><b>${E(x.nafn)}</b><span class="ny-vsk-b" aria-hidden="true"><i style="width:${Math.max(2, Math.round(x.rv / mest[0].rv * 100))}%"></i></span></span><span class="ny-vsk-e"><b>${E(x.kr)}</b><small>${Math.round(x.rv / tot * 100)} %</small></span></div>`).join("")}</div></div>`
      : `<div class="ro-grp ny-w ny-pan-0"><b>Engin sala síðustu 12 mánuði</b><span>Hér birtast stærstu viðskiptavinirnir.</span></div>`;
    return `<div class="ny-pan-yf">${staerstu}
      <div class="ny-pan-yh"><div class="ro-grp ny-w ny-lyk"><div class="ny-wh"><b>Selt síðustu 12 mánuði</b></div><div class="ny-big">${E(mkr(tot))}<small>${mest.length} ${mest.length === 1 ? "viðskiptavinur" : "viðskiptavinir"} · án VSK${anv ? ` · ${anv} án viðskipta` : ""}</small></div></div>${virk}</div></div>`;
  }

  /* ---------- Skjárinn ---------- */
  function teikna(YF) {
    const B = saekja(); if (!B) return null; SIDAST = B; if (!YF) YSV = flipi();
    const D = lesa(YSV, B), F = svidin(B), hlid = BREITT.matches && !opid();
    const s = `<div class="ro-skjar ny-idag ny-pan ny-vsk${opid() ? " ny-pan-mjo" : ""}">${haus(D, YF)}${hlid ? "" : rodSiur(D, F, YF)}${YF ? yfirlitid(D) : listinn(D)}</div>`;
    if (!YF) queueMicrotask(fokusAftur);
    return hlid ? `<div class="ny-pan-y">${spjald(D, F, YF)}${s}</div>` : s;
  }

  /* ---------- Atburðir ---------- */
  const reitur = () => document.querySelector("#view .ny-vsk-leit input");
  // Appið teiknar skjáinn aftur þegar gögn berast. Sé verið að skrifa í leitina fær nýi reiturinn bendilinn aftur á sama stað áður en næsti stafur kemur.
  let FOK = null;   // [upphaf, endi] valsins meðan reiturinn hefur bendilinn
  const geyma = i => { FOK = [i.selectionStart, i.selectionEnd]; };
  function fokusAftur() { const i = reitur(), a = document.activeElement; if (!FOK || !i || (a && a !== document.body)) return; const f = FOK; i.focus({ preventScroll: true }); try { i.setSelectionRange(f[0], f[1]); } catch (e) {} }
  const erLeit = e => !!e.target.closest?.(".ny-vsk-leit");
  document.addEventListener("focusin", e => { if (erLeit(e) && !FOK) geyma(e.target); });
  document.addEventListener("focusout", e => { if (erLeit(e)) setTimeout(() => { if (!document.activeElement?.closest?.(".ny-vsk-leit")) FOK = null; }, 0); });
  document.addEventListener("selectionchange", () => { const a = document.activeElement; if (a?.closest?.(".ny-vsk-leit")) geyma(a); });
  document.addEventListener("input", e => { if (!erLeit(e) || !SIDAST) return; window.u1Q = e.target.value; geyma(e.target);
    // Aðeins haustexti, síur og listi teiknast; reiturinn sjálfur er látinn í friði
    const D = lesa(YSV, SIDAST), t = document.createElement("template"); t.innerHTML = haus(D, false) + listinn(D);
    [["#view .ny-vsk .ny-hd p", ".ny-hd p"], ["#view .ny-vsk > .ro-grp", ":scope > .ro-grp"]].forEach(([a, b]) => { const g = document.querySelector(a), n = b[0] === ":" ? [...t.content.children].find(x => x.matches(".ro-grp")) : t.content.querySelector(b); if (g && n) g.replaceWith(n); });
    document.querySelectorAll('#view [data-act^="u1vf:vsk:"]').forEach(b => b.setAttribute("aria-pressed", String(!D.q && b.dataset.act === "u1vf:vsk:" + D.f)));
    const det = tr(() => DETAIL, null), r = det && [...document.querySelectorAll("#view .ny-vsk .ro-row")].find(x => x.dataset.open === det); if (r) { r.classList.add("ro-valid"); r.setAttribute("aria-current", "true"); } });
  document.addEventListener("keydown", e => { if (!erLeit(e)) return;
    if (e.key === "Escape") { e.preventDefault(); if (q0()) { window.u1Q = ""; render(); } else e.target.blur(); }
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); if (q0().trim()) document.querySelector("#view .ny-vsk .ro-row[data-open]")?.click(); } });
  // Sía valin meðan leitað er: leitin hreinsast og sían gildir (í síma sér ro-listaleit.js um það)
  window.addEventListener("click", e => { const b = e.target.closest?.('#view [data-act^="u1vf:vsk:"], #view [data-ny-vsk]'); if (!b) return;
    if (b.dataset.nyVsk) { e.preventDefault(); e.stopPropagation(); YSV = b.dataset.nyVsk; render(); } else if (N3() && TOLVA.matches) window.u1Q = ""; }, true);
  document.addEventListener("change", e => { const s = e.target.closest?.("[data-ny-vsk-val]"); if (!s) return;
    if (s.dataset.nyVskVal === "rada") doAct("u1vf:vsksort:" + s.value); else if (flipi() === "vskyf") { YSV = s.value; render(); } else doAct("tab:" + s.value); });

  const R = window.roSkjair = window.roSkjair || {};
  ["vsk", "vskl", "vsks", "vskt"].forEach(k => { const fyrri = R[k]; R[k] = () => { if (N3()) { try { const h = teikna(false); if (h) return h; } catch (e) { console.warn("vidskiptavinir ny", e); } } return fyrri(); }; });
  R.vskyf = () => teikna(true) || ""; R.vskyf.nota = () => N3() && !!window.u1Vsk && !opid();   // annars teiknar eldra Yfirlit (ui1-skjair.js, ro-yfirlit.js)
})();
