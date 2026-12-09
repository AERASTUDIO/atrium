/* Nýtt útlit – sími (tillaga 9.12.2026, aðeins html.ro.n3): glóandi miðjuhnappur í neðri stiku.
   Leið B (mælt): hnappurinn opnar lítið val – Huginn (ef virkur), Skanna (ef QR-eining er á), Skrá tíma (ef Tímar) og Nýtt.
   Leið A: hnappurinn opnar Hugin beint; „+ Nýtt“ helst í haus. Ef Huginn er óvirkur verður hnappurinn „+ Nýtt“.
   Val á leið: ?midja=A eða localStorage "ny-midja" = "A" | "B" (aðeins til samanburðar meðan tillagan er skoðuð). */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SV = (p, w = 22) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    hug: '<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>',
    skanna: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16"/>',
    timi: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M10 3h4"/>'
  };
  const leid = () => tr(() => new URLSearchParams(location.search).get("midja") || localStorage.getItem("ny-midja"), "") === "A" ? "A" : "B";
  const hugOn = () => !!document.getElementById("rohug") || tr(() => !!window.ORG?.claude && ON("claude") && !!window.USER && !(window.isVett && isVett()) && typeof window.claudeOpna === "function", false);
  const skannaOn = () => tr(() => window.qrIsOn && qrIsOn() && window.qrScan, false);
  const timarOn = () => tr(() => ON("timar"), false);
  function merki() { document.documentElement.classList.toggle("ny-mid-a", leid() === "A"); document.documentElement.classList.toggle("ny-mid-b", leid() === "B"); }

  window.roMidja = () => {
    merki();
    const A = leid() === "A", hug = hugOn();
    const lbl = A ? (hug ? "Huginn" : "Nýtt") : "Aðgerðir";
    return `<button type="button" class="ro-tab ny-mid${A && hug ? " ny-mid-hug" : ""}" data-ny-mid aria-label="${lbl}" aria-haspopup="${A ? "false" : "menu"}" aria-expanded="false"><span class="ny-mid-c">${SV(A && hug ? IC.hug : IC.plus, 26)}</span></button>`;
  };

  function lokaVal() { document.querySelector(".ny-mid-val")?.remove(); document.querySelector("[data-ny-mid]")?.setAttribute("aria-expanded", "false"); document.body.classList.remove("ny-mid-opid"); }
  function opnaHugin() {
    lokaVal(); document.body.classList.add("ny-hug-opid");
    const i = document.querySelector("#rohug input"); if (i) setTimeout(() => i.focus(), 30);
  }
  function smella(attr) { const b = document.createElement("button"); b.type = "button"; b.hidden = true; Object.entries(attr).forEach(([k, v]) => b.setAttribute(k, v)); document.body.appendChild(b); b.click(); b.remove(); }
  function opnaVal(btn) {
    const L = [
      hugOn() && ["hug", "Spyrja Hugin", IC.hug],
      skannaOn() && ["skanna", "Skanna", IC.skanna],
      timarOn() && ["skra", "Skrá tíma", IC.timi],
      ["nytt", "Nýtt", IC.plus]
    ].filter(Boolean);
    const m = document.createElement("div"); m.className = "ny-mid-val"; m.setAttribute("role", "menu"); m.setAttribute("aria-label", "Aðgerðir");
    m.innerHTML = L.map(([k, l, ic]) => `<button type="button" role="menuitem" data-ny-midv="${k}"><span class="ny-mv-ic">${SV(ic, 22)}</span><span>${E(l)}</span></button>`).join("");
    document.body.appendChild(m); document.body.classList.add("ny-mid-opid"); btn.setAttribute("aria-expanded", "true");
    setTimeout(() => m.querySelector("button")?.focus(), 30);
  }

  document.addEventListener("click", e => {
    if (!document.documentElement.classList.contains("n3")) return;
    const v = e.target.closest?.("[data-ny-midv]");
    if (v) { e.preventDefault(); const k = v.dataset.nyMidv; lokaVal();
      if (k === "hug") return opnaHugin();
      if (k === "skanna") return tr(() => qrScan(), 0);
      if (k === "skra") return smella({ "data-ro-t": "skra" });
      return smella({ "data-ro-t": "nytt" }); }
    const b = e.target.closest?.("[data-ny-mid]");
    if (b) { e.preventDefault(); e.stopPropagation();
      if (document.querySelector(".ny-mid-val")) return lokaVal();
      if (leid() === "A") return hugOn() ? opnaHugin() : smella({ "data-ro-t": "nytt" });
      return opnaVal(b); }
    if (document.querySelector(".ny-mid-val") && !e.target.closest(".ny-mid-val")) lokaVal();
    if (document.body.classList.contains("ny-hug-opid") && !e.target.closest("#rohug")) document.body.classList.remove("ny-hug-opid");
  }, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape") { lokaVal(); document.body.classList.remove("ny-hug-opid"); } });
  document.addEventListener("focusout", e => { if (e.target.closest?.("#rohug") && !e.relatedTarget?.closest?.("#rohug")) setTimeout(() => { if (!document.querySelector("#rohug:focus-within")) document.body.classList.remove("ny-hug-opid"); }, 120); });
})();
