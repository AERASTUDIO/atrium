/* Ró – Tímar › Vikan (fyrsti skjárinn í nýja útlitinu, 4.12.2026). Aðeins þegar Ró er virkt (ro.js › roVirkt()).
   Einn staður fyrir allt sem snýr að tíma notandans í dag og í vikunni:
   - „Núna“: stimpilklukka (viðvera, grunnur launa) og klukka á verkefni (verktími, grunnur reikninga) – hlið við hlið, hvor með sinn hnapp.
   - Vikan: lykiltölur (vikan, eftir, mánuðurinn til dagsins á móti vinnuskyldu) og færslur flokkaðar eftir dögum, með tillögum úr dagatali.
   Sömu gögn og aðgerðir og eldri skjárinn (faerslur(), S.vidvera, S.klukka; vidv:inn/ut, kstop, kedit, kcancel, u1cpw), engin ný gögn.
   ro.js kallar á window.roSkjair[tab]() eftir hverja teikningu og setur útkomuna í #view. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const st = { wk: 0 };
  const DL = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const MNL = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
  const H = n => num(Math.round((+n || 0) * 10) / 10);
  const pad2 = n => String(n).padStart(2, "0");
  const HM = iso => { const x = new Date(iso); return isNaN(x) ? "" : pad2(x.getHours()) + ":" + pad2(x.getMinutes()); };
  const rk = t => { const m = String(t || "").match(/^(\d{1,2}):(\d{2})/); return m ? pad2(m[1]) + ":" + m[2] : "99:99"; };   // röðunarlykill (HH:MM)
  const HMs = h => { const m = Math.max(0, Math.round(h * 60)); return Math.floor(m / 60) + ":" + pad2(m % 60); };
  const iso = x => isoDay(x);
  const dagur = x => x.getDate() + ". " + MN[x.getMonth()];
  const vikuNr = a => { const t = new Date(Date.UTC(a.getFullYear(), a.getMonth(), a.getDate() + 3)), y = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return 1 + Math.round(((t - y) / 864e5 - 3 + ((y.getUTCDay() + 6) % 7)) / 7); };
  const markmid = () => +tr(() => vikumarkOf(ME()), 0) || +tr(() => CFG().vikumark, 0) || 40;   // starfshlutfall (atriði 9)
  const meEm = () => String(tr(() => (window.VIEWAS || USER).email, "") || "").toLowerCase();
  const vidveraOn = () => tr(() => ON("vidvera"), false) && !tr(() => isVett(), false);
  const IC = p => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC_V = IC('<path d="M15 6l-6 6 6 6"/>'), IC_H = IC('<path d="M9 6l6 6-6 6"/>');

  /* ---------- Núna: stimpilklukka og klukka á verkefni ---------- */
  // o.idag (Í dag, Yfirferð 8.12 atriði 4): þar sem Viðvera er á (Sonik) er aðeins stimpilklukkan sýnd – klukka á verkefni
  // aðeins ef hún er í gangi. Tímar eru skráðir handvirkt („+ Nýtt › Tími“, verkefnaspjald) eða með Hugin; Tímar sýna áfram hvort tveggja.
  function nuna(o0) {
    const R = [], nu = new Date(), idag = iso(nu);
    if (vidveraOn()) {
      const mine = (tr(() => S.vidvera, null) || []).filter(x => x.eigandi === meEm()), o = mine.find(x => !x.ut);
      const klst = x => Math.max(0, ((x.ut ? new Date(x.ut) : nu) - new Date(x.inn)) / 36e5);
      const dag = mine.filter(x => x.date === idag || x === o), alls = dag.reduce((s, x) => s + klst(x), 0);
      if (o) {
        const gleymt = o.date !== idag || klst(o) >= 10;
        R.push(`<div class="ro-row ro-nu"><span class="ro-st ${gleymt ? "ro-bad" : "ro-done"}"></span><span><b>${gleymt ? (o.date !== idag ? "Enn inni síðan " + E(dagur(new Date(o.date + "T12:00"))) + " kl. " + E(HM(o.inn)) : "Inni í yfir 10 klst.") : "Inni síðan kl. " + E(HM(o.inn))}</b><small>Stimpilklukka · ${gleymt ? "gleymdist að stimpla út?" : "viðvera í dag " + E(HMs(alls))}</small></span>
          <span class="ro-end ro-akt">${gleymt ? `<button type="button" class="ro-btn" data-act="vidv:brt:${E(o.id)}">Leiðrétta</button>` : ""}<button type="button" class="ro-btn" data-act="vidv:ut">Stimpla út</button></span></div>`);
      } else {
        const sid = dag.filter(x => x.ut).sort((a, b) => String(a.inn).localeCompare(String(b.inn)));
        R.push(`<div class="ro-row ro-nu"><span class="ro-st"></span><span><b>${sid.length ? "Stimplaður út" : "Ekki stimplaður inn"}</b><small>Stimpilklukka · ${sid.length ? "í dag " + E(sid.map(x => HM(x.inn) + "–" + HM(x.ut)).join(", ")) + " · " + E(HMs(alls)) : "grunnur launa"}</small></span>
          <span class="ro-end ro-akt"><button type="button" class="ro-btn ro-p" data-act="vidv:inn">Stimpla inn</button></span></div>`);
      }
    }
    if (tr(() => ON("timar"), true)) {
      const k = tr(() => klukka(), null);
      if (k) {
        const p = tr(() => findProj(k.pid), null), u = k.sid ? tr(() => findSub(k.sid)?.u, null) : null, h = (Date.now() - new Date(k.start)) / 36e5;
        R.push(`<div class="ro-row ro-nu"><span class="ro-st ${h > 12 ? "ro-bad" : "ro-half"}"></span><span><b>${E(p?.stutt || p?.nafn || "Verkefni")}${u ? " · " + E(tr(() => subName(u), "")) : ""}</b><small>Klukka á verkefni · frá kl. ${E(HM(k.start))}${k.desc ? " · " + E(k.desc) : ""}</small></span>
          <span class="ro-end ro-akt"><span class="ro-kt" data-start="${E(k.start)}">${E(HMs(h))}</span><button type="button" class="ro-btn" data-act="kedit" title="Breyta upphafstíma, verkefni eða lýsingu">${h > 12 ? "Leiðrétta" : "Breyta"}</button><button type="button" class="ro-btn ro-p" data-act="kstop">Stoppa og skrá</button><button type="button" class="ro-btn ro-t" data-act="kcancel" aria-label="Hætta við klukku">Hætta við</button></span></div>`);
      } else if (!(o0?.idag && vidveraOn())) {
        R.push(`<div class="ro-row ro-nu"><span class="ro-st"></span><span><b>Klukka á verkefni</b><small>Tímataka sem skráist á verkefni</small></span>
          <span class="ro-end ro-akt"><button type="button" class="ro-btn" data-ro-t="klukka">Byrja</button></span></div>`);
      }
    }
    if (o0?.linur) return R.join("");   // ro-timar-ny.js: línurnar einar, í spjaldinu Núna
    return R.length ? `<div class="ro-gh"><span>Núna</span></div><div class="ro-grp">${R.join("")}</div>` : "";
  }

  /* Fundur telst skráður ef færsla sama dags byrjar á sama tíma og fundurinn (borið saman í mínútum, svo „8:30“ og „08:30“ passi),
     eða lýsing hennar er titill fundarins eða inniheldur hann sem heil orð – en aðeins ef titillinn er fleiri en eitt orð,
     svo stuttur titill eins og „Fundur“ passi ekki við hvaða lýsingu sem er. */
  const min = v => { const m = String(v || "").match(/(?:T|^)(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  const lagt = v => String(v || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const skrad = (e, it) => {
    const fm = min(it.o?.date), em = min(e.fra);
    if (fm != null && em != null && fm === em) return true;
    const t = lagt(it.title), l = lagt(tr(() => cleanLys(e.lysing), e.lysing));
    if (!t || !l) return false; if (l === t) return true;
    if (t.split(" ").length < 2) return false;
    return (" " + l + " ").includes(" " + t + " ");
  };

  /* ---------- Vikan ---------- */
  function vikan() {
    const me = ME(), a = mondayOf(today); a.setDate(a.getDate() + 7 * st.wk);
    const days = [...Array(7)].map((_, i) => { const x = new Date(a); x.setDate(x.getDate() + i); return x; });
    const ents = faerslur().filter(e => (e.starfsmadur || me) === me), cal = tr(() => calItems(), new Map()), tIso = iso(today);
    // Engar „Úr dagatali“-tillögur um helgar nema notandinn hafi sjálfur skráð helgartíma síðustu 4 vikur (eins og eldri skjárinn)
    const c28 = new Date(today); c28.setDate(c28.getDate() - 28);
    const helg = ents.some(e => { const x = d(e.date); return x && x >= c28 && [0, 6].includes(x.getDay()); });
    let wTot = 0, nSug = 0, idagH = 0;
    const dagar = days.map((x, i) => {
      const di = iso(x), es = ents.filter(e => e.date === di).sort((p, q) => String(p.fra || "").localeCompare(String(q.fra || ""))), tot = es.reduce((s, e) => s + (+e.timar || 0), 0); wTot += tot;
      const helgi = i > 4, framtid = di > tIso;
      const sug = (helgi && !helg ? [] : cal.get(di) || []).filter(it => it.t === "fund")
        .filter(it => !es.some(e => skrad(e, it)));
      // Yfirferð Tíma 14.12, atriði 4: aðeins fundir sem eru hafnir bjóða „Skrá“ og teljast í „bíða skráningar“.
      // Fundur sem er ekki hafinn (síðar í dag eða á komandi degi) sést daufur sem „á dagskrá“, án hnapps.
      const nu = new Date(), hafinn = it => di < tIso || (di === tIso && (!it.o?.date || !(new Date(it.o.date) > nu)));
      if (di <= tIso) nSug += sug.filter(hafinn).length;
      if (di === tIso) idagH = tot;
      if (helgi && !es.length && !sug.length) return "";
      if (framtid && !es.length && !sug.length) return "";
      // Skjáyfirferð 5.12 A9: færslur og „Úr dagatali“-tillögur í einni tímaröð (tillagan kl. 09:00 raðaðist áður neðst, á eftir 15:30)
      const rows = es.map(e => { const p = tr(() => findProj(e.verkefniId), null), tmp = tr(() => isTmp(e.id), true);
        return `<!--${rk(e.fra)}--><div class="ro-row" ${tmp ? "" : tapAttr("time", e.id)}><span class="ro-kl${e.live ? " ro-live" : ""}">${E(e.fra || "")}</span><span><b>${E(tr(() => cleanLys(e.lysing), e.lysing) || p?.stutt || p?.nafn || "Tími")}</b><small>${E(p ? p.nr + " " + (p.stutt || "") : "Án verkefnis")}${e.til && e.fra ? " · til " + E(e.til) : ""}${e.live ? " · klukka í gangi" : ""}</small></span><span class="ro-end">${H(e.timar)} klst.</span></div>`; });
      sug.forEach(it => { if (!hafinn(it)) { rows.push(`<!--${rk(it.o?.date ? HM(it.o.date) : "")}--><div class="ro-row ro-sug ro-sug-fram"><span class="ro-kl">${it.o?.date ? E(HM(it.o.date)) : ""}</span><span><b>${E(it.title || "Fundur")}</b><small>Úr dagatali · á dagskrá</small></span><span></span></div>`); return; }
        const pid = it.o?.projectId || "", h = it.o?.end && it.o?.date ? Math.max(.5, Math.round((new Date(it.o.end) - new Date(it.o.date)) / 18e5) / 2) : 1;
        rows.push(`<!--${rk(it.o?.date ? HM(it.o.date) : "")}--><div class="ro-row ro-sug"><span class="ro-kl">${it.o?.date ? E(HM(it.o.date)) : ""}</span><span><b>${E(it.title || "Fundur")}</b><small>Úr dagatali · ekki skráð</small></span><span class="ro-end ro-akt"><button type="button" class="ro-btn" data-ro-t="skra" data-d="${E(di)}" data-p="${E(pid)}" data-desc="${E(it.title || "")}"${it.o?.date && it.o?.end ? ` data-fra="${E(HM(it.o.date))}" data-til="${E(HM(it.o.end))}"` : ""} aria-label="Skrá ${H(h)} klst. – ${E(it.title || "Fundur")}">Skrá ${H(h)} klst.</button></span></div>`); });
      // Aðeins dagurinn í dag fær línuna „Skrá tíma“ í hópnum; aðrir dagar fá lítinn „+“ í fyrirsögn,
      // og liðinn dagur án færslna er ein létt lína (ekki tómur hópur)
      rows.sort((p, q) => p.slice(4, 9).localeCompare(q.slice(4, 9)));
      const idag = di === tIso, heiti = idag ? "Í dag" : DL[x.getDay()];
      if (idag) rows.push(`<button type="button" class="ro-row ro-add" data-ro-t="skra" data-d="${E(di)}"><span class="ro-kl ro-plus" aria-hidden="true"></span><span><b>Skrá tíma</b></span><span></span></button>`);
      const plus = !framtid && !idag ? `<button type="button" class="ro-btn ro-t ro-ghl" data-ro-t="skra" data-d="${E(di)}" aria-label="Skrá tíma – ${E(heiti)} ${E(dagur(x))}">+ Skrá</button>` : "";
      if (!rows.length) return `<div class="ro-gh ro-tomur"><span><b>${heiti}</b> · ${E(dagur(x))} · <span class="ro-af">ekkert skráð</span></span>${plus}</div>`;
      return `<div class="ro-gh"><span><b class="${idag ? "ro-idag" : ""}">${heiti}</b> · ${E(dagur(x))}${tot ? " · " + H(tot) + " klst." : ""}</span>${plus}</div><div class="ro-grp">${rows.join("")}</div>`;
    }).join("");
    // Tímabanki mánaðarins: skráð frá 1. degi mánaðar til dagsins í dag á móti vikumarkmiði á virka daga
    const m0 = new Date(today.getFullYear(), today.getMonth(), 1);
    const gert = ents.filter(e => { const x = d(e.date); return x && x >= m0 && x <= today; }).reduce((s, e) => s + (+e.timar || 0), 0);
    let vd = 0; for (let x = new Date(m0); x <= today; x.setDate(x.getDate() + 1)) if (x.getDay() % 6) vd++;
    const skylda = markmid() / 5 * vd, bank = gert - skylda;   // „Eftir“ fór (Yfirferð 8.12, atriði 5): endurtók Vikuna
    const stats = `<div class="ro-stats ro-2"><div class="ro-stat"><small>Vikan</small><b>${H(wTot)} <span class="ro-af">af ${H(markmid())} klst.</span></b><span class="ro-bar" aria-hidden="true"><i style="width:${Math.min(100, wTot / markmid() * 100)}%"></i></span></div>
      <div class="ro-stat"><small>${E(MNL[today.getMonth()][0].toUpperCase() + MNL[today.getMonth()].slice(1))} til dagsins</small><b>${H(gert)} <span class="ro-af">af ${H(skylda)} klst.</span></b><span class="ro-af">${Math.abs(bank) < .05 ? "á áætlun" : H(Math.abs(bank)) + " klst. " + (bank > 0 ? "umfram" : "undir")} miðað við ${H(markmid())} klst. viku</span></div></div>`;
    return { a, days, stats, wTot, gert, skylda, bank, nSug, idagH, dagar: dagar || `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>Ekkert skráð</b>Tímar sem þú skráir birtast hér, flokkaðir eftir dögum.</div></div>` };
  }

  /* ---------- Flipar Tíma: fimm í þrjá (Yfirferð 8.12, atriði 14) ----------
     Efst: Vikan mín · Viðvera (þar sem hún er á) · Skýrslur. Færslur og Yfirlit tíma eru undirsýn í Skýrslum (Skýrslur · Færslur · Yfirlit),
     svo ekkert hverfur. Á við flipa Vikunnar (hér) og hausflipa eldri skjáanna (hausflipar.js › .hdtabs), aðeins í Ró. */
  const SKYR = ["tskyr", "tfaer", "timyf"];
  const flipar3 = () => { const sec = tr(() => secOf("timar"), null), vis = sec ? sec.tabs.filter(t => !t[2]) : [], has = k => vis.some(t => t[0] === k);
    return [["timar", "Vikan mín"], ["vidvera", "Viðvera"], [SKYR.find(has) || "tskyr", "Skýrslur"]].filter(([k]) => has(k)); };
  const undir3 = () => { const sec = tr(() => secOf("timar"), null), vis = sec ? sec.tabs.filter(t => !t[2]) : [];
    return [["tskyr", "Skýrslur"], ["tfaer", "Færslur"], ["timyf", "Yfirlit tíma"]].filter(([k]) => vis.some(t => t[0] === k)); };
  const virkur = (k, t) => k === t || (SKYR.includes(k) && SKYR.includes(t));
  function lagaFlipa() {
    if (!document.documentElement.classList.contains("ro")) return;
    let t = ""; try { t = tab; } catch (e) { return; }
    if (t !== "timar" && t !== "vidvera" && !SKYR.includes(t)) return;
    const v = document.getElementById("view"); if (!v || v.querySelector(".ny-tm")) return;   // nýja útlitið hefur sína flipa
    const hd = v.querySelector(".hdtabs:not([data-ro-t3])");
    if (hd) { hd.dataset.roT3 = "1"; hd.innerHTML = flipar3().map(([k, l]) => `<button type="button" role="tab" data-act="tab:${E(k === "tskyr" || !SKYR.includes(k) ? k : "tskyr")}" aria-selected="${virkur(k, t)}">${E(l)}</button>`).join(""); }
    if (SKYR.includes(t) && !v.querySelector(".ro-tundir")) {
      const U = undir3(); if (U.length < 2) return;
      const at = v.querySelector(".hdtabs")?.closest(".phrow, .hdrow, .uhead, .phead") || v.querySelector(".uhead, .phead");
      const html = `<div class="ro-seg ro-tundir" role="tablist" aria-label="Skýrslur">${U.map(([k, l]) => `<button type="button" role="tab" data-act="tab:${E(k)}" aria-pressed="${k === t}" aria-selected="${k === t}">${E(l)}</button>`).join("")}</div>`;
      at ? at.insertAdjacentHTML("afterend", html) : v.insertAdjacentHTML("afterbegin", html);
    }
  }
  { let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; try { lagaFlipa(); } catch (e) {} }); }).observe(document.documentElement, { childList: true, subtree: true }); }

  /* ---------- N3: borði í stað talnakortanna (Yfirferð 8.12, atriði 13) ----------
     Vika og dagsetningar, ein lína (stimpilklukka og fundir úr dagatali sem bíða skráningar) og tölurnar Vikan, Í dag og mánuðurinn til dagsins. */
  function bordi(v) {
    const mn = MNL[today.getMonth()], Mn = mn[0].toUpperCase() + mn.slice(1), wk0 = st.wk === 0;
    let stp = "";
    if (vidveraOn()) { const mine = (tr(() => S.vidvera, null) || []).filter(x => x.eigandi === meEm()), o = mine.find(x => !x.ut); stp = o ? "Inni síðan kl. " + HM(o.inn) : "Ekki stimplaður inn"; }
    const lina = [wk0 ? stp : "", v.nSug ? `${v.nSug} ${v.nSug === 1 ? "fundur" : "fundir"} úr dagatali ${v.nSug === 1 ? "bíður" : "bíða"} skráningar` : ""].filter(Boolean).join(" · ") || (wk0 ? "Allt skráð" : "");
    const T = [["Vikan", H(v.wTot), `af ${H(markmid())} klst.`], ...(wk0 ? [["Í dag", H(v.idagH), "klst."]] : []), [`${Mn} til dagsins`, H(v.gert), `af ${H(v.skylda)} klst.`]];
    return `<div class="n3-hero ro-thero"><div class="n3-hx"><div class="n3-dt">Tímar · ${E(dagur(v.days[0]))} – ${E(dagur(v.days[6]))}</div><div class="n3-kv" role="heading" aria-level="1">Vika ${vikuNr(v.a)}</div>${lina ? `<div class="n3-ln">${E(lina)}</div>` : ""}</div>
      <div class="n3-tolur">${T.map(([l, n, u]) => `<div class="n3-tala"><small>${E(l)}</small><b>${E(n)} <span class="n3-ein">${E(u)}</span></b></div>`).join("")}</div></div>`;
  }

  /* ---------- Skjárinn ---------- */
  function timar() {
    const v = vikan(), sec = tr(() => secOf("timar"), null), vis = sec ? sec.tabs.filter(t => !t[2]) : [];
    const n3 = document.documentElement.classList.contains("n3"), F = flipar3();
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    const seg = F.length > 1 ? `<div class="ro-seg ro-flipar" role="tablist" aria-label="Tímar">${F.map(([k, l]) => `<button type="button" role="tab" data-act="tab:${E(k)}" aria-pressed="${k === "timar"}" aria-selected="${k === "timar"}">${E(l)}</button>`).join("")}</div>` : "";
    const nav = `<span class="ro-nav-wk"><button type="button" class="ro-btn" data-ro-t="wk:-1" aria-label="Fyrri vika">${IC_V}</button>${st.wk ? `<button type="button" class="ro-btn" data-ro-t="wk:0">Þessi vika</button>` : ""}<button type="button" class="ro-btn" data-ro-t="wk:1" aria-label="Næsta vika">${IC_H}</button></span>`;
    const afrita = tr(() => MCP, null) && window.UI1V ? `<button type="button" class="ro-btn ro-t" data-act="u1cpw:${E(iso(v.a))}">Afrita síðustu viku</button>` : "";
    return `<div class="ro-skjar ro-timar">
      <div class="ro-head${n3 ? " n3-hd" : ""}">${n3 ? '<span style="flex:1"></span>' : '<div class="ro-title" role="heading" aria-level="1">Tímar</div>'}${bell}<button type="button" class="ro-btn ro-p" data-ro-t="skra">+ Skrá tíma</button></div>
      ${n3 ? bordi(v) : ""}
      ${seg}
      <div class="ro-tvidd"><div class="ro-tv1">${nuna()}
      ${n3 ? `<div class="ro-head ro-wkhead ro-wkhead3">${afrita}<span style="flex:1"></span>${nav}</div>`
        : `<div class="ro-head ro-wkhead"><div><div class="ro-h2" role="heading" aria-level="2">Vika ${vikuNr(v.a)}</div><div class="ro-sub2">${E(dagur(v.days[0]))} – ${E(dagur(v.days[6]))}</div></div>${afrita}${nav}</div>
      ${v.stats}`}</div>
      <div class="ro-tv2">${v.dagar}</div></div>
    </div>`;
  }
  window.roSkjair = Object.assign(window.roSkjair || {}, { timar });
  window.roNuna = nuna;   // sami hópur efst á Í dag (ro-idag.js)
  // Nýja Vikan mín (ro-timar-ny.js) notar sama ástand (vikuval) og sömu reglur
  window.roTimarApi = { st, skrad, flipar3, markmid, vidveraOn, vikuNr, HM, meEm, nuna };

  /* ---------- Smellir ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest?.("[data-ro-t]"); if (!b || !document.documentElement.classList.contains("ro")) return;
    e.preventDefault(); const k = b.dataset.roT;
    if (k.startsWith("wk:")) { const n = +k.slice(3); st.wk = n ? st.wk + n : 0; render(); return; }
    if (k === "klukka") { kind = "tima"; PREFILL = { timer: true }; openSheet(); return; }
    if (k === "skra") { kind = "tima"; const D = b.dataset; PREFILL = D.d ? { date: D.d, ...(D.p ? { pid: D.p } : {}), ...(D.desc ? { desc: D.desc } : {}), ...(D.fra && D.til ? { fra: D.fra, til: D.til } : {}) } : null; openSheet(); }
  });
  // Klukkan á línunni telur án þess að teikna skjáinn aftur (app-grunnur.js teiknar allt á mínútu fresti).
  // Teljarinn fer af stað þegar klukka sést í Ró (ro.js kallar á roTikk() eftir teikningu) og stöðvast þegar engin er á skjánum.
  let tId = 0;
  const tikk = () => {
    const els = document.documentElement.classList.contains("ro") ? document.querySelectorAll(".ro-kt[data-start]") : [];
    if (!els.length) { if (tId) { clearInterval(tId); tId = 0; } return; }
    els.forEach(el => { el.textContent = HMs((Date.now() - new Date(el.dataset.start)) / 36e5); });
    if (!tId) tId = setInterval(tikk, 15000);
  };
  window.roTikk = tikk;
})();
