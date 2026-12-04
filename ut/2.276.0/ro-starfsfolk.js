/* Ró – Starfsfólk (4.12.2026). Aðeins þegar Ró er virkt. Starfsfólk heldur uppbyggingu sinni, gögnum og virkni
   (ui1-skjair.js › U.teymi): krókurinn setur aðeins klasann ro-tmv á #view og CSS (ro.css) gefur skjánum Ró-form:
   - listinn á Ró-grunni: fyrirsögn án yfirmerkis, Allir · Virkir sem síuflögur;
   - fólkið sem Ró-listi: mynd, nafn og hlutverk undir, síðast inni hægra megin (dálkahausinn fellur burt);
   - valin manneskja sem flötur, ekki rönd. Spjald manneskjunnar hægra megin er óbreytt. */
(function () {
  function starfsfolk(v) {   // aðeins tvískiptur skjár í tölvu – símaskelin (.smscr) hefur sinn eigin lista, sem er þegar í Ró-formi
    const sp = v.querySelector(":scope > .split.ui1own"); if (sp && !sp.querySelector(".smscr") && sp.querySelector(".urow.ut4")) v.classList.add("ro-tmv"); }
  window.roEldri = Object.assign(window.roEldri || {}, { teymi: starfsfolk });
})();
