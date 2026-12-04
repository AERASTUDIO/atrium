/* Ró – Ég og stillingar (flipinn „meira“, 4.12.2026). Aðeins þegar Ró er virkt. Leiðir eru í stikunni og Meira-blaðinu,
   svo þessi skjár er aðeins um notandann: prófíll, Stillingar, Útlit, Endurhlaða, afrit (aðeins admin) og Skrá út.
   Eldri skjáirnir (vMeira í tölvu, „Öll svæði“ í síma) endurtóku leiðirnar í öðrum hópum en stikan – það er horfið í Ró.
   Sömu aðgerðir og áður: setTheme, atrEndurhlada, syncNow (sem athugar sjálft can("stillingar")), aeraSignOut. Engin ný gögn. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ic = p => `<span class="ro-mmi" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>`;
  const IC = {
    st: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    ut: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    re: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    af: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    ch: '<path d="M9 6l6 6-6 6"/>'
  };
  const chev = `<span class="ro-mmch" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${IC.ch}</svg></span>`;
  const rod = (k, i, l, d, ch) => `<button type="button" class="ro-row ro-mmr" data-ro-mm="${k}">${ic(i)}<span><b>${E(l)}</b>${d ? `<small>${E(d)}</small>` : ""}</span>${ch ? chev : "<span></span>"}</button>`;

  function eg() {
    const U = window.VIEWAS || window.USER || {};
    const ini = (U.sk || String(U.nafn || U.email || "?").split(/\s+/).map(w => w[0] || "").join("").slice(0, 2)).toUpperCase();
    const hl = tr(() => window.ROLES?.[U.hlutverk]?.heiti, "") || U.hlutverk || "";
    const stOk = tr(() => !window.tabOn || tabOn("stillingar"), true), adm = tr(() => can("stillingar"), false);
    const th = tr(() => THEME, ""), thl = th === "auto" ? "Sjálfvirkt" : th === "dark" ? "Dökkt" : "Ljóst";
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    const ver = tr(() => APP_VERSION, "");
    return `<div class="ro-skjar ro-eg">
      <div class="ro-head"><div class="ro-title" role="heading" aria-level="1">Ég og stillingar</div><span style="flex:1"></span>${bell}</div>
      <div class="ro-grp ro-mmp"><div class="ro-row"><span class="ro-av ro-mmav" aria-hidden="true">${E(ini)}</span><span><b>${E(U.nafn || U.email || "")}</b><small>${E([hl, U.email].filter(Boolean).join(" · "))}</small></span><span></span></div></div>
      <div class="ro-gh"><span>Appið</span></div>
      <div class="ro-grp">${stOk ? rod("st", IC.st, "Stillingar", "", 1) : ""}${stOk ? rod("ut", IC.ut, "Útlit", thl, 1) : ""}${rod("re", IC.re, "Endurhlaða", ver ? "Útgáfa " + ver : "", 0)}</div>
      ${adm ? `<div class="ro-gh"><span>Gögn</span></div><div class="ro-grp">${rod("af", IC.af, "Sækja afrit af gögnum", "JSON-skrá með öllum gögnum – inniheldur persónuupplýsingar", 0)}</div>` : ""}
      <div class="ro-grp ro-mmut"><button type="button" class="ro-row ro-mmr ro-mmout" data-ro-mm="out"><span></span><span><b>Skrá út</b></span><span></span></button></div>
      <div class="ro-mmft"><img src="icons/atrium-haus-${document.documentElement.dataset.theme === "light" ? "ljos" : "dokk"}.svg" alt="" aria-hidden="true"><span>${E((window.VARA?.nafn || "Atrium") + " by " + (window.VARA?.fra || "AERA Studio"))}${ver ? " · v" + E(ver) : ""}</span></div>
    </div>`;
  }

  document.addEventListener("click", e => {
    const t = e.target.closest?.("[data-ro-mm]"); if (!t) return;
    const k = t.dataset.roMm;
    try {
      if (k === "st" || k === "ut") { tab = "stillingar"; DETAIL = null; window.STSUB = k === "ut" ? "utlit" : null; localStorage.setItem("aera-tab", "stillingar"); render(); window.scrollTo({ top: 0 }); }
      else if (k === "re") { window.atrEndurhlada ? atrEndurhlada() : location.reload(); }
      else if (k === "af") syncNow();
      else if (k === "out") (window.aeraSignOut || window.signOut || window.logout)?.();
    } catch (x) { console.warn("ro meira", x); }
  });
  window.roSkjair = Object.assign(window.roSkjair || {}, { meira: eg });
})();
