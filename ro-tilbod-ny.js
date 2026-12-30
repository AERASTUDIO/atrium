/* Nýtt útlit – Tilboð, listinn (Yfirferð Tilboða 30.12.2026, atriði 1 og símahluti atriðis 7; Dagur: Já við öllum 30.12.2026).
   Tillaga: https://claude.ai/artifact/9zJ3DUGgu1Tdrm8QZ4D9Qy (skissa sk8.js). Aðeins þegar html hefur .n3; annars teiknar ro-tilbod.js eins og áður.
   - Haus: Listi · Dálkar (aðeins tölva). Yfirlit fer; gamlir tenglar (tbyf) opna listann og Ferill (tbfer) opnar Dálka.
   - Síur (Staða · Svið · Stofnandi) í spjaldi vinstra megin frá 1280 px, annars röð ofan við listann – sama grind og Pantanir (ny-pan-*).
   - „Þarf aðgerð“ í þessari röð: viðskiptavinur samþykkti, hafnaði eða spurði; samþykkt og vantar pöntun; rennur út innan 3 daga eða rann út; ósvarað í 7 daga.
   - „Staðan“ (aðeins admin): drög, bíða svars, samþykkt síðustu 90 daga og hlutfall samþykktra.
   - Taflan: opin tilboð í „Bíður þín“, „Bíða svars“ og „Drög“; aðrar síur eftir mánuði. Næsta skref er hnappur í línunni.
   - Útrunnið tilboð (gildir til liðið, Drög eða Sent) er eigin sía hér og telst ekki opið í þessum lista. Reiknað; ekkert er skráð. Talningar annars staðar eru óbreyttar.
   Aðgerðir kalla á það sem er til í sala.js (tbst, tbsvara, tbsend, pntb). Nýtt hér: „Fylgja eftir“ (póstur í þráð tilboðsins) og „Framlengja“ (gildir til + 14 dagar).
   Engin ný gögn. window.roTilbodApi er fyrir opna tilboðið. Ný klasanöfn (athuguð við eldri kóða): ny-tb og ny-tb-*. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N3 = () => document.documentElement.classList.contains("n3");
  const DS = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const MNL = ["Janúar", "Febrúar", "Mars", "Apríl", "Maí", "Júní", "Júlí", "Ágúst", "September", "Október", "Nóvember", "Desember"];
  const SV = [["ltilbod", "Öll svið"], ["tbl", "Leiga", "#5682BB", "leiga"], ["tbs", "Sala", "#AB723C", "sala"], ["tbt", "Þjónusta", "#519160", "vinna"]];   // litir: sömu og í Pöntunum
  const BREITT = matchMedia("(min-width: 1280px)"), TOLVA = matchMedia("(min-width: 1024px)");
  [BREITT, TOLVA].forEach(m => m.addEventListener?.("change", () => { if (document.querySelector("#view .ny-tb")) tr(() => render(), 0); }));
  const flipi = () => tr(() => tab, "ltilbod"), opid = () => !!tr(() => DETAIL, null), breytir = () => tr(() => !!MCP, false), fjarmal = () => tr(() => can("fjarmal"), false);
  const d10 = x => String(x || "").slice(0, 10);
  const dd = s => { const x = s ? new Date(d10(s) + "T12:00:00") : null; return x && !isNaN(x) ? x : null; };
  const dagar = s => { const x = dd(s); return x ? Math.round((x - new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12)) / 864e5) : null; };
  const ar = x => x.getFullYear() !== today.getFullYear() && Math.abs(x - today) > 300 * 864e5 ? " " + x.getFullYear() : "";
  const dm = s => { const x = dd(s); return x ? x.getDate() + ". " + MN[x.getMonth()] + ar(x) : ""; };
  const stutt = s => { const n = dagar(s); return n === 0 ? "Í dag" : n === 1 ? "Á morgun" : n === -1 ? "Í gær" : dm(s); };
  const litid = s => stutt(s).toLowerCase();
  function timabil(T) {
    const a = dd(T.fra), b = dd(T.til); if (!a) return "–"; if (!b || +a === +b) return DS[a.getDay()] + " " + dm(T.fra);
    return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear() ? `${a.getDate()}.–${dm(T.til)}` : `${a.getDate()}. ${MN[a.getMonth()]} – ${dm(T.til)}`;
  }
  const et = (n, e, f) => n % 10 === 1 && n % 100 !== 11 ? e : f;
  const net = T => tr(() => window.salaAPI.totals(T).net, 0) || 0, summa = L => L.reduce((a, T) => a + net(T), 0);
  const kr = n => Math.round(n || 0).toLocaleString("de-DE") + " kr.";
  const mkr = n => n >= 1e6 ? (Math.round(n / 1e5) / 10).toFixed(1).replace(".", ",") + " m.kr." : n >= 1e3 ? Math.round(n / 1e3).toLocaleString("de-DE") + " þ.kr." : kr(n);
  const ini = n => { const L = String(n || "").trim().split(/\s+/).filter(Boolean); return (L.length > 1 ? L[0][0] + L[L.length - 1][0] : String(n || "").slice(0, 2)).toUpperCase(); };
  const fornafn = n => String(n || "").trim().split(/\s+/)[0] || "Viðskiptavinur";
  const nafn = T => T.heiti || T.vidskiptavinur || T.tengilidur || "Tilboð";
  const lc = s => String(s || "").trim().toLowerCase();

  /* ---------- Staða tilboðs, leidd af gögnunum ---------- */
  const TB = () => tr(() => window.salaAPI.TB(), []), PN = () => tr(() => window.salaAPI.PN(), []);
  const iGangi = T => ["Drög", "Sent"].includes(T.stada);
  const bidur = T => !!T.bidur && iGangi(T);                                    // viðskiptavinur samþykkti, bíður staðfestingar
  const hafnadi = T => !T.bidur && !!T.vidskHafnad && iGangi(T);                // viðskiptavinur hafnaði, óskráð
  const spurn = T => iGangi(T) ? (T.vidskSvor || []).filter(m => !(T.vidskSvorSvar || {})[String(m.dags || "")]) : [];
  const biduthin = T => bidur(T) || hafnadi(T) || spurn(T).length > 0;
  const utr = T => iGangi(T) && !biduthin(T) && !!T.gildir && dagar(T.gildir) < 0;   // það sem viðskiptavinur hefur svarað bíður þín, ekki útrunnið
  const sentD = T => -(dagar(T.sent || T.dags) ?? 0);
  const pontun = T => PN().find(P => P.tilbodId === T.id);
  const vantar = T => tr(() => window.salaAPI.vantarPontun(T), false);
  const svarD = T => T.samthykkt?.dags || T.hafnad?.dags || T.vidskHafnad?.dags || T.dags;
  const FT = { opin: T => iGangi(T) && !utr(T), drog: T => T.stada === "Drög" && !utr(T), sent: T => T.stada === "Sent" && !utr(T),
    samth: T => T.stada === "Samþykkt", hafnad: T => T.stada === "Hafnað", utr, allt: () => true };
  const SIA = [["opin", "Opin"], ["drog", "Drög"], ["sent", "Bíða svars"], ["samth", "Samþykkt"], ["hafnad", "Hafnað"], ["utr", "Útrunnin"], ["allt", "Öll"]];
  const mk = (t, kl) => `<span class="ro-pnbg${kl ? " " + kl : ""}">${E(t)}</span>`;
  function merki(T) {
    if (bidur(T)) return mk("Samþykkt af viðskiptavini", "ny-tb-g");
    if (hafnadi(T)) return mk("Viðskiptavinur hafnaði", "ro-pnbg-r");
    if (T.stada === "Samþykkt") return vantar(T) ? mk("Vantar pöntun", "ro-pnbg-n") : mk("Samþykkt", "ny-tb-g");
    if (T.stada === "Hafnað") return mk("Hafnað", "ro-pnbg-r");
    if (utr(T)) return mk("Útrunnið", "ro-pnbg-r");
    if (T.stada === "Sent") { const n = sentD(T); return mk(n > 1 ? `Sent · ${n} ${et(n, "dagur", "dagar")}` : n === 1 ? "Sent í gær" : "Sent í dag", n >= 7 ? "ro-pnbg-n" : ""); }
    return mk(T.stada || "Drög");
  }

  /* ---------- Næsta skref ----------
     [heiti, data-…]. Aðgerðir sem spyrja eða opna glugga (samþykki, póstur) eru þær sem fyrir eru í sala.js; hinar eru hér fyrir neðan. */
  function skref(T) {
    if (!breytir()) return null; const id = E(T.id);
    if (bidur(T)) return ["Staðfesta", `data-act="tbst:${id}:Samþykkt"`];
    if (hafnadi(T)) return ["Skrá höfnun", `data-act="tbst:${id}:Hafnað"`];
    if (spurn(T).length) return ["Svara", `data-act="tbsvara:${id}"`];
    if (vantar(T)) return ["Stofna pöntun", `data-ny-tb="pontun:${id}"`];
    if (utr(T)) return ["Framlengja", `data-ny-tb="framl:${id}"`];
    if (T.stada === "Sent") return ["Fylgja eftir", `data-ny-tb="eftir:${id}"`];
    if (T.stada === "Drög") return ["Senda", `data-act="tbsend:${id}"`];
    return null;
  }
  const hnappur = T => { const s = skref(T); return s ? `<button type="button" class="ny-pan-sk" ${s[1]} aria-label="${E(s[0] + " " + (T.nr || ""))}">${s[0]}</button>` : ""; };

  // Framlengt frá deginum í dag, ekki frá gamla deginum: útrunnið tilboð á að gilda í 14 daga héðan í frá
  const EFTIR = 14;
  async function framlengja(id) {
    const T = TB().find(x => x.id === id); if (!T || !iGangi(T)) return;
    const x = new Date(today.getFullYear(), today.getMonth(), today.getDate() + EFTIR, 12), til = isoDay(x), var0 = T.gildir || null;
    if (!await atrJa(`Framlengja tilboð ${T.nr} til ${dm(til)}?\n\n${T.opinber ? "Ný dagsetning sést líka á samþykktartengli viðskiptavinarins." : "Viðskiptavinurinn fær ekki tilkynningu."}`)) return;
    tr(() => window.salaAPI.saveT(id, q => { q.gildir = til; }).then(() => { render(); toast(`${T.nr} gildir til ${dm(til)}`, () => window.salaAPI.saveT(id, q => { q.gildir = var0; }).then(() => render())); }).catch(e => toast(errText(e))), 0);
  }
  async function stofnaPontun(id) {
    const T = TB().find(x => x.id === id); if (!T || !vantar(T)) return;
    const V = T.samthykkt?.vidsk || T.bidur, ar = tr(() => window.salaAPI.arekstrar0(T).length, 0);
    const s = [`Stofna pöntun úr tilboði ${T.nr}?`, ar ? `Ath.: ${ar} ${et(ar, "vara er", "vörur eru")} ekki ${et(ar, "laus", "lausar")} á þessum dögum.` : "", V ? "Pöntunin verður staðfest og viðskiptavinurinn fær staðfestingu í tölvupósti ef netfang er skráð." : "Pöntunin fær sömu línur og dagsetningar og tilboðið."].filter(Boolean).join("\n\n");
    if (await atrJa(s)) doAct("pntb:" + id);
  }
  // Ítrekun í sama póstþræði og tilboðið fór í; án hans (sent úr póstforriti) nýr póstur
  function fylgjaEftir(id, onSent) {
    const T = TB().find(x => x.id === id); if (!T) return;
    const to = T.sentTil || T.netfang || tr(() => findVsk(T.vskId)?.netfang, "") || "", subject = `Tilboð ${T.nr}${T.heiti ? " – " + T.heiti : ""}`;
    const body = `Góðan dag${T.tengilidur ? " " + fornafn(T.tengilidur) : ""},\n\nVið viljum fylgja eftir tilboði ${T.nr}${T.heiti ? " (" + T.heiti + ")" : ""}${T.sent ? " sem við sendum " + dm(T.sent).replace(/\.$/, "") : ""}.${T.gildir && dagar(T.gildir) >= 0 ? ` Það gildir til ${dm(T.gildir).replace(/\.$/, "")}.` : ""}\n\nEr eitthvað sem við getum svarað eða breytt?`;
    if (window.MS?.on?.() && window.poCompose) {
      const o = { to, body, pid: T.verkefniId || "", ...(onSent ? { onSent } : {}) }, nyr = () => poCompose({ ...o, subject });
      if (T.postConv && window.poReplyConv) { toast("Sæki tilboðspóstinn…"); poReplyConv({ ...o, conv: T.postConv, box: T.postBox, fallback: nyr }); } else nyr();
      return;
    }
    const a = document.createElement("a"); a.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- Úrtakið ---------- */
  let ST = "", OLL = false;   // stofnandi ("" allir · "min") og hvort allar aðgerðir sjást. Ekki vistað: falin sía frá í gær ruglar
  let SYN = tr(() => localStorage.getItem("ro-tbsyn"), "") === "dalkar" ? "dalkar" : "listi";
  const eg = () => lc(window.VIEWAS?.email || window.USER?.email), min = T => !!eg() && lc(T.stofnad_af) === eg();
  const iSvidi = (T, k) => { const s = SV.find(x => x[0] === k); return !s?.[3] || (T.linur || []).some(l => l.teg === s[3]); };
  const urtak = (k, st) => TB().filter(T => iSvidi(T, k) && (!window.rlMatch || rlMatch(T)) && (st !== "min" || min(T)));
  // Valin sía er geymd í ui1-skjair.js (u1vf), svo hnappar annars staðar í appinu (t.d. á Í dag) velji áfram rétta síu
  function gogn(t) { window.__roTB = null; tr(() => window.UI1V[t](), ""); const D = window.__roTB; return D && { ...D, f: FT[D.f] ? D.f : "opin" }; }
  const stofnandi = T => tr(() => tbStofnandi(T, true), "") || tr(() => tbStofnandi(T), "") || "";
  const rond = T => tr(() => window.roRL.rond(rlOf(T)), "");
  const linur = T => { const n = (T.linur || []).length; return n ? `${n} ${et(n, "lína", "línur")}` : ""; };
  const fold = s => lc(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ð/g, "d").replace(/þ/g, "th").replace(/æ/g, "ae");

  /* ---------- Haus og síur ---------- */
  function haus(t, all, dk) {
    const s = SV.find(x => x[0] === t), op = all.filter(FT.opin).length, se = all.filter(FT.sent).length;
    const undir = [s?.[3] ? s[1] : "", ST === "min" ? "Mín" : "", `${op} ${et(op, "opið", "opin")}`, se ? `${se} ${et(se, "bíður", "bíða")} svars` : "", "upphæðir án VSK"].filter(Boolean).join(" · ");
    const seg = TOLVA.matches && !opid() ? `<span class="ny-seg ny-pan-seg" role="tablist" aria-label="Tilboð">${[["listi", "Listi"], ["dalkar", "Dálkar"]].map(([k, l]) => { const v = (k === "dalkar") === dk; return `<button type="button" role="tab" data-ny-tb="syn:${k}" aria-pressed="${v}" aria-selected="${v}">${l}</button>`; }).join("")}</span>` : "";
    return `<div class="ny-hd ro-head ny-pan-hd"><div><h1 class="ny-h1"><span class="ny-kv">Tilboð</span></h1><p>${E(undir)}</p></div><span class="ny-sp"></span>${TOLVA.matches ? "" : document.querySelector("#view .smbell")?.outerHTML || ""}${seg}${breytir() ? `<button type="button" class="ro-btn ro-p ny-pan-ny" data-act="fabnew:ltilbod" aria-label="Nýtt: Tilboð">+ Tilboð</button>` : ""}</div>`;
  }
  function siur(t, all, D, dk) {
    const fn = dk || D.sq ? FT.opin : FT[D.f], tabs = tr(() => secOf("ltilbod").tabs, []);
    const svid = SV.filter(([k]) => k === "ltilbod" || tabs.some(x => x[0] === k)).map(([k, l, c]) => ({ k, l, c, n: urtak(k, ST).filter(fn).length }));
    return { stada: dk ? [] : SIA.map(([k, l]) => ({ k, l, n: k === "allt" ? null : all.filter(FT[k]).length, val: k === D.f && !D.sq })), svid: svid.length > 2 ? svid : [],
      min: { n: urtak(t, "min").filter(fn).length, allir: urtak(t, "").filter(fn).length }, rl: tr(() => window.roRL.sel(), "") };
  }
  function spjald(F, t) {
    const h = (at, val, inn, l, n) => `<button type="button" class="ny-pan-f" ${at} aria-pressed="${!!val}">${inn}<span>${E(l)}</span><em>${n ?? ""}</em></button>`;
    return `<aside class="ny-pan-p" aria-label="Síur">${F.stada.length ? `<div class="ny-pan-ph">Staða</div>${F.stada.map(x => h(`data-act="u1vf:ltilbod:${x.k}"`, x.val, "", x.l, x.n)).join("")}` : ""}
      ${F.svid.length ? `<div class="ny-pan-ph">Svið</div>${F.svid.map(x => h(`data-act="tab:${x.k}"`, x.k === t, x.c ? `<i style="background:${x.c}"></i>` : "", x.l, x.n)).join("")}` : ""}
      <div class="ny-pan-ph">Stofnandi</div>${h(`data-ny-tb="st:${ST ? "" : "min"}"`, ST === "min", `<b class="ny-pan-av">${E(ini(window.VIEWAS?.nafn || window.USER?.nafn || ""))}</b>`, "Mín", F.min.n)}
      ${F.rl ? `<div class="ny-pan-ph">Undirflokkur</div>${F.rl}` : ""}</aside>`;
  }
  function rodSiur(F, t) {
    const val = (k, l, xs, cur) => `<label class="ro-pnsvid"><span class="ro-sr">${l}</span><select data-ny-tb-val="${k}" aria-label="${l}">${xs.map(x => `<option value="${x.k}"${x.k === cur ? " selected" : ""}>${E(x.l)} (${x.n})</option>`).join("")}</select></label>`;
    return `<div class="ro-pnbar ny-pan-rod">${F.stada.length ? `<div class="ro-chips" role="group" aria-label="Staða">${F.stada.map(x => `<button type="button" class="ro-chip" data-act="u1vf:ltilbod:${x.k}" aria-pressed="${x.val}">${E(x.l)}${x.n != null ? ` <span>${x.n}</span>` : ""}</button>`).join("")}</div>` : ""}
      <div class="ny-pan-val">${F.svid.length ? val("sv", "Svið", F.svid, t) : ""}${val("st", "Stofnandi", [{ k: "", l: "Allir stofnendur", n: F.min.allir }, { k: "min", l: "Mín", n: F.min.n }], ST)}${F.rl}</div></div>`;
  }

  /* ---------- Þarf aðgerð og Staðan ---------- */
  function adgerd(T) {
    const g = dagar(T.gildir), n = sentD(T);
    if (bidur(T)) return [0, -(dagar(T.bidur.dags) ?? 0), `${fornafn(T.bidur.nafn)} samþykkti ${litid(T.bidur.dags)}`];
    if (hafnadi(T)) return [1, 0, `${fornafn(T.vidskHafnad.nafn)} hafnaði ${litid(T.vidskHafnad.dags)}`];
    if (spurn(T).length) return [2, 0, "spurning frá " + fornafn(spurn(T)[0].nafn)];
    if (vantar(T)) return [3, 0, "samþykkt · vantar pöntun"];
    if (T.stada !== "Sent") return null;
    if (utr(T)) return [4, -g, "rann út " + litid(T.gildir)];
    const os = n > 1 ? `ósvarað í ${n} ${et(n, "dag", "daga")}` : "";
    if (g != null && g <= 3) return [4, -g, ["rennur út " + litid(T.gildir), os].filter(Boolean).join(" · ")];
    return n >= 7 ? [5, n, os] : null;
  }
  const adgerdir = xs => xs.map(T => ({ T, a: adgerd(T) })).filter(x => x.a).sort((x, y) => x.a[0] - y.a[0] || y.a[1] - x.a[1]);
  function lykill(all) {
    const L = adgerdir(all), mx = TOLVA.matches ? 4 : 3, syna = OLL || L.length <= mx ? L : L.slice(0, mx);
    return `<div class="ro-grp ny-w ny-lyk ny-pan-adg"><div class="ny-wh"><b>Þarf aðgerð</b></div>${L.length ? `<div class="ny-big">${L.length}<small>tilboð</small></div>
      <div class="ny-pan-al">${syna.map(({ T, a }) => `<div ${tapAttr("tb", T.id)}><span><b>${E(nafn(T))}</b><small>${E(T.nr + " · " + a[2])}</small></span>${hnappur(T)}</div>`).join("")}</div>
      ${L.length > mx ? `<button type="button" class="ny-pan-oll" data-ny-tb="oll" aria-expanded="${OLL}">${OLL ? "Sýna færri" : `${L.length - mx} til viðbótar`}</button>` : ""}` : `<div class="ny-big ny-txt">Ekkert sem bíður</div>`}</div>`;
  }
  function stadan(all) {
    const d90 = all.filter(T => (dagar(svarD(T)) ?? -999) >= -90), won = d90.filter(FT.samth), lost = d90.filter(FT.hafnad), n = won.length + lost.length;
    const dr = all.filter(FT.drog), se = all.filter(FT.sent), mx = Math.max(summa(dr), summa(se), summa(won), 1);
    const reitur = (l, L, kl, f) => `<button type="button" class="ny-tb-st" data-act="u1vf:ltilbod:${f}"><span>${l}</span><b>${L.length}</b><em>${E(mkr(summa(L)))}</em><i class="${kl}" style="--w:${L.length ? Math.max(4, Math.round(summa(L) / mx * 100)) : 0}%"></i></button>`;
    const nyl = all.filter(FT.samth).sort((a, b) => String(svarD(b)).localeCompare(String(svarD(a)))).slice(0, 2);
    const hvert = T => { const P = pontun(T), V = T.verkefniId ? tr(() => findProj(T.verkefniId), null) : null; return P ? "→ pöntun " + P.nr : vantar(T) ? "vantar pöntun" : V ? "→ verkefni " + V.nr : T.vidskiptavinur || ""; };
    const u7 = se.filter(T => { const g = dagar(T.gildir); return g != null && g >= 0 && g <= 7; });
    return `<div class="ro-grp ny-w ny-tb-stadan"><div class="ny-wh"><b>Staðan</b><span class="ny-tb-m">án VSK</span><span class="ny-sp"></span>${n ? `<span class="ny-tb-hl"><b>${Math.round(won.length / n * 100)} %</b> samþykkt síðustu 90 daga · ${won.length} af ${n}</span>` : ""}</div>
      <div class="ny-tb-sts">${reitur("Drög", dr, "", "drog")}${reitur("Bíða svars", se, "ny-tb-b", "sent")}${reitur("Samþykkt · 90 dagar", won, "ny-tb-gr", "samth")}</div>
      ${nyl.length ? `<div class="ny-tb-ns"><span>Nýlega samþykkt</span>${nyl.map(T => `<div ${tapAttr("tb", T.id)}><b>${E(nafn(T))}</b><small>${E([T.nr, hvert(T)].filter(Boolean).join(" · ").replace(" · →", " →"))}</small><em>${E(kr(net(T)))}</em></div>`).join("")}</div>` : ""}
      <div class="ny-tb-nu">${u7.length ? `<b>${u7.length}</b> tilboð ${et(u7.length, "rennur", "renna")} út næstu 7 daga · ${E(mkr(summa(u7)))}` : "Ekkert rennur út næstu 7 daga"}</div></div>`;
  }

  /* ---------- Taflan, símalistinn og Dálkar ---------- */
  const elst = (a, b) => sentD(b) - sentD(a), nyjast = (a, b) => String(b.dags).localeCompare(String(a.dags)) || String(b.nr).localeCompare(String(a.nr), "is", { numeric: true });
  function flokka(xs, f) {
    if (f === "opin") { const R = { 0: 0, 1: 1, 2: 2 };
      return [["Bíður þín", xs.filter(biduthin).sort((a, b) => R[adgerd(a)[0]] - R[adgerd(b)[0]] || elst(a, b))], ["Bíða svars", xs.filter(T => T.stada === "Sent" && !biduthin(T)).sort(elst)], ["Drög", xs.filter(T => T.stada === "Drög" && !biduthin(T)).sort(nyjast)]].filter(g => g[1].length); }
    const m = new Map(), dag = T => f === "samth" || f === "hafnad" ? svarD(T) : f === "utr" ? T.gildir : T.sent || T.dags;
    [...xs].sort((a, b) => String(dag(b)).localeCompare(String(dag(a))) || nyjast(a, b)).forEach(T => { const x = dd(dag(T)), k = x ? MNL[x.getMonth()] + " " + x.getFullYear() : "Án dagsetningar"; if (!m.has(k)) m.set(k, []); m.get(k).push(T); });
    return [...m];
  }
  const undir = (T, tb) => [T.heiti ? T.vidskiptavinur || T.tengilidur : "", linur(T), tb].filter(Boolean).join(" · ");
  function gildir(T) { const g = dagar(T.gildir); return !iGangi(T) || g == null ? `<span class="ny-tb-no">–</span>` : `<span class="${g < 0 ? "ro-late" : g <= 3 ? "ny-tb-w" : ""}">${E(stutt(T.gildir))}</span>`; }
  function tafla(G) {
    const rod = (T, vis) => { const h = hnappur(T), sf = stofnandi(T);
      return `<div class="ro-row ny-pan-r ny-tb-r${vis && h ? " ny-tb-vis" : ""}" ${tapAttr("tb", T.id)}${rond(T)}><span class="ro-pnnr ny-pan-nr">${E(T.nr)}</span><span class="ny-pan-t"><b>${E(nafn(T))}</b><small>${E(undir(T))}<i class="ny-tb-tm"> · ${E(timabil(T))}</i></small></span>
        <span class="ny-pan-d ny-tb-td">${E(timabil(T))}</span><span>${merki(T)}</span><span class="ny-pan-d">${gildir(T)}</span><span class="ny-pan-kr">${E(kr(net(T)))}</span><span class="ny-tb-h">${sf ? `<b class="ny-pan-av" title="Stofnandi: ${E(sf)}">${E(ini(sf))}</b>` : ""}${h}</span></div>`; };
    return `<div class="ro-grp ny-w ny-pan-tb ny-tb-tb"><div class="ro-pnh ny-pan-r ny-pan-h ny-tb-r"><span>Nr.</span><span>Tilboð</span><span class="ny-tb-td">Tímabil</span><span>Staða</span><span>Gildir til</span><span class="ny-pan-kr">Upphæð án VSK</span><span></span></div>
      ${G.map(([h, L]) => `<div class="ny-pan-g${h === "Bíður þín" ? " ny-pan-gi" : ""}">${E(h)}<em>${L.length}</em></div>${L.map(T => rod(T, h === "Bíður þín")).join("")}`).join("")}</div>`;
  }
  // Upphæð í síma aðeins með réttinum fjarmal: eldri símalistinn sýndi starfsmanni hana ekki
  const simar = G => G.map(([h, L]) => `<div class="ro-gh"><span><b class="${h === "Bíður þín" ? "ro-idag" : ""}">${E(h)}</b> · ${L.length}</span></div><div class="ro-grp">${L.map(T =>
    `<div class="ro-row ny-tb-s" ${tapAttr("tb", T.id)}${rond(T)}><span class="ny-tb-sh"><b>${E(nafn(T))}</b><small>${E([T.nr, T.heiti ? T.vidskiptavinur || T.tengilidur : "", T.fra ? timabil(T) : ""].filter(Boolean).join(" · "))}</small></span><span class="ro-end ny-tb-se">${merki(T)}${TOLVA.matches || fjarmal() ? `<small>${E(kr(net(T)))}</small>` : ""}</span></div>`).join("")}</div>`).join("");
  // Dálkar (áður Ferill): sama form og á Pöntunum. Útrunnin tilboð sjást ekki hér; þau eru undir síunni Útrunnin
  function dalkar(all) {
    const fj = fjarmal(), lok = all.filter(T => ["Samþykkt", "Hafnað"].includes(T.stada) && (dagar(svarD(T)) ?? -999) >= -90).sort((a, b) => String(svarD(b)).localeCompare(String(svarD(a))));
    const C = [["Drög", all.filter(FT.drog).sort((a, b) => biduthin(b) - biduthin(a) || nyjast(a, b)), "ekki enn send"], ["Bíða svars", all.filter(FT.sent).sort((a, b) => biduthin(b) - biduthin(a) || elst(a, b)), "elstu fyrst"], ["Svarað", lok, "síðustu 90 dagar"]];
    return `<div class="ro-pndlk">${C.map(([h, L, u]) => { const s = summa(h === "Svarað" ? L.filter(FT.samth) : L);
      return `<section class="ro-pndc" aria-label="${h}"><div class="ro-pndc-h"><b>${h}</b> <span>${L.length}</span><small>${E(fj && L.length ? mkr(s) + (h === "Svarað" ? " samþykkt" : "") : u)}</small></div>${L.map(T =>
        `<div class="ro-pndk" ${tapAttr("tb", T.id)}${rond(T)}><span class="ro-pndk-h"><b>${E(T.nr)}</b>${merki(T)}</span><span class="ro-pndk-t">${E(nafn(T))}</span><small>${E([T.heiti ? T.vidskiptavinur || T.tengilidur : "", kr(net(T))].filter(Boolean).join(" · "))}</small></div>`).join("") || `<div class="ro-pndc-0">Ekkert</div>`}</section>`; }).join("")}</div>`;
  }
  const tomt = (sq, f) => `<div class="ro-grp ny-w ny-pan-0"><b>${sq ? "Ekkert tilboð passar við leitina" : f === "utr" ? "Engin útrunnin tilboð" : "Engin tilboð hér"}</b>${sq || f === "utr" ? "" : `<span>Búðu til tilboð eða veldu aðra síu.</span>`}</div>`;

  /* ---------- Skjárinn ---------- */
  function listi() {
    const t = flipi(), D = gogn(t); if (!D) return null;
    const all = urtak(t, ST), dk = TOLVA.matches && !opid() && !D.sq && SYN === "dalkar", W = TOLVA.matches && !opid(), hlid = BREITT.matches && !opid();
    const q = D.sq && TOLVA.matches ? fold(window.u1Q || "") : "";   // í síma síar ro-listaleit.js línurnar
    const xs = D.sq ? all.filter(T => !q || fold([T.nr, T.heiti, T.vidskiptavinur, T.tengilidur].join(" ")).includes(q)) : all.filter(FT[D.f]), G = flokka(xs, D.sq ? "allt" : D.f);
    const F = siur(t, all, D, dk), top = opid() || D.sq || dk ? "" : `<div class="ny-pan-top${W && fjarmal() ? "" : " ny-tb-ein"}">${lykill(all)}${W && fjarmal() ? stadan(all) : ""}</div>`;
    const s = `<div class="ro-skjar ny-idag ny-pan ny-tb${opid() ? " ny-pan-mjo" : ""}">${haus(t, all, dk)}${hlid ? "" : rodSiur(F, t)}${top}${dk ? dalkar(all) : !G.length ? tomt(D.sq, D.f) : W ? tafla(G) : simar(G)}</div>`;
    return hlid ? `<div class="ny-pan-y">${spjald(F, t)}${s}</div>` : s;
  }

  /* ---------- Smellir ----------
     Á window í capture: á undan opnun línunnar og fjölvali (fjolval.js) */
  window.addEventListener("click", e => {
    const b = e.target.closest?.("[data-ny-tb]"); if (!b) return; e.preventDefault(); e.stopPropagation();
    const [op, a] = b.dataset.nyTb.split(":");
    if (op === "syn") { SYN = a; tr(() => localStorage.setItem("ro-tbsyn", a), 0); render(); }
    else if (op === "st") { ST = a; render(); }
    else if (op === "oll") { OLL = !OLL; render(); }
    else if (op === "eftir") fylgjaEftir(a);
    else if (op === "framl") framlengja(a);
    else if (op === "pontun") stofnaPontun(a);
  }, true);
  document.addEventListener("change", e => { const s = e.target.closest?.("[data-ny-tb-val]"); if (!s) return; if (s.dataset.nyTbVal === "sv") doAct("tab:" + s.value); else { ST = s.value; render(); } });

  const R = window.roSkjair = window.roSkjair || {};
  SV.forEach(([k]) => { const fyrri = R[k]; R[k] = () => { if (N3() && window.salaAPI) { try { const h = listi(); if (h) return h; } catch (e) { console.warn("tilbod ny", e); } } return fyrri(); }; });
  const visa = syn => { const f = () => { if (syn) SYN = syn; tab = "ltilbod"; tr(() => localStorage.setItem("aera-tab", "ltilbod"), 0); return R.ltilbod(); }; f.nota = () => N3() && !!window.salaAPI && !opid(); return f; };
  R.tbyf = visa("listi"); R.tbfer = visa("dalkar");
  window.roTilbodApi = { merki, skref, hnappur, adgerd, bidur, hafnadi, spurn, utr, vantar, pontun, sentD, timabil, dm, stutt, framlengja, fylgjaEftir, stofnaPontun };
})();
