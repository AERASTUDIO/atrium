/* Dagssamantekt (2.235.0, tillaga F18) – þrjár línur um daginn og hvað bíður á morgun.
   Í dag: nýtt (erindi og pantanir), sent (tilboð), samþykkt (tilboð), rukkað (reikningsdrög/reikningar, aðeins admin).
   Á morgun: afhendingar, skil og fundir, í réttri röð. Spjald á Í dag frá kl. 15 (IDAG_EXT „samantekt“), og netþjónninn
   (functions: dagssamantekt) sendir sömu samantekt sem tilkynningu kl. 17 virka daga. Aldrei í tölvupósti. */
(function () {
  if (window.__samantekt) return; window.__samantekt = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const d10 = x => String(x || "").slice(0, 10), fl = (n, a, b) => n + " " + (n === 1 ? a : b);
  function gogn() {
    const t = new Date(), ti = iso(t); t.setDate(t.getDate() + 1); const mo = iso(t);
    const TB = tr(() => salaAPI.TB(), []), PN = tr(() => salaAPI.PN(), []), ER = tr(() => erindiAPI.ER(), []), RK = tr(() => S.reikningar, []) || [], FU = tr(() => S.fundir, []) || [];
    const fj = tr(() => !window.can || can("fjarmal"), false);
    const ny = ER.filter(x => !x.sia && d10(x.barst || x.stofnad_t) === ti).length, nyP = PN.filter(P => d10(P.stofnad_t || P.dags) === ti).length;
    const sent = TB.filter(T => d10(T.sent) === ti), sam = TB.filter(T => d10(T.samthykkt?.dags) === ti), rk = fj ? RK.filter(R => d10(R.stofnad_t || R.dags) === ti) : [];
    const kr = n => Math.round(n / 1e5) / 10 >= 1 ? String(Math.round(n / 1e5) / 10).replace(".", ",") + " m.kr." : Math.round(n / 1e3) + " þ.kr.";
    const net = T => tr(() => salaAPI.totals(T).net, 0);
    const idag = [ny && fl(ny, "nýtt erindi", "ný erindi"), nyP && fl(nyP, "ný pöntun", "nýjar pantanir"), sent.length && fl(sent.length, "tilboð sent", "tilboð send"),
      sam.length && fl(sam.length, "tilboð samþykkt", "tilboð samþykkt") + " (" + kr(sam.reduce((a, T) => a + net(T), 0)) + ")", rk.length && fl(rk.length, "reikningur", "reikningar") + " gerð" + (rk.length === 1 ? "ur" : "ir")].filter(Boolean);
    const morgun = [
      ...PN.filter(P => ["Ný", "Staðfest"].includes(P.stada) && d10(P.fra) === mo).map(P => ({ kl: P.afhKl || "", t: "Afhending " + (P.nr || "") + " " + (P.vidskiptavinur || P.tengilidur || ""), k: "afh", P })),
      ...PN.filter(P => P.stada === "Afhent" && d10(P.til || P.fra) === mo).map(P => ({ kl: P.skilKl || "", t: "Skil " + (P.nr || "") + " " + (P.vidskiptavinur || P.tengilidur || ""), k: "skil" })),
      ...FU.filter(f => d10(f.date || f.dags) === mo && !f.seria).map(f => ({ kl: f.fra || f.kl || (String(f.date || "").length > 10 ? String(f.date).slice(11, 16) : ""), t: "Fundur: " + (f.name || f.efni || f.heiti || f.titill || ""), k: "fund" }))
    ].sort((a, b) => String(a.kl || "99").localeCompare(String(b.kl || "99")));
    const vant = tr(() => window.pakkListi ? pakkListi().filter(x => x.dag === "morgun" && x.s.done < x.s.tot).length : 0, 0);
    return { idag, morgun, vant };
  }
  window.dagssamantekt = gogn;
  function spjald() {
    if (new Date().getHours() < 15) return "";
    const g = gogn(); if (!g.idag.length && !g.morgun.length) return "";
    return `<section class="card ucard smtk"><div class="uhch"><h3>Dagurinn í dag</h3><span class="m">samantekt</span></div>
      <p class="smtl"><b>Í dag:</b> ${g.idag.length ? E(g.idag.join(" · ")) : "rólegur dagur"}.</p>
      <p class="smtl"><b>Á morgun:</b> ${g.morgun.length ? E(g.morgun.length + (g.morgun.length === 1 ? " atriði" : " atriði")) + (g.vant ? ` · <span class="smtw">${E(fl(g.vant, "afhending ópökkuð", "afhendingar ópakkaðar"))}</span>` : "") : "ekkert skráð"}.</p>
      ${g.morgun.length ? `<div class="smtm">${g.morgun.slice(0, 6).map(x => `<div><span>${E(x.kl || "–")}</span>${E(x.t.trim())}</div>`).join("")}</div>` : ""}</section>`;
  }
  Object.assign(window.IDAG_EXT = window.IDAG_EXT || {}, { samantekt: ["Dagssamantekt", "Frá kl. 15: hvað gerðist í dag og hvað bíður á morgun", 3, spjald, 1] });
})();
