/* Lyklaborðsflakk í listum (2.239.0, nr. 97 á 100-listanum)
   ↓ / ↑ (eða j / k) færir á milli lína í listanum á skjánum, Enter opnar, Esc lokar opnu spjaldi eða glugga.
   Virkar ekki þegar skrifað er í reit, og aðeins í tölvu (ekki snertiskjá). Sýnilegur fókus í U3-stíl. */
(function () {
  if (window.__lyklar) return; window.__lyklar = 1;
  const isTyping = el => !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
  const rows = () => [...document.querySelectorAll("#view [data-open]")].filter(el => el.offsetParent !== null && !el.closest(".udet"));
  window.addEventListener("keydown", e => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(document.activeElement)) return;
    if (matchMedia("(pointer:coarse)").matches) return;
    if (e.key === "Escape") { const sw = document.getElementById("sheetwrap"); if (sw && !sw.hidden && window.closeSheet) { closeSheet(); e.preventDefault(); return; }
      try { if (typeof DETAIL !== "undefined" && DETAIL) { const b = document.querySelector("#view .udback, #view [data-back], #view .back"); if (b) b.click(); else { DETAIL = null; render(); } e.preventDefault(); } } catch (x) {} return; }
    const dn = e.key === "ArrowDown" || e.key === "j", up = e.key === "ArrowUp" || e.key === "k"; if (!dn && !up) return;
    const R = rows(); if (!R.length) return; e.preventDefault();
    let i = R.indexOf(document.activeElement.closest?.("[data-open]")); i = i < 0 ? (dn ? 0 : R.length - 1) : Math.max(0, Math.min(R.length - 1, i + (dn ? 1 : -1)));
    const el = R[i]; if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0"); el.focus({ preventScroll: true }); el.scrollIntoView({ block: "nearest" }); e.stopPropagation();
  }, true);
  window.addEventListener("keydown", e => { if (e.key !== "Enter" || isTyping(document.activeElement)) return; const el = document.activeElement?.closest?.("#view [data-open]"); if (!el || el.tagName === "BUTTON" || el.tagName === "A") return; e.preventDefault(); e.stopPropagation(); el.click(); }, true);
})();
