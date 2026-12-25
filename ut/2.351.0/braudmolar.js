/* Brauðmolar á opnu atriði (2.242.0, U18 „Sami haus alls staðar“)
   Yfirmerkið efst á opnu atriði verður „Hluti › auðkenni“, t.d. „Pantanir › P-0901“ eða „Tilboð › L-0901“,
   á sama stað á öllum tegundum. Hlutinn er tengill sem lokar atriðinu og sýnir listann.
   Keyrir eftir hverja teikningu (MutationObserver eins og fagun.js); breytir aðeins texta yfirmerkisins. */
(function () {
  if (window.__braudmolar) return; window.__braudmolar = 1;
  const TEG = /^(Pöntun|Pantanir|(Leiga|Sala|Þjónusta|Blandað)\s*·\s*tilboð|Tilboð|Leigutilboð|Sölutilboð|Reikningur|Reikningar|Verkefni|Viðskiptavinur|Vara|Búnaður)(?=\s|$)\s*(·\s*)?/i;
  function laga() {
    if (typeof DETAIL === "undefined" || !DETAIL) return;
    const s = document.querySelector("#view .spdet .udh2 .udl > .spsup, #view .udet .udh2 .udl > .spsup, #view > .udh2 .udl > .spsup");
    if (!s || s.querySelector(".bmsec")) return;
    let sec = ""; try { sec = secOf(tab).l; } catch (e) { return; }
    if (!sec) return;
    const txt = s.textContent.trim(), rest = txt.replace(TEG, "").trim();
    if (txt.startsWith(sec + " ›")) return;
    s.classList.add("bmol");
    s.innerHTML = "";
    const a = document.createElement("a"); a.href = "#"; a.className = "bmsec"; a.textContent = sec; a.setAttribute("data-bmlok", "1");
    s.append(a);
    if (rest) { const sp = document.createElement("span"); sp.className = "bmsep"; sp.textContent = " › "; sp.setAttribute("aria-hidden", "true"); s.append(sp, document.createTextNode(rest)); }
  }
  window.__bmLaga = laga;
  document.addEventListener("click", e => { if (!e.target.closest("[data-bmlok]")) return; e.preventDefault(); try { DETAIL = null; render(); } catch (x) {} });
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; try { laga(); } catch (e) {} }); }).observe(document.body, { childList: true, subtree: true });
})();
