/* Fjölval í listum (2.71.0): haka við tilboð, pantanir, verkefni eða viðskiptavini og breyta stöðu eða eyða mörgum í einu.
   Gátreitur birtist vinstra megin í röðinni (við bendil, alltaf þegar eitthvað er valið), „velja allt“ í dálkahausnum.
   Aðgerðastika efst í listanum: N valin · Breyta stöðu · Eyða · Hætta. Aðeins í tölvu (breiðir listar). */
(() => {
  const TABS = { tb: ["ltilbod", "tbl", "tbs", "tbt", "pantanir", "pnl", "pns", "pnt"], verk: ["verk", "lverk", "sverk", "tverk"], vsk: ["vsk", "vskl", "vsks", "vskt"], vr: ["lvorur", "svorur", "vvinna"], rk: ["trk"] };   // 2.113.2: þjónustuliðir og reikningar líka   // vr (2.95.1): vörulisti – eyða mörgum í einu
  const kindOf = t => Object.keys(TABS).find(k => TABS[k].includes(t)) || null;
  let SEL = new Set(), selTab = "", last = null;
  const E = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const curTab = () => { try { return tab; } catch (e) { return ""; } };
  const canEd = () => { try { return !!MCP; } catch (e) { return false; } };
  const rows = () => { const k = kindOf(curTab()), pre = { rk: /^reikn:/, vr: /^vara:/ }[k];   // 2.113.2: aðeins raðir sem eiga við (t.d. ekki óreikningsfærð verkefni í Reikningum)
    return [...document.querySelectorAll("#view .splist .urow[data-open], #view .uwl .urow[data-open], #view .ro-skjar .ro-row[data-open]")].filter(r => !pre || pre.test(r.getAttribute("data-open") || "")); };
  const idOf = r => { const o = r.getAttribute("data-open") || ""; return o.slice(o.indexOf(":") + 1); };
  const isPant = () => /^(pantanir|pn[lst])$/.test(curTab());
  const findT = id => (window.salaAPI ? [...salaAPI.TB(), ...salaAPI.PN()] : []).find(x => String(x.id) === String(id));
  const TR = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  const CK = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

  function statuses(k) {
    if (k === "verk") return (typeof STVAL === "function" ? STVAL() : []).map(x => x.n);
    if (k === "tb") return isPant() ? ["Ný", "Staðfest", "Lokið"] : ["Drög", "Sent", "Hafnað"];   // samþykki og afhending/skil fara í gegnum sína glugga
    return [];
  }
  function deco() {
    const t = curTab(), k = kindOf(t); if (t !== selTab) { SEL.clear(); selTab = t; last = null; }
    const ro = document.querySelector("#view .ro-skjar");   // Ró (4.12.2026): Ró-listinn, líka þegar atriði er opið
    const list = ro || document.querySelector("#view .splist") || document.querySelector("#view .uwl"); if (!k || !list || !canEd()) return;
    // Aðeins í tölvu: í síma ruglaði gátreiturinn röð dálka (heiti hvarf úr listum pantana og tilboða)
    if (!matchMedia("(min-width:1024px)").matches) { document.querySelectorAll("#view .fvck, #view .fvtr, #view .fvbar").forEach(x => x.remove()); document.querySelector("#view .ro-fvl")?.classList.remove("ro-fvl"); SEL.clear(); document.querySelector("#view")?.classList.remove("fvon"); return; }
    const delOk = k === "tb" || typeof can !== "function" || can("eyda");
    const rs = rows(); const ids = new Set(rs.map(idOf)); [...SEL].forEach(id => { if (!ids.has(id)) SEL.delete(id); });
    rs.forEach(r => { if (!r.querySelector(":scope > .fvck")) r.insertAdjacentHTML("afterbegin", `<span class="fvck" role="checkbox" tabindex="-1" aria-label="Velja">${CK}</span>`);
      if (delOk && !r.querySelector(":scope > .fvtr")) r.insertAdjacentHTML("beforeend", `<span class="fvtr" role="button" tabindex="-1" title="Eyða" aria-label="Eyða">${TR}</span>`);
      const on = SEL.has(idOf(r)); r.classList.toggle("fvsel", on); r.querySelector(".fvck").setAttribute("aria-checked", on); });
    if (ro) ro.classList.add("ro-fvl");   // pláss fyrir gátreitinn vinstra megin (ro.css)
    const hd = ro ? ro.querySelector(".ro-pnh") : list.querySelector(".ucols");   // Ró: „velja allt“ í dálkahausnum (breiða taflan), eins og í eldra útliti
    if (ro && hd) hd.removeAttribute("aria-hidden");   // hausinn geymir nú gátreit sem þarf að ná til
    if (hd && !rs.length) hd.querySelector(".fvck")?.remove();   // engar línur sem má velja (t.d. aðeins óreikningsfært í Reikningum): enginn „velja allt“
    if (hd && rs.length && !hd.querySelector(".fvck")) hd.insertAdjacentHTML("afterbegin", `<span class="fvck fvall" role="checkbox" tabindex="0" aria-label="Velja allt">${CK}</span>`);
    const all = hd?.querySelector(".fvall"); if (all) { const n = rs.filter(r => SEL.has(idOf(r))).length; all.setAttribute("aria-checked", n && n === rs.length ? "true" : n ? "mixed" : "false"); }
    document.querySelector("#view")?.classList.toggle("fvon", SEL.size > 0);
    bar(k);
  }
  function bar(k) {
    const roh = document.querySelector("#view .ro-skjar > .ro-head");   // Ró: stikan undir hausnum, með „Velja allt“ (Ró-töflur hafa engan dálkahaus með gátreit)
    const host = roh || document.querySelector("#view .splist .phead") || document.querySelector("#view .phead"); let b = document.querySelector("#view .fvbar");
    if (!SEL.size) { b?.remove(); return; } if (!host) return;
    const st = statuses(k), del = k === "tb" || typeof can !== "function" || can("eyda");
    const all = roh ? `<button type="button" class="btn fvall2">${rows().every(r => SEL.has(idOf(r))) ? "Afvelja allt" : "Velja allt"}</button>` : "";
    const html = `<span class="fvn">${SEL.size} ${SEL.size === 1 ? "valið" : "valin"}</span>${all}${st.length ? `<label class="fvst"><select aria-label="Breyta stöðu"><option value="">Breyta stöðu…</option>${st.map(s => `<option>${E(s)}</option>`).join("")}</select></label>` : ""}${del ? `<button type="button" class="btn fvdel">Eyða</button>` : ""}<button type="button" class="btn fvx">Hætta</button>`;
    if (!b) { host.insertAdjacentHTML(roh ? "afterend" : "beforeend", `<div class="fvbar" role="toolbar" aria-label="Aðgerðir á valin atriði">${html}</div>`); b = document.querySelector("#view .fvbar"); b.dataset.n = String(SEL.size) + k + all; }
    else if (b.dataset.n !== String(SEL.size) + k + all) b.innerHTML = html;
    b.dataset.n = String(SEL.size) + k + all;
  }
  // Ró-lína: heiti (fyrsta b utan hægri dálks) með númeri á undan (.ro-pnnr í töflu, fremst í undirtexta í mjóa listanum), t.d. „P-0901 Hljóðnemi fyrir afmæli“
  function roNafn(r) {
    const b = [...r.querySelectorAll("b")].find(x => !x.closest(".ro-end, .fvbar")); const h = (b?.textContent || "").trim();
    const isNr = x => /^[A-ZÁÐÉÍÓÚÝÞÆÖ]{0,3}-?\d[\d-]*$/.test(x);   // „–“ (ekkert númer) og annar texti telst ekki númer
    let nr = (r.querySelector(".ro-pnnr")?.textContent || "").trim();
    if (!isNr(nr) && b) nr = (b.parentElement?.querySelector("small")?.textContent || "").split(" · ")[0].trim();
    if (!isNr(nr) || h.includes(nr)) nr = "";   // sleppa tómu og tvíteknu (heitið getur sjálft verið númerið)
    return [nr, h].filter(Boolean).join(" ");
  }
  const nafnOf = r => (r.classList.contains("ro-row") ? roNafn(r) : (r.querySelector(".t")?.childNodes[0]?.textContent || r.querySelector(".t")?.textContent || "")).trim();
  const pause = ms => new Promise(r => setTimeout(r, ms));
  async function setStatus(k, st) {
    const ids = [...SEL]; if (!ids.length || !st) return;
    if (k === "verk") { await saveSnapshot(s => { (s.verkefni || []).forEach(p => { if (ids.includes(String(p.id))) p.stada = st; }); }); }
    else for (const id of ids) { const T = findT(id); if (!T || T.stada === st) continue; doAct("tbst:" + id + ":" + st); await pause(220); }
    toast(`${ids.length} ${ids.length === 1 ? "atriði" : "atriði"}: staða „${st}“`); SEL.clear(); render();
  }
  async function delAll(k, nafn) {
    const ids = [...SEL]; if (!ids.length) return; const n = ids.length;
    if (k === "rk") { if (!window.rkDelMany) return; const rs = (S?.reikningar || []).filter(x => ids.includes(String(x.id))); if (!rs.length) { SEL.clear(); deco(); return; }
      if (!await atrJa(rs.length === 1 ? `Eyða reikningi nr. ${rs[0].nr}?\n\nTímar, kostnaður og pantanir á honum verða aftur óreikningsfærð.` : `Eyða ${rs.length} reikningum?\n\nTímar, kostnaður og pantanir á þeim verða aftur óreikningsfærð.`)) { if (nafn) { SEL.clear(); deco(); } return; }
      try { await rkDelMany(rs.map(r => r.id)); SEL.clear(); try { if (DETAIL && ids.includes(String(DETAIL).split(":")[1])) DETAIL = null; } catch (e) {} render(); toast(`${rs.length} ${rs.length === 1 ? "reikningi" : "reikningum"} eytt`); } catch (e) { toast(window.errText ? errText(e) : String(e)); }
      return; }
    if (k === "vr") { if (!await atrJa(nafn ? `Eyða „${nafn}“ úr vörulistanum?\n\nTilboð og pantanir sem nota hana halda sínum línum.` : `Eyða ${n} ${n === 1 ? "vöru" : "vörum"} úr vörulistanum?\n\nTilboð og pantanir sem nota þær halda sínum línum.`)) { if (nafn) { SEL.clear(); deco(); } return; }
      const before = structuredClone(S);
      try { await saveSnapshot(s => { s.vorur = (s.vorur || []).filter(x => !ids.includes(String(x.id))); }); SEL.clear(); try { if (DETAIL && ids.includes(String(DETAIL).split(":")[1])) DETAIL = null; } catch (e) {} render();
        toast(`${n} eytt`, () => saveSnapshot(s => { Object.keys(s).forEach(q => delete s[q]); Object.assign(s, structuredClone(before)); }).then(() => toast("Hætt við að eyða"))); } catch (e) { toast(window.errText ? errText(e) : String(e)); }
      return; }
    const what = k === "verk" ? (n === 1 ? "verkefni" : "verkefnum") : k === "vsk" ? (n === 1 ? "viðskiptavini" : "viðskiptavinum") : isPant() ? (n === 1 ? "pöntun" : "pöntunum") : (n === 1 ? "tilboði" : "tilboðum");
    const extra = k === "verk" ? "\n\nTíma- og kostnaðarskráningar og undirverk verkefnanna eyðast líka. Fundir og skjöl haldast." : k === "vsk" ? "\n\nVerkefni sem tengjast þeim haldast en tengingin fellur niður." : "";
    if (!await atrJa(nafn ? `Eyða „${nafn}“?${extra}` : `Eyða ${n} ${what}?${extra}`)) { if (nafn) { SEL.clear(); deco(); } return; }
    const before = structuredClone(S), has = x => ids.includes(String(x.id));
    try {
      await saveSnapshot(s => {
        if (k === "tb") { s.tilbod = (s.tilbod || []).filter(x => !has(x)); if (s.pantanir) s.pantanir = s.pantanir.filter(x => !has(x)); }
        if (k === "vsk") { s.vidskiptavinir = (s.vidskiptavinir || []).filter(x => !has(x)); (s.verkefni || []).forEach(p => { if (ids.includes(String(p.vskId))) { p.vskId = null; p.vidskiptavinur = null; } if (ids.includes(String(p.vkId))) { p.vkId = null; p.verkkaupi = null; } }); }
        if (k === "verk") { const P = new Set(ids); s.verkefni = (s.verkefni || []).filter(x => !P.has(String(x.id)));
          const tm = s.timar = s.timar || {}, pr = e => P.has(String(e.verkefniId)), seen = new Set();
          [...new Set([...(tm.faerslur || []), ...(tm.nyjast || [])])].filter(pr).forEach(e => { if (seen.has(e.id)) return; seen.add(e.id); const t = +e.timar || 0;
            tm.samtals = Math.max(0, (tm.samtals || 0) - t); if (tm.timabil && typeof timabilOf === "function" && tPer(e) === tm.timabil) tm.timabilSamtals = Math.max(0, (tm.timabilSamtals || 0) - t); });
          if (tm.faerslur) tm.faerslur = tm.faerslur.filter(e => !pr(e)); if (tm.nyjast) tm.nyjast = tm.nyjast.filter(e => !pr(e));
          if (s.kostnadur) s.kostnadur = s.kostnadur.filter(x => !P.has(String(x.verkefniId)));
          (s.fundir || []).forEach(f => { if (P.has(String(f.projectId))) f.projectId = null; }); (s.skjol || []).forEach(x => { if (P.has(String(x.projectId))) x.projectId = null; }); }
      });
      SEL.clear(); try { if (DETAIL && ids.includes(String(DETAIL).split(":")[1])) DETAIL = null; } catch (e) {} render();
      toast(`${n} eytt`, () => saveSnapshot(s => { Object.keys(s).forEach(q => delete s[q]); Object.assign(s, structuredClone(before)); }).then(() => toast("Hætt við að eyða")));
    } catch (e) { toast(window.errText ? errText(e) : String(e)); }
  }
  window.addEventListener("click", e => {   // Ró (4.12.2026): window í stað document svo þetta keyri á undan utlit-i.js, sem lokar opna atriðinu við smell á línu þess
    const c = e.target.closest("#view .fvck"); if (c) { e.preventDefault(); e.stopPropagation();
      const rs = rows();
      if (c.classList.contains("fvall")) { const allOn = rs.length && rs.every(r => SEL.has(idOf(r))); rs.forEach(r => allOn ? SEL.delete(idOf(r)) : SEL.add(idOf(r))); }
      else { const r = c.closest(".urow, .ro-row"), id = idOf(r);
        if (e.shiftKey && last != null) { const a = rs.findIndex(x => idOf(x) === last), b = rs.indexOf(r); rs.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(x => SEL.add(idOf(x))); }
        else SEL.has(id) ? SEL.delete(id) : SEL.add(id); last = id; }
      deco(); return; }
    const k = kindOf(curTab());
    const tr = e.target.closest("#view .fvtr"); if (tr) { e.preventDefault(); e.stopPropagation(); const r = tr.closest(".urow, .ro-row"); SEL.clear(); SEL.add(idOf(r));
      delAll(k, nafnOf(r) || null); return; }
    if (e.target.closest("#view .fvbar .fvx")) { SEL.clear(); deco(); return; }
    if (e.target.closest("#view .fvbar .fvall2")) { const rs = rows(), allOn = rs.every(r => SEL.has(idOf(r))); rs.forEach(r => allOn ? SEL.delete(idOf(r)) : SEL.add(idOf(r))); deco(); return; }
    if (e.target.closest("#view .fvbar .fvdel")) { const one = SEL.size === 1 ? rows().find(r => SEL.has(idOf(r))) : null; delAll(k, (one && nafnOf(one)) || undefined); return; }   // eitt valið: nafnið í staðfestingunni
    // Með eitthvað valið velur smellur á röð (í stað þess að opna)
    const r = e.target.closest("#view .splist .urow[data-open], #view .uwl .urow[data-open], #view .ro-skjar .ro-row[data-open]"); if (r && SEL.size && kindOf(curTab()) && !e.target.closest("a,button:not(.urow),select,input")) { e.preventDefault(); e.stopPropagation(); const id = idOf(r); SEL.has(id) ? SEL.delete(id) : SEL.add(id); last = id; deco(); }
  }, true);
  document.addEventListener("change", e => { const s = e.target.closest("#view .fvbar select"); if (!s || !s.value) return; setStatus(kindOf(curTab()), s.value); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && SEL.size && !document.querySelector(".dpop")) { SEL.clear(); deco(); } });
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; try { deco(); } catch (e) {} }); }).observe(document.getElementById("view") || document.body, { childList: true, subtree: true });
})();
