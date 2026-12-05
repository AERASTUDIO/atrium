/* Ró – Pantanir (4.12.2026). Aðeins þegar Ró er virkt (ro.js › roVirkt()); ro.js kallar á window.roSkjair[tab]().
   Sömu gögn, síur, röð og áfangastaðir og eldri listinn: UI1V.pantanir/pnl/pns/pnt (ui1-skjair.js › pnList) reiknar
   og skilar window.__roPN (síur með fjölda, pantanir í sömu röð, tapAttr hverrar). Hér er aðeins teiknað:
   - sími: flokkaður listi (Seint · Ekki afhent · Í dag · Á morgun · Næstu 7 dagar · Síðar · Afhent), staða sem hringur, dagur hægra megin
     (engin upphæð í síma – eldri símalistinn sýndi hana ekki);
   - breiður listi (WIDE() í ui1-skjair.js, sama og eldri taflan): sama flokkun í töflu – Nr., Heiti, (Verkefni), Afhending, Skil, (Stofnandi), Upphæð, Staða;
   - svið (Leiga · Sala · Þjónusta) eru sía, ekki flipar (ákvörðun Dags 4.12.2026); flipar skjásins: Listi · Yfirlit.
   Pöntun opnast eins og áður (tapAttr „tb“). Engin ný gögn. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const rond = it => tr(() => window.roRL.rond(it.rl), "");
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DS = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const MNL = ["Janúar", "Febrúar", "Mars", "Apríl", "Maí", "Júní", "Júlí", "Ágúst", "September", "Október", "Nóvember", "Desember"];
  const SVID = [["pantanir", "Öll svið"], ["pnl", "Leiga"], ["pns", "Sala"], ["pnt", "Þjónusta"]];
  const dd = s => { const x = s ? new Date(s + "T12:00:00") : null; return x && !isNaN(x) ? x : null; };
  const dagar = s => { const x = dd(s); if (!x) return null; const t = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12); return Math.round((x - t) / 864e5); };
  const stutt = s => { const x = dd(s); if (!x) return ""; const n = dagar(s); return n === 0 ? "Í dag" : n === 1 ? "Á morgun" : n === -1 ? "Í gær" : DS[x.getDay()] + " " + x.getDate() + ". " + MN[x.getMonth()]; };

  // Staða: hringur (U3-litir aðeins fyrir stöðu) og texti
  // Sama regla og eldri listinn (ui1-skjair.js › seint): úti, með skilum, og skiladagur (eða afhending ef enginn skiladagur) liðinn
  const seint = it => it.stada === "Afhent" && it.skil && (it.til || it.fra) && dagar(it.til || it.fra) < 0;
  const afhent = it => it.stada === "Afhent" && !it.skil;   // afhent án skila (t.d. sala): ekkert eftir nema að ljúka
  const yfir = it => ["Ný", "Staðfest"].includes(it.stada) && it.fra && dagar(it.fra) < 0;   // afhending liðin en ekki afhent
  const hringur = it => seint(it) || yfir(it) ? "ro-bad" : it.stada === "Ný" ? "ro-wait" : it.stada === "Afhent" ? "ro-half" : ["Skilað", "Lokið"].includes(it.stada) ? "ro-done" : "";
  const stTxt = it => seint(it) ? "Seint" : yfir(it) ? "Ekki afhent" : it.stada === "Afhent" ? (it.skil ? "Úti" : "Afhent") : it.stada;
  // Dagurinn sem skiptir máli núna: skil þegar pöntunin er úti, annars afhending
  const lykill = it => it.stada === "Afhent" && it.skil ? it.til || it.fra : it.fra;

  function flokka(xs, f) {
    if (f === "lokid") {   // lokið: eftir mánuði, nýjast fyrst
      const m = new Map(); [...xs].sort((a, b) => String(b.til || b.fra || "").localeCompare(String(a.til || a.fra || ""))).forEach(it => { const x = dd(it.til || it.fra), k = x ? MNL[x.getMonth()] + " " + x.getFullYear() : "Án dagsetningar"; if (!m.has(k)) m.set(k, []); m.get(k).push(it); });
      return [...m];
    }
    const G = [["Seint", []], ["Ekki afhent", []], ["Í dag", []], ["Á morgun", []], ["Næstu 7 dagar", []], ["Síðar", []], ["Án dagsetningar", []], ["Afhent", []], ["Lokið", []]];
    const g = k => G.find(x => x[0] === k)[1];
    xs.forEach(it => { if (["Skilað", "Lokið"].includes(it.stada)) return g("Lokið").push(it);
      if (seint(it)) return g("Seint").push(it);   // sama og sían Seint
      if (yfir(it)) return g("Ekki afhent").push(it);   // Ný/Staðfest og afhendingardagur liðinn
      if (afhent(it)) return g("Afhent").push(it);
      const n = dagar(lykill(it)); g(n == null ? "Án dagsetningar" : n <= 0 ? "Í dag" : n === 1 ? "Á morgun" : n <= 7 ? "Næstu 7 dagar" : "Síðar").push(it); });
    G.forEach(([, L]) => L.sort((a, b) => String(lykill(a) || "9").localeCompare(String(lykill(b) || "9"))));
    return G.filter(([, L]) => L.length);
  }

  /* ---------- Raðir ---------- */
  const titill = it => it.heiti || (it.who ? it.who : "Pöntun");
  const undir = it => [it.nr, it.heiti ? it.who : "", it.linur ? it.linur + (it.linur === 1 ? " lína" : " línur") : ""].filter(Boolean).join(" · ");
  const dagTxt = it => { const ut = it.stada === "Afhent" && it.skil; const s = ut ? it.til : it.fra; return s ? (ut ? "Skil " : "") + stutt(s).replace(/^Í dag$|^Á morgun$|^Í gær$/, x => ut ? x.toLowerCase() : x) : ""; };
  const tonn = it => seint(it) || yfir(it) ? " ro-late" : it.stada === "Ný" ? " ro-wtxt" : "";

  // Hægra megin í síma: það sem þarf að vita – seint/ekki afhent, ný (bíður staðfestingar) eða næsti dagur
  const haegri = it => seint(it) || yfir(it) || afhent(it) ? stTxt(it) : it.stada === "Ný" ? ["Ný", dagTxt(it)].filter(Boolean).join(" · ") : dagTxt(it) || stTxt(it);
  function simaRod(it) {
    return `<div class="ro-row ro-pnr" ${it.at}${rond(it)}><span class="ro-st ${hringur(it)}" title="${E(stTxt(it))}"></span>
      <span><b>${E(titill(it))}</b><small>${E(undir(it))}</small></span>
      <span class="ro-end ro-pnv"><span class="ro-pnhs${tonn(it)}">${E(haegri(it))}</span></span></div>`;
  }
  const dalkar = (vk, sf) => "18px 64px minmax(0,1fr)" + (vk ? " 84px" : "") + " 108px 108px" + (sf ? " 120px" : "") + " 128px 96px";
  function toflurod(it, vk, sf) {
    const c = (x, cl = "") => `<span class="${cl}">${x}</span>`, dagur = (s, tone) => s ? `<span class="ro-pnd${tone}">${E(stutt(s))}</span>` : `<span class="ro-pnno">–</span>`;
    return `<div class="ro-row ro-pnr ro-pnt" ${it.at}${rond(it)}><span class="ro-st ${hringur(it)}"></span>${c(E(it.nr), "ro-pnnr")}
      <span><b>${E(titill(it))}</b><small>${E([it.heiti ? it.who : "", it.linur ? it.linur + (it.linur === 1 ? " lína" : " línur") : ""].filter(Boolean).join(" · "))}</small></span>
      ${vk ? c(it.verk ? E(it.verk) : "–", it.verk ? "ro-pnm" : "ro-pnno") : ""}${dagur(it.fra, yfir(it) ? " ro-late" : "")}${dagur(it.til, seint(it) ? " ro-late" : "")}
      ${sf ? c(it.sf ? E(it.sf) : "–", it.sf ? "ro-pnm" : "ro-pnno") : ""}${c(E(it.upph || "–"), "ro-pnkr")}${c(E(stTxt(it)), "ro-pns" + tonn(it))}</div>`;
  }

  /* ---------- Skjárinn ---------- */
  function gogn(t) {
    // Eldri listinn var teiknaður í #view í sömu teikningu og skilaði __roPN; annars (t.d. #view geymir þegar Ró-skjá) er hann reiknaður hér
    const v = document.getElementById("view"), D = window.__roPN;
    if (D && v && !v.querySelector(".ro-skjar")) return D;
    tr(() => window.UI1V?.[t]?.(), ""); return window.__roPN || null;
  }
  function pantanir() {
    let t = "pantanir"; try { t = tab; } catch (e) {}
    const D = gogn(t); if (!D) return "";
    const sec = tr(() => secOf("pantanir"), null), tabs = sec ? sec.tabs : [];
    const yf = tabs.some(x => x[0] === "pnyf");
    const seg = yf ? `<div class="ro-seg ro-flipar" role="tablist" aria-label="Pantanir"><button type="button" role="tab" data-act="tab:${E(t)}" aria-pressed="true" aria-selected="true">Listi</button><button type="button" role="tab" data-act="tab:pnyf" aria-pressed="false" aria-selected="false">Yfirlit</button></div>` : "";
    const svid = SVID.filter(([k]) => k === "pantanir" || tabs.some(x => x[0] === k));
    const svidSel = svid.length > 2 ? `<label class="ro-pnsvid"><span class="ro-sr">Svið</span><select onchange="doAct('tab:'+this.value)" aria-label="Svið">${svid.map(([k, l]) => `<option value="${k}"${k === t ? " selected" : ""}>${E(l)}</option>`).join("")}</select></label>` : "";
    const sia = `<div class="ro-chips" role="group" aria-label="Sía">${D.sia.map(([k, l, n]) => `<button type="button" class="ro-chip" data-act="u1vf:pn:${k}" aria-pressed="${k === D.f && !D.sq}">${E(l)}${n != null ? ` <span>${n}</span>` : ""}</button>`).join("")}</div>`;
    const W = !!D.wide, G = flokka(D.xs, D.sq ? "" : D.f);
    const vk = W && D.xs.some(it => it.verk), sf = W && D.xs.some(it => it.sf);
    const haus = W && G.length ? `<div class="ro-pnh" style="--pn:${dalkar(vk, sf)}" aria-hidden="true"><span></span><span>Nr.</span><span>Heiti</span>${vk ? "<span>Verkefni</span>" : ""}<span>Afhending</span><span>Skil</span>${sf ? "<span>Stofnandi</span>" : ""}<span class="ro-r">Upphæð án VSK</span><span class="ro-r">Staða</span></div>` : "";
    const listi = G.map(([h, L]) => `<div class="ro-gh"><span><b class="${h === "Seint" || h === "Ekki afhent" ? "ro-late" : h === "Í dag" ? "ro-idag" : ""}">${E(h)}</b> · ${L.length}</span></div>
      <div class="ro-grp${W ? " ro-tafla" : ""}" style="${W ? "--pn:" + dalkar(vk, sf) : ""}">${L.map(it => W ? toflurod(it, vk, sf) : simaRod(it)).join("")}</div>`).join("");
    const tomt = `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>${D.sq ? "Engin pöntun passar við leitina" : "Engar pantanir hér"}</b>${D.sq ? "" : "Skráðu pöntun eða veldu aðra síu."}${D.sq ? "" : `<button type="button" class="ro-btn ro-t" data-act="fabnew:pantanir">+ Pöntun</button>`}</div></div>`;
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    return `<div class="ro-skjar ro-pantanir">
      <div class="ro-head"><div class="ro-title" role="heading" aria-level="1">Pantanir${t !== "pantanir" ? `<span class="ro-tsub"> · ${E(D.title)}</span>` : ""}</div><span style="flex:1"></span>${bell}<button type="button" class="ro-btn ro-p" data-act="fabnew:pantanir" aria-label="Nýtt: Pöntun">+<span class="ro-hlb"> Pöntun</span></button></div>
      ${seg}
      <div class="ro-pnbar">${sia}${svidSel}${tr(() => window.roRL.sel(), "")}</div>
      ${D.sq ? `<div class="ro-sub2 ro-pnleit">Leit í öllum stöðum · ${D.xs.length} ${D.xs.length === 1 ? "pöntun" : "pantanir"}</div>` : ""}
      ${haus}${listi || tomt}
    </div>`;
  }
  window.roSkjair = Object.assign(window.roSkjair || {}, { pantanir, pnl: pantanir, pns: pantanir, pnt: pantanir });
})();
