/* Ró – Huginn sem fljótandi glerstika neðst (Yfirferð 8.12, atriði 6 – H1; Dagur 8.12.2026).
   Dökk glerstika (sama gler, glóð og korn og borðinn) neðst á öllum Ró-skjám þar sem Huginn er virkur (ORG.claude og einingin „claude“).
   Hægt er að byrja að skrifa beint; Enter opnar svarið í sama spjaldi og áður (claude-adstod.js › claudeOpna). Tillögur (tölva):
   Skrá tíma… (fyllir inn upphaf), Hvað bíður mín?, Pantanir í dag. Í síma situr stikan ofan við neðri stikuna, án tillagna,
   og víkur fyrir aðgerðastiku opins atriðis. Efnið fær bil neðst (body.ro-hugon › #view) svo stikan hylji ekkert. Stikan hreyfist ekki.
   Hnappurinn við bjölluna (.u2claude / .smclaude) er falinn meðan stikan sést – ein leið til Hugins. Vettvangur fær ekki stikuna. */
(function () {
  if (window.__roHuginn) return; window.__roHuginn = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const IC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/></svg>';
  const IC_UPP = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  const TILL = [["Skrá tíma", "Skráðu "], ["Hvað bíður mín?", "Hvað bíður mín í dag?"], ["Pantanir í dag", "Hvaða pantanir fara út eða koma inn í dag?"]];
  const virkt = () => tr(() => document.documentElement.classList.contains("ro") && !!window.ORG?.claude && typeof ON === "function" && ON("claude")
    && !!window.USER && !(window.isVett && isVett()) && typeof window.claudeOpna === "function", false);

  function senda(t) { t = String(t || "").trim(); if (!t) return; claudeOpna(t); }
  function smida() {
    const f = document.createElement("form"); f.id = "rohug"; f.className = "ro-hug"; f.setAttribute("role", "search"); f.setAttribute("aria-label", "Huginn");
    f.innerHTML = `<span class="ro-hug-ic">${IC}</span>
      <input type="text" enterkeyhint="send" autocomplete="off" placeholder="Spurðu Hugin eða skráðu – t.d. „skráðu 2 tíma á verkefni í dag“" aria-label="Spurning til Hugins">
      <span class="ro-hug-till">${TILL.map(([l, q]) => `<button type="button" data-q="${q.replace(/"/g, "&quot;")}">${l}</button>`).join("")}</span>
      <button type="submit" class="ro-hug-s" aria-label="Senda">${IC_UPP}</button>`;
    const inp = f.querySelector("input");
    f.addEventListener("submit", e => { e.preventDefault(); const t = inp.value; inp.value = ""; f.classList.remove("ro-hug-skr"); inp.blur(); senda(t); });
    inp.addEventListener("input", () => f.classList.toggle("ro-hug-skr", !!inp.value));
    f.addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (!b) return;
      const q = b.dataset.q; if (q.endsWith(" ")) { inp.value = q; inp.focus(); inp.setSelectionRange(q.length, q.length); f.classList.add("ro-hug-skr"); } else senda(q); });
    return f;
  }
  function uppfaera() {
    let f = document.getElementById("rohug");
    if (!virkt()) { f?.remove(); document.body?.classList.remove("ro-hugon"); return; }
    if (!f) { f = smida(); document.body.append(f); }
    document.body.classList.add("ro-hugon");
  }
  window.roHuginn = uppfaera;
  // Sama taktur og hnappurinn í claude-adstod.js (Huginn getur kviknað eftir innskráningu eða þegar einingin er valin)
  document.addEventListener("DOMContentLoaded", uppfaera);
  setInterval(uppfaera, 1500);
})();
