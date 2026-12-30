/* Ró – Spjall (4.12.2026). Aðeins þegar Ró er virkt. Spjall heldur uppbyggingu sinni, gögnum og virkni (spjall.js, utlit-i.js):
   krókurinn setur aðeins klasann ro-spv á #view og CSS (ro.css) gefur skjánum Ró-form:
   - rásalisti á Ró-grunni: fyrirsögn án yfirmerkis, Allt · Rásir · Bein skilaboð sem síuflögur, rásir og fólk sem Ró-listi;
   - samtalið sem spjald: eigin skilaboð í aðallit, annarra á fleti, skrifreitur og hnappar í Ró-formi.
   Aðeins CSS á innfædda klasa, því spjall.js teiknar rásalistann og skilaboðin aftur án render() þegar ný skilaboð berast. */
(function () {
  function spjall(v) { if (v.querySelector(".spwrap")) v.classList.add("ro-spv"); }
  window.roEldri = Object.assign(window.roEldri || {}, { spjall });
})();
