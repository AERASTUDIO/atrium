/* Ró – Leit (5.12.2026). Aðeins þegar Ró er virkt. Leitin heldur virkni sinni (app-stillingar.js › vLeit, leitGroups: sömu flokkar,
   sama „Sýna allar“ og sama tegundasía); leitarorðið er slegið inn í leitarreit stikunnar. Krókurinn setur klasann ro-ltv á #view,
   gefur fyrirsögninni heitið „Leit“ og undirtexta með leitarorðinu, og CSS (ro.css) gefur skjánum Ró-form:
   hópfyrirsagnir eins og .ro-gh, hver hópur sem hvítur Ró-hópur og tegundasían sem Ró-val. */
(function () {
  function leit(v) {
    const h = v.querySelector(":scope > .phead.leith");
    if (!h) return;
    v.classList.add("ro-ltv");
    const t = h.querySelector(".ptitle"); if (t) t.textContent = "Leit";
    let q = ""; try { q = String(leitQ || "").trim(); } catch (e) {}
    const n = v.querySelectorAll("#leitres .llist > .lrow").length;
    let s = h.querySelector(".ro-ltsub"); if (!s) { s = document.createElement("div"); s.className = "ro-ltsub"; h.appendChild(s); }
    s.textContent = q ? `„${q}“` + (n ? "" : " · ekkert fannst") : "Skrifaðu í leitarreitinn efst í stikunni";
  }
  window.roEldri = Object.assign(window.roEldri || {}, { leit });
})();
