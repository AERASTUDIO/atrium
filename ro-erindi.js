/* Ró – Erindi (4.12.2026). Aðeins þegar Ró er virkt. Erindi heldur uppbyggingu sinni, gögnum og virkni (erindi.js › vErindi):
   hér er teiknuðum skjánum aðeins breytt í Ró-form, eins og listaskjáirnir (Pantanir, Verkefni):
   - haus: fyrirsögn og „+ Erindi“ á Ró-grunni, yfirmerkið („Samskipti“) falið;
   - staða (fyrsti fellilistinn) verður að síuflögum – sama data-act og valkostirnir, svo síunin er óbreytt; Ábyrgð og Rás eru áfram fellilistar;
   - hópfyrirsagnir, listar og línur í Ró-formi (CSS: #view.ro-elv).
   window.roEldriListi(v) er sameiginlegt fyrir eldri listaskjái (.phead · .fsels · .viewtitle · .llist) og má nota fyrir fleiri. */
(function () {
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function roEldriListi(v) {
    v.classList.add("ro-elv");
    const ph = v.querySelector(":scope > .phead"); if (ph) { ph.classList.add("ro-elh"); ph.querySelectorAll(".spsup").forEach(x => x.hidden = true); }
    const fs = v.querySelector(":scope > .fsels"); if (!fs || fs.dataset.roElv) return; fs.dataset.roElv = "1";
    fs.classList.add("ro-pnbar", "ro-elbar"); fs.style.removeProperty("margin");
    const sel = fs.querySelector("select.fsel");
    if (sel) {
      const chips = document.createElement("div"); chips.className = "ro-chips"; chips.setAttribute("role", "group"); chips.setAttribute("aria-label", sel.getAttribute("aria-label") || "Sía");
      chips.innerHTML = [...sel.options].map(o => `<button type="button" class="ro-chip" data-act="${E(o.value)}" aria-pressed="${o.selected}">${E(o.textContent)}</button>`).join("");
      sel.replaceWith(chips);
    }
    fs.querySelectorAll("select.fsel").forEach(s => { if (s.parentElement.classList.contains("ro-pnsvid")) return; const l = document.createElement("label"); l.className = "ro-pnsvid"; s.before(l); l.append(s); });
  }
  window.roEldriListi = roEldriListi;
  window.roEldri = Object.assign(window.roEldri || {}, { erindi: roEldriListi });
})();
