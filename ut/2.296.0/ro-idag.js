/* Ró – Í dag (4.12.2026). Aðeins þegar Ró er virkt (ro.js › roVirkt()); ro.js kallar á window.roSkjair.yfirlit().
   Sömu gögn og sama sérsníðing og eldri skjárinn: UI1V.yfirlit() (ui1-skjair.js) er keyrt fyrst og gefur
   - hvaða einingar notandinn hefur valið og í hvaða röð (data-idag á hverri einingu, Sérsníða),
   - línur Bíður mín (window.__roBM – sama sía og sömu áfangastaðir) og dagskrá dagsins (window.__roDag).
   Bíður mín, Dagurinn og Vikan þín eru teiknuð í Ró; aðrar einingar sem notandinn hefur kveikt á (Verkefni í gangi,
   Vikan framundan, Framundan, Lykiltölur, Tillaga, einingar annarra skráa) birtast enn í eldra útliti fyrir neðan, þar til þær fá sitt.
   Efst er sami hópur „Núna“ og á Tímum (stimpilklukka og klukka á verkefni, window.roNuna úr ro-timar.js). */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DL = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];
  const MNL = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
  const H = n => num(Math.round((+n || 0) * 10) / 10);
  const RO = new Set(["bidur", "dagurinn", "vikan"]);
  const BM_MAX = 6;

  /* ---------- Bíður mín ---------- */
  function bidur() {
    // Sama atriði getur komið tvisvar (t.d. tilboð sem er bæði ósvarað og útrunnið): ein lína á hvern áfangastað, stöðurnar sameinaðar
    const L = []; const sj = new Map();
    (window.__roBM || []).forEach(it => { const k = it.at, f = k && sj.get(k);
      if (!f) { const c = Object.assign({}, it); L.push(c); if (k) sj.set(k, c); return; }
      f.sub = [f.sub, it.sub].filter(Boolean).join(" · "); f.late = f.late || it.late; f.warn = f.warn || it.warn; f.dark = f.dark || it.dark; });
    const hringur = it => it.late ? "ro-bad" : it.dark ? "ro-half" : it.warn ? "ro-wait" : "";
    const rows = L.slice(0, BM_MAX).map(it => `<div class="ro-row ro-bm" ${it.at} role="button" tabindex="0"><span class="ro-st ${hringur(it)}"></span><span><b>${E(it.title)}</b><small>${E([it.tag, it.sub].filter(Boolean).join(" · "))}</small></span>
      <span class="ro-end ro-akt">${it.fela ? `<button type="button" class="ro-btn ro-t" data-act="bmfela:${E(it.fela)}">Ekki núna</button>` : ""}<button type="button" class="ro-btn" ${it.at}>${E(it.verb)}</button></span></div>`).join("");
    return `<div class="ro-gh"><span><b>Bíður mín</b>${L.length ? " · " + L.length : ""}</span>${L.length > BM_MAX ? `<button type="button" class="ro-btn ro-t ro-ghl" data-act="tab:hfrag">Sjá öll ${L.length}</button>` : ""}</div>
      <div class="ro-grp">${rows || `<div class="ro-empty"><b>Ekkert bíður þín</b>Það sem þarf að bregðast við birtist hér.</div>`}</div>`;
  }

  /* ---------- Dagurinn: fundir, afhendingar og skil dagsins, með núna-línu ---------- */
  function dagurinn() {
    const ag = window.__roDag || [], nu = (() => { const n = new Date(); return String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0"); })();
    let sett = false; const rows = [];
    ag.forEach(a => {
      if (!sett && (!a.time || a.time >= nu)) { rows.push(`<div class="ro-nuna" aria-label="Núna kl. ${E(nu)}"><span>${E(nu)}</span></div>`); sett = true; }
      rows.push(`<div class="ro-row${a.past ? " ro-lidid" : ""}" ${a.open ? `data-open="${E(a.open)}" role="button" tabindex="0"` : ""}><span class="ro-kl${a.late ? " ro-late" : ""}">${E(a.time || "")}</span><span><b>${E(a.title)}</b><small class="${a.late ? "ro-late" : ""}">${E([a.kind, a.sub].filter(Boolean).join(" · "))}</small></span><span></span></div>`);
    });
    if (!sett && ag.length) rows.push(`<div class="ro-nuna" aria-label="Núna kl. ${E(nu)}"><span>${E(nu)}</span></div>`);
    return `<div class="ro-gh"><span><b>Dagurinn</b>${ag.length ? " · " + ag.length : ""}</span><button type="button" class="ro-btn ro-t ro-ghl" data-act="tab:dagatal">Dagatal</button></div>
      <div class="ro-grp">${rows.join("") || `<div class="ro-empty"><b>Ekkert á dagskrá</b>Fundir, afhendingar og skil dagsins birtast hér.</div>`}</div>`;
  }

  /* ---------- Vikan þín ---------- */
  function vikan() {
    if (!tr(() => ON("timar"), false)) return "";
    const me = ME(), a = mondayOf(today), b = new Date(a); b.setDate(b.getDate() + 7);
    const k = tr(() => klukka(), null), g = +tr(() => CFG().vikumark, 0) || 40;
    const mine = faerslur().filter(e => (e.starfsmadur || me) === me && !e.live), dagur = isoDay(today);
    const wk = mine.filter(e => { const x = d(e.date); return x && x >= a && x < b; }).reduce((s, e) => s + (+e.timar || 0), 0) + (k && window.liveWeekH ? tr(() => liveWeekH(k.start), 0) : 0);
    const idag = mine.filter(e => e.date === dagur).reduce((s, e) => s + (+e.timar || 0), 0);
    return `<div class="ro-gh"><span><b>Vikan þín</b></span><button type="button" class="ro-btn ro-t ro-ghl" data-ro-tab="timar">Tímar</button></div>
      <div class="ro-stats ro-3"><div class="ro-stat"><small>Vikan</small><b>${H(wk)} <span class="ro-af">af ${H(g)} klst.</span></b><span class="ro-bar" aria-hidden="true"><i style="width:${Math.min(100, wk / g * 100)}%"></i></span></div>
      <div class="ro-stat"><small>Í dag</small><b>${H(idag)} <span class="ro-af">klst.</span></b></div>
      <div class="ro-stat"><small>Eftir</small><b>${H(Math.max(0, g - wk))} <span class="ro-af">klst.</span></b></div></div>`;
  }

  /* Eldri skjárinn er þegar teiknaður í #view í sömu teikningu (utlit-i.js / simi.js kalla á UI1V.yfirlit() á undan ro.js),
     með öllu sem snjall.js og aðrir bæta við. Hann er lesinn þaðan svo ekkert sé reiknað tvisvar og ekkert umslag sett á UI1V.
     Ef #view geymir þegar Ró-skjá (t.d. teiknað aftur án render()) er UI1V.yfirlit() kallað beint. */
  function eldra() {
    const v = document.getElementById("view");
    if (v && !v.querySelector(".ro-skjar") && v.querySelector("[data-idag]")) return v.innerHTML;
    const U = window.UI1V; return U?.yfirlit ? U.yfirlit() : "";
  }

  /* ---------- Skjárinn ---------- */
  function yfirlit() {
    // Eldri skjárinn reiknar línurnar og velur einingarnar (sérsníðing notandans) – sömu reglur, ekkert tvítekið
    const old = tr(() => eldra(), "");
    const box = document.createElement("div"); box.innerHTML = old;
    const mods = [...box.querySelectorAll("[data-idag]")].map(x => [x.dataset.idag, x.innerHTML]);
    const valid = new Set(mods.map(m => m[0]));
    const hr = new Date().getHours(), nafn = (tr(() => STARFS().find(x => x.sk === ME())?.nafn, "") || window.USER?.nafn || "").split(" ")[0];
    const kv = hr < 5 ? "Góða nótt" : hr < 11 ? "Góðan daginn" : hr < 18 ? "Góðan dag" : "Gott kvöld";
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    // Röð notandans (Sérsníða) gildir: fyrsta Ró-einingin fer í breiða dálkinn, hinar í þann mjóa í sömu röð
    const TEIKNA = { bidur, dagurinn, vikan }, rod = mods.map(m => m[0]).filter(k => RO.has(k));
    const vinstri = rod.slice(0, 1).map(k => TEIKNA[k]()).join(""), haegri = rod.slice(1).map(k => TEIKNA[k]()).join("");
    const adrar = mods.filter(([k]) => !RO.has(k)).map(([, h]) => `<div class="ro-eldra">${h}</div>`).join("");
    return `<div class="ro-skjar ro-idag-s">
      <div class="ro-head"><div><div class="ro-title" role="heading" aria-level="1">${E(kv)}${nafn ? ", " + E(nafn) : ""}</div><div class="ro-sub2">${E(DL[today.getDay()])} ${today.getDate()}. ${E(MNL[today.getMonth()])}</div></div>
        <span style="flex:1"></span>${bell}<button type="button" class="ro-btn" onclick="idagSersnida()">Sérsníða</button><button type="button" class="ro-btn ro-p" data-ro-t="nytt" aria-label="Nýtt">+ Nýtt</button></div>
      ${tr(() => window.roNuna ? roNuna() : "", "")}
      <div class="ro-fsk"></div>
      <div class="ro-cols2"><div>${vinstri}</div><div>${haegri}</div></div>
      ${adrar ? `<div class="ro-gh"><span>Fleiri einingar</span></div><div class="ro-eldri">${adrar}</div>` : ""}
      ${!mods.length ? `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>Allar einingar eru faldar</b><button type="button" class="ro-btn ro-t" onclick="idagSersnida()">Sérsníða Í dag</button></div></div>` : ""}
    </div>`;
  }
  // Upphafsskjár tölvunnar (tab „upphaf“, utlit-i.js) er líka Í dag í Ró – einn heimaskjár
  window.roSkjair = Object.assign(window.roSkjair || {}, { yfirlit, upphaf: yfirlit });

  /* ---------- „+ Nýtt“: sama val og áður – blaðið „Skrá“ í síma, valmyndin Nýtt í tölvu ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest?.('[data-ro-t="nytt"]'); if (!b || !document.documentElement.classList.contains("ro")) return;
    e.preventDefault(); e.stopPropagation();
    if (!matchMedia("(min-width:1024px)").matches && window.simiApi?.plus) return simiApi.plus();
    if (window.nyttMenu) return nyttMenu();
    window.openFab?.();
  });
})();
