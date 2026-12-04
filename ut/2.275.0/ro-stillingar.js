/* Ró – Stillingar (4.12.2026). Aðeins þegar Ró er virkt. Stillingar halda uppbyggingu sinni og allri virkni (app-stillingar.js:
   listi undirsíðna vinstra megin, valin síða hægra megin; í síma ein síða í einu). Hér fá þær aðeins Ró-form:
   - .ro-stv á skiptiskjánum svo ro.css geti mótað listann eins og flokkaðan stillingalista (Ró-hópar, valin lína sem flötur, ekki rönd);
   - yfirmerkið „Meira“ falið í tölvu (stikan sýnir hvar maður er); í síma helst það, því Stillingar opnast úr Meira.
   ro.js kallar á window.roEldri[tab](view) eftir hverja teikningu. */
(function () {
  function stillingar(v) {
    const s = v.querySelector(":scope > .split"); if (!s) return;
    s.classList.add("ro-stv");
    const sup = s.querySelector(".splist > .phead .spsup");
    if (sup) sup.classList.add("ro-stsup");
  }
  window.roEldri = Object.assign(window.roEldri || {}, { stillingar });
})();
