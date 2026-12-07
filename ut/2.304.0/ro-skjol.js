/* Ró – Skjöl (4.12.2026). Aðeins þegar Ró er virkt. Skjöl halda uppbyggingu sinni, gögnum og virkni (skjol.js, skjalasafn.js):
   sami krókur og Erindi (window.roEldriListi, ro-erindi.js) – haus á Ró-grunni án yfirmerkis, fyrsti fellilistinn (gerð skjals)
   verður að síuflögum með sama data-act, staðir áfram fellilisti, hópar og listar í Ró-formi (CSS: #view.ro-elv) – og að auki:
   - flipar skjalanna (Nýlegt · Mín skjöl · Fyrirtækið) sem Ró-flipar; „seg“ fjarlægt svo u2fall.js geri ekki fellilista úr þeim. */
(function () {
  function skjol(v) {
    window.roEldriListi?.(v);
    // Skjáyfirferð 5.12 B8: fyrirsögnin er hópurinn („Skjöl“), flipinn (Nýlegt · Mín skjöl · Fyrirtækið) segir hvar maður er – eins og Dagatal
    const tt = v.querySelector(":scope > .phead .ptitle"); if (tt && tt.textContent.trim() !== "Skjöl") tt.textContent = "Skjöl";
    const seg = v.querySelector(":scope > .phead .seg");
    if (seg && !seg.classList.contains("ro-seg")) {
      seg.classList.remove("seg"); seg.classList.add("ro-seg", "ro-elseg");
      const f = seg.nextElementSibling; if (f?.classList?.contains("u2fold")) f.remove();
      seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.getAttribute("aria-selected") === "true" ? "true" : "false"));
    }
  }
  window.roEldri = Object.assign(window.roEldri || {}, { skjol, skjolmin: skjol, skjolnyl: skjol });
})();
