/* Ró – Póstur (4.12.2026). Aðeins þegar Ró er virkt. Póstur heldur uppbyggingu sinni, gögnum og virkni (postur.js):
   hér er teiknaða listanum aðeins breytt í Ró-form, eins og Erindi (ro-erindi.js):
   - haus: fyrirsögn og „+ Póstur“ á Ró-grunni, yfirmerkið („Samskipti“) falið;
   - möppur (Innhólf · Verkefnapóstur · Sent) sem Ró-flipar, „Fleiri…“ sem Ró-fellilisti, ↻ sem lítill hnappur;
   - síur (Allt · Ólesið · Flaggað · Viðhengi · Ótengt verkefni) sem síuflögur sem skrunast lárétt í síma
     í stað þess að falla saman í fellilista (u2fall.js) – sömu hnappar og data-act, svo síunin er óbreytt;
   - pósturinn sem Ró-listi (CSS: #view.ro-pov).
   Í tölvu er Póstur tvískiptur (listi + opinn póstur), svo krókurinn á líka við þegar póstur er opinn (opid). */
(function () {
  function postur(v) {
    const sl = v.querySelector(":scope > .split > .splist"); if (!sl) return;   // sími með opinn póst: enginn listi
    v.classList.add("ro-pov");
    sl.querySelectorAll(":scope > .phead .spsup").forEach(x => x.hidden = true);
    // Möppur: .seg → Ró-flipar. „seg“ fjarlægt svo u2fall.js geri ekki fellilista úr þeim; aria-pressed fylgir aria-selected
    const seg = sl.querySelector(".pofolds2 .pofseg");
    if (seg && !seg.classList.contains("ro-seg")) {
      seg.classList.remove("seg"); seg.classList.add("ro-seg", "ro-poseg");
      const f = seg.nextElementSibling; if (f?.classList?.contains("u2fold")) f.remove();
      seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.getAttribute("aria-selected") === "true" ? "true" : "false"));
    }
    sl.querySelectorAll(".pofolds2 .posel").forEach(l => l.classList.add("ro-pnsvid"));
    // Síur: .pofilt → .ro-chips (u2fall.js hættir að fylgjast með þeim, flögurnar skrunast lárétt)
    const fi = sl.querySelector(".pofilt");
    if (fi) {
      const f = fi.nextElementSibling; if (f?.classList?.contains("u2fold")) f.remove();
      fi.classList.remove("pofilt", "stat-row", "u2folded"); fi.classList.add("ro-chips", "ro-pofilt");
      fi.setAttribute("role", "group"); fi.setAttribute("aria-label", "Sía");
      fi.querySelectorAll("button").forEach(b => { b.classList.remove("chipbtn", "sm"); b.classList.add("ro-chip"); });
    }
  }
  postur.opid = true;
  window.roEldri = Object.assign(window.roEldri || {}, { postur });
})();
