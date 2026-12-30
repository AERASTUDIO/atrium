/* Nýtt útlit – síða viðskiptavinar í tölvu (atrium-verk #33; Dagur: Já 30.12.2026). Aðeins þegar html hefur .ro.n3 og skjárinn er 1024 px eða breiðari;
   annars teikna utlit-i.js (fixDet) og ui1-skjair.js (u1VskTabs) síðuna eins og áður. Síminn er óbreyttur.
   - Haus eins og á listanum: heiti, staða, og sömu hnappar og áður (Breyta, + Verkefni, ⋯), færðir úr eldri hausnum svo réttindi og virkni haldist.
   - Flipar: Yfirlit · Verkefni · Tilboð · Pantanir · Reikningar (· Erindi ef þau eru til). „Tengiliðir“ er orðið spjaldið Samskipti á Yfirliti.
   - Upphæðir sjást aðeins með réttinum „fjarmal“ (admin): pantanir, tilboð, reikningar og sala. Pantanir, tilboð og sala án VSK, reikningar með VSK.
   - „Í gangi“ fylgir sömu reglum og listinn (ro-vidskiptavinir-ny.js); tenging við viðskiptavin úr window.u1Vsk.par.
   Engin ný gögn. Ný klasanöfn (athuguð við eldri kóða): ny-vsi og ny-vsi-*. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TOLVA = matchMedia("(min-width: 1024px)");
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const dag = x => { const [y, m, d] = String(x || "").slice(0, 10).split("-").map(Number); return d && MN[m - 1] ? `${d}. ${MN[m - 1]}${y === new Date().getFullYear() ? "" : " " + y}` : ""; };
  const kr = n => Math.round(n || 0).toLocaleString("de-DE") + " kr.";
  const fjarmal = () => !!tr(() => can("fjarmal"), false);
  const VERKFAERI = ".uback, .spx, .spshr, .spwin, .spexp";         // hnapparnir efst í spjaldinu
  const ELDRA = ".udh2, .yfk, .kpis, .uvt, .uvy, .uorig";            // það sem þessi síða kemur í staðinn fyrir
  const MEST = 10;                                                  // fleiri línur en þetta í „Í gangi“: fyrst sjást nokkrar af hverri tegund
  let FLIPI = "yf", HVER = null, OLL = false;

  /* ---------- Gögnin ---------- */
  function saekja(id) {
    const c = tr(() => S.vidskiptavinir, []).find(x => String(x.id) === id); if (!c || !window.u1Vsk) return null;
    const api = window.salaAPI, fj = fjarmal(), mitt = o => window.u1Vsk.par(c, o);
    const V = tr(() => verkefni(), []).filter(p => [p.vskId, p.vkId].some(x => String(x || "") === id) || p.vidskiptavinur === c.name)
      .sort((a, b) => String(b.nr).localeCompare(String(a.nr), "is", { numeric: true }));
    const T = api && tr(() => tbOK(), true) ? api.TB().filter(mitt).sort((a, b) => String(b.dags).localeCompare(String(a.dags))) : [];
    const P = api && tr(() => ON("pantanir"), true) ? api.PN().filter(mitt).sort((a, b) => String(b.fra || "").localeCompare(String(a.fra || ""))) : [];
    const rkn = fj && !!tr(() => ON("reikningar"), false);
    const R = rkn ? tr(() => S.reikningar, []).filter(r => String(r.vskId || "") === id || (!r.vskId && r.kaupandi?.name === c.name)).sort((a, b) => String(b.dags || "").localeCompare(String(a.dags || ""))) : [];
    const ER = tr(() => ON("erindi") && window.erindiAPI ? erindiAPI.ER() : [], []).filter(x => String(x.vskId || "") === id || (c.netfang && String(x.fra?.netfang || "").toLowerCase() === String(c.netfang).toLowerCase()))
      .sort((a, b) => String(b.sidast || b.barst || "").localeCompare(String(a.sidast || a.barst || "")));
    const opT = t => t.bidur || (["Drög", "Sent"].includes(t.stada) && !(t.gildir && daysTo(t.gildir) < 0)), opP = p => window.pnOpin ? pnOpin(p) : ["Ný", "Staðfest", "Afhent"].includes(p.stada);
    const ogr = r => !["Greitt", "Ógilt"].includes(r.stada);
    let selt = 0;
    if (fj && api) { const fra = isoDay(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())), til = isoDay(today), d = x => String(x.fra || x.dags).slice(0, 10);
      selt = tr(() => api.seld(), []).filter(x => mitt(x) && d(x) >= fra && d(x) <= til).reduce((a, x) => a + (tr(() => api.netOf(x), 0) || 0), 0); }
    return { id, c, fj, rkn, api, V, T, P, R, ER, selt, vI: V.filter(iGangi), vA: V.filter(p => !iGangi(p) && !isDone(p)), vL: V.filter(isDone),
      tO: T.filter(opT), tE: T.filter(t => !opT(t)), pO: P.filter(opP).reverse(), pE: P.filter(p => !opP(p)),
      rO: R.filter(ogr).sort((a, b) => String(a.gjalddagi || "").localeCompare(String(b.gjalddagi || ""))), rE: R.filter(r => !ogr(r)) };
  }

  /* ---------- Línur og spjöld ---------- */
  const rod = (at, h, u, a, s, rautt) => `<div class="ny-vsi-r" ${at}><span><b>${E(h)}</b><small>${E(u.filter(Boolean).join(" · "))}</small></span><span class="ny-vsi-e">${a ? `<b>${E(a)}</b>` : ""}<small${rautt ? ' class="ny-vsi-x"' : ""}>${E(s)}</small></span></div>`;
  const heiti = P => (P.heiti && P.heiti !== "Pöntun" ? P.heiti : "Pöntun");
  const linur = D => {
    const net = x => D.fj ? kr(tr(() => D.api.netOf(x), 0)) : "";
    return {
      v: p => rod(tapAttr("verk", p.id), p.stutt || p.nafn || "Verkefni", ["Verkefni " + p.nr, p.skiladagur ? "skil " + dag(p.skiladagur) : ""], +p.timar ? num(p.timar) + " klst." : "", p.stada),
      t: t => rod(tapAttr("tb", t.id), t.heiti || "Tilboð", ["Tilboð " + (t.nr || ""), t.gildir && ["Drög", "Sent"].includes(t.stada) ? (daysTo(t.gildir) < 0 ? "rann út " : "gildir til ") + dag(t.gildir) : dag(t.fra || t.dags)], net(t), tr(() => D.api.stTxt(t), "") || t.stada),
      p: p => rod(tapAttr("tb", p.id), heiti(p), ["Pöntun " + (p.nr || ""), p.fra ? "afhending " + dag(p.fra) : ""], net(p), p.stada),
      r: r => { const op = !["Greitt", "Ógilt"].includes(r.stada), seint = op && r.gjalddagi && daysTo(r.gjalddagi) < 0, p = tr(() => findProj(r.verkefniId || (r.verkefniIds || [])[0]), null);
        return rod(tapAttr("reikn", r.id), p ? p.stutt || p.nafn || p.nr : "Reikningur", ["Reikningur " + (r.nr ?? ""), op && r.gjalddagi ? "gjalddagi " + dag(r.gjalddagi) : dag(r.dags)], kr(r.tot), seint ? "Fram yfir gjalddaga" : r.stada || "", seint); },
      e: x => rod(tapAttr("er", x.id), x.flokkun?.samantekt || x.efni || String(x.texti || "").slice(0, 70) || "Erindi", [x.flokkun?.tegund, x.fra?.nafn, dag(x.sidast || x.barst)], "", x.stada || "")
    };
  };
  const spjald = (h, m, inn, kl = "") => `<div class="ro-grp ny-w ${kl}"><div class="ny-wh"><b>${E(h)}</b><span class="ny-sp"></span>${m ? `<span>${E(m)}</span>` : ""}</div>${inn}</div>`;
  const tomt = t => `<p class="ny-vsi-0">${E(t)}</p>`;
  const hopar = (G, m, enn) => G.filter(g => g[1].length).map(([h, xs, f]) => spjald(h, m, xs.map(f).join(""))).join("") || `<div class="ro-grp ny-w">${tomt(enn)}</div>`;

  /* ---------- Yfirlit ---------- */
  function iGangiSpjald(D, L) {
    const n = D.vI.length + D.pO.length + D.tO.length, stytt = !OLL && n > MEST, G = [[D.vI, L.v], [D.pO, L.p], [D.tO, L.t]].map(([xs, f]) => [stytt ? xs.slice(0, 3) : xs, f]);
    const falid = n - G.reduce((a, [xs]) => a + xs.length, 0);
    return spjald("Í gangi", D.fj && (D.pO.length || D.tO.length) ? "án VSK" : "", n ? G.map(([xs, f]) => xs.map(f).join("")).join("") + (falid ? `<button type="button" class="ny-pan-oll" data-ny-vsi="oll">${falid} til viðbótar</button>` : "") : tomt("Ekkert í gangi núna"));
  }
  function samskipti(c) {
    const lina = (l, h) => h ? `<div class="ny-vsi-k"><small>${l}</small><span>${h}</span></div>` : "", nafn = String(c.tengilidur || "").trim();
    const stafir = nafn.split(/\s+/).map(x => x[0] || "").slice(0, 2).join("").toLocaleUpperCase("is"), ad = [c.heimilisfang, [c.postnumer, c.stadur].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    const inn = (nafn ? `<div class="ny-vsi-t"><span class="ny-pan-av" aria-hidden="true">${E(stafir)}</span><b>${E(nafn)}</b></div>` : "")
      + lina("Sími", telA(c.simiT || c.simi)) + lina("Netfang", mailA(c.netfangT || c.netfang))
      + lina("Sími fyrirtækis", c.simiT && c.simi && c.simi !== c.simiT ? telA(c.simi) : "") + lina("Netfang fyrirtækis", c.netfangT && c.netfang && c.netfang !== c.netfangT ? mailA(c.netfang) : "")
      + lina("Heimilisfang", ad && window.mapLink ? mapLink(ad) : E(ad)) + lina("Vefsíða", webA(c.vefsida)) + lina("Kennitala", E(c.kennitala)) + lina("VSK-númer", E(c.vsknr))
      + lina("Athugasemdir", c.athugasemdir ? `<span class="ny-vsi-ath">${E(c.athugasemdir)}</span>` : "");
    return spjald("Samskipti", "", inn || tomt("Engar samskiptaupplýsingar skráðar"));
  }
  function yfirlit(D, L) {
    const r = D.rO.length ? spjald("Ógreiddir reikningar", "með VSK", (D.rO.length > MEST ? D.rO.slice(0, 5) : D.rO).map(L.r).join("") + (D.rO.length > MEST ? `<button type="button" class="ny-pan-oll" data-ny-vsi="r">${D.rO.length - 5} til viðbótar</button>` : "")) : "";
    const s = D.fj && D.api ? `<div class="ro-grp ny-w ny-lyk"><div class="ny-wh"><b>Selt síðustu 12 mánuði</b></div><div class="ny-big">${E(kr(D.selt))}</div><p class="ny-vsi-u">tilboð og pantanir, án VSK</p></div>` : "";
    return `<div class="ny-vsi-g"><div>${iGangiSpjald(D, L)}${r}</div><div>${s}${samskipti(D.c)}</div></div>`;
  }

  /* ---------- Síðan ---------- */
  function sida(D) {
    const L = linur(D), n = D.vI.length + D.pO.length + D.tO.length, vsk = D.fj ? "án VSK" : "";
    const F = [["yf", "Yfirlit"], ["v", "Verkefni", D.V.length], ...(D.api ? [["t", "Tilboð", D.T.length], ["p", "Pantanir", D.P.length]] : []), ...(D.rkn ? [["r", "Reikningar", D.R.length]] : []), ...(D.ER.length ? [["e", "Erindi", D.ER.length]] : [])];
    if (!F.some(x => x[0] === FLIPI)) FLIPI = "yf";
    const efni = { yf: () => yfirlit(D, L), v: () => hopar([["Í gangi", D.vI, L.v], ["Fyrirspurnir og afhent", D.vA, L.v], ["Lokið", D.vL, L.v]], "", "Engin verkefni enn"),
      t: () => hopar([["Opin", D.tO, L.t], ["Eldri", D.tE, L.t]], vsk, "Engin tilboð enn"), p: () => hopar([["Opnar", D.pO, L.p], ["Lokið", D.pE, L.p]], vsk, "Engar pantanir enn"),
      r: () => hopar([["Ógreiddir", D.rO, L.r], ["Greiddir", D.rE.filter(r => r.stada === "Greitt"), L.r], ["Ógiltir", D.rE.filter(r => r.stada !== "Greitt"), L.r]], "með VSK", "Enginn reikningur enn"), e: () => hopar([["Erindi", D.ER, L.e]], "", "Engin erindi enn") }[FLIPI]();
    return `<div class="ny-hd"><div><h1 class="ny-h1"><span class="ny-kv">${E(D.c.name)}</span></h1><p>${E([n ? `Virkur · ${n} í gangi` : "Ekkert í gangi", D.c.stadur].filter(Boolean).join(" · "))}</p></div><span class="ny-sp"></span><span class="ny-vsi-h"></span></div>
      <div class="ny-vsi-s"><span class="ny-seg" role="tablist" aria-label="${E(D.c.name)}">${F.map(([k, l, m]) => `<button type="button" role="tab" data-ny-vsi="${k}" aria-pressed="${k === FLIPI}" aria-selected="${k === FLIPI}">${l}${m ? ` <em>${m}</em>` : ""}</button>`).join("")}</span></div>${efni}`;
  }
  function teikna() {
    const h = document.documentElement.classList; if (!h.contains("ro") || !h.contains("n3") || !TOLVA.matches) return;
    const det = String(tr(() => DETAIL, "") || ""); if (!det.startsWith("vsk:")) { HVER = null; return; }
    const host = document.querySelector("#view > .split > .spdet"), gamli = host?.querySelector(":scope > .udh2"); if (!gamli) return;
    if (det !== HVER) { HVER = det; FLIPI = "yf"; OLL = false; }
    const D = saekja(det.slice(4)); if (!D) return;
    const s = document.createElement("div"); s.className = "ny-idag ny-vsi"; s.innerHTML = sida(D);
    const hn = s.querySelector(".ny-vsi-h"), act = gamli.querySelector(".uact");
    if (act) [...act.children].forEach(b => { if (b.matches("button")) { b.className = "ro-btn" + (b.matches(".primary") ? " ro-p" : ""); } hn.append(b); });
    gamli.before(s); [...host.children].forEach(x => { if (x !== s && !x.matches(VERKFAERI) && x.matches(ELDRA)) x.remove(); });
    host.classList.add("ny-vsi-d");
  }
  // Á window í capture: á undan opnun línunnar
  window.addEventListener("click", e => { const b = e.target.closest?.("[data-ny-vsi]"); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (b.dataset.nyVsi === "oll") OLL = true; else FLIPI = b.dataset.nyVsi; render();
    setTimeout(() => document.querySelector('.ny-vsi [role="tab"][aria-selected="true"]')?.focus({ preventScroll: true }), 30); }, true);   // lyklaborðið heldur sínum stað eftir teikningu
  const r0 = render; render = function () { const x = r0.apply(this, arguments); try { teikna(); } catch (e) { console.warn("vidskiptavinur ny", e); } return x; };
})();
