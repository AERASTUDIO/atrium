/* Ró – leit inni í listum í síma (5.12.2026). Aðeins þegar Ró er virkt og skjárinn er mjór (< 1024 px); í tölvu er leitin í stikunni.
   Pantanir, Tilboð, Verkefni, Viðskiptavinir, Vörulisti og Reikningar: leitarhnappur í haus skjásins opnar leitarreit undir hausnum.
   Sama regla og eldri listaleitin (utlit-i.js): meðan eitthvað er slegið inn er leitað í öllum stöðum og síum (window.u1Q → SQ() í ui1-skjair.js
   skilar öllum atriðum), og línurnar síaðar eftir texta. Leitin hreinsast þegar farið er á annan skjá (utlit-i.js › fltTab).
   ro.js › skjar() kallar á window.roListaleit(v, tab) eftir hverja teikningu. Engin ný gögn. */
(function () {
  const LISTAR = new Set(["pantanir", "pnl", "pns", "pnt", "ltilbod", "tbl", "tbs", "tbt", "verk", "lverk", "sverk", "tverk", "undir", "vsk", "vskl", "vsks", "vskt", "lvorur", "svorur", "vvinna", "trk"]);
  const NAFN = { pantanir: "pantanir", ltilbod: "tilboð", verk: "verkefni", undir: "undirverk", vsk: "viðskiptavini", lvorur: "vörur", trk: "reikninga" };
  const HOPUR = { pnl: "pantanir", pns: "pantanir", pnt: "pantanir", tbl: "ltilbod", tbs: "ltilbod", tbt: "ltilbod", lverk: "verk", sverk: "verk", tverk: "verk", vskl: "vsk", vsks: "vsk", vskt: "vsk", svorur: "lvorur", vvinna: "lvorur" };
  const simi = matchMedia("(max-width:1023px)");
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fold = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ð/g, "d").replace(/þ/g, "th").replace(/æ/g, "ae").replace(/ö/g, "o");
  const IC = p => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const LEIT = IC('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>');
  const X = IC('<path d="M6 6l12 12M18 6L6 18"/>');
  const q0 = () => String(window.u1Q || "");
  let opinn = null;   // flipinn sem leitarreiturinn er opinn á (opinn þó ekkert sé slegið inn)
  const syna = (n, s) => { if (s) n.style.removeProperty("display"); else n.style.setProperty("display", "none", "important"); };

  // Línur síaðar eftir texta; hópar sem standa eftir tómir faldir og fjöldinn í hópfyrirsögn uppfærður
  function sia(v) {
    const q = fold(q0().trim()), sk = v.querySelector(".ro-skjar"); if (!sk) return;
    let alls = 0;
    sk.querySelectorAll(".ro-grp").forEach(g => {
      const rows = [...g.querySelectorAll(".ro-row")]; if (!rows.length) return;
      let n = 0; rows.forEach(r => { const ok = !q || fold(r.textContent + " " + (r.getAttribute("title") || "")).includes(q); syna(r, ok); if (ok) n++; });
      alls += n; syna(g, n > 0);
      const h = g.previousElementSibling; if (h?.matches(".ro-gh")) { syna(h, n > 0); const sp = h.querySelector(":scope > span");
        if (sp) { if (sp.dataset.n == null) sp.dataset.n = (sp.lastChild?.nodeType === 3 ? sp.lastChild.textContent : ""); if (sp.lastChild?.nodeType === 3 && /·\s*\d+/.test(sp.dataset.n)) sp.lastChild.textContent = sp.dataset.n.replace(/\d+/, n); } }
    });
    const st = sk.querySelector(".ro-lsn");
    if (st) st.textContent = q ? (alls ? `Leitað í öllum stöðum · ${alls} ${alls === 1 ? "fannst" : "fundust"}` : `Ekkert fannst fyrir „${q0().trim()}“`) : "";
  }

  function teikna(v, t) {
    const sk = v.querySelector(".ro-skjar"), hd = sk?.querySelector(":scope > .ro-head"); if (!hd) return;
    const q = q0(), opid = !!q.trim() || opinn === t;
    if (!hd.querySelector(".ro-lsq")) {
      const b = document.createElement("button"); b.type = "button"; b.className = "ro-btn ro-lsq"; b.setAttribute("aria-label", opid ? "Loka leit" : "Leita í lista");
      b.setAttribute("aria-expanded", String(opid)); b.innerHTML = opid ? X : LEIT;
      { const a = hd.querySelector(".smbell") || hd.querySelector(".ro-btn"); if (a) a.before(b); else hd.append(b); }
      b.addEventListener("click", () => { if (opinn === t || q0().trim()) { opinn = null; const had = !!q0().trim(); window.u1Q = ""; if (had) render(); else teikna2(v, t); } else { opinn = t; teikna2(v, t); v.querySelector(".ro-lsf input")?.focus(); } });
    }
    sk.querySelector(".ro-pnleit")?.remove();   // „Leit í öllum stöðum · N“ úr Pöntunum – ro-lsn tekur við (talið eftir textasíun)
    if (!opid) { sk.querySelector(".ro-lsf")?.remove(); sk.querySelector(".ro-lsn")?.remove(); return; }
    if (!sk.querySelector(".ro-lsf")) {
      const nf = NAFN[HOPUR[t] || t] || "atriði";
      hd.insertAdjacentHTML("afterend", `<div class="ro-lsf" role="search"><div class="ro-search">${LEIT}<input type="search" placeholder="Leita í ${E(nf)}" aria-label="Leita í ${E(nf)}" autocomplete="off" enterkeyhint="search"></div></div><div class="ro-lsn" role="status" aria-live="polite"></div>`);
      const i = sk.querySelector(".ro-lsf input"); i.value = q;
      // Eldra CSS setur bólstrun, hæð og ramma á leitarreiti með !important – innfelldur stíll gengur framar (sama og leitin í stikunni, ro.js)
      [["padding", "0"], ["margin", "0"], ["height", "auto"], ["min-height", "0"], ["border", "0"], ["background", "transparent"], ["box-shadow", "none"], ["width", "0"], ["flex", "1 1 0"], ["font", "400 16px/1.3 var(--ro-font)"], ["color", "var(--ro-ink)"], ["outline", "0"], ["-webkit-appearance", "none"], ["appearance", "none"]].forEach(([k, x]) => i.style.setProperty(k, x, "important"));
      i.addEventListener("input", () => {
        const var0 = !!q0().trim(); window.u1Q = i.value;
        // Leit hefst eða endar: listinn teiknaður aftur (allar stöður ↔ valin sía) og reiturinn fær fókusinn aftur
        if (var0 !== !!i.value.trim()) { const pos = i.selectionStart; opinn = t; render(); const i2 = document.querySelector("#view .ro-lsf input"); if (i2) { i2.focus(); try { i2.setSelectionRange(pos, pos); } catch (e) {} } }
        else sia(v);
      });
      i.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); opinn = null; const had = !!q0().trim(); window.u1Q = ""; if (had) render(); else teikna2(v, t); } else if (e.key === "Enter") { e.preventDefault(); i.blur(); } });
    }
    sia(v);
  }
  // Hnappurinn skiptir um tákn án heillar endurteikningar
  function teikna2(v, t) { v.querySelector(".ro-lsq")?.remove(); teikna(v, t); }

  // Sía valin meðan leitað er: leitin hreinsast og sían gildir (annars breyttist ekkert, því leitin nær yfir allar stöður)
  document.addEventListener("click", e => { if (!q0().trim() || !simi.matches) return; const c = e.target.closest("#view.ro-v .ro-chips .ro-chip, #view.ro-v .ro-seg button"); if (c) { window.u1Q = ""; opinn = null; } }, true);

  window.roListaleit = (v, t) => {
    try { if (!v || !LISTAR.has(t) || !simi.matches) return; if (opinn && opinn !== t) opinn = null; teikna(v, t); } catch (e) { console.warn("ro listaleit", e); }
  };
})();
