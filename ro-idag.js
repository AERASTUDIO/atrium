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
  // Sleðar (sama tákn og Sérsníða í eldri skjánum)
  const IC_SERSN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';

  /* ---------- N3 (útlitsprófun 7.12.2026, aðeins með ?utlit=n3) ---------- */
  const N3 = () => document.documentElement.classList.contains("n3");
  // Hluti sem lína í Bíður mín leiðir á, lesinn úr áfangastaðnum (data-act="u1go:<flipi>:…") – sama lykill og stikan notar (data-ro-k)
  const HLUTI = { pantanir: "pantanir", ltilbod: "tilbod", trk: "fjarmal", verk: "verkefni", dagatal: "dagatal", lvorur: "bunadur", postur: "postur", hfrag: "heim" };
  const OPNA = { verk: "verkefni", er: "postur", reikn: "fjarmal", rkamin: "fjarmal", tbaftur: "pantanir", verkst: "verkefni", vara: "bunadur", fund: "dagatal" };   // data-open="<forskeyti>:…" og beinar aðgerðir
  function flis(it) {
    const at = String(it.at || ""), m = at.match(/u1(?:go|kpf):([a-z]+)/) || at.match(/tab:([a-z]+)/), o = (at.match(/data-(?:open|act)="([a-z]+)/) || [])[1];
    const k = HLUTI[m && m[1]] || OPNA[o] || "";
    const sec = tr(() => SECTIONS.find(x => x.k === k), null);
    return `<span class="n3-ic" data-ro-k="${E(k)}" aria-hidden="true">${sec && sec.ic ? sec.ic : E((it.title || "?").trim().charAt(0).toUpperCase())}</span>`;
  }
  // Borðinn efst: kveðja, dagsetning, hvað bíður og hvað er næst, og þrjár lykiltölur (sömu útreikningar og Vikan þín)
  function bordi(kv, nafn, nBm) {
    const nu = (() => { const n = new Date(); return String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0"); })();
    const naest = (window.__roDag || []).find(a => !a.past && (!a.time || a.time >= nu));
    const lina = [nBm ? `${nBm} ${nBm === 1 ? "atriði bíður" : "atriði bíða"} þín` : "Ekkert bíður þín", naest ? `næst ${naest.title}${naest.time ? " kl. " + naest.time : ""}` : ""].filter(Boolean).join(" · ");
    const tolur = [];
    if (tr(() => ON("timar"), false)) {
      const me = ME(), a = mondayOf(today), b = new Date(a); b.setDate(b.getDate() + 7);
      const k = tr(() => klukka(), null), g = +tr(() => vikumarkOf(me), 0) || +tr(() => CFG().vikumark, 0) || 40;
      const mine = faerslur().filter(e => (e.starfsmadur || me) === me && !e.live), dagur = isoDay(today);
      const wk = mine.filter(e => { const x = d(e.date); return x && x >= a && x < b; }).reduce((s, e) => s + (+e.timar || 0), 0) + (k && window.liveWeekH ? tr(() => liveWeekH(k.start), 0) : 0);
      const idag = mine.filter(e => e.date === dagur).reduce((s, e) => s + (+e.timar || 0), 0);
      // [merki, tala, eining, flipi] – einingin er minni og fer í eigin línu í síma, svo talan sjálf brotnar aldrei
      tolur.push(["Vikan þín", H(wk), `af ${H(g)} klst.`, "timar"], ["Skráð í dag", H(idag), "klst.", "timar"]);
    }
    const pn = tr(() => window.salaAPI?.PN?.() || null, null);
    if (pn) tolur.push(["Nýjar pantanir", String(pn.filter(P => P.stada === "Ný").length), "", "pantanir"]);
    return `<div class="n3-hero"><div class="n3-hx"><div class="n3-dt">${E(DL[today.getDay()])} ${today.getDate()}. ${E(MNL[today.getMonth()])}</div>
      <div class="n3-kv" role="heading" aria-level="1">${E(kv)}${nafn ? ", " + E(nafn) : ""}</div><div class="n3-ln">${E(lina)}</div></div>
      ${tolur.length ? `<div class="n3-tolur">${tolur.slice(0, 3).map(([l, v, u, t]) => `<button type="button" class="n3-tala" data-ro-tab="${t}"><small>${E(l)}</small><b>${E(v)}${u ? ` <span class="n3-ein">${E(u)}</span>` : ""}</b></button>`).join("")}</div>` : ""}</div>`;
  }

  /* ---------- Bíður mín ---------- */
  function bidur() {
    // Sama atriði getur komið tvisvar (t.d. tilboð sem er bæði ósvarað og útrunnið): ein lína á hvern áfangastað, stöðurnar sameinaðar
    const L = []; const sj = new Map();
    (window.__roBM || []).forEach(it => { const k = it.at, f = k && sj.get(k);
      if (!f) { const c = Object.assign({}, it); L.push(c); if (k) sj.set(k, c); return; }
      f.sub = [f.sub, it.sub].filter(Boolean).join(" · "); f.late = f.late || it.late; f.warn = f.warn || it.warn; f.dark = f.dark || it.dark; });
    const hringur = it => it.late ? "ro-bad" : it.dark ? "ro-half" : it.warn ? "ro-wait" : "";
    // N3 (?utlit=n3): flís í lit hlutans sem línan leiðir á (tegund); staðan er aðeins í texta (seint = rauður texti)
    const n3 = N3(), fremst = it => n3 ? flis(it) : `<span class="ro-st ${hringur(it)}"></span>`;
    const rows = L.slice(0, BM_MAX).map(it => `<div class="ro-row ro-bm" ${it.at} role="button" tabindex="0">${fremst(it)}<span><b>${E(it.title)}</b><small${n3 && it.late ? ' class="ro-late"' : ""}>${E([it.tag, it.sub].filter(Boolean).join(" · "))}</small></span>
      <span class="ro-end ro-akt">${it.fela ? `<button type="button" class="ro-btn ro-t" data-act="bmfela:${E(it.fela)}">Ekki núna</button>` : ""}<button type="button" class="ro-btn" ${it.at}>${E(it.verb)}</button></span></div>`).join("");
    return `<div class="ro-gh"><span><b>Bíður mín</b>${L.length ? (N3() ? `<span class="n3-n">${L.length}</span>` : " · " + L.length) : ""}</span>${L.length > BM_MAX ? `<button type="button" class="ro-btn ro-t ro-ghl" data-act="tab:hfrag">Sjá öll ${L.length}</button>` : ""}</div>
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
    return `<div class="ro-gh"><span><b>Dagurinn</b>${ag.length ? (N3() ? `<span class="n3-n">${ag.length}</span>` : " · " + ag.length) : ""}</span><button type="button" class="ro-btn ro-t ro-ghl" data-act="tab:dagatal">Dagatal</button></div>
      <div class="ro-grp">${rows.join("") || `<div class="ro-empty"><b>Ekkert á dagskrá</b>Fundir, afhendingar og skil dagsins birtast hér.</div>`}</div>`;
  }

  /* ---------- Vikan þín ---------- */
  function vikan() {
    if (!tr(() => ON("timar"), false)) return "";
    const me = ME(), a = mondayOf(today), b = new Date(a); b.setDate(b.getDate() + 7);
    const k = tr(() => klukka(), null), g = +tr(() => vikumarkOf(me), 0) || +tr(() => CFG().vikumark, 0) || 40;
    const mine = faerslur().filter(e => (e.starfsmadur || me) === me && !e.live), dagur = isoDay(today);
    const wk = mine.filter(e => { const x = d(e.date); return x && x >= a && x < b; }).reduce((s, e) => s + (+e.timar || 0), 0) + (k && window.liveWeekH ? tr(() => liveWeekH(k.start), 0) : 0);
    const idag = mine.filter(e => e.date === dagur).reduce((s, e) => s + (+e.timar || 0), 0);
    return `<div class="ro-gh"><span><b>Vikan þín</b></span><button type="button" class="ro-btn ro-t ro-ghl" data-ro-tab="timar">Tímar</button></div>
      <div class="ro-stats"><div class="ro-stat"><small>Vikan</small><b>${H(wk)} <span class="ro-af">af ${H(g)} klst.</span></b><span class="ro-bar" aria-hidden="true"><i style="width:${Math.min(100, wk / g * 100)}%"></i></span></div>
      <div class="ro-stat"><small>Í dag</small><b>${H(idag)} <span class="ro-af">klst.</span></b></div></div>`;   // „Eftir“ fór (Yfirferð 8.12, atriði 5): endurtók Vikuna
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
    // [lykill, html, breidd] – breiddin úr Sérsníða (s1 ⅓, s2 ⅔, s3 full) á umbúðum eldri skjásins
    const mods = [...box.querySelectorAll("[data-idag]")].map(x => [x.dataset.idag, x.innerHTML, +((x.className.match(/\bs([123])\b/) || [])[1] || 3)]);
    const valid = new Set(mods.map(m => m[0]));
    const hr = new Date().getHours(), nafn = (tr(() => STARFS().find(x => x.sk === ME())?.nafn, "") || window.USER?.nafn || "").split(" ")[0];
    const kv = hr < 5 ? "Góða nótt" : hr < 11 ? "Góðan daginn" : hr < 18 ? "Góðan dag" : "Gott kvöld";
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    // Sérsníða sem táknhnappur við bjölluna (Yfirferð 8.12, atriði 3) – notaður sjaldan, á ekki að standa jafnfætis „+ Nýtt“.
    // Í síma er hann falinn í hausnum og textahnappur neðst á skjánum í staðinn (.ro-sersn-n, ro.css).
    const sersn = `<button type="button" class="ro-btn ro-sersn" onclick="idagSersnida()" aria-label="Sérsníða Í dag" title="Sérsníða Í dag">${IC_SERSN}</button>`;
    // Röð og breidd notandans (Sérsníða) gilda (8.12.2026 – áður var breiddin hunsuð): ⅔ fer í breiða dálkinn, ⅓ í þann mjóa,
    // full breidd undir dálkunum – alltaf í röð notandans. Ró-einingar teiknast í Ró, aðrar í eldra útliti.
    // Nýtt útlit (umferð 2, 8.12.2026): Í dag teiknað eftir tillögunni (ro-idag-ny.js). Einingar utan tillögunnar birtast fyrir neðan.
    if (N3() && window.roIdagNy) {
      const eldri = mods.filter(m => !RO.has(m[0])).map(([, h]) => `<div class="ro-eldra">${h}</div>`).join("");
      return roIdagNy({ kv, nafn, haus: `${bell}${sersn}<button type="button" class="ro-btn ro-p" data-ro-t="nytt" aria-label="Nýtt">+ Nýtt</button>`, eldri });
    }
    const n3 = N3(), TEIKNA = { bidur, dagurinn, vikan: n3 ? () => "" : vikan };   // N3: tölur Vikunnar eru í borðanum
    const nBm = () => new Set((window.__roBM || []).map(it => it.at || it.title)).size;   // sama talning og Bíður mín (ein lína á áfangastað)
    const html = ([k, h]) => RO.has(k) ? TEIKNA[k]() : `<div class="ro-eldra">${h}</div>`;
    const vinstri = mods.filter(m => m[2] === 2).map(html).join(""), haegri = mods.filter(m => m[2] === 1).map(html).join("");
    const fullRo = mods.filter(m => m[2] === 3 && RO.has(m[0])).map(html).join("");
    const adrar = mods.filter(m => m[2] === 3 && !RO.has(m[0])).map(html).join("");
    const nuna = n3 ? tr(() => window.roNuna ? roNuna({ idag: 1 }) : "", "") : "";
    // Ef annar dálkurinn er tómur fær hinn alla breiddina
    const dalkar = vinstri && (haegri || nuna) ? `<div class="ro-cols2"><div>${vinstri}</div><div>${nuna}${haegri}</div></div>` : (nuna + vinstri + haegri);
    return `<div class="ro-skjar ro-idag-s">
      ${n3 ? `<div class="ro-head n3-hd"><span style="flex:1"></span>${bell}${sersn}<button type="button" class="ro-btn ro-p" data-ro-t="nytt" aria-label="Nýtt">+ Nýtt</button></div>${bordi(kv, nafn, nBm())}`
      : `<div class="ro-head"><div><div class="ro-title" role="heading" aria-level="1">${E(kv)}${nafn ? ", " + E(nafn) : ""}</div><div class="ro-sub2">${E(DL[today.getDay()])} ${today.getDate()}. ${E(MNL[today.getMonth()])}</div></div>
        <span style="flex:1"></span>${bell}${sersn}<button type="button" class="ro-btn ro-p" data-ro-t="nytt" aria-label="Nýtt">+ Nýtt</button></div>`}
      ${n3 ? "" : tr(() => window.roNuna ? roNuna({ idag: 1 }) : "", "")}
      ${dalkar}${fullRo}
      ${adrar ? `<div class="ro-eldri">${adrar}</div>` : ""}
      <div class="ro-fsk"></div>
      ${!mods.length ? `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>Allar einingar eru faldar</b><button type="button" class="ro-btn ro-t" onclick="idagSersnida()">Sérsníða Í dag</button></div></div>` : `<div class="ro-sersn-n"><button type="button" class="ro-btn ro-t" onclick="idagSersnida()">Sérsníða Í dag</button></div>`}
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
