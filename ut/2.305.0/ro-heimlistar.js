/* Ró – Óklárað, Framundan og Tilkynningar (7.12.2026, Skjáyfirferð 5.12 E). Aðeins þegar Ró er virkt.
   Skjáirnir halda uppbyggingu sinni, gögnum og virkni (ui1-skjair.js › hfrag, hfram, hnyl: leit, síur u1vf, röðun eftir dálki, opnun).
   Þeir eru byggðir eins og Færslur (.split.nodet › .splist › .phead · .ultool · tafla), svo krókurinn setur sama klasa og Færslur
   (ro-tfv: haus á Ró-grunni án yfirmerkisins „Heim“, Ró-leit og síuflögur) og að auki ro-hlv fyrir töfluna (.ucols + .urow; u2-skriftan vefur þær síðar í .u2wrap) sem Ró-hóp.
   Aðeins breiða taflan (ekkert atriði opið). */
(function () {
  function heimlisti(v) {
    if (!v.querySelector(":scope > .split.nodet > .splist > :is(.u2wrap, .ucols)")) return;
    v.classList.add("ro-tfv", "ro-hlv");
  }
  window.roEldri = Object.assign(window.roEldri || {}, { hfrag: heimlisti, hfram: heimlisti, hnyl: heimlisti });
})();
