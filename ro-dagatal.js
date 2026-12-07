/* Ró – Dagatal (4.12.2026). Aðeins þegar Ró er virkt. Dagatalið heldur uppbyggingu sinni og allri virkni
   (vika, mánuður, tímalína, drag, síur – pantanir2.js, dagteymi.js, app-sidur.js); hér fær það aðeins Ró-haus:
   - fyrirsögnin er „Dagatal“ (ekki „Verk“/„Fólk“), yfirmerkið falið; það sem stóð í fyrirsögn (t.d. „Desember 2026“) verður undirtexti;
   - flipar Fólk · Verk sem hlutaval við hlið fyrirsagnar (sami data-act og áður).
   Litirnir koma úr grunninum í ro.css (eldri breytur → Ró-tákn). ro.js kallar á window.roEldri[tab](view) eftir hverja teikningu. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NAFN = { dteymi: "Fólk", pndag: "Verk", fundir: "Fundir" };
  // Haus Fólks og Verka er teiknaður aftur eftir að ro.js hefur keyrt (pantanir2.js/dagteymi.js teikna hlutann upp á nýtt þegar gögn
  // berast) – því fylgist MutationObserver með #view meðan dagatalsflipi er opinn og lagar nýjan haus í næsta ramma.
  const FLIPAR = new Set(["dteymi", "pndag", "dagatal", "fundir"]);
  let obs = null, bidur = false;
  function vakta(v) {
    if (obs) return;
    obs = new MutationObserver(() => { if (bidur) return; bidur = true; requestAnimationFrame(() => { bidur = false; let t = ""; try { t = tab; } catch (e) {}
      if (!document.documentElement.classList.contains("ro") || !FLIPAR.has(t)) { obs.disconnect(); obs = null; return; } haus(v); }); });
    obs.observe(v, { childList: true, subtree: true });
  }
  // Mánuður (Skjáyfirferð 5.12 F10): utlit-i.js fjarlægir litaskýringuna í tölvu – hér kemur hún aftur í Ró-formi undir grindinni
  function skyring(v) {
    const cal = v.querySelector(":scope > .cal"); if (!cal || v.querySelector(":scope > .legend, :scope > .ro-dgleg")) return;
    const C = tr(() => CALC, {}), L = [["fund", "Fundur"], ["skil", "Skil verkefnis"], ["undir", "Skil undirverks"], ["vidb", "Viðburður"]];
    cal.insertAdjacentHTML("afterend", `<div class="ro-dgleg">${L.map(([k, l]) => `<span><i style="background:${E(C[k] || "var(--ro-ink3)")}"></i>${E(l)}</span>`).join("")}</div>`);
  }
  function haus(v) {
    vakta(v);
    let t0 = ""; try { t0 = tab; } catch (e) {}
    if (t0 === "dagatal") skyring(v);
    const h = v.querySelector(".uhead.hdhead, .phead.hdhead"); if (!h) return; if (h.dataset.roHaus) { v.classList.add("ro-dgv"); return; }   // ro.js fjarlægir ro-dgv fyrir hverja teikningu
    const tt = h.querySelector(".ptitle"), tabs = h.querySelector(".hdtabs"); if (!tt) return;
    h.dataset.roHaus = "1"; h.classList.add("ro-hd");
    let t = ""; try { t = tab; } catch (e) {}
    const undir = tt.textContent.trim(), synd = undir && undir !== NAFN[t] ? undir : "";   // mánuðurinn í mánaðarsýn; „Verk“/„Fólk“ segja flipar
    h.querySelectorAll(".spsup").forEach(x => x.hidden = true);
    tt.textContent = "Dagatal"; tt.classList.add("ro-hd-t");
    if (synd) tt.insertAdjacentHTML("afterend", `<span class="ro-hd-s">${E(synd)}</span>`);
    if (tabs) { tabs.classList.add("ro-seg", "ro-hd-f"); tabs.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.getAttribute("aria-selected") === "true" ? "true" : "false")); }
    uppbygging(v, h, t, tt, tabs);
  }
  /* Ró-uppbygging (sama form og listaskjáirnir): 1) titill + undirtexti vinstra megin, aðalaðgerð og bjalla hægra megin;
     2) flipar Fólk · Verk · Fundir; 3) stjórnstika sýnarinnar (dagur/vika/mánuður, fletting, síur) óbreytt.
     Aðeins hnútar færðir til – sömu data-act, svo drag, vika, mánuður og tímalína eru óbreytt. */
  function uppbygging(v, h, t, tt, tabs) {
    v.classList.add("ro-dgv");
    const top = document.createElement("div"); top.className = "ro-dg-top";
    const vinstri = document.createElement("div"); vinstri.className = "ro-dg-tt";
    vinstri.append(tt); const sub = h.querySelector(".ro-hd-s"); if (sub) vinstri.append(sub);
    top.append(vinstri, Object.assign(document.createElement("span"), { style: "flex:1" }));
    // Aðalaðgerð: Fólk „+ Viðburður“/„+ Bóka …“ (í stikunni), Fundir „+ Fundur“ (í hausnum) – færð; Verk „+ Verk“ (í síustikunni) – afrit með sama data-act, upprunalegi falinn í CSS
    const adal = t === "pndag" ? v.querySelector(".vpbar .vpnew")?.cloneNode(true) : h.querySelector(".btn.primary:not([hidden])");
    // Mánuður (F10): „+ Fundur“ í haus bókar á valinn dag (sama og hnappurinn undir dagatalinu, sem er falinn í ro.css)
    if (adal && t === "dagatal" && v.querySelector('.links [data-act="caladd:fund"]')) adal.dataset.act = "caladd:fund";
    if (adal) { adal.classList.add("ro-dg-ny"); top.append(adal); }
    const bell = h.querySelector(".smbell"); if (bell) top.append(bell);
    // Fundir sem þriðji flipi (var aðeins tengill „Fundalisti →“), ef flipinn er virkur
    if (tabs && !tabs.querySelector('[data-act="tab:fundir"]') && tr(() => secOf(t).tabs.some(x => x[0] === "fundir") && (!window.tabOn || tabOn("fundir")), false))
      tabs.insertAdjacentHTML("beforeend", `<button type="button" role="tab" data-act="tab:fundir" aria-selected="${t === "fundir"}" aria-pressed="${t === "fundir"}">Fundir</button>`);
    h.prepend(top); if (tabs) top.after(tabs);
  }
  window.roEldri = Object.assign(window.roEldri || {}, { dteymi: haus, pndag: haus, dagatal: haus, fundir: haus });
})();
