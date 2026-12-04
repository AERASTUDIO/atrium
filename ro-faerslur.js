/* Ró – Tímar › Færslur (4.12.2026). Aðeins þegar Ró er virkt. Færslur halda uppbyggingu sinni, gögnum og virkni
   (ui1-skjair.js › U.tfaer: síur u1ff, val u1sel, færa á verkefni u1mv, röðun eftir dálki): krókurinn setur aðeins klasann ro-tfv
   á #view og CSS (ro.css) gefur skjánum Ró-form:
   - haus á Ró-grunni eins og á Vikunni: „Tímar“, flipar Tíma sem Ró-hlutaval í eigin línu undir, „+ Skrá“ sem aðalhnappur;
   - leit og síur (Allt · Tímar · Kostnaður · Akstur · Án verkefnis) sem Ró-leit og síuflögur;
   - færslurnar sem Ró-tafla: hvítur hópur, dálkahaus í gráu smáletri, línur með fínni línu á milli, Ró-gátreitur.
   Aðeins breiða taflan (ekkert atriði opið); með opna færslu er listinn mjór og óbreyttur. */
(function () {
  function faerslur(v) {
    if (!v.querySelector(":scope > .split.nodet .uwl")) return;
    v.classList.add("ro-tfv");
  }
  window.roEldri = Object.assign(window.roEldri || {}, { tfaer: faerslur });
})();
