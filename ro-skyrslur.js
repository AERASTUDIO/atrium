/* Ró – Tímar › Skýrslur (4.12.2026). Aðeins þegar Ró er virkt (ro.js › roVirkt()).
   Eldri skjárinn (ui1-skjair.js › U.tskyr) teiknar áfram öll gögn og aðgerðir (u1rep, u1rp, u1grp, u1xl, prentun).
   Hér er aðeins settur klasinn #view.ro-tsv svo ro.css geti gefið skjánum Ró-form: haus á Ró-grunni, skýrsluval,
   skýrslurnar sem Ró-spjöld, súlur og töflur með Ró-línum. Engin ný gögn. */
(function () {
  function skyrslur(v) {
    if (!v.querySelector(".utiles")) return;
    v.classList.add("ro-tsv");
  }
  window.roEldri = Object.assign(window.roEldri || {}, { tskyr: skyrslur });
})();
