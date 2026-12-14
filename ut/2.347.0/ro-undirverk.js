/* Ró – Verkefni › Undirverk (5.12.2026). Aðeins þegar Ró er virkt. Undirverkin halda uppbyggingu sinni, gögnum og virkni
   (app-grunnur.js › vUndir: sía eftir verkefni, hópar eftir stöðu, „Sýna öll lokin undirverk“): krókurinn setur aðeins klasann
   ro-uvv á #view og CSS (ro.css) gefur skjánum Ró-form:
   - haus á Ró-grunni: fyrirsögnin „Undirverk“, flipar Verkefna undir henni (eins og Pantanir), „+ Undirverk“ sem aðalhnappur;
   - leit og „Sía eftir verkefni“ sem Ró-reitir í einni línu;
   - hópfyrirsagnir (Í vinnslu · 5) sem Ró-hópmerki og hver hópur sem hvítur Ró-hópur með fínni línu milli lína;
   - skiladagur sem texti án punkts: rauður ef kominn fram yfir, blár í dag, annars grár. */
(function () {
  function undirverk(v) {
    if (!v.querySelector(":scope > .split.nodet #undirfilter")) return;
    v.classList.add("ro-uvv");
  }
  window.roEldri = Object.assign(window.roEldri || {}, { undir: undirverk });
})();
