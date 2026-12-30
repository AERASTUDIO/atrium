/* Nýtt útlit – Verkdagatal (tillaga 9.12.2026, eftir vk-d-2/vk-l-2 í „Umferð 2“; Dagur 8.12 kl. 20:28/20:54: dálkur á dag, sama gler á öllum spjöldum, litur sem punktur).
   Aðeins þegar html hefur .n3 (dev). Gögnin eru þau sömu og í eldra Verk-dagatalinu (dagteymi.js: dtVerkItems, síur, leit, + Verk, merkja lokið) – engu breytt í gögnum.
   Tölva: hliðarspjald (Mitt dagatal · Verkdagatal, síur með fjölda, litir, lítill mánuður), haus með yfirliti vikunnar, stikur fyrir það sem nær yfir marga daga,
   dálkur á dag með glerspjöldum, helgin mjó nema þar sé verk á mann. Mánuður: sama mánaðargrind og Mitt dagatal (ro-dagatal-ny.js).
   Sími: Vika (dagaræma) eða Mánuður (punktar), síur sem flögur, „Í gangi“ og spjöld valins dags. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N3 = () => document.documentElement.classList.contains("n3");
  const lc = s => String(s || "").trim().toLowerCase();
  const P2 = n => String(n).padStart(2, "0");
  const iso = x => x.getFullYear() + "-" + P2(x.getMonth() + 1) + "-" + P2(x.getDate());
  const dd = s => new Date(String(s).slice(0, 10) + "T12:00:00");
  const tdk = () => iso(new Date());
  const DS = ["Mán", "Þri", "Mið", "Fim", "Fös", "Lau", "Sun"], DL = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];
  const MNL = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
  const MNS = ["jan.", "feb.", "mars", "apr.", "maí", "jún.", "júl.", "ág.", "sep.", "okt.", "nóv.", "des."];
  const Stor = s => s[0].toUpperCase() + s.slice(1);
  const st = { helgi: false };
  const G = () => window.nyDg || {};
  const IC = p => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC_S = { "": IC('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/>'), min: IC('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/>'), obu: IC('<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/><path d="M12 8.5v7M8.5 12h7"/>'),
    afh: IC('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>'), frestur: IC('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>') };
  const SIUR = [["", "Allt"], ["min", "Mín verk"], ["obu", "Óúthlutað"], ["afh", "Afhendingar"], ["frestur", "Frestir"]];

  /* ---------- Litir: punktur eftir tegund (palletta 8.12) ---------- */
  const flokkLitur = p => tr(() => G().flokkLitur(p), "");
  const dvOf = id => tr(() => (S.dagsverk || []).find(x => x.id === id), null);
  const projOfGo = go => { const m = String(go || "").match(/^u1go:verk:(?:verk|sub):(.+)$/); if (!m) return null; return tr(() => findProj(m[1]), null) || tr(() => { for (const v of verkD()) { const u = (v.undirverk || []).find(x => x.id === m[1]); if (u) return v; } return null; }, null); };
  function litur(it) {
    if (it.k === "dv") { const D = dvOf(it.id); if (D && D.pontunId) return "var(--ny-k-pn)"; const p = D && D.verkefniId && tr(() => findProj(D.verkefniId), null); return p ? (flokkLitur(p) || "var(--ny-k-vk)") : "var(--ny-k-gr)"; }
    if (["ut", "inn", "afh", "skilp"].includes(it.k)) return "var(--ny-k-pn)";
    if (["skil", "hefst", "vidb", "proj"].includes(it.k)) return flokkLitur(it.proj || projOfGo(it.go)) || "var(--ny-k-vk)";
    if (["frestur", "gjd"].includes(it.k)) return "var(--ny-warn)";
    return "var(--ny-k-gr)";
  }
  const merki = it => {
    if (it.k === "dv") return it.lab || "Verk";
    if (it.k === "afh") return "Afhending";   // rýni 8f: græni punkturinn segir pöntun
    if (it.k === "proj") return "Í vinnslu";
    return tr(() => dtVT[it.k][0], "");
  };

  /* ---------- Gögn ---------- */
  // „+ Úthluta“ og Óúthlutað: allt sem fólk vinnur – verk, allar pantanir (sölupantanir líka), skil, viðburðir og verkefni í gangi (Dagur 14.12, atriði 8).
  // Sömu reitir og áður: starfsmenn á pöntun, menn á verki, starfsmenn/ábyrgð á verkefni og undirverki. Áminningar (gjalddagar, tilboð sem renna út) fá ekki.
  const UTHL = new Set(["skil", "vidb", "proj"]);
  const vantar = it => (!!it.need || UTHL.has(it.k)) && !(it.menn || []).length;
  const AMINNING = new Set(["frestur", "gjd"]);   // rýni 3: frestir og gjalddagar eru áminningar, ekki spjöld
  const STF = () => new Map(tr(() => STARFS(), []).map(x => [x.sk, x.nafn]));
  function gogn(dagar) {
    const X = tr(() => dtVerkSt(), null); if (!X) return null;
    const band = [], R = tr(() => dtVerkItems(dagar, { band }), new Map()), SK = STF(), me = tr(() => ME(), "");
    // Verkefni í vinnslu með tímabili yfir marga daga verða stika (í stað „Hefst“-spjalds)
    const fyrsti = dagar[0], sidasti = dagar[dagar.length - 1], iStiku = new Set();
    tr(() => verkD(), []).forEach(v => { if (tr(() => isDone(v), false)) return; const a = String(v.timabilFra || "").slice(0, 10), b = String(v.timabilTil || "").slice(0, 10);
      if (!a || !b || b <= a || b < fyrsti || a > sidasti) return; iStiku.add(v.id);
      band.push({ k: "proj", txt: (v.nr ? v.nr + " " : "") + (v.stutt || v.nafn || ""), sub: v.vidskiptavinur || "", menn: v.starfsmenn || [], a, b, go: "u1go:verk:verk:" + v.id, proj: v }); });
    R.forEach((xs, k) => R.set(k, xs.filter(it => !(it.k === "hefst" && [...iStiku].some(id => String(it.go).endsWith(":" + id))))));
    const qq = lc(X.q), pass = it => {
      if (X.f === "min" && !(it.menn || []).includes(me)) return false;
      if (X.f === "obu" && !vantar(it)) return false;
      if ((X.f === "afh" || X.f === "frestur") && X.VGRP[it.k] !== X.f) return false;
      if (qq && !lc([it.txt, it.sub, ...(it.menn || []).map(sk => SK.get(sk) || sk)].join(" ")).includes(qq)) return false;
      return true; };
    const allt = [...R.values()].flat(), fj = { "": allt.length + band.length, min: 0, obu: 0, afh: 0, frestur: 0 };
    [...allt, ...band].forEach(it => { if ((it.menn || []).includes(me)) fj.min++; if (vantar(it)) fj.obu++; const g = X.VGRP[it.k]; if (g === "afh" || g === "frestur") fj[g]++; });
    const F = new Map([...R].map(([k, xs]) => [k, xs.filter(pass)]));
    return { X, vantar, R: F, band: band.filter(pass).sort((x, y) => x.a.localeCompare(y.a) || (x.k === "proj" ? -1 : 1)), fj, SK, me };
  }

  /* ---------- Hlutar ---------- */
  const av = (sk, me, SK) => `<span class="ny-av${sk === me ? " ny-me" : ""}" title="${E(SK.get(sk) || sk)}">${E(String(sk).slice(0, 2).toUpperCase())}</span>`;
  const uthl = it => vantar(it) ? `<button type="button" class="ny-uthl" data-act="${E(it.go)}" aria-label="Úthluta" title="Úthluta">+<span class="ny-uthl-t"> Úthluta</span></button>` : "";
  function folk(it, g, lang) {
    const M = it.menn || [];
    if (!M.length) return "";
    const nm = M.length === 1 && lang ? `<span class="ny-vk-nm">${E(String(g.SK.get(M[0]) || M[0]).split(" ")[0])}</span>` : "";
    return `<span class="ny-avs" title="${E(M.map(sk => g.SK.get(sk) || sk).join(", "))}">${M.slice(0, 3).map(sk => av(sk, g.me, g.SK)).join("")}${M.length > 3 ? `<span class="ny-av ny-av-n">+${M.length - 3}</span>` : ""}</span>${nm}`;
  }
  const CK = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  function spjald(it, g) {
    const dv = it.k === "dv", chk = dv ? `<button type="button" class="ny-vk-chk${it.done ? " on" : ""}" data-act="dvlok:${E(it.id)}" aria-label="${it.done ? "Merkja ólokið" : "Merkja lokið"}" title="${it.done ? "Lokið – smelltu til að opna aftur" : "Merkja lokið"}">${CK}</button>` : "";
    // Atriði 3 (Dagur 14.12): útlit spjaldsins eins og 9.12 – tegund og tími efst, hakið efst til hægri við yfirferð, fólk (eða „+ Úthluta“) neðst.
    // Virknin úr rýni 2 heldur sér: tegund ekki tvisvar, „Afhending“, hak á verkum.
    const lab = merki(it), sub = it.sub && it.sub !== lab ? it.sub : "", f = folk(it, g, true) || uthl(it);
    return `<div class="ny-vk-c${it.done ? " ny-lok" : ""}${dv ? " ny-vk-dv" : ""}" style="--c:${litur(it)}" data-act="${E(it.go)}" role="button" tabindex="0">
      <small><i class="ny-dot"></i><span>${E(lab)}</span>${it.t ? `<em>${E(it.t)}</em>` : ""}${chk}</small><b>${E(it.txt)}</b>${sub ? `<span class="ny-vk-sub">${E(sub)}</span>` : ""}${f ? `<div class="ny-vk-f">${f}</div>` : ""}</div>`;
  }
  const aminning = it => `<div class="ny-vk-am" style="--c:${litur(it)}" data-act="${E(it.go)}" role="button" tabindex="0"><i class="ny-dot"></i><span>${E(it.txt)}${it.k === "gjd" ? " · gjalddagi" : ""}</span></div>`;
  const aminningar = xs => xs.length ? `<div class="ny-vk-amh">Áminningar</div>${xs.map(aminning).join("")}` : "";
  const bil = (a, b) => { const x = dd(a), y = dd(b); return x.getDate() + "." + (x.getMonth() !== y.getMonth() ? " " + MNS[x.getMonth()] : "") + "–" + y.getDate() + ". " + MNS[y.getMonth()]; };
  function stika(it, g, stil) {
    // Rýni 8a: ein lína – heiti og dagabil; verkefni/viðskiptavinur við yfirferð
    const f = folk(it, g) || uthl(it);
    return `<div class="ny-vk-s${it.done ? " ny-lok" : ""}" style="--c:${litur(it)};${stil || ""}" data-act="${E(it.go)}" role="button" tabindex="0" title="${E([it.txt, it.sub, it.k === "proj" ? "í vinnslu" : ""].filter(Boolean).join(" · "))}"><i class="ny-dot"></i><b>${E(it.txt)}</b><span class="ny-vk-bil">${E(bil(it.a, it.b))}</span><span class="ny-sp"></span>${f}</div>`;
  }

  /* ---------- Tölva ---------- */
  function hausT(X, dagar, g) {
    const m = X.m, a = dd(X.a), d0 = dd(dagar[0]), d1 = dd(dagar[dagar.length - 1]);
    const allt = [...g.R.values()].flat(), nAfh = allt.filter(it => X.VGRP[it.k] === "afh").length, nSkil = allt.filter(it => it.k === "skil").length, nGang = g.band.length;
    const undir = m === "m" ? [Stor(MNL[a.getMonth()]) + " " + a.getFullYear(), allt.length ? allt.length + " atriði" : "ekkert í mánuðinum", nAfh ? nAfh + " afhendingar og skil" : ""] :
      [m === "d" ? `${DL[a.getDay()]} ${a.getDate()}. ${MNS[a.getMonth()]}` : `Vika ${G().vikuNr(d0)} · ${bil(dagar[0], dagar[dagar.length - 1])}`,
        nGang ? nGang + " í gangi" : "", nAfh ? nAfh + (nAfh === 1 ? " afhending" : " afhendingar") : "", nSkil ? nSkil + " skil" : ""];
    const sjon = `<span class="ny-seg ny-seg-dg" role="group" aria-label="Sýn">${[["d", "Dagur"], ["v", "Vika"], ["m", "Mánuður"], ...(window.pfCalHTML ? [["tl", "Tímalína"]] : [])].map(([k, l]) => `<button type="button" data-act="dtsyn:v:${k}" aria-pressed="${m === k}">${l}</button>`).join("")}</span>`;
    const nl = m === "d" ? ["Fyrri dagur", "Næsti dagur"] : m === "m" ? ["Fyrri mánuður", "Næsti mánuður"] : ["Fyrri vika", "Næsta vika"];
    const nav = m === "tl" ? "" : `<span class="ny-nav"><button type="button" class="ro-btn ny-ic" data-act="dverk:-1" aria-label="${nl[0]}">${G().CHL}</button><button type="button" class="ro-btn" data-act="dverk:0">Í dag</button><button type="button" class="ro-btn ny-ic" data-act="dverk:1" aria-label="${nl[1]}">${G().CHR}</button></span>`;
    return `<div class="ny-hd ny-dg-hd"><div><h1 class="ny-h1">Verkdagatal</h1><p>${E(undir.filter(Boolean).join(" · "))}</p></div><span class="ny-sp"></span>
      ${sjon}${nav}<button type="button" class="ro-btn ro-p" data-act="dvny2:${dagar.includes(tdk()) ? tdk() : dagar[0]}">+ Verk</button></div>`;
  }
  const leitH = X => `<label class="ny-vk-q"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><input id="dvq" type="search" placeholder="Leita" aria-label="Leita að starfsmanni eða verki" value="${E(X.q)}" autocomplete="off"></label>`;
  function hlidT(X, g) {
    const siur = SIUR.map(([k, l]) => `<button type="button" class="ny-dgp-r ny-vk-sia" data-act="dverkf:${k}" aria-pressed="${X.f === k}"><span class="ny-vk-si">${IC_S[k]}</span><span>${l}</span><em class="${k === "obu" && g.fj.obu ? "ny-vk-w" : ""}">${g.fj[k] || ""}</em></button>`).join("");
    const RLs = tr(() => (window.RL ? RL() : []).filter(r => r.litur), []);
    const flokkar = [...(RLs.length ? RLs.map(r => [r.heiti, r.litur]) : [["Verk og skil", "var(--ny-k-vk)"]]), ["Pantanir", "var(--ny-k-pn)"], ["Innra verk", "var(--ny-k-gr)"], ["Frestir og gjalddagar", "var(--ny-warn)"]];
    return G().hlidar(dd(X.a), { vk: true, mid: `<div class="ny-dgp-h">Sía</div>${leitH(X)}${siur}`, flokkar, manudur: X.m === "m", dagAct: k => "dverka:" + k });
  }
  function vikaT(X, dagar, g) {
    const n = dagar.length, einn = n === 1, wk = k => (dd(k).getDay() + 6) % 7;
    // Rýni 1 (Dagur 11.12): helgin opnast sjálf þegar eitthvað á henni þarf mann (afhending, skil, verk) – ekki fyrir áminningar einar
    // Undir 1280 px (útgáfuþráður 14.12): helgin opnast ekki sjálf – annars verða dálkarnir of mjóir; hnappurinn „Helgin“ opnar hana
    const breidd = (() => { try { return matchMedia("(min-width: 1280px)").matches; } catch (e) { return true; } })();
    const helgiVerk = breidd && dagar.some(k => wk(k) >= 5 && (g.R.get(k) || []).some(it => !AMINNING.has(it.k)));
    const opin = einn || st.helgi || helgiVerk, mjo = k => !einn && wk(k) >= 5 && !opin;
    const cols = dagar.map(k => mjo(k) ? "64px" : "minmax(var(--vk-min, 0px), 1fr)").join(" ");
    const haus = dagar.map(k => { const x = dd(k);
      return `<button type="button" class="ny-vk-dh${k === tdk() ? " ny-td" : ""}${mjo(k) ? " ny-mjo" : ""}" data-act="dtday:v:${k}"><b>${x.getDate()}</b><span>${DS[wk(k)]}</span></button>`; }).join("");
    const stikur = g.band.map(it => { const s0 = Math.max(0, dagar.findIndex(k => k >= it.a)), e0 = (() => { let i = n - 1; while (i > 0 && dagar[i] > it.b) i--; return i; })();
      return stika(it, g, `grid-column:${s0 + 1} / ${e0 + 2}`); }).join("");
    const dalkar = dagar.map(k => { const xs = g.R.get(k) || [];
      if (mjo(k)) return `<div class="ny-vk-col ny-mjo">${xs.map(it => `<i class="ny-bar" style="--c:${litur(it)}" title="${E(merki(it) + (it.t ? " " + it.t : "") + " · " + it.txt)}"></i>`).join("")}</div>`;
      return `<div class="ny-vk-col${k === tdk() ? " ny-td" : ""}">${xs.filter(it => !AMINNING.has(it.k)).map(it => spjald(it, g)).join("")}<button type="button" class="ny-vk-add" data-act="dvny2:${k}">+ Verk</button>${aminningar(xs.filter(it => AMINNING.has(it.k)))}</div>`; }).join("");
    const helgiTakki = !einn && !helgiVerk ? `<button type="button" class="ny-helgi" data-ny-vhelgi aria-pressed="${st.helgi}">${st.helgi ? "Fela helgina" : "Helgin"}</button>` : "";
    return `<div class="ny-vk${einn ? " ny-vk-1" : ""}" style="--cols:${cols}">
      <div class="ny-vk-haus">${haus}</div>
      ${stikur ? `<div class="ny-vk-band">${stikur}</div>` : ""}
      <div class="ny-vk-dagar">${dalkar}</div>${helgiTakki ? `<div class="ny-vk-ht">${helgiTakki}</div>` : ""}</div>`;
  }
  function manT(X, g) {
    return G().manGrind(dd(X.a), k => (g.R.get(k) || []).map(it => ({ c: litur(it), t: it.t || "", txt: it.txt, lok: it.done, attr: `data-act="${E(it.go)}" role="button" tabindex="0" title="${E(merki(it) + " · " + it.txt + (it.sub ? " · " + it.sub : ""))}"` })), k => "dtday:v:" + k);
  }
  function tolva() {
    const X = tr(() => dtVerkSt(), null); if (!X) return "";
    const dagar = X.span(X.m === "tl" ? "v" : X.m, X.a), g = gogn(dagar);
    const main = X.m === "tl" ? `<div class="ny-vk-tl">${tr(() => pfCalHTML(), "")}</div>` : X.m === "m" ? manT(X, g) : vikaT(X, dagar, g);
    return `<div class="ro-skjar ny-dg ny-vkd">${hlidT(X, g)}<section class="ny-dgm">${hausT(X, dagar, g)}${main}</section></div>`;
  }

  /* ---------- Sími ---------- */
  function simi() {
    const X = tr(() => dtVerkSt(), null); if (!X) return "";
    const man = X.m === "m", sel = X.a, s = dd(sel), vik = X.span("v", sel);
    const dagar = man ? X.span("m", sel) : vik, g = gogn(dagar);
    const fj = k => (g.R.get(k) || []).length;
    const pillur = vik.filter((k, i) => i < 5 || fj(k) || k === sel).map(k => { const x = dd(k), n = fj(k);
      // Rýni 7: allt að þrír punktar í lit tegundar; gulbrúnn fremst ef eitthvað er ómannað
      const L = g.R.get(k) || [], C = [...new Set([...(L.some(vantar) ? ["var(--ny-warn)"] : []), ...L.map(litur)])].slice(0, 3);
      return `<button type="button" class="ny-pil${k === sel ? " ny-val" : ""}${k === tdk() ? " ny-td" : ""}" data-act="dverka:${k}" aria-pressed="${k === sel}" aria-label="${DS[(x.getDay() + 6) % 7]} ${x.getDate()}.${n ? " " + n + " atriði" : ""}${L.some(vantar) ? ", ómannað" : ""}"><span>${DS[(x.getDay() + 6) % 7]}</span><b>${x.getDate()}</b><span class="ny-pp">${C.map(c => `<i style="--c:${c}"></i>`).join("")}</span></button>`; }).join("");
    const skref = n => { const x = dd(sel); x.setDate(x.getDate() + n); return iso(x); }, skrefM = n => { const x = dd(sel); x.setDate(1); x.setMonth(x.getMonth() + n); return iso(x); };
    const efst = man ? G().manPunktar(s, k => (g.R.get(k) || []).map(litur), sel, k => `data-act="dverka:${k}"`)
      : `<div class="ny-pillur"><button type="button" class="ny-pil-n" data-act="dverka:${skref(-7)}" aria-label="Fyrri vika">${G().CHL}</button><div class="ny-pil-r">${pillur}</div><button type="button" class="ny-pil-n" data-act="dverka:${skref(7)}" aria-label="Næsta vika">${G().CHR}</button></div>`;
    const seg = `<div class="ny-sm-seg"><span class="ny-seg" role="group" aria-label="Sýn"><button type="button" data-act="dtsyn:v:v" aria-pressed="${!man}">Vika</button><button type="button" data-act="dtsyn:v:m" aria-pressed="${man}">Mánuður</button></span>${man ? `<span class="ny-sp"></span><button type="button" class="ny-pil-n" data-act="dverka:${skrefM(-1)}" aria-label="Fyrri mánuður">${G().CHL}</button><b class="ny-sm-man">${E(Stor(MNL[s.getMonth()]))}</b><button type="button" class="ny-pil-n" data-act="dverka:${skrefM(1)}" aria-label="Næsti mánuður">${G().CHR}</button>` : ""}</div>`;
    const flogur = `<div class="ny-vk-fl">${SIUR.map(([k, l]) => `<button type="button" data-act="dverkf:${k}" aria-pressed="${X.f === k}">${l}${k && g.fj[k] ? ` <em class="${k === "obu" ? "ny-vk-w" : ""}">${g.fj[k]}</em>` : ""}</button>`).join("")}</div>`;
    const gangur = g.band.filter(it => it.a <= sel && it.b >= sel);
    const xs = g.R.get(sel) || [], n = xs.length;
    return `<div class="ro-skjar ny-dg ny-dgs ny-vks">
      <div class="ny-hd ny-dg-hd"><div><p>${E(Stor(MNL[s.getMonth()]))} ${s.getFullYear()} · vika ${G().vikuNr(dd(vik[0]))}</p><h1 class="ny-h1">Verkdagatal</h1></div><button type="button" class="ro-btn ny-ic" data-act="tab:dagatal" aria-label="Mitt dagatal" title="Mitt dagatal">${G().IC_CAL}</button></div>
      ${seg}${efst}${flogur}
      <div class="ny-dgs-t"><b>${E(DL[s.getDay()])} ${s.getDate()}. ${MNS[s.getMonth()]}</b><span>${n ? n + " atriði" : "Ekkert þennan dag"}</span>${sel !== tdk() ? `<button type="button" class="ro-btn" data-act="dverka:${tdk()}">Í dag</button>` : ""}</div>
      ${gangur.length ? `<div class="ny-vk-gh">Í gangi</div><div class="ny-vk-gl">${gangur.map(it => stika(it, g)).join("")}</div>` : ""}
      <div class="ny-vk-sl">${xs.filter(it => !AMINNING.has(it.k)).map(it => spjald(it, g)).join("")}<button type="button" class="ny-vk-add" data-act="dvny2:${sel}">+ Verk</button>${aminningar(xs.filter(it => AMINNING.has(it.k)))}</div>
    </div>`;
  }

  const skjar = () => tr(() => G().simiNu(), false) ? simi() : tolva();
  skjar.nota = () => N3() && !!window.dtVerkSt && !!window.nyDg;
  window.roSkjair = Object.assign(window.roSkjair || {}, { pndag: skjar });

  document.addEventListener("click", e => {
    const t = e.target.closest?.("[data-ny-vhelgi]"); if (!t || !t.closest(".ny-vkd")) return;
    e.preventDefault(); st.helgi = !st.helgi; render();
  });
})();
