/* Skiptihnappar (.ny-seg): pillan rennur á milli vala og efnið fyrir neðan dofnar inn.
   Einn staður fyrir alla skjái nýja útlitsins (Í dag, Tímar, Dagatal, Verkdagatal, Pantanir og þá sem bætast við).
   Flestir skjáir teikna sig upp á nýtt við val, svo gamli hnappurinn hverfur og CSS-transition dugar ekki:
   hér er staða völdu pillunnar geymd við smell og hreyfingin spiluð á nýju hnapparöðinni (FLIP).
   Engin gögn, engin ný klasanöfn í CSS; ef eitthvað bregst verður einfaldlega engin hreyfing.
   Virðir prefers-reduced-motion. Slökkva til samanburðar: ?seghr=0 */
(function () {
  "use strict";
  const HR = "cubic-bezier(.23, 1, .32, 1)", MS_PILLA = 260, MS_EFNI = 180, BID = 900;
  const rm = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let af = false; try { af = new URLSearchParams(location.search).get("seghr") === "0"; } catch (e) {}
  if (af || !window.MutationObserver || !Element.prototype.animate) return;

  const hn = s => [...s.querySelectorAll(":scope > button")];
  const valinn = s => hn(s).find(b => b.getAttribute("aria-pressed") === "true");
  const lykill = s => (s.getAttribute("aria-label") || "") + "|" + hn(s).map(b => b.textContent.trim()).join("|");
  // Staða hnapps miðað við innri brún hnapparaðarinnar (þar sem left:0/top:0 á pillunni lendir)
  const stada = (s, b) => { const a = s.getBoundingClientRect(), r = b.getBoundingClientRect(); return { x: r.left - a.left - s.clientLeft, y: r.top - a.top - s.clientTop, w: r.width, h: r.height }; };

  let bidur = null, mo = null, timi = 0, igangi = null;
  const haetta = () => { if (mo) mo.disconnect(); mo = null; clearTimeout(timi); bidur = igangi = null; };

  function spila(s, i, lidid) {
    const B = hn(s), b = valinn(s); if (!b || !B[i] || B[i] === b) return null;
    const fra = stada(s, B[i]), til = stada(s, b);   // upphafsstaðan er lesin af nýju hnapparöðinni: sú gamla getur þegar verið horfin úr skjalinu
    const cs = getComputedStyle(b), ss = getComputedStyle(s);
    // Pillan: sama útlit og valdi hnappurinn hefur þegar (bakgrunnur, skuggi, horn), svo hún fylgir ljósu og dökku útliti.
    const p = document.createElement("span"); p.setAttribute("aria-hidden", "true");
    p.style.cssText = `position:absolute;left:0;top:${til.y}px;width:${til.w}px;height:${til.h}px;pointer-events:none;will-change:transform,width;`
      + `background:${cs.backgroundColor};background-image:${cs.backgroundImage};box-shadow:${cs.boxShadow};border-radius:${cs.borderRadius};`;
    const stillt = ss.position === "static"; if (stillt) s.style.position = "relative";
    B.forEach(x => { x.style.setProperty("position", "relative"); x.style.setProperty("z-index", "1"); });
    b.style.setProperty("background", "none", "important"); b.style.setProperty("box-shadow", "none", "important");
    s.insertBefore(p, s.firstChild);
    const loka = () => { p.remove(); if (stillt) s.style.removeProperty("position");
      B.forEach(x => { x.style.removeProperty("position"); x.style.removeProperty("z-index"); });
      b.style.removeProperty("background"); b.style.removeProperty("box-shadow"); };
    const a = p.animate([{ transform: `translateX(${fra.x}px)`, width: fra.w + "px" }, { transform: `translateX(${til.x}px)`, width: til.w + "px" }],
      { duration: MS_PILLA, easing: HR, fill: "both" });
    if (lidid) a.currentTime = lidid;
    a.onfinish = a.oncancel = loka;
    // Efnið undir hausnum dofnar inn (flipaskipti 180 ms). Hausinn sjálfur stendur kyrr.
    const haus = s.closest(".ny-hd, .ny-wh, .ny-sm-seg");
    if (haus && lidid < MS_EFNI) for (let e = haus.nextElementSibling; e; e = e.nextElementSibling) { const f = e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MS_EFNI, easing: "ease-out" }); if (lidid) f.currentTime = lidid; }
    return p;
  }

  const finna = l => [...document.querySelectorAll(".ny-seg")].find(x => x.offsetParent && lykill(x) === l);
  function leita() {
    if (igangi) {   // skjárinn teiknaði sig aftur í miðri hreyfingu (t.d. þegar gögn bárust): haldið áfram þar sem frá var horfið
      if (igangi.p.isConnected) return;
      const lidid = performance.now() - igangi.t0, s = lidid < MS_PILLA ? finna(igangi.lykill) : null;
      const p = s && spila(s, igangi.i, lidid); if (p) igangi.p = p; else if (lidid >= MS_PILLA) haetta();
      return; }
    if (!bidur) return;
    const s = finna(bidur.lykill); if (!s) return;
    const p = spila(s, bidur.i, 0); if (!p) return;   // ekki enn búið að teikna nýja valið
    clearTimeout(timi); igangi = { lykill: bidur.lykill, i: bidur.i, p, t0: performance.now() }; bidur = null; timi = setTimeout(haetta, MS_PILLA + 40);
  }

  // Á window í capture. Sumir skjáir (Pantanir) teikna sig upp á nýtt í eigin hlustara á undan þessum; þess vegna er aðeins númer gamla valsins geymt hér.
  window.addEventListener("click", e => {
    if (rm.matches) return;
    const b = e.target.closest && e.target.closest(".ny-seg > button"); if (!b) return;
    const s = b.parentNode, v = valinn(s); if (!v || v === b) return;
    haetta();
    bidur = { lykill: lykill(s), i: hn(s).indexOf(v) };
    mo = new MutationObserver(leita);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
    timi = setTimeout(haetta, BID);
    requestAnimationFrame(leita);
  }, true);
})();
