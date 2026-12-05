/* Ró – blaðið „Skrá tíma“ (4.12.2026). Aðeins þegar Ró er virkt. Sama form og sömu reitir og áður (app-form.js › drawForm,
   kind "tima"); hér er því aðeins raðað upp á nýtt eftir að það er teiknað – vistun, prófanir og reglur eru óbreyttar:
   - flipar tegunda (Tími, Fundur, Verkefni …) faldir ef „+ Nýtt“ er til – „Skrá tíma“ skráir tíma; annað er í „+ Nýtt“;
   - fremst: Lýsing, Verkefni, Dagur, Frá–Til; „Byrja klukku í staðinn“ sem textahnappur;
   - Starfsmaður efst (þegar í boði) og Rukka undir Verkefni (þegar það sést) – hvorugt falið;
   - undir „Meira“: Undirverk og taxti;
   - Dagur: einn dagsetningarreitur (Í dag / Í gær hnapparnir faldir – reiturinn gerir það sama). */
(function () {
  const on = () => document.documentElement.classList.contains("ro");
  const lbl = el => el?.closest("label") || el;
  function radad() {
    const sh = document.getElementById("sheet"); if (!sh) return;
    const blad = sh.closest(".sheet"); blad?.classList.toggle("ro-blad", false);
    let k; try { k = kind; } catch (e) { return; }
    // Útlit blaðsins (ro-blad) gildir um öll form drawForm (Fundur, Verkefni, Viðskiptavinur …); uppröðunin hér á eftir aðeins um Skrá tíma
    if (!on()) return;
    blad?.classList.add("ro-blad");
    // Villuboð formsins (#f-msg, app-form.js › msg) eru lesin upp af skjálesara þegar þau birtast
    sh.querySelector("#f-msg")?.setAttribute("aria-live", "polite");
    // Tegundaflipar (Tími, Fundur, Verkefni …) faldir í öllum formum ef „+ Nýtt“ er til – hver tegund er opnuð þaðan
    const annad0 = typeof window.nyttMenu === "function" || typeof window.simiApi?.plus === "function";
    const seg0 = sh.querySelector(".seg:not(.seg2)"); if (seg0 && annad0 && sh.querySelector("#addf")) { seg0.hidden = true; seg0.style.setProperty("display", "none", "important"); }
    if (k !== "tima") return;
    const f = sh.querySelector("#addf"); if (!f || f.dataset.roRadad) return; f.dataset.roRadad = "1";   // ekki data-ro: ro.js grípur smelli á [data-ro]
    // Tegundaflipar faldir aðeins ef aðrar tegundir eru aðgengilegar annars staðar („+ Nýtt“: valmynd í tölvu, Skrá-blaðið í síma)
    const annad = typeof window.nyttMenu === "function" || typeof window.simiApi?.plus === "function";
    const seg = sh.querySelector(".seg:not(.seg2)"); if (seg && annad) { seg.hidden = true; seg.style.setProperty("display", "none", "important"); }
    const q = s => sh.querySelector(s);
    const desc = lbl(q("#f-desc")), proj = lbl(q("#f-proj")), date = q("#f-date"), dagur = date?.closest(".daychips")?.parentElement, fra = q("#f-from")?.closest(".two"), klk = q("#f-timer");
    const sub = lbl(q("#f-sub")), rk = q("#f-rkw"), vsk = q("#f-vskw"), taxti = lbl(q("#f-taxti")), starf = lbl(q("#f-starf"));
    const seg2 = q(".seg2"), msg = q("#f-msg");
    // Dagur: aðeins dagsetningarreiturinn
    dagur?.querySelectorAll(".chipbtn[data-day]").forEach(b => b.hidden = true);
    if (dagur) { const h = dagur.querySelector(".kind"); if (h) h.outerHTML = `<span class="ro-lbl">Dagur</span>`; dagur.classList.add("ro-dagur"); }
    // Röð: tegund (vinnutími/kostnaður) · Starfsmaður · Lýsing · Verkefni · Rukka · Dagur · Frá–Til · klukka · Meira
    // Starfsmaður er efst þegar hann er í boði: app-form.js fyllir hann með síðasta vali (aera-last), sem getur verið annar en ég.
    // Rukka og viðskiptavinur eru undir Verkefni: þau sjást aðeins þegar ekkert verkefni er valið (eða það er á föstu verði),
    // og þá verður að taka afstöðu – annars er auðvelt að vista ógjaldfærðan tíma óvart.
    const fyrst = [seg2, starf, desc, proj, rk, vsk, dagur, fra].filter(Boolean);
    fyrst.forEach(x => f.insertBefore(x, msg));
    if (klk) { klk.className = "ro-btn ro-t ro-klk"; klk.style.width = ""; f.insertBefore(klk, msg); }
    const meira = [sub, taxti].filter(Boolean);
    if (meira.length) {
      const d = document.createElement("details"); d.className = "ro-meira";
      d.innerHTML = `<summary>Meira <span>${[sub && "undirverk", taxti && "taxti"].filter(Boolean).join(", ")}</span></summary>`;
      meira.forEach(x => d.appendChild(x)); f.insertBefore(d, msg);
      // Opið ef eitthvað þar er þegar valið (t.d. undirverk úr PREFILL)
      if (q("#f-sub")?.value || q("#f-taxti")?.value) d.open = true;
    }
    q("#f-desc")?.focus?.({ preventScroll: true });
  }
  const hook = () => { if (typeof window.drawForm !== "function" || window.drawForm.__ro) return;
    const o = window.drawForm; window.drawForm = function () { const r = o.apply(this, arguments); try { radad(); } catch (e) { console.warn("ro skrá", e); } return r; };
    window.drawForm.__ro = true; try { drawForm = window.drawForm; } catch (e) {} };
  hook(); document.addEventListener("DOMContentLoaded", hook);
})();
