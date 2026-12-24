/* Draga verk milli daga (2.241.0, nr. 83 á 100-listanum) – aðeins í tölvu (mús), ekki fyrir Vettvang.
   1) Dagatal › Verk (vikan): spjald dregið á annan dag.
      Afhending/útleiga → öll pöntunin færist (afhending og skil jafnt, klukkan heldur sér).
      Skil → aðeins skiladagurinn færist (aldrei fyrir afhendingu). Dagsverk → dagur (og til) færist.
   2) Tímalínan (Dagatal › Verk › Tímalína, pantanir): stikan dregin til hliðar, smellur á heila daga.
   Áður en pöntun er vistuð er athugað hvort búnaðurinn sé laus á nýju dögunum (salaAPI.arekstrar) og spurt. */
(function () {
  if (window.__dagdrag) return; window.__dagdrag = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const PRE = "u1go:pantanir:tb:";
  const d10 = v => String(v || "").slice(0, 10);
  const shift = (v, n) => { const s = String(v || ""); if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return s; const [y, m, d] = s.slice(0, 10).split("-").map(Number), x = new Date(y, m - 1, d + n);
    return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0") + s.slice(10); };
  const diff = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const dag = v => { const x = new Date(d10(v) + "T12:00:00"); return ["sun", "mán", "þri", "mið", "fim", "fös", "lau"][x.getDay()] + ". " + x.getDate() + ". " + ["jan", "feb", "mar", "apr", "maí", "jún", "júl", "ágú", "sep", "okt", "nóv", "des"][x.getMonth()]; };
  const ma = () => tr(() => USER.hlutverk !== "vettvangur", false) && !matchMedia("(pointer:coarse)").matches;
  const PN = id => tr(() => salaAPI.PN().find(x => x.id === id), null);
  let D = null, gleypa = 0;
  const hreinsa = () => { if (!D) return; D.el.classList.remove("pddrag"); D.el.style.transform = ""; delete D.el.dataset.pdn; D.ghost?.remove(); document.querySelectorAll(".vpcol.vpdrop").forEach(c => c.classList.remove("vpdrop")); document.body.classList.remove("pddragging"); };

  document.addEventListener("pointerdown", e => {
    if (e.button !== 0 || e.pointerType !== "mouse" || !ma() || e.target.closest("button, a, input")) return;
    const card = e.target.closest(".vpdays .vpc[data-vk]");
    if (card) {
      const act = card.dataset.act || "", k = card.dataset.vk, col = card.closest(".vpcol[data-dag]"); if (!col) return;
      if (act.startsWith(PRE)) { const P = PN(act.slice(PRE.length)); if (!P || !["Ný", "Staðfest", "Afhent"].includes(P.stada)) return; if (P.stada === "Afhent" && !["inn", "skilp"].includes(k)) return;
        D = { t: "vika", el: card, P, k, fra: col.dataset.dag, x0: e.clientX, y0: e.clientY }; e.preventDefault(); }
      else if (act.startsWith("dvopn:")) { const id = act.slice(6), V = tr(() => S.dagsverk.find(x => x.id === id), null); if (!V || V.lokid) return; D = { t: "vika", el: card, V, k, fra: col.dataset.dag, x0: e.clientX, y0: e.clientY }; e.preventDefault(); }
      return;
    }
    const bar = e.target.closest(".pdgrid:not(.bun) .pdb[data-act^='" + PRE + "']"); if (!bar) return;
    const P = PN(bar.dataset.act.slice(PRE.length)); if (!P || !["Ný", "Staðfest"].includes(P.stada)) return;
    const h = [...bar.parentElement.querySelectorAll(".pdh")].filter(x => !x.classList.contains("pdl")), w = h.length > 1 ? h[1].getBoundingClientRect().left - h[0].getBoundingClientRect().left : 30;
    D = { t: "lina", el: bar, P, k: "ut", x0: e.clientX, y0: e.clientY, w, n: 0 }; e.preventDefault();
  });

  document.addEventListener("pointermove", e => {
    if (!D) return; const dx = e.clientX - D.x0, dy = e.clientY - D.y0;
    if (!D.on && Math.hypot(dx, dy) < 6) return;
    if (!D.on) { D.on = true; document.body.classList.add("pddragging"); D.el.classList.add("pddrag");
      if (D.t === "vika") { const r = D.el.getBoundingClientRect(); D.ghost = D.el.cloneNode(true); D.ghost.classList.add("vpghost"); D.ghost.removeAttribute("data-act"); D.ghost.style.width = r.width + "px"; D.ox = D.x0 - r.left; D.oy = D.y0 - r.top; document.body.appendChild(D.ghost); } }
    if (D.t === "lina") { D.n = Math.round(dx / D.w); D.el.style.transform = `translateX(${D.n * D.w}px)`; D.el.dataset.pdn = D.n ? (D.n > 0 ? "+" : "") + D.n + " d." : ""; return; }
    D.ghost.style.transform = `translate(${e.clientX - D.ox}px,${e.clientY - D.oy}px) rotate(1.5deg)`;
    D.ghost.style.visibility = "hidden"; const c = document.elementFromPoint(e.clientX, e.clientY)?.closest(".vpdays .vpcol[data-dag]"); D.ghost.style.visibility = "";
    document.querySelectorAll(".vpcol.vpdrop").forEach(x => x !== c && x.classList.remove("vpdrop")); if (c && c.dataset.dag !== D.fra) c.classList.add("vpdrop");
    D.til = c ? c.dataset.dag : null;
  });

  async function vistaPontun(P, mode, n) {
    let nyF = P.fra, nyT = P.til;
    if (mode === "skil") { nyT = shift(P.til || P.fra, n); if (d10(nyT) < d10(P.fra)) { toast("Skil geta ekki verið á undan afhendingu"); return false; } }
    else { nyF = shift(P.fra, n); nyT = P.til ? shift(P.til, n) : P.til; }
    const ar = tr(() => salaAPI.arekstrar({ ...P, fra: nyF, til: nyT }), []);
    const vant = ar.map(x => `${x.v.heiti}: ${x.laus} laus af ${x.fj}, þarf ${x.need}`).join("\n");
    const hvad = mode === "skil" ? `Færa skil ${P.nr} á ${dag(nyT)}?` : `Færa ${P.nr} á ${dag(nyF)}?`;
    const lysing = mode === "skil" ? `Afhending helst ${dag(P.fra)}.` : (nyT && d10(nyT) !== d10(nyF) ? `Skil færast líka, á ${dag(nyT)}.` : "Afhending og skil sama dag.");
    const ok = await atrJa(hvad + "\n\n" + lysing + (ar.length ? `\n\nEkki allt laust á nýju dögunum:\n${vant}` : "\n\nAllur búnaður er laus.")
      + (P.stada !== "Ný" ? "\n\nLáttu viðskiptavininn vita af breytingunni." : ""), { ja: ar.length ? "Færa samt" : "Færa", ath: !!ar.length });
    if (!ok) return false;
    await saveSnapshot(s => { const q = (s.pantanir || []).find(x => x.id === P.id); if (!q) return; q.fra = nyF; if (nyT) q.til = nyT; });
    toast(mode === "skil" ? `Skil ${P.nr} færð á ${dag(nyT)}` : `${P.nr} fært á ${dag(nyF)}`); return true;
  }
  async function vistaDagsverk(V, n) {
    const nyA = shift(V.dagur, n), nyB = V.til ? shift(V.til, n) : V.til;
    await saveSnapshot(s => { const q = (s.dagsverk || []).find(x => x.id === V.id); if (!q) return; q.dagur = nyA; if (nyB) q.til = nyB; });
    toast(`${V.heiti || "Verk"} fært á ${dag(nyA)}`); return true;
  }

  document.addEventListener("pointerup", async () => {
    if (!D) return; const X = D; D = null; if (!X.on) return; gleypa = Date.now();
    const n = X.t === "lina" ? X.n : X.til ? diff(X.fra, X.til) : 0;
    X.ghost?.remove(); document.querySelectorAll(".vpcol.vpdrop").forEach(c => c.classList.remove("vpdrop")); document.body.classList.remove("pddragging");
    const aftur = () => { X.el.classList.remove("pddrag"); X.el.style.transform = ""; delete X.el.dataset.pdn; };
    if (!n) return aftur();
    try { const ok = X.V ? await vistaDagsverk(X.V, n) : await vistaPontun(X.P, ["inn", "skilp"].includes(X.k) ? "skil" : "allt", n); aftur(); if (ok) render(); }
    catch (er) { aftur(); toast(tr(() => errText(er), "Villa")); }
  });
  document.addEventListener("pointercancel", () => { hreinsa(); D = null; });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && D) { hreinsa(); D = null; e.stopImmediatePropagation(); } }, true);
  document.addEventListener("click", e => { if (Date.now() - gleypa < 400 && e.target.closest(".pdb, .vpc")) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
