/* Lagerhamur (2.233.0, tillögur U13 og U16) – fjórir stórir hnappar fyrir lagerinn: Pakka, Afhenda, Skila, Bilað.
   Hver hnappur opnar skannann (qr.js) á réttri pöntun; ef fleiri en ein pöntun á við er valið úr stuttum lista. Engin fjármál.
   - Spjaldið „Lager“ efst á heimaskjá vettvangs (vett-ui.js) og á Í dag (IDAG_EXT, sjálfgefið á hjá vettvangi, falið hjá öðrum).
   - U16: neðsta stika símans hjá vettvangi með leigu/sölu verður Í dag · Pakka · Skila · Meira (simi/skel.js kallar lagerStika()).
   Aðeins þar sem Pantanir eru virkar og skanni (qr) er til. */
(function () {
  if (window.__lager) return; window.__lager = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const on = () => tr(() => ON("pantanir") && (ON("leiga") || ON("sala")), false) && !!window.salaAPI && !!window.qrScanOrder;
  const vett = () => tr(() => USER.hlutverk === "vettvangur", false);
  const I = { pakka: '<path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4z"/><path d="M3.5 8L12 12l8.5-4M12 12v8"/>', afhenda: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    skila: '<path d="M9 14l-4-4 4-4"/><path d="M5 10h9a5 5 0 0 1 0 10h-3"/>', bilad: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.4-.6-.6-2.4z"/>' };
  const svg = (k, s = 26) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

  function listar() {
    const t = new Date(), ti = iso(t); t.setDate(t.getDate() + 1); const mo = iso(t), PN = tr(() => salaAPI.PN(), []), d10 = x => String(x || "").slice(0, 10);
    const pakka = tr(() => (window.pakkListi ? pakkListi() : []).filter(x => x.s.done < x.s.tot).map(x => x.P), []);
    const afhenda = PN.filter(P => ["Ný", "Staðfest"].includes(P.stada) && P.fra && d10(P.fra) <= mo).sort((a, b) => String(a.fra).localeCompare(String(b.fra)));
    const skila = PN.filter(P => P.stada === "Afhent").sort((a, b) => String(a.til || a.fra).localeCompare(String(b.til || b.fra)));
    return { pakka, afhenda, skila, ti };
  }
  const nm = P => (P.nr || "") + (P.heiti && P.heiti !== "Pöntun" ? " " + P.heiti : "");
  function velja(titill, xs, fn, sub) {
    if (!xs.length) return; if (xs.length === 1) return fn(xs[0].id);
    sheet.innerHTML = `<h3 id="sheet-h">${E(titill)}</h3><div class="lgval">${xs.slice(0, 12).map(P => `<button type="button" class="lgvr" data-lgv="${E(P.id)}"><b>${E(nm(P))}</b><small>${E(sub(P))}</small></button>`).join("")}</div>
      <div class="actions"><button type="button" class="btn" id="lg-x">Hætta við</button></div>`;
    sheetwrap.hidden = false; document.getElementById("lg-x").onclick = closeSheet;
    sheet.querySelectorAll("[data-lgv]").forEach(b => b.onclick = () => { closeSheet(); fn(b.dataset.lgv); });
  }
  const dt = x => tr(() => dIS(String(x).slice(0, 10)), String(x || "").slice(0, 10));
  function adgerd(k) {
    if (!on()) return toast("Lagerinn þarf Pantanir og skanna.");
    const L = listar(), who = P => P.vidskiptavinur || P.tengilidur || "";
    if (k === "pakka") { if (!L.pakka.length) return toast("Ekkert ópakkað í dag eða á morgun"); return velja("Pakka", L.pakka, id => pnPickScan(id), P => [P.afhKl ? "kl. " + P.afhKl : dt(P.fra), who(P)].filter(Boolean).join(" · ")); }
    if (k === "afhenda") { if (!L.afhenda.length) return toast("Engin afhending í dag eða á morgun"); return velja("Afhenda", L.afhenda, id => qrScanOrder(id, "ut"), P => [dt(P.fra), who(P)].filter(Boolean).join(" · ")); }
    if (k === "skila") { if (!L.skila.length) return toast("Ekkert úti – engin skil"); return velja("Skila", L.skila, id => qrScanOrder(id, "inn"), P => ["skil " + dt(P.til || P.fra), who(P)].filter(Boolean).join(" · ")); }
    if (k === "bilad") { if (window.qrScan) return qrScan(); return toast("Skanninn er ekki virkur"); }
  }
  window.lagerAdgerd = adgerd;
  function spjald() {
    if (!on()) return "";
    const L = listar(), seint = L.skila.filter(P => String(P.til || P.fra).slice(0, 10) < L.ti).length;
    const b = (k, l, n, s) => `<button type="button" class="lgb" data-lager="${k}">${svg(k)}<b>${E(l)}</b><small>${E(s)}</small>${n ? `<span class="lgn">${n}</span>` : ""}</button>`;
    return `<section class="card lgcard"><div class="uhch"><h3>Lager</h3>${(() => { const n = verkListi().length; return n ? `<a href="#" class="m" data-act="verkst">Verkstæði · ${n}</a>` : `<span class="m">Skannaðu eða veldu pöntun</span>`; })()}</div><div class="lggrid" style="display:grid!important;grid-template-columns:repeat(var(--lgc,4),minmax(0,1fr))!important">
      ${b("pakka", "Pakka", L.pakka.length, L.pakka.length ? "ópakkað í dag og á morgun" : "ekkert að pakka")}${b("afhenda", "Afhenda", L.afhenda.length, L.afhenda.length ? "fer út í dag og á morgun" : "ekkert að afhenda")}
      ${b("skila", "Skila", L.skila.length, seint ? seint + " komið fram yfir" : L.skila.length ? "úti núna" : "ekkert úti")}${b("bilad", "Bilað", 0, "skannaðu og skráðu skemmd")}</div></section>`;
  }
  window.lagerSpjald = spjald;
  Object.assign(window.IDAG_EXT = window.IDAG_EXT || {}, { lager: ["Lager", "Pakka, Afhenda, Skila og Bilað með skanna", 3, spjald, vett() ? 1 : 0] });
  document.addEventListener("click", e => { const b = e.target.closest("[data-lager]"); if (!b) return; e.preventDefault(); e.stopPropagation(); adgerd(b.dataset.lager); }, true);
  // U16: neðsta stikan hjá vettvangi með leigu/sölu – skilar HTML eða "" (þá venjuleg stika)
  window.lagerStika = (it, ic) => { if (!vett() || !on()) return ""; const L = listar();
    const lb = (k, icon, label, n) => `<button type="button" class="tab smbt" data-lager="${k}" aria-label="${E(label)}">${svg(icon, 22)}<span>${E(label)}</span>${n ? `<em>${n}</em>` : ""}</button>`;
    return it("heim", "yfirlit", "home", "Í dag") + lb("pakka", "pakka", "Pakka", L.pakka.length) + lb("skila", "skila", "Skila", L.skila.length) + it("meira", "meira", "more", "Meira"); };

  /* ---------- 2.234.0 (F15): Verkstæði – allt sem er bilað eða í viðgerð á einum lista ----------
     Opnar skemmdir (vara.skemmdir, stada opin|vidgerd) og eintök sem eru ekki í lagi (eintok.stada). Það sem er ekki í lagi dettur úr
     framboði (u1Ovirk / upptekid). „Í viðgerð“ og „Komið í lag“ nota sömu aðgerð og Ástand-flipi vörunnar (u1dmgX); saga helst á vörunni. */
  const ST = { ok: "Í lagi", skodun: "Þarf að skoða", vidgerd: "Í viðgerð", tynt: "Týnt" };
  function verkListi() {
    const out = [];
    tr(() => salaAPI.VR(), []).forEach(v => { const dm = (v.skemmdir || []).filter(x => x.stada !== "lokid"), nr = new Set(dm.map(x => x.eintak));
      dm.forEach(x => out.push({ v, x, nr: x.eintak || "", stada: x.stada === "vidgerd" ? "vidgerd" : "skodun", lys: x.lysing || "", dags: x.dags || "" }));
      (v.eintok || []).filter(e => e.stada && e.stada !== "ok" && !nr.has(e.nr)).forEach(e => out.push({ v, e, nr: e.nr, stada: e.stada, lys: "", dags: "" })); });
    return out.sort((a, b) => (a.stada === "skodun" ? 0 : 1) - (b.stada === "skodun" ? 0 : 1) || String(b.dags).localeCompare(String(a.dags)));
  }
  window.verkstaediListi = verkListi;
  function verkstaedi() {
    const L = verkListi(), M = tr(() => MCP, false);
    sheet.innerHTML = `<h3 id="sheet-h">Verkstæði</h3><p class="hint" style="margin:0 0 10px">Það sem er bilað, í skoðun eða í viðgerð. Það dettur úr framboði þar til það er komið í lag.</p>
      ${L.length ? `<div class="lgval">${L.map((r, i) => `<div class="lgvr lgvk"><b>${E(r.v.heiti)}${r.nr ? " · " + E(r.nr) : ""}</b><small>${E([ST[r.stada] || r.stada, r.lys, r.dags ? tr(() => dIS(String(r.dags).slice(0, 10)), "") : "", r.x?.ref ? "við skil " + r.x.ref : ""].filter(Boolean).join(" · "))}</small>
        ${M ? `<span class="lgvb">${r.x && r.stada === "skodun" ? `<button type="button" class="btn sm" data-vs="${i}:vidgerd">Í viðgerð</button>` : ""}<button type="button" class="btn sm primary" data-vs="${i}:ok">Komið í lag</button></span>` : ""}</div>`).join("")}</div>`
        : `<div class="empty">Ekkert á verkstæði – allt í lagi.</div>`}
      <div class="actions"><button type="button" class="btn" id="vs-x">Loka</button></div>`;
    sheetwrap.hidden = false; document.getElementById("vs-x").onclick = closeSheet;
    sheet.querySelectorAll("[data-vs]").forEach(b => b.onclick = async () => { const [i, st] = b.dataset.vs.split(":"), r = L[+i]; if (!r) return; b.disabled = true;
      try { if (r.x) { await Promise.resolve(doAct("u1dmgX:" + r.v.id + ":" + r.x.id + ":" + (st === "ok" ? "lokid" : "vidgerd"))); }
        if (st === "ok" && r.nr) await saveSnapshot(s => { const v = (s.vorur || []).find(y => String(y.id) === String(r.v.id)); const e = v && (v.eintok || []).find(y => y.nr === r.nr); if (e && e.stada !== "ok") e.stada = "ok"; });
        toast(st === "ok" ? r.v.heiti + " komið í lag" : r.v.heiti + " í viðgerð"); setTimeout(verkstaedi, 300); } catch (e) { b.disabled = false; toast(tr(() => errText(e), "Villa")); } });
  }
  window.verkstaedi = verkstaedi;
  Object.assign(window.ACT_EXT = window.ACT_EXT || {}, { verkst: () => verkstaedi() });
  (window.BM_EXT = window.BM_EXT || []).push(() => { const L = verkListi().filter(r => r.stada === "skodun"); if (!L.length || !tr(() => USER.hlutverk !== "vettvangur", true)) return [];
    return [{ grp: "Lager", k: "Verkstæði", title: L.length + (L.length === 1 ? " hlutur þarf skoðun" : " hlutir þurfa skoðun"), sub: L.slice(0, 3).map(r => r.v.heiti + (r.nr ? " " + r.nr : "")).join(", ") + " – úr framboði þar til lagað", date: "", pill: "Verkstæði", act: "verkst" }]; });
})();
