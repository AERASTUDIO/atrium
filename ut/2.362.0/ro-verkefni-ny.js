/* Nýtt útlit – Verkefni og Undirverk (Yfirferð Verkefna 15.12.2026, atriði 1–8; Dagur: Já við öllum 30.12.2026).
   Tillaga: https://claude.ai/artifact/GeBEc8GH3BZZH8bVXx2RVt (skissa sk7.js). Aðeins þegar html hefur .n3; annars teikna ro-verkefni.js og ro-undirverk.js eins og áður.
   1 Ein flipalína í haus: Verkefni · Undirverk. Yfirlit verkefna fer (atriði 6): flipinn „verkyf“ (gamall tengill, vistaður flipi) opnar listann.
   2 Síur í spjaldi vinstra megin frá 1280 px, sama grind og í Pöntunum: leit, Staða, Svið (eða Verkflokkur), Starfsfólk. Undir því, í síma og með opið verkefni: röð ofan við listann.
   3 Innan hóps er raðað eftir skiladegi; „Án skiladags“, „Afhent“ og „Lokið“ eftir verknúmeri.
   4 „Þarf athygli“ (lykilspjald): í gangi og komið fram yfir skil, 80 % eða meira af áætluðum tímum, eða í bið með skil innan 7 daga. „Tímar á móti áætlun“ við hliðina.
     Spjöldin fylgja sviði, verkflokki, starfsmanni og „Mín“. Fólk er ekki sér spjald (telur verkefni, ekki tíma); fjöldinn er við nafnið í síunum.
   5 Taflan í einu spjaldi: staða sem merki, prósenta við tímana, svið undir heitinu.
   7 Fjölvalsstikan svífur neðst (fjolval.js, aðeins CSS í ro-nytt.css).  8 Opið verkefni: síur brotna í línur, aðalhnappur grafít (ro-nytt.css).
   Gögnin koma úr ui1-skjair.js › vlist (window.__roVK); sía og verkflokkur eru geymd þar (u1vf). Undirverk: sömu gögn og reglur og vUndir (app-grunnur.js).
   Engin ný gögn. Ný klasanöfn (athuguð við eldri kóða): ny-verk og ny-verk-*. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N3 = () => document.documentElement.classList.contains("n3");
  const SV = [["verk", "Öll svið"], ["lverk", "Leiga", "#5682BB"], ["sverk", "Sala", "#AB723C"], ["tverk", "Þjónusta", "#519160"]];   // litir: sömu og í Pöntunum
  const DS = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const BREITT = matchMedia("(min-width: 1280px)"), TOLVA = matchMedia("(min-width: 1024px)");
  BREITT.addEventListener?.("change", () => { if (document.querySelector("#view .ny-verk")) tr(() => render(), 0); });
  const flipi = () => tr(() => tab, "verk"), opid = () => !!tr(() => DETAIL, null), breytir = () => tr(() => !!MCP, false);
  const q0 = () => String(window.u1Q || "");
  const d10 = x => String(x || "").slice(0, 10);
  const dd = s => { const x = s ? new Date(d10(s) + "T12:00:00") : null; return x && !isNaN(x) ? x : null; };
  const dagar = s => { const x = dd(s); return x ? Math.round((x - new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12)) / 864e5) : null; };
  const stutt = s => { const x = dd(s); if (!x) return "–"; const n = dagar(s); return n === 0 ? "Í dag" : n === 1 ? "Á morgun" : n === -1 ? "Í gær" : DS[x.getDay()] + " " + x.getDate() + ". " + MN[x.getMonth()] + (x.getFullYear() !== today.getFullYear() ? " " + x.getFullYear() : ""); };
  const H = n => { const x = Math.round((+n || 0) * 10) / 10; return tr(() => num(x), String(x).replace(".", ",")); };
  const et = (n, e, f) => n % 10 === 1 && n % 100 !== 11 ? e : f;
  const ini = n => { const L = String(n || "").trim().split(/\s+/).filter(Boolean); return (L.length > 1 ? L[0][0] + L[L.length - 1][0] : String(n || "").slice(0, 2)).toUpperCase(); };
  const nrRod = (a, b) => String(b.nr).localeCompare(String(a.nr), "is", { numeric: true });
  const skilRod = (a, b) => (a.skil || "9").localeCompare(b.skil || "9") || nrRod(a, b);

  let STARF = "";            // valinn starfsmaður (sk), sameiginlegur Verkefnum og Undirverkum. Ekki vistað: falin sía frá í gær ruglar
  let ALLT = false, ALLTT = false, FOLKO = false;   // „til viðbótar“: Þarf athygli, Tímar á móti áætlun, Starfsfólk
  let UST = "opin";          // staða á Undirverkum
  const nofn = () => new Map(tr(() => STARFS(), []).map(x => [x.sk, x.nafn || x.sk]));
  const ME0 = () => tr(() => ME(), "");

  /* ---------- Verkefnin ---------- */
  const P0 = p => ({ gangi: iGangi(p), fsp: isForstig(p), afh: isSkilad(p) && !isDone(p), lokid: isDone(p) });
  const min = p => (p.starfsfolk || p.starfsmenn || []).some(x => (x.sk || x) === ME0()) || projStaff(p).some(x => (x.sk || x) === ME0());   // sama regla og mineP í ui1-skjair.js
  const seint = it => !it.s.lokid && !it.s.afh && !!it.skil && dagar(it.skil) < 0;
  const bratt = (it, n = 7) => !it.s.lokid && !it.s.afh && !!it.skil && dagar(it.skil) >= 0 && dagar(it.skil) <= n;
  const STADA = { gangi: it => it.s.gangi, min: it => it.s.gangi && it.min, fsp: it => it.s.fsp, afh: it => it.s.afh, lokid: it => it.s.lokid, seint, skil7: it => bratt(it) };
  const hlutf = it => it.a ? it.h / it.a : 0, pros = it => Math.round(hlutf(it) * 100);
  const tonn = it => hlutf(it) >= 1 ? " ny-verk-r" : hlutf(it) >= .8 ? " ny-verk-w" : "";

  // Öll verkefni óháð stöðu, verkflokki og leit: á meðan leitað er skilar vlist öllum (SQ() í ui1-skjair.js); síurnar eru hér fyrir neðan
  function saekja(t) {
    const q = window.u1Q; window.__roVK = null;
    try { window.u1Q = q0().trim() || "*"; window.UI1V[t](); } finally { window.u1Q = q; }
    const D = window.__roVK; if (!D) return null;
    const M = new Map(tr(() => verkefni(), []).map(p => [String(p.id), p]));
    const xs = D.xs.map(it => { const p = M.get((it.at.match(/verk:([^"&]+)/) || [])[1]); return p && { ...it, p, s: P0(p), min: min(p), sk: (p.starfsmenn || []).map(x => x.sk || x).filter(Boolean), fl: p.thjonusta || [] }; }).filter(Boolean);
    return { t, vfl: D.vfl, fls: D.fls, fv: D.fv, f: STADA[D.f] ? D.f : "gangi", xs, M };
  }
  function flokka(xs, f) {
    const N = { fsp: "Fyrirspurnir", afh: "Afhent", lokid: "Lokið", seint: "Komið fram yfir", skil7: "Skil næstu 7 daga" };
    if (f !== "gangi" && f !== "min") return xs.length ? [[N[f] || "Verkefni", xs.slice().sort(N[f] && f !== "lokid" && f !== "afh" ? skilRod : nrRod)]] : [];
    return [["Komið fram yfir", xs.filter(seint).sort(skilRod)], ["Skil næstu 7 daga", xs.filter(it => bratt(it)).sort(skilRod)], ["Síðar", xs.filter(it => it.skil && !seint(it) && !bratt(it)).sort(skilRod)], ["Án skiladags", xs.filter(it => !it.skil).sort(nrRod)]].filter(g => g[1].length);
  }

  /* ---------- Leit í tölvu (í síma: ro-listaleit.js) ---------- */
  const fold = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ð/g, "d").replace(/þ/g, "th").replace(/æ/g, "ae");
  const passar = q => { const ord = fold(q).split(/\s+/).filter(Boolean); return s => { const f = fold(s); return ord.every(o => f.includes(o)); }; };
  const leit = l => `<label class="ny-verk-leit"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg><input type="search" value="${E(q0())}" placeholder="Leita" title="Heiti, númer eða viðskiptavinur" aria-label="${l}" autocomplete="off"></label>`;

  /* ---------- Haus og síur (sameiginlegt báðum flipum) ---------- */
  function haus(valin, undir) {
    const und = tr(() => secOf("verk").tabs, []).some(x => x[0] === "undir");
    const seg = und && !opid() ? `<span class="ny-seg ny-pan-seg" role="tablist" aria-label="Verkefni">${[["verk", "Verkefni"], ["undir", "Undirverk"]].map(([k, l]) => `<button type="button" role="tab" data-act="tab:${k}" aria-pressed="${k === valin}" aria-selected="${k === valin}">${l}</button>`).join("")}</span>` : "";
    const [k, l] = valin === "undir" ? ["undir", "Undirverk"] : ["verk", "Verkefni"];
    return `<div class="ny-hd ro-head ny-pan-hd"><div><h1 class="ny-h1"><span class="ny-kv">${l}</span></h1><p>${E(undir.filter(Boolean).join(" · "))}</p></div><span class="ny-sp"></span>${TOLVA.matches ? "" : document.querySelector("#view .smbell")?.outerHTML || ""}
      ${seg}${breytir() ? `<button type="button" class="ro-btn ro-p ny-pan-ny" data-act="fabnew:${k}" aria-label="Nýtt: ${l}">+ ${l}</button>` : ""}</div>`;
  }
  // Starfsfólk með fjölda, flest fyrst. listi: [sk[]] fyrir hvert atriði sem sían nær til
  function folkid(listi) {
    const m = new Map(), N = nofn(); listi.forEach(L => new Set(L).forEach(k => m.set(k, (m.get(k) || 0) + 1))); if (STARF && !m.has(STARF)) m.set(STARF, 0);
    const xs = [...m].map(([k, n]) => ({ k, n, nafn: N.get(k) || k })).sort((a, b) => b.n - a.n || a.nafn.localeCompare(b.nafn, "is"));
    const fyrst = n => n.split(" ")[0], tvo = new Set(xs.map(x => fyrst(x.nafn)).filter((n, i, L) => L.indexOf(n) !== i));   // tveir með sama fornafn: upphafsstafur eftirnafns með
    xs.forEach(x => { const f = fyrst(x.nafn), w = x.nafn.split(/\s+/); x.l = tvo.has(f) && w.length > 1 ? f + " " + w[w.length - 1][0] + "." : f; });
    return xs.length > 1 || STARF ? xs : [];
  }
  const hn = (at, val, inn, l, n, t) => `<button type="button" class="ny-pan-f" ${at} aria-pressed="${!!val}"${t ? ` title="${E(t)}"` : ""}>${inn}<span>${E(l)}</span><em>${n ?? ""}</em></button>`;
  const flokkur = (h, xs) => xs.length ? `<div class="ny-pan-ph">${h}</div>${xs.join("")}` : "";
  // F: { leit, stada:[{at,l,n,val}], hlutar:[[heiti, "allir"-heiti, [{at,k,l,n,val,c}], lykill]], folk, fn, rl }
  function spjald(F) {
    const mx = 8, L = F.folk, syna = FOLKO || L.length <= mx + 1 ? L : L.filter((x, i) => i < mx || x.k === STARF);
    return `<aside class="ny-pan-p ny-verk-p" aria-label="Síur">${leit(F.leit)}${flokkur("Staða", F.stada.map(x => hn(`data-ny-verk="sta:${E(x.k)}"`, x.val, "", x.l, x.n)))}
      ${F.hlutar.map(([h, , xs, kl]) => flokkur(h, xs.map(x => hn(`data-ny-verk="${kl}:${E(x.k)}"`, x.val, x.c ? `<i style="background:${x.c}"></i>` : "", x.l, x.n)))).join("")}
      ${flokkur("Starfsfólk", syna.map(x => hn(`data-ny-verk="st:${E(STARF === x.k ? "" : x.k)}"`, STARF === x.k, `<b class="ny-pan-av">${E(ini(x.nafn))}</b>`, x.l, x.n, x.nafn)).concat(L.length > syna.length || (FOLKO && L.length > mx + 1) ? [hn('data-ny-verk="folk:"', false, "", FOLKO ? "Sýna færri" : `${L.length - syna.length} til viðbótar`)] : []))}
      ${F.rl ? `<div class="ny-pan-ph">Undirflokkur</div>${F.rl}` : ""}${F.auka || ""}</aside>`;
  }
  function rodSiur(F) {
    const val = (l, kl, xs) => `<label class="ro-pnsvid"><span class="ro-sr">${l}</span><select data-ny-verk-val="${kl}" aria-label="${l}">${xs.map(x => `<option value="${E(x.k)}"${x.val ? " selected" : ""}>${E(x.l)}${x.n != null ? ` (${x.n})` : ""}</option>`).join("")}</select></label>`;
    const V = (TOLVA.matches ? leit(F.leit) : "") + F.hlutar.filter(x => x[2].length).map(([h, , xs, kl]) => val(h, kl, xs)).join("")
      + (F.folk.length ? val("Starfsfólk", "st", [{ k: "", l: "Allt starfsfólk", val: !STARF }, ...F.folk.map(x => ({ k: x.k, l: x.nafn, n: x.n, val: x.k === STARF }))]) : "") + (F.rl || "") + (F.auka || "");
    return `<div class="ro-pnbar ny-pan-rod"><div class="ro-chips" role="group" aria-label="Staða">${F.stada.map(x => `<button type="button" class="ro-chip" data-ny-verk="sta:${E(x.k)}" aria-pressed="${!!x.val}">${E(x.l)}${x.n != null ? ` <span>${x.n}</span>` : ""}</button>`).join("")}</div>${V ? `<div class="ny-pan-val">${V}</div>` : ""}</div>`;
  }
  const rammi = (hd, F, efni) => { const hlid = BREITT.matches && !opid(), s = `<div class="ro-skjar ny-idag ny-pan ny-verk${opid() ? " ny-pan-mjo" : ""}">${hd}${hlid ? "" : rodSiur(F)}${efni}</div>`;
    return hlid ? `<div class="ny-pan-y">${spjald(F)}${s}</div>` : s; };
  const tomt = (b, s) => `<div class="ro-grp ny-w ny-pan-0"><b>${b}</b>${s ? `<span>${s}</span>` : ""}</div>`;

  /* ---------- Hlutar línunnar ---------- */
  const folk = L => L.length ? `<span class="ny-verk-fk" title="${E(L.join(", "))}">${(L.length > 3 ? L.slice(0, 2) : L).map(n => `<i>${E(ini(n))}</i>`).join("")}${L.length > 3 ? `<i>+${L.length - 2}</i>` : ""}</span>` : `<span class="ny-verk-no">–</span>`;
  const stika = it => `<span class="ny-verk-b" aria-hidden="true"><i style="width:${Math.min(100, pros(it))}%"></i></span>`;
  const timar = (it, an) => it.a ? `<span class="ny-verk-t${tonn(it)}"><b>${H(it.h)} / ${H(it.a)} klst.</b><em>${pros(it)} %</em>${stika(it)}</span>`
    : `<span class="ny-verk-t"><b>${H(it.h)} klst.</b>${an ? `<em class="ny-verk-no">án áætlunar</em>` : ""}</span>`;
  const merki = it => `<span class="ro-pnbg ${/bið/i.test(it.stada) ? "ro-pnbg-n" : it.s?.fsp ? "ro-pnbg-u" : ""}">${E(it.stada || "–")}</span>`;
  const hopur = (h, n) => `<div class="ny-pan-g${h === "Komið fram yfir" ? " ny-pan-gr" : ""}">${E(h)}<em>${n}</em></div>`;
  const rond = it => tr(() => window.roRL.rond(it.rl), "");
  const skilKl = it => seint(it) ? " ro-late" : "";

  /* ---------- 5 · Taflan og símalistinn ---------- */
  function tafla(G, an) {
    const rod = it => `<div class="ro-row ny-pan-r ny-verk-l" ${it.at}${rond(it)}><span class="ro-pnnr ny-pan-nr">${E(it.nr)}</span><span class="ny-pan-t"><b>${E(it.heiti || it.nr)}</b><small>${E([it.who, it.svid].filter(Boolean).join(" · "))}</small></span>
        ${folk(it.folk)}${timar(it, an)}<span class="ny-pan-d${skilKl(it)}">${E(stutt(it.skil))}</span><span class="ny-pan-s">${merki(it)}</span></div>`;
    return `<div class="ro-grp ny-w ny-pan-tb"><div class="ro-pnh ny-pan-r ny-pan-h ny-verk-l"><span>Nr.</span><span>Heiti</span><span>Fólk</span><span>Tímar</span><span>Skil</span><span>Staða</span></div>
      ${G.map(([h, L]) => hopur(h, L.length) + L.map(rod).join("")).join("")}</div>`;
  }
  const simar = (G, rod) => G.map(([h, L]) => `<div class="ro-gh"><span><b class="${h === "Komið fram yfir" ? "ro-late" : ""}">${E(h)}</b> · ${L.length}</span></div><div class="ro-grp">${L.map(rod).join("")}</div>`).join("");
  const simalina = it => `<div class="ro-row ny-verk-s" ${it.at}${rond(it)}><span class="ny-verk-h"><b>${E(it.heiti || it.nr)}</b><small>${E([it.nr, it.who].filter(Boolean).join(" · "))}</small></span>
      <span class="ny-verk-e"><b class="${tonn(it).trim()}">${H(it.h)}${it.a ? " / " + H(it.a) : ""} klst.</b><small>${/bið/i.test(it.stada) ? `<span class="ny-verk-bid">Í bið</span>${it.skil ? " · " : ""}` : ""}${it.skil ? `<span class="${skilKl(it).trim()}">${E(it.s.lokid || it.s.afh ? it.stada : "Skil " + stutt(it.skil).replace(/^(Í|Á) /, x => x.toLowerCase()))}</span>` : /bið/i.test(it.stada) ? "" : E(it.stada)}</small></span></div>`;

  /* ---------- 4 · Þarf athygli og Tímar á móti áætlun ---------- */
  function athygli(xs) {
    return xs.map(it => { const r = hlutf(it), L = [];
      if (seint(it)) L.push("skil voru " + stutt(it.skil).toLowerCase());
      if (r >= .8) L.push(pros(it) + " % af áætluðum tímum");
      if (bratt(it) && (L.length || it.stada === "Í bið")) L.push((it.stada === "Í bið" ? "í bið · " : "") + "skil " + stutt(it.skil).toLowerCase());
      return L.length && { it, s: L.join(" · "), v: seint(it) ? 0 : r >= 1 ? 1 : bratt(it) && it.stada === "Í bið" ? 2 : 3 }; }).filter(Boolean)
      .sort((a, b) => a.v - b.v || (a.v === 0 || a.v === 2 ? skilRod(a.it, b.it) : hlutf(b.it) - hlutf(a.it)));
  }
  const fleiri = (n, mx, op, on) => n > mx ? `<button type="button" class="ny-pan-oll" data-ny-verk="${op}:" aria-expanded="${on}">${on ? "Sýna færri" : `${n - mx} til viðbótar`}</button>` : "";
  function spjoldin(xs) {
    const L = athygli(xs), mx = TOLVA.matches ? 4 : 3, med = xs.filter(it => it.a).sort((a, b) => hlutf(b) - hlutf(a)), an = xs.filter(it => !it.a), sum = (Y, k) => Y.reduce((a, it) => a + it[k], 0), tmx = TOLVA.matches ? 6 : 4;
    const ekkert = !xs.length ? "Ekkert í gangi" : xs.some(it => it.skil || it.a) ? "Allt á áætlun" : "Engin skil eða áætlun skráð";
    return `<div class="ny-pan-top"><div class="ro-grp ny-w ny-lyk"><div class="ny-wh"><b>Þarf athygli</b></div>${L.length ? `<div class="ny-big">${L.length}<small>verkefni</small></div>
        <div class="ny-pan-al">${(ALLT ? L : L.slice(0, mx)).map(({ it, s }) => `<div ${it.at}><span><b>${E(it.heiti || it.nr)}</b><small>${E(s)}</small></span></div>`).join("")}</div>${fleiri(L.length, mx, "allt", ALLT)}` : `<div class="ny-big ny-txt">${ekkert}</div>`}</div>
      <div class="ro-grp ny-w ny-verk-ta"><div class="ny-wh"><b>Tímar á móti áætlun</b><span class="ny-sp"></span>${med.length ? `<span>${H(sum(med, "h"))} af ${H(sum(med, "a"))} klst.</span>` : ""}</div>
        ${med.length ? `<div class="ny-verk-al">${(ALLTT ? med : med.slice(0, tmx)).map(it => `<div class="${tonn(it).trim()}" ${it.at}><span>${E(it.heiti || it.nr)}</span>${stika(it)}<small>${H(it.h)} / ${H(it.a)} klst.</small><em>${pros(it)} %</em></div>`).join("")}</div>${fleiri(med.length, tmx, "alltt", ALLTT)}` : `<div class="ny-verk-0">Ekkert verkefni hér er með áætlaða tíma. Áætlun er sett í verkefninu sjálfu.</div>`}
        ${an.length ? `<div class="ny-verk-an"><b>${an.length} verkefni</b> án áætlunar · ${H(sum(an, "h"))} klst. skráðar</div>` : ""}</div></div>`;
  }

  /* ---------- Skjárinn: Verkefni ---------- */
  function listi() {
    const t = flipi(), B = saekja(t); if (!B) return null;
    const q = q0().trim(), fn = STADA[B.f], a = it => !STARF || it.sk.includes(STARF), fv = (it, v) => !v || it.fl.includes(v), sv = SV.find(x => x[0] === t);
    const grunn = B.xs.filter(it => fv(it, B.fv) && a(it));   // svið (flipinn), verkflokkur og starfsmaður
    const tabs = tr(() => secOf("verk").tabs, []), svk = SV.filter(([k]) => k === "verk" || tabs.some(x => x[0] === k));
    // Fjöldi á hverju sviði: sama staða, verkflokkur og starfsmaður
    const it0 = p => ({ p, s: P0(p), min: min(p), skil: d10(p.skiladagur), sk: (p.starfsmenn || []).map(x => x.sk || x), fl: p.thjonusta || [] });
    const allir = svk.length > 2 ? [...B.M.values()].filter(p => !window.rlMatch || rlMatch(p)).map(it0).filter(x => fn(x) && a(x) && fv(x, B.fv)) : [];
    const n = k => grunn.filter(STADA[k]).length, stada = [["gangi", "Í gangi"], ["min", "Mín"], ["fsp", "Fyrirspurnir"], ["afh", "Afhent"], ...(B.f === "skil7" ? [["skil7", "Skil næstu 7 daga"]] : B.f === "seint" ? [["seint", "Komið fram yfir"]] : [])]   // þessar tvær aðeins þegar tengill annars staðar frá velur þær
      .filter(([k]) => k === "gangi" || k === "min" || k === B.f || n(k)).map(([k, l]) => ({ k, l, n: n(k), val: !q && k === B.f })).concat([{ k: "lokid", l: "Lokið", n: null, val: !q && B.f === "lokid" }]);
    const flN = B.xs.filter(it => fn(it) && a(it));
    const F = { leit: "Leita að verkefni", stada, hlutar: [
      ["Svið", "", svk.length > 2 ? svk.map(([k, l, c]) => ({ k, l, c, n: c ? allir.filter(x => svidOf(x.p).includes(l)).length : allir.length, val: k === t })) : [], "sv"],
      ["Verkflokkur", "", B.fls.length > 1 || B.fv ? [{ k: "", l: "Allir verkflokkar", n: flN.length, val: !B.fv }, ...B.fls.map(x => ({ k: x, l: x, n: flN.filter(it => it.fl.includes(x)).length, val: x === B.fv }))].filter(x => !x.k || x.n || x.val) : [], "fl"]],
      folk: folkid(B.xs.filter(it => fn(it) && fv(it, B.fv)).map(it => it.sk)), rl: tr(() => window.roRL.sel(), "") };
    const m = q && TOLVA.matches ? passar(q) : null, xs = q ? (m ? B.xs.filter(it => m([it.nr, it.heiti, it.p.nafn, it.who, it.svid, it.folk.join(" ")].join(" "))) : B.xs) : grunn.filter(fn);
    const G = flokka(xs, q ? "" : B.f), ig = grunn.filter(STADA[B.f === "min" ? "min" : "gangi"]), sn = ig.filter(seint).length, br = ig.filter(it => bratt(it)).length, yf = ig.filter(it => hlutf(it) >= 1).length;
    const undir = m ? [`Leit í öllum stöðum · ${xs.length} ${et(xs.length, "fannst", "fundust")}`] : [sv[2] ? sv[1] : "", B.fv, STARF ? nofn().get(STARF) || STARF : "", B.f === "min" ? `${ig.length} mín í gangi` : `${ig.length} í gangi`, sn ? `${sn} ${et(sn, "komið", "komin")} fram yfir` : "", br ? `${br} með skil næstu 7 daga` : "", yf ? `${yf} yfir áætlun` : ""];
    const efni = !G.length ? tomt(q ? "Ekkert verkefni passar við leitina" : "Engin verkefni hér", q ? "" : "Stofnaðu verkefni eða veldu aðra síu.") : TOLVA.matches && !opid() ? tafla(G, xs.some(it => it.a)) : simar(G, simalina);
    return rammi(haus("verk", undir), F, (opid() || q ? "" : spjoldin(ig)) + efni);
  }

  /* ---------- Skjárinn: Undirverk ----------
     Sömu gögn, „Sía eftir verkefni“ (undirFilter) og „Sýna öll lokin“ og áður. Flokkað eftir skilum í stað stöðu; „Undirverk næstu 14 daga“ af Yfirliti er hópurinn „Skil næstu 14 daga“. */
  const UH = ["In progress", "Up next"], ust = u => u.stada === "Done" ? "Done" : UH.includes(u.stada) ? u.stada : "Not started";
  const USTADA = { opin: x => x.st !== "Done", min: x => x.st !== "Done" && x.sk.includes(ME0()), "In progress": x => x.st === "In progress", "Up next": x => x.st === "Up next", "Not started": x => x.st === "Not started", Done: x => x.st === "Done" };
  function undirverk() {
    const N = nofn(), q = q0().trim(), a = x => !STARF || x.sk.includes(STARF), pf = tr(() => undirFilter, "");
    const alls = tr(() => verkefni(), []).filter(p => !pf || String(p.id) === pf).flatMap(p => (p.undirverk || []).map(u => { const st = ust(u), sk = [...new Set([u.abyrgd, u.starfsmadur, ...(u.starfsmenn || []).map(x => x.sk || x)].filter(Boolean))];
      return { at: tapAttr("sub", u.id), nr: u.nr || "", heiti: tr(() => subName(u), u.heiti) || u.nr || "", who: p.stutt || p.nafn || "", folk: sk.map(k => N.get(k) || k), sk, h: +u.timar || 0, a: +u.aklst || 0, skil: d10(u.skiladagur), st, stada: tr(() => STL[st], st), s: { lokid: st === "Done" } }; }));
    const grunn = alls.filter(a), fn = USTADA[UST] || USTADA.opin, n = k => grunn.filter(USTADA[k]).length;
    const stada = [["opin", "Opin"], ["min", "Mín"], ["In progress", "Í vinnslu"], ["Up next", "Næst"], ["Not started", "Ekki hafið"], ["Done", "Lokið"]].map(([k, l]) => ({ k, l, n: k === "Done" ? null : n(k), val: !q && k === UST }));
    const V = tr(() => verkefni(), []).filter(p => (p.undirverk || []).length || String(p.id) === pf).sort((x, y) => isDone(x) - isDone(y) || nrRod(x, y));
    const verk = `<label class="ro-pnsvid"><span class="ro-sr">Verkefni</span><select id="undirfilter" aria-label="Verkefni"><option value="">Öll verkefni</option>${V.map(p => `<option value="${E(p.id)}"${String(p.id) === pf ? " selected" : ""}>${E(p.stutt || p.nafn)}</option>`).join("")}</select></label>`;
    const F = { leit: "Leita að undirverki", stada, hlutar: [], folk: folkid(alls.filter(fn).map(x => x.sk)), auka: BREITT.matches && !opid() ? `<div class="ny-pan-ph">Verkefni</div>${verk}` : verk };
    const m = q && TOLVA.matches ? passar(q) : null, val = q ? (m ? alls.filter(x => m([x.nr, x.heiti, x.who, x.folk.join(" ")].join(" "))) : alls) : grunn.filter(fn);
    const op = val.filter(x => !x.s.lokid), dn = val.filter(x => x.s.lokid).sort(nrRod), DN = window.UNDIR_ALL || pf || q ? dn : dn.slice(0, 60);
    const G = [["Komið fram yfir", op.filter(seint).sort(skilRod)], ["Skil næstu 14 daga", op.filter(x => bratt(x, 14)).sort(skilRod)], ["Síðar", op.filter(x => x.skil && !seint(x) && !bratt(x, 14)).sort(skilRod)], ["Án skiladags", op.filter(x => !x.skil).sort(nrRod)], ["Lokið", DN]].filter(g => g[1].length);
    const go = grunn.filter(USTADA.opin), sn = go.filter(seint).length, br = go.filter(x => bratt(x, 14)).length, P = pf && V.find(p => String(p.id) === pf);
    const undir = m ? [`Leit í öllum stöðum · ${val.length} ${et(val.length, "fannst", "fundust")}`] : [P ? P.stutt || P.nafn : "", STARF ? N.get(STARF) || STARF : "", `${go.length} ${et(go.length, "opið", "opin")}`, sn ? `${sn} ${et(sn, "komið", "komin")} fram yfir` : "", br ? `${br} með skil næstu 14 daga` : ""];
    const rod = x => `<div class="ro-row ny-pan-r ny-verk-l ny-verk-ul" ${x.at}><span class="ro-pnnr ny-pan-nr">${E(x.nr)}</span><span class="ny-pan-t"><b>${E(x.heiti)}</b><small>${E(x.who)}</small></span>${folk(x.folk)}${x.h || x.a ? timar(x) : `<span class="ny-verk-no">–</span>`}<span class="ny-pan-d${skilKl(x)}">${E(stutt(x.skil))}</span><span class="ny-pan-s">${merki(x)}</span></div>`;
    const sl = x => `<div class="ro-row ny-verk-s" ${x.at}><span class="ny-verk-h"><b>${E(x.heiti)}</b><small>${E([x.nr, x.who].filter(Boolean).join(" · "))}</small></span><span class="ny-verk-e"><b>${E(x.stada)}</b><small class="${skilKl(x).trim()}">${x.skil && !x.s.lokid ? "Skil " + E(stutt(x.skil).replace(/^(Í|Á) /, y => y.toLowerCase())) : x.h ? H(x.h) + " klst." : ""}</small></span></div>`;
    const allt = DN.length < dn.length ? `<button type="button" class="ro-btn ny-verk-allt" data-act="undirall:1">Sýna öll lokin undirverk (${dn.length})</button>` : "";
    const efni = !G.length ? tomt(q ? "Ekkert undirverk passar við leitina" : UST === "Done" ? "Ekkert undirverk er lokið" : "Engin opin undirverk hér", "") : TOLVA.matches && !opid()
      ? `<div class="ro-grp ny-w ny-pan-tb"><div class="ro-pnh ny-pan-r ny-pan-h ny-verk-l ny-verk-ul"><span>Nr.</span><span>Heiti</span><span>Fólk</span><span>Tímar</span><span>Skil</span><span>Staða</span></div>${G.map(([h, L]) => hopur(h, h === "Lokið" ? dn.length : L.length) + L.map(rod).join("")).join("")}</div>` : simar(G, sl);
    return rammi(haus("undir", undir), F, efni + allt);
  }

  /* ---------- Atburðir ---------- */
  const hreinsa = () => { if (TOLVA.matches) window.u1Q = ""; };   // sía valin meðan leitað er: leitin hreinsast og sían gildir (í síma sér ro-listaleit.js um það)
  function velja(op, v) {
    const u = flipi() === "undir";
    if (op === "sta") { hreinsa(); if (u) { UST = v; render(); } else doAct("u1vf:" + flipi() + ":" + v); }
    // Sían fylgir með milli sviða (hvert svið geymir sína stöðu og verkflokk í ui1-skjair.js)
    else if (op === "sv") { const f = window.__roVK?.f, q = q0(); if (f) doAct("u1vf:" + v + ":" + f); doAct("tab:" + v); if (TOLVA.matches && q) { window.u1Q = q; render(); } }
    else if (op === "fl") { hreinsa(); doAct("u1vf:" + flipi() + "V:" + v); }
    else if (op === "st") { hreinsa(); STARF = v; render(); }
    else if (op === "folk") { FOLKO = !FOLKO; render(); } else if (op === "allt") { ALLT = !ALLT; render(); } else if (op === "alltt") { ALLTT = !ALLTT; render(); }
  }
  window.addEventListener("click", e => { const b = e.target.closest?.("[data-ny-verk]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const s = b.dataset.nyVerk, i = s.indexOf(":"); if (!TOLVA.matches && s.startsWith("sta:")) window.u1Q = ""; velja(s.slice(0, i), s.slice(i + 1)); }, true);
  document.addEventListener("change", e => { const s = e.target.closest?.("[data-ny-verk-val]"); if (s) velja(s.dataset.nyVerkVal, s.value); });

  // Leitarreiturinn heldur bendlinum þegar appið teiknar skjáinn aftur (gögn berast); sama lausn og í ro-vidskiptavinir-ny.js
  const reitur = () => document.querySelector("#view .ny-verk-leit input"), erLeit = e => !!e.target.closest?.(".ny-verk-leit");
  let FOK = null;   // [upphaf, endi] valsins meðan reiturinn hefur bendilinn
  const geyma = i => { FOK = [i.selectionStart, i.selectionEnd]; };
  function fokusAftur() { const i = reitur(), a = document.activeElement; if (!FOK || !i || (a && a !== document.body)) return; const f = FOK; i.focus({ preventScroll: true }); try { i.setSelectionRange(f[0], f[1]); } catch (e) {} }
  document.addEventListener("focusin", e => { if (erLeit(e) && !FOK) geyma(e.target); });
  document.addEventListener("focusout", e => { if (erLeit(e)) setTimeout(() => { if (!document.activeElement?.closest?.(".ny-verk-leit")) FOK = null; }, 0); });
  document.addEventListener("selectionchange", () => { const a = document.activeElement; if (a?.closest?.(".ny-verk-leit")) geyma(a); });
  document.addEventListener("input", e => { if (!erLeit(e)) return; window.u1Q = e.target.value; geyma(e.target);
    // Aðeins haustexti, spjöld og listi teiknast; reiturinn og síurnar eru látin í friði
    const t = document.createElement("template"); t.innerHTML = (flipi() === "undir" ? undirverk() : listi()) || ""; const g = document.querySelector("#view .ny-verk"), n = t.content.querySelector(".ny-verk"); if (!g || !n) return;
    g.querySelector(".ny-hd p")?.replaceWith(n.querySelector(".ny-hd p"));
    const efni = r => [...r.children].filter(x => !x.matches(".ny-hd, .ny-pan-rod")); efni(g).forEach(x => x.remove()); g.append(...efni(n));
    const S0 = new Map([...t.content.querySelectorAll('[data-ny-verk^="sta:"]')].map(b => [b.dataset.nyVerk, b.getAttribute("aria-pressed")])); document.querySelectorAll('#view [data-ny-verk^="sta:"]').forEach(b => b.setAttribute("aria-pressed", S0.get(b.dataset.nyVerk) || "false"));
    const det = tr(() => DETAIL, null), r = det && [...g.querySelectorAll(".ro-row")].find(x => x.dataset.open === det); if (r) { r.classList.add("ro-valid"); r.setAttribute("aria-current", "true"); } });
  document.addEventListener("keydown", e => { if (!erLeit(e)) return;
    if (e.key === "Escape") { e.preventDefault(); if (q0()) { window.u1Q = ""; render(); } else e.target.blur(); }
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); if (q0().trim()) document.querySelector("#view .ny-verk .ro-row[data-open]")?.click(); } });

  /* ---------- Skráning ---------- */
  const R = window.roSkjair = window.roSkjair || {};
  const syna = f => { const h = f(); if (h) queueMicrotask(fokusAftur); return h; };
  SV.forEach(([k]) => { const fyrri = R[k]; R[k] = () => { if (N3()) { try { const h = syna(listi); if (h) return h; } catch (e) { console.warn("verkefni ny", e); } } return fyrri(); }; });
  R.undir = () => syna(undirverk); R.undir.nota = N3;   // annars teiknar eldri skjárinn (app-grunnur.js › vUndir, ro-undirverk.js)
  R.verkyf = () => { tab = "verk"; tr(() => localStorage.setItem("aera-tab", "verk")); return R.verk(); }; R.verkyf.nota = () => N3() && !opid();   // atriði 6: Yfirlit verkefna er ekki lengur til
})();
