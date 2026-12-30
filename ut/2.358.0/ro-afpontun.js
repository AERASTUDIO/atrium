/* Afpöntun og sein skil (30.12.2026, ósk Dags). Viðbót við pantanir í sala.js; virkar í öllum uppsetningum með Pantanir.
   Afpöntun: staðan „Afpöntuð“ á pantanir/{id} og reiturinn afpontun: { dags, af, nafn, astaeda, ur } (ur = staðan fyrir afpöntun).
   - Aðeins Ný og Staðfest má afpanta. Afhent pöntun er úti: fyrst þarf að skrá skil eða færa hana til baka, annars losnaði búnaður
     sem er ekki í húsi og söluvörur skiluðu sér ekki á lager.
   - Frátekning losnar af sjálfu sér (blokkar() í sala.js telur aðeins Ný, Staðfest og Afhent). Pöntunin telst hvorki opin né seld.
   - Pöntunarsíða viðskiptavinar er tekin niður svo hann geti ekki staðfest afpantaða pöntun. Enginn póstur fer sjálfkrafa.
   - Lifandi reikningsdrög falla niður í reikn.js › autoSync (aðeins admin má skrifa reikninga). Annað um greiðslu er sagt í glugganum.
   - „Taka aftur upp“ er venjuleg stöðubreyting (tbst) og varar við ef búnaðurinn er farinn annað.
   Sein skil: reglan sjálf er í sala.js (utTil, seinHefta); hér er spjaldið á pöntuninni sem segir hver bíður eftir búnaðinum. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const finn = id => tr(() => window.salaAPI.PN().find(x => String(x.id) === String(id)), null);
  const ma = () => tr(() => !!MCP, false) && tr(() => window.USER?.hlutverk, "") !== "vettvangur" && tr(() => window.VIEWAS?.hlutverk, "") !== "vettvangur";
  const dagur = x => tr(() => dIS(String(x).slice(0, 10)), "");

  // Drög sem falla niður með pöntuninni: sjálfvirk, enn lifandi, aldrei send í bókhald og aðeins fyrir þessa pöntun
  window.pnAfpDrog = (P, Rs) => { if (!P?.reikningur || P.reikningur === "utan") return null; const R = (Rs || []).find(r => r.id === P.reikningur);
    return R && R.sjalf && R.lifandi && !R.bokhald && R.stada !== "Greitt" && (R.pontunIds || []).length === 1 ? R : null; };

  function afleidingar(P) {
    const L = [], leiga = (P.linur || []).some(l => l.teg === "leiga"), Rs = tr(() => S.reikningar, []), R = P.reikningur && P.reikningur !== "utan" ? Rs.find(r => r.id === P.reikningur) : null;
    L.push(leiga ? "Búnaðurinn losnar strax. Pöntunin geymist undir Afpantaðar og má taka aftur upp." : "Pöntunin geymist undir Afpantaðar og má taka aftur upp.");
    if (R && window.pnAfpDrog(P, Rs)) L.push("Reikningsdrög " + R.nr + " falla niður.");
    else if (R) L.push("Reikningur " + R.nr + " er til og breytist ekki. Kreditfærðu hann ef við á.");
    else if (P.reikningur === "utan") L.push("Pöntunin er merkt reikningsfærð utan Atrium. Það breytist ekki.");
    if (P.greitt) L.push("Greiðsla er skráð á pöntunina. Endurgreiðsla fer ekki fram í Atrium.");
    L.push(P.opinber ? "Tengill viðskiptavinar hættir að virka. Hann fær ekki póst um afpöntunina, svo láttu hann vita." : "Viðskiptavinurinn fær ekki póst um afpöntunina.");
    return L.join("\n\n");
  }
  async function takaNidur(t) {
    const p = window.atrPub; if (!t || !p) return;
    if (p.demo()) p.ls().removeItem(p.lsKey(t)); else await window.__DB?.commit?.([{ path: "opinber/" + t, del: true }]);
  }
  let opid = false;
  window.pnAfpanta = async function (id) {
    const P = finn(id); if (!P || !ma() || opid) return;
    if (!["Ný", "Staðfest"].includes(P.stada)) { tr(() => render(), 0); toast(P.stada === "Afhent" ? "Pöntunin er afhent. Skráðu skil eða færðu hana aftur í Staðfest áður en þú afpantar." : "Aðeins má afpanta nýja eða staðfesta pöntun."); return; }
    opid = true; let sv;
    try { sv = await atrSpurn({ titill: "Afpanta " + (P.nr || "pöntun") + "?", texti: afleidingar(P), ja: "Afpanta", nei: "Halda pöntuninni", haetta: true, inntak: { label: "Ástæða (valfrjálst)", ph: "T.d. viðburði frestað", value: "" } }); }
    finally { opid = false; }
    if (!sv) { tr(() => render(), 0); return; }   // stöðuvalið fer aftur á fyrri stöðu
    let gert = false, t = null;
    try {
      await window.salaAPI.saveT(id, q => { if (!["Ný", "Staðfest"].includes(q.stada)) return;   // afhent annars staðar á meðan glugginn var opinn
        t = q.opinber || null; gert = true;
        q.afpontun = { dags: new Date().toISOString(), af: tr(() => ME(), null), nafn: window.USER?.nafn || "", astaeda: sv === true ? null : String(sv).slice(0, 300), ur: q.stada };
        q.stada = "Afpöntuð"; delete q.opinber; delete q.sjalfvirk; });
    } catch (e) { toast(tr(() => errText(e), "Tókst ekki")); return; }
    if (!gert) { render(); toast("Staða pöntunarinnar breyttist á meðan. Hún var ekki afpöntuð."); return; }
    render(); toast((P.nr || "Pöntun") + " afpöntuð");
    if (t) takaNidur(t).catch(e => { console.warn("pöntunarsíða", e); toast("Pöntunin er afpöntuð, en tengill viðskiptavinar er enn virkur. Láttu hann vita."); });
  };

  /* ---------- Á pöntuninni ---------- */
  function spjald(P) {
    if (P.stada === "Afpöntuð") { const a = P.afpontun || {};
      return `<div class="card afp-k"><strong>Afpöntuð${a.dags ? " " + E(dagur(a.dags)) : ""}</strong><span>${E([a.astaeda, a.nafn ? a.nafn + " skráði" : ""].filter(Boolean).join(" · ") || "Engin ástæða skráð")}</span></div>`; }
    const H = tr(() => window.salaAPI.seinHefta(P), []); if (!H.length) return "";
    return `<div class="card afp-k afp-s"><strong>Búnaðurinn er enn úti og ${H.length === 1 ? "önnur pöntun bíður" : H.length + " aðrar bíða"} eftir honum</strong>${H.map(T => `<span><a class="plink" data-open="tb:${E(T.id)}">${E(T.nr)}</a> ${E([T.heiti && T.heiti !== "Pöntun" ? T.heiti : T.vidskiptavinur || T.tengilidur || "", "afhending " + dagur(T.fra)].filter(Boolean).join(" · "))}</span>`).join("")}</div>`;
  }
  function skreyta() {
    const D = tr(() => DETAIL, ""); if (!D || !String(D).startsWith("tb:")) return;
    const P = finn(String(D).slice(3)), v = document.getElementById("view"); if (!P?.pontun || !v) return;
    const host = v.querySelector(".spdet") || v; if (host.querySelector("#tbed")) return;
    if (!host.querySelector(".afp-k")) { const h = spjald(P), kp = host.querySelector(".ukps"), at = host.querySelector(".pfwrap") || host.querySelector(".utb") || host.querySelector(".tbtab");
      if (h) kp ? kp.insertAdjacentHTML("afterend", h) : at ? at.insertAdjacentHTML("beforebegin", h) : host.insertAdjacentHTML("beforeend", h); }
    if (!ma() || !["Ný", "Staðfest"].includes(P.stada) || host.querySelector("[data-afp]")) return;
    const b = `<button type="button" data-afp="${E(P.id)}"`, m = host.querySelector(".umore > div"), del = m?.querySelector('[data-act^="tbdel:"]');
    if (del) del.insertAdjacentHTML("beforebegin", b + ">Afpanta…</button>"); else if (m) m.insertAdjacentHTML("beforeend", b + ">Afpanta…</button>");
    else { const d = host.querySelector('[data-act^="tbdel:"]'); d?.insertAdjacentHTML("beforebegin", b + ' class="btn">Afpanta…</button>'); }
  }
  window.addEventListener("click", e => { const b = e.target.closest?.("[data-afp]"); if (!b) return; e.preventDefault(); e.stopPropagation(); b.closest("details")?.removeAttribute("open"); window.pnAfpanta(b.dataset.afp); }, true);
  const r0 = render; render = function () { const x = r0.apply(this, arguments); try { skreyta(); } catch (e) { console.warn("afpöntun", e); } return x; };
})();
