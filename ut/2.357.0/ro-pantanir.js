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
  /* N3 (Yfirferð 8.12, atriði 8): staðan sem lítið merki í stað hrings – Ný (gulbrúnt), Staðfest/Afhent/Lokið (grátt),
     Úti (indigó, „· skil í dag“ þegar svo er), Seint/Ekki afhent (rautt). Hringirnir fara (þriðja litakerfið). */
  const N3 = () => document.documentElement.classList.contains("n3");
  const merkiTonn = it => seint(it) || yfir(it) ? "ro-pnbg-r" : it.stada === "Ný" ? "ro-pnbg-n" : it.stada === "Afhent" && it.skil ? "ro-pnbg-u" : "";
  const merkiTxt = it => { const t = stTxt(it); return t === "Úti" && dagar(it.til || it.fra) === 0 ? "Úti · skil í dag" : t; };
  const merki = it => `<span class="ro-pnbg ${merkiTonn(it)}">${E(merkiTxt(it))}</span>`;
  // Dagurinn sem skiptir máli núna: skil þegar pöntunin er úti, annars afhending
  const lykill = it => it.stada === "Afhent" && it.skil ? it.til || it.fra : it.fra;

  function flokka(xs, f) {
    if (f === "lokid" || f === "afp") {   // lokið og afpantað: eftir mánuði, nýjast fyrst
      const m = new Map(); [...xs].sort((a, b) => String(b.til || b.fra || "").localeCompare(String(a.til || a.fra || ""))).forEach(it => { const x = dd(it.til || it.fra), k = x ? MNL[x.getMonth()] + " " + x.getFullYear() : "Án dagsetningar"; if (!m.has(k)) m.set(k, []); m.get(k).push(it); });
      return [...m];
    }
    const G = [["Seint", []], ["Ekki afhent", []], ["Í dag", []], ["Á morgun", []], ["Næstu 7 dagar", []], ["Síðar", []], ["Án dagsetningar", []], ["Afhent", []], ["Lokið", []], ["Afpantaðar", []]];
    const g = k => G.find(x => x[0] === k)[1];
    xs.forEach(it => { if (["Skilað", "Lokið"].includes(it.stada)) return g("Lokið").push(it);
      if (it.stada === "Afpöntuð") return g("Afpantaðar").push(it);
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
    if (N3()) {   // N3: ekkert tákn vinstra megin; hægra megin merki (þegar staðan skiptir máli) og dagurinn
      const m = merkiTonn(it) || afhent(it) || it.stada === "Afpöntuð" ? merki(it) : "", dg = seint(it) || yfir(it) || afhent(it) || / · skil í dag$/.test(merkiTxt(it)) ? "" : dagTxt(it);
      return `<div class="ro-row ro-pnr ro-pnr3" ${it.at}${rond(it)}><span><b>${E(titill(it))}</b><small>${E(undir(it))}</small></span>
      <span class="ro-end ro-pnv">${m}${dg ? `<span class="ro-pnhs">${E(dg)}</span>` : ""}${!m && !dg ? merki(it) : ""}</span></div>`;
    }
    return `<div class="ro-row ro-pnr" ${it.at}${rond(it)}><span class="ro-st ${hringur(it)}" title="${E(stTxt(it))}"></span>
      <span><b>${E(titill(it))}</b><small>${E(undir(it))}</small></span>
      <span class="ro-end ro-pnv"><span class="ro-pnhs${tonn(it)}">${E(haegri(it))}</span></span></div>`;
  }
  const dalkar = (vk, sf) => (N3() ? "" : "18px ") + "64px minmax(0,1fr)" + (vk ? " 84px" : "") + " 108px 108px" + (sf ? " 120px" : "") + " 128px " + (N3() ? "132px" : "96px");
  function toflurod(it, vk, sf) {
    const c = (x, cl = "") => `<span class="${cl}">${x}</span>`, dagur = (s, tone) => s ? `<span class="ro-pnd${tone}">${E(stutt(s))}</span>` : `<span class="ro-pnno">–</span>`;
    return `<div class="ro-row ro-pnr ro-pnt" ${it.at}${rond(it)}>${N3() ? "" : `<span class="ro-st ${hringur(it)}"></span>`}${c(E(it.nr), "ro-pnnr")}
      <span><b>${E(titill(it))}</b><small>${E([it.heiti ? it.who : "", it.linur ? it.linur + (it.linur === 1 ? " lína" : " línur") : ""].filter(Boolean).join(" · "))}</small></span>
      ${vk ? c(it.verk ? E(it.verk) : "–", it.verk ? "ro-pnm" : "ro-pnno") : ""}${dagur(it.fra, yfir(it) ? " ro-late" : "")}${dagur(it.til, seint(it) ? " ro-late" : "")}
      ${sf ? c(it.sf ? E(it.sf) : "–", it.sf ? "ro-pnm" : "ro-pnno") : ""}${c(E(it.upph || "–"), "ro-pnkr")}${N3() ? c(merki(it), "ro-pns") : c(E(stTxt(it)), "ro-pns" + tonn(it))}</div>`;
  }

  /* ---------- N3: borði með lykiltölum (Yfirferð 8.12, atriði 7) ----------
     Ein lína um það sem þarf að gera og fjórar tölur. Smellur á tölu síar listann (Opnar, Í dag) eða opnar Reikninga › Pantanir án reiknings.
     Opið virði og Án reiknings aðeins hjá admin (fjármál). Sömu reglur og síurnar (ui1-skjair.js › pnList): opin = Ný + Staðfest + úti með skilum. */
  function bordi(D) {
    const api = window.salaAPI; if (!api) return "";
    const SVL = { pnl: ["leiga", "Leiga"], pns: ["sala", "Sala"], pnt: ["vinna", "Þjónusta"] }, sv = SVL[(() => { try { return tab; } catch (e) { return ""; } })()];
    const all = tr(() => api.PN(), []).filter(P => (!sv || (P.linur || []).some(l => l.teg === sv[0]) || (P.svid || []).includes(sv[1])) && (!window.rlMatch || rlMatch(P)));
    const ti = (() => { const n = today; return n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0"); })();
    const sk = P => !window.pnSkil || pnSkil(P), d10 = x => String(x || "").slice(0, 10);
    const opin = P => window.pnOpin ? pnOpin(P) : ["Ný", "Staðfest"].includes(P.stada) || (P.stada === "Afhent" && sk(P));
    const op = all.filter(opin), ny = all.filter(P => P.stada === "Ný").length;
    const ut = all.filter(P => ["Ný", "Staðfest"].includes(P.stada) && d10(P.fra) === ti).length, inn = all.filter(P => P.stada === "Afhent" && sk(P) && d10(P.til || P.fra) === ti).length;
    const sein = all.filter(P => P.stada === "Afhent" && sk(P) && d10(P.til || P.fra) < ti).length;
    const fj = tr(() => can("fjarmal"), false);
    const anR = fj ? tr(() => (window.rkOrders ? rkOrders() : []).length, null) : null;
    const virdi = fj ? op.reduce((a, P) => a + (tr(() => api.totals(P).net, 0) || 0), 0) : null;
    const kr = n => n >= 1e6 ? (Math.round(n / 1e5) / 10).toFixed(1).replace(".", ",") + " m.kr." : n >= 1e3 ? Math.round(n / 1e3).toLocaleString("de-DE") + " þ.kr." : Math.round(n).toLocaleString("de-DE") + " kr.";
    const lina = [sein ? `${sein} ${sein === 1 ? "skil komin" : "skil komin"} fram yfir` : "", ny ? `${ny} ${ny === 1 ? "ný bíður" : "nýjar bíða"} staðfestingar` : "",
      ut ? `${ut} ${ut === 1 ? "afhending" : "afhendingar"} í dag` : "", inn ? `${inn} skil í dag` : ""].filter(Boolean).join(" · ") || "Ekkert sem bíður í dag";
    const T = [["Opnar", String(op.length), "", 'data-act="u1vf:pn:opnar"'], ["Út / inn í dag", `${ut} / ${inn}`, "", 'data-act="u1vf:pn:idag"'],
      ...(anR != null ? [["Án reiknings", String(anR), "", 'data-ro-pnrk="1"']] : []), ...(virdi != null ? [["Opið virði", kr(virdi), "án VSK", 'data-act="u1vf:pn:opnar"']] : [])];
    return `<div class="n3-hero ro-pnhero"><div class="n3-hx"><div class="n3-dt">Sala${sv ? " · " + E(sv[1]) : ""}</div><div class="n3-kv" role="heading" aria-level="1">Pantanir</div><div class="n3-ln${sein ? " ro-pnln-r" : ""}">${E(lina)}</div></div>
      <div class="n3-tolur ro-pntolur">${T.map(([l, v, u, a]) => `<button type="button" class="n3-tala" ${a}><small>${E(l)}</small><b>${E(v)}${u ? ` <span class="n3-ein">${E(u)}</span>` : ""}</b></button>`).join("")}</div></div>`;
  }
  // Án reiknings: Reikningar með síunni „Pantanir án reiknings“
  document.addEventListener("click", e => { const b = e.target.closest?.("[data-ro-pnrk]"); if (!b) return; e.preventDefault(); tr(() => { doAct("u1vf:trk:pnr"); doAct("tab:trk"); }, 0); });

  /* ---------- N3: Dálkar eftir stöðu (Yfirferð 8.12, atriði 12 – Dagur vill vinna með þetta) ----------
     Sýn sem skipt er í (Listi · Dálkar · Yfirlit), ekki í stað listans: Ný · Staðfest · Úti. Opnar pantanir (sían Opnar), næsti dagur efst
     í hverjum dálki; seint og ekki afhent efst og rauð. Aðeins í tölvu – í síma er listinn flokkaður eftir dögum. */
  let SYN = (() => { try { return localStorage.getItem("ro-pnsyn") || "listi"; } catch (e) { return "listi"; } })();
  document.addEventListener("click", e => { const b = e.target.closest?.("[data-ro-pnsyn]"); if (!b) return; e.preventDefault();
    SYN = b.dataset.roPnsyn; try { localStorage.setItem("ro-pnsyn", SYN); } catch (er) {}
    const D = window.__roPN; tr(() => SYN === "dalkar" && D && D.f !== "opnar" ? doAct("u1vf:pn:opnar") : render(), 0); });
  function dalkaSyn(D) {
    const C = [["Ný", it => it.stada === "Ný", "bíða staðfestingar"], ["Staðfest", it => it.stada === "Staðfest", "tilbúnar til afhendingar"], ["Úti", it => it.stada === "Afhent" && it.skil, "bíða skila"]];
    const rod = it => { const s = seint(it) || yfir(it), dg = dagTxt(it);
      return `<div class="ro-pndk" ${it.at}${rond(it)}><span class="ro-pndk-h"><b>${E(it.nr)}</b>${s ? `<span class="ro-pnbg ro-pnbg-r">${E(stTxt(it))}</span>` : dg ? `<span class="ro-pndk-d">${E(dg)}</span>` : ""}</span>
        <span class="ro-pndk-t">${E(titill(it))}</span><small>${E([it.heiti ? it.who : "", it.upph].filter(Boolean).join(" · "))}</small></div>`; };
    const srt = L => L.sort((a, b) => ((seint(b) || yfir(b)) - (seint(a) || yfir(a))) || String(lykill(a) || "9").localeCompare(String(lykill(b) || "9")));
    return `<div class="ro-pndlk">${C.map(([h, f, u]) => { const L = srt(D.xs.filter(f));
      return `<section class="ro-pndc" aria-label="${E(h)}"><div class="ro-pndc-h"><b>${E(h)}</b> <span>${L.length}</span><small>${E(u)}</small></div>${L.map(rod).join("") || `<div class="ro-pndc-0">Ekkert</div>`}</section>`; }).join("")}</div>`;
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
    const n3 = N3(), W0 = !!D.wide, dk = n3 && W0 && SYN === "dalkar" && !D.sq;
    const seg = yf || (n3 && W0) ? `<div class="ro-seg ro-flipar" role="tablist" aria-label="Pantanir"><button type="button" role="tab" ${n3 && W0 ? 'data-ro-pnsyn="listi"' : `data-act="tab:${E(t)}"`} aria-pressed="${!dk}" aria-selected="${!dk}">Listi</button>${n3 && W0 ? `<button type="button" role="tab" data-ro-pnsyn="dalkar" aria-pressed="${dk}" aria-selected="${dk}">Dálkar</button>` : ""}${yf ? `<button type="button" role="tab" data-act="tab:pnyf" aria-pressed="false" aria-selected="false">Yfirlit</button>` : ""}</div>` : "";
    const svid = SVID.filter(([k]) => k === "pantanir" || tabs.some(x => x[0] === k));
    const svidSel = svid.length > 2 ? `<label class="ro-pnsvid"><span class="ro-sr">Svið</span><select onchange="doAct('tab:'+this.value)" aria-label="Svið">${svid.map(([k, l]) => `<option value="${k}"${k === t ? " selected" : ""}>${E(l)}</option>`).join("")}</select></label>` : "";
    const sia = `<div class="ro-chips" role="group" aria-label="Sía">${D.sia.map(([k, l, n]) => `<button type="button" class="ro-chip" data-act="u1vf:pn:${k}" aria-pressed="${k === D.f && !D.sq}">${E(l)}${n != null ? ` <span>${n}</span>` : ""}</button>`).join("")}</div>`;
    const W = !!D.wide, G = flokka(D.xs, D.sq ? "" : D.f);
    // Stofnandi sést alltaf í töflunni (Dagur 8.12: stofnandi er nær alltaf virkur notandi og þarf að sjást)
    const vk = W && D.xs.some(it => it.verk), sf = W;
    const haus = W && G.length ? `<div class="ro-pnh" style="--pn:${dalkar(vk, sf)}" aria-hidden="true">${n3 ? "" : "<span></span>"}<span>Nr.</span><span>Heiti</span>${vk ? "<span>Verkefni</span>" : ""}<span>Afhending</span><span>Skil</span>${sf ? "<span>Stofnandi</span>" : ""}<span class="ro-r">Upphæð án VSK</span><span class="ro-r">Staða</span></div>` : "";
    const listi = G.map(([h, L]) => `<div class="ro-gh"><span><b class="${h === "Seint" || h === "Ekki afhent" ? "ro-late" : h === "Í dag" ? "ro-idag" : ""}">${E(h)}</b> · ${L.length}</span></div>
      <div class="ro-grp${W ? " ro-tafla" : ""}" style="${W ? "--pn:" + dalkar(vk, sf) : ""}">${L.map(it => W ? toflurod(it, vk, sf) : simaRod(it)).join("")}</div>`).join("");
    const tomt = `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>${D.sq ? "Engin pöntun passar við leitina" : "Engar pantanir hér"}</b>${D.sq ? "" : "Skráðu pöntun eða veldu aðra síu."}${D.sq ? "" : `<button type="button" class="ro-btn ro-t" data-act="fabnew:pantanir">+ Pöntun</button>`}</div></div>`;
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    return `<div class="ro-skjar ro-pantanir">
      <div class="ro-head${n3 ? " n3-hd" : ""}">${n3 ? "" : `<div class="ro-title" role="heading" aria-level="1">Pantanir${t !== "pantanir" ? `<span class="ro-tsub"> · ${E(D.title)}</span>` : ""}</div>`}<span style="flex:1"></span>${bell}<button type="button" class="ro-btn ro-p" data-act="fabnew:pantanir" aria-label="Nýtt: Pöntun">+<span class="ro-hlb"> Pöntun</span></button></div>
      ${n3 ? tr(() => bordi(D), "") : ""}
      ${seg}
      ${dk ? `<div class="ro-pnbar">${svidSel}${tr(() => window.roRL.sel(), "")}</div>${dalkaSyn(D)}` : `<div class="ro-pnbar${n3 ? " ro-pnbar1" : ""}">${n3 ? sia.replace(/<\/div>$/, svidSel + tr(() => window.roRL.sel(), "") + "</div>") : sia + svidSel + tr(() => window.roRL.sel(), "")}</div>`}
      ${D.sq ? `<div class="ro-sub2 ro-pnleit">Leit í öllum stöðum · ${D.xs.length} ${D.xs.length === 1 ? "pöntun" : "pantanir"}</div>` : ""}
      ${dk ? "" : haus + (listi || tomt)}
    </div>`;
  }
  // Notað af ro-pantanir-ny.js (nýja útlitið): sama flokkun, staða, símalínur og dálkar – ein útfærsla
  window.roPantanirApi = { gogn, flokka, seint, yfir, merki, simaRod, stutt, dagar, lykill, titill, dalkaSyn, syn: () => SYN,
    setSyn: v => { SYN = v; try { localStorage.setItem("ro-pnsyn", v); } catch (e) {} } };
  window.roSkjair = Object.assign(window.roSkjair || {}, { pantanir, pnl: pantanir, pns: pantanir, pnt: pantanir });
})();
