/* Nýtt útlit – Tímar › Skýrslur (Yfirferð Tíma 14.12.2026, atriði 8; Dagur: Já 15.12.2026).
   Tillaga: https://claude.ai/artifact/9VrLxmoyXcsq9koYd2ZgDz (skissa sk5b.js). Aðeins þegar html hefur .n3; annars eldri skjáirnir eins og áður.
   - Sami haus og Vikan mín: „Tímar“, undirlína (Skýrslur · tímabil · allir/þú), flipar, tímabilsval og „+ Skrá tíma“.
   - Ein flipalína: undir hausnum tveir textaflipar, „Yfirlit og skýrslur“ og „Allar færslur“, með lykiltölum tímabilsins hægra megin.
   - Yfirlit tíma hverfur sem flipi: „Vikan hjá teyminu“ er sjöunda skýrslan (ui1-skjair.js › REP) og tab:timyf sýnir Skýrslur.
   Eldri skjáirnir (ui1-skjair.js › UI1V.tskyr / UI1V.tfaer) teikna áfram öll gögn og aðgerðir (u1rep, u1rp, u1grp, u1xl, u1sel …);
   hér er aðeins skipt um haus og búning. Engu breytt í gögnum. Ný klasanöfn (athuguð við eldri kóða): ny-tms og ny-tms-*. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N3 = () => document.documentElement.classList.contains("n3");
  const H = n => tr(() => num(Math.round((+n || 0) * 10) / 10), String(Math.round((+n || 0) * 10) / 10).replace(".", ","));
  const IC = (p, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC_HUG = IC('<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/>', 18);
  const MNL = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
  const RP = [["m0", "Þessi mánuður"], ["m1", "Síðasti mánuður"], ["y", "Síðustu 12 mánuðir"]];
  const U = () => window.UI1V || {};

  // Eldri skjárinn án síns hauss (.uhead) – allt annað óbreytt
  function eldri(t) {
    const f = U()[t]; if (!f) return "";
    const w = document.createElement("div"); w.innerHTML = f(); w.querySelectorAll(":scope > :is(.uhead, .phead)").forEach(x => x.remove());
    return w.innerHTML;
  }
  function skjar(t) {
    if (!U().tskyr) return null;
    const faer = t === "tfaer", I = tr(() => U().tskyrInfo(), null) || { lab: "", rp: "m0", allir: true, tot: 0, verk: 0 };
    const tLab = ({ m0: MNL[today.getMonth()] + " " + today.getFullYear(), m1: MNL[(today.getMonth() + 11) % 12], y: "síðustu 12 mánuðir" })[I.rp] || I.lab;
    const undir = faer ? "Allar færslur" : ["Skýrslur", tLab, I.allir ? "allir starfsmenn" : "þú"].join(" · ");
    const val = faer ? "" : `<select class="ny-tms-rp" aria-label="Tímabil" onchange="doAct('u1rp:'+this.value)">${RP.map(([k, l]) => `<option value="${k}"${k === I.rp ? " selected" : ""}>${l}</option>`).join("")}</select>`;
    const hug = document.getElementById("rohug") ? `<button type="button" class="ny-hug" data-ny-hug aria-label="Spyrja Hugin" title="Huginn">${IC_HUG}</button>` : "";
    const flipar = tr(() => window.roTimarFlipar("tskyr"), "");
    const tolur = !faer && I.tot ? `${H(I.tot)} klst. ${I.rp === "y" ? "á 12 mánuðum" : "í " + (I.rp === "m1" ? MNL[(today.getMonth() + 11) % 12] : MNL[today.getMonth()])} · ${Math.round(I.verk / I.tot * 100)} % á verkefni` : "";
    return `<div class="ro-skjar ny-idag ny-tm ny-tms${faer ? " ny-tms-f" : ""}">
      <div class="ny-hd ny-tm-hd"><div><h1 class="ny-h1">Tímar</h1><p>${E(undir)}</p></div><span class="ny-sp"></span>
        ${flipar}${val}<button type="button" class="ro-btn ro-p ny-tm-ny" data-ro-t="skra">+ Skrá tíma</button>${hug}</div>
      <div class="ny-tms-und" role="tablist" aria-label="Skýrslur"><button type="button" role="tab" data-act="tab:tskyr" aria-selected="${!faer}" aria-pressed="${!faer}">Yfirlit og skýrslur</button><button type="button" role="tab" data-act="tab:tfaer" aria-selected="${faer}" aria-pressed="${faer}">Allar færslur</button><span class="ny-sp"></span>${tolur ? `<span class="ny-tms-tl">${E(tolur)}</span>` : ""}</div>
      <div class="ny-tms-e">${eldri(faer ? "tfaer" : "tskyr")}</div>
    </div>`;
  }
  const nota = () => N3() && !!U().tskyr;
  const mk = t => { const f = () => skjar(t) || ""; f.nota = nota; return f; };
  // Yfirlit tíma (timyf) sýnir Skýrslur í nýja útlitinu; „Vikan hjá teyminu“ er þar sjöunda skýrslan
  window.roSkjair = Object.assign(window.roSkjair || {}, { tskyr: mk("tskyr"), tfaer: mk("tfaer"), timyf: mk("tskyr") });
})();
