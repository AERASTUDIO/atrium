/* Ró – Vörulisti › Útleiga (7.12.2026). Aðeins þegar Ró er virkt. Skjárinn heldur uppbyggingu sinni, gögnum og virkni (sala.js › vUtleiga):
   sami krókur og Erindi og Skjöl (window.roEldriListi, ro-erindi.js) – haus á Ró-grunni án yfirmerkis, flokkar sem síuflögur
   með sama data-act, listinn „Afhendingar og skil“ sem Ró-hópur – og að auki:
   - tímalínan (table.utl) sem Ró-spjald með Ró-litum (CSS: #view.ro-utv);
   - flipar Vörulistans (Listi · Útleiga · Yfirlit) eins og í Ró-listanum (ro-vorulisti.js) í stað Leiga/Sala/Þjónusta,
     þar sem enginn var valinn (Útleiga og Yfirlit eru faldir flipar). Sama á Yfirliti vörulista (vyfir). Engin ný gögn. */
(function () {
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const TEG = ["lvorur", "svorur", "vvinna"];
  // Sömu flipar og Ró-listinn: „Listi“ fer á síðustu tegund sem var opin (ro-vorulisti.js geymir hana í __roVL)
  function flipar(v, t) {
    const tabs = tr(() => secOf(t).tabs, []), on = k => tr(() => !window.tabOn || tabOn(k), true);
    const sidasta = tr(() => window.__roVL?.key, ""), L = TEG.includes(sidasta) && tabs.some(x => x[0] === sidasta) ? sidasta : (tabs.find(x => TEG.includes(x[0]) && on(x[0])) || ["lvorur"])[0];
    const fl = [[L, "Listi"], ...["vutl", "vyfir"].filter(k => tabs.some(x => x[0] === k) && on(k)).map(k => [k, k === "vutl" ? "Útleiga" : "Yfirlit"])];
    if (fl.length < 2) return;
    // Tölva: .hdtabs í hausnum
    const hd = v.querySelector(":scope > :is(.phead, .uhead) .hdtabs");
    if (hd && !hd.dataset.roVl) { hd.dataset.roVl = "1"; hd.innerHTML = fl.map(([k, l]) => `<button type="button" role="tab" data-act="tab:${E(k)}" aria-selected="${k === t}">${E(l)}</button>`).join(""); }
    // Sími: flipalína rammans (.smtrack)
    const st = v.querySelector(":scope > .smtrack");
    if (st && !st.dataset.roVl) { st.dataset.roVl = "1"; st.innerHTML = fl.map(([k, l]) => `<button type="button" class="${k === t ? "on" : ""}" data-tab="${E(k)}"${k === t ? ' aria-current="page"' : ""}>${E(l)}</button>`).join(""); }
  }
  function utleiga(v) {
    if (!v.querySelector(":scope > :is(.utl-wrap, .fsels)")) return;
    window.roEldriListi?.(v);
    v.classList.add("ro-utv");
    flipar(v, "vutl");
  }
  const fyrri = window.roEldri?.vyfir;
  function yfirlit(v, det) { fyrri?.(v, det); flipar(v, "vyfir"); }
  window.roEldri = Object.assign(window.roEldri || {}, { vutl: utleiga, vyfir: yfirlit });
})();
