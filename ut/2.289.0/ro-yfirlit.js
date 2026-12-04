/* Ró – Yfirlitssíðurnar sjö (4.12.2026): Tilboð, Pantanir, Verkefni, Tímar, Reikningar, Viðskiptavinir og Vörulisti › Yfirlit.
   Aðeins þegar Ró er virkt (ro.js › roVirkt()). Eldri skjárinn (ui1-skjair.js og vorulisti) teiknar áfram öll gögn, línurit og aðgerðir.
   Hér er aðeins settur klasinn #view.ro-yfv svo ro.css gefi síðunum sameiginlegt Ró-form: haus á Ró-grunni, lykiltölur sem einn
   Ró-hópur, hvert spjald sem Ró-hópur með fínum línum, ferilþrep sem Ró-fletir. Engin ný gögn. */
(function () {
  function yfirlit(v) {
    if (!v.querySelector(":scope > :is(.yfk, .vyk6)")) return;
    v.classList.add("ro-yfv");
  }
  const K = {}; ["tbyf", "pnyf", "verkyf", "timyf", "rkyf", "vskyf", "vyfir"].forEach(t => { K[t] = yfirlit; });
  window.roEldri = Object.assign(window.roEldri || {}, K);
})();
