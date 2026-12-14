/* Ró – Vörulisti (4.12.2026). Aðeins þegar Ró er virkt. Sömu gögn, síur, röð og áfangastaðir og eldri listarnir:
   UI1V.lvorur / svorur / vvinna (ui1-skjair.js) skila window.__roVL. Hér er aðeins teiknað, í sama formi og Pantanir (ro-pn*-klasar):
   - flokkað eins og áður: Leiga eftir forskeyti vörunúmers · flokki (pakkar sér), Sala og Þjónusta eftir flokki;
   - laust magn: rautt ef ekkert er laust (eða undir lágmarki í sölu), gulbrúnt ef ¼ eða minna er laust (U3-stöðulitir);
   - sími: listi – vnr., heiti, flokkur; hægra megin laust og verð. Breiður listi (WIDE()): tafla með sömu dálkum og áður;
   - innkaupsverð aðeins fyrir admin (D.fj); „Breyta verði“ aðeins fyrir admin (D.verd), eins og áður; í síma (≤480 px) sem tákn í hausnum;
   - tegund (Leigubúnaður · Söluvörur · Þjónusta) er fellilisti; flipar skjásins: Listi · Útleiga · Yfirlit. Engin ný gögn. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TEG = [["lvorur", "Leigubúnaður"], ["svorur", "Söluvörur"], ["vvinna", "Þjónusta"]];
  const no = `<span class="ro-pnno">–</span>`;
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const dags = s => { const x = s ? new Date(String(s).slice(0, 10) + "T12:00:00") : null; return x && !isNaN(x) ? x.getDate() + ". " + MN[x.getMonth()] : ""; };
  const c = (v, cl = "") => `<span class="${cl}">${v}</span>`;
  // Laust: rautt ef ekkert (eða undir lágmarki), gulbrúnt ef ¼ eða minna
  const lTonn = it => it.low || (it.laust === 0 && it.tot > 0) ? " ro-late" : it.tot && it.laust / it.tot <= .25 ? " ro-wtxt" : "";
  const skodun = it => it.skemmd ? `<em class="ro-vlsk">Þarf skoðun</em>` : "";

  const DALKAR = {
    lvorur: () => "84px minmax(0,2fr) 64px 64px 84px 130px 112px",
    svorur: fj => "84px minmax(0,2fr) 64px 64px 88px 76px" + (fj ? " 120px" : "") + " 112px",
    vvinna: () => "84px minmax(0,1.4fr) minmax(0,1.6fr) 90px 112px"
  };
  const HAUS = {
    lvorur: () => ["Vnr.", "Heiti", "Magn", "Laust", "Í viðgerð", "Næst í útleigu", "Verð/dag"],
    svorur: fj => ["Vnr.", "Heiti", "Lager", "Laust", "Í tilboðum", "Lágmark", ...(fj ? ["Innkaupsverð"] : []), "Verð"],
    vvinna: () => ["Vnr.", "Heiti", "Lýsing", "Eining", "Verð"]
  };

  function simaRod(it, k) {
    const und = k === "vvinna" ? it.lysing || "" : [it.fl].filter(Boolean).join(" · ");   // G10: vnr. er í vinstri dálki og eining undir verðinu – ekki aftur hér
    const haegri = k === "vvinna" ? `<b>${E(it.verd)}</b>${it.ein ? `<small>${E(it.ein)}</small>` : ""}`
      : `<b>${E(it.verd)}</b>${it.pk ? "<small>Pakki</small>" : `<small class="${lTonn(it).trim()}">${E(it.laust)} af ${E(it.tot)} laus</small>`}`;
    return `<div class="ro-row ro-pnr ro-vlr" ${it.at}>${c(E(it.nr) || "–", "ro-pnnr")}
      <span><b>${E(it.heiti)}</b>${und || it.skemmd ? `<small>${E(und)}${skodun(it)}</small>` : ""}</span>
      <span class="ro-end ro-pnv">${haegri}</span></div>`;
  }
  function toflurod(it, k, fj) {
    const r = v => c(v, "ro-vlt");
    let cells;
    if (k === "lvorur") cells = [r(it.pk ? no : E(it.tot)), it.pk ? r(no) : c(E(it.laust), "ro-vlt ro-vll" + lTonn(it)), r(it.ov ? `<span class="ro-late">${E(it.ov)}</span>` : no),
      it.naest ? `<span class="ro-vss ro-vnh"><span>${E(dags(it.naest.d))}</span>${it.naest.nr ? `<small>${E(it.naest.nr)}</small>` : ""}</span>` : `<span class="ro-vss ro-vnh">${no}</span>`];
    else if (k === "svorur") cells = [r(E(it.tot)), c(E(it.laust), "ro-vlt ro-vll" + lTonn(it)), r(it.itb ? E(it.itb) : no), r(E(it.lag)), ...(fj ? [r(it.ink ? E(it.ink) : no)] : [])];
    else cells = [it.lysing ? c(E(it.lysing), "ro-pnm") : no, c(E(it.ein) || "–", "ro-pnm")];
    const heiti = `<span><b>${E(it.heiti)}</b>${it.fl || it.skemmd ? `<small>${E(it.fl)}${skodun(it)}</small>` : ""}</span>`;
    return `<div class="ro-row ro-pnr ro-pnt ro-vlr" ${it.at}>${c(E(it.nr) || "–", "ro-pnnr")}${heiti}${cells.join("")}${c(E(it.verd), "ro-pnkr")}</div>`;
  }

  function gogn(t) {
    const v = document.getElementById("view"), D = window.__roVL;
    if (D && D.key === t && v && !v.querySelector(".ro-skjar")) return D;
    window.__roVL = null; tr(() => window.UI1V?.[t]?.(), ""); return window.__roVL && window.__roVL.key === t ? window.__roVL : null;
  }
  function vorulisti() {
    let t = "lvorur"; try { t = tab; } catch (e) {}
    const D = gogn(t); if (!D) return "";
    const tabs = tr(() => secOf(t).tabs, []), k = D.key, fj = !!D.fj;
    const fl = [[t, "Listi"], ...(tabs.some(x => x[0] === "vutl") ? [["vutl", "Útleiga"]] : []), ...(tabs.some(x => x[0] === "vyfir") ? [["vyfir", "Yfirlit"]] : [])];
    const seg = fl.length > 1 ? `<div class="ro-seg ro-flipar" role="tablist" aria-label="Vörulisti">${fl.map(([x, l], i) => `<button type="button" role="tab" data-act="tab:${E(x)}" aria-pressed="${!i}" aria-selected="${!i}">${l}</button>`).join("")}</div>` : "";
    const teg = TEG.filter(([x]) => tabs.some(y => y[0] === x));
    const tegSel = teg.length > 1 ? `<label class="ro-pnsvid"><span class="ro-sr">Tegund</span><select onchange="doAct('tab:'+this.value)" aria-label="Tegund">${teg.map(([x, l]) => `<option value="${x}"${x === t ? " selected" : ""}>${E(l)}</option>`).join("")}</select></label>` : "";
    const flSel = D.fls.length ? `<label class="ro-pnsvid"><span class="ro-sr">Flokkur</span><select onchange="doAct('u1vf:${E(D.fkey)}:'+this.value)" aria-label="Flokkur"><option value="">Allir flokkar</option>${D.fls.map(x => `<option${x === D.fk ? " selected" : ""}>${E(x)}</option>`).join("")}</select></label>` : "";
    const sia = `<div class="ro-chips" role="group" aria-label="Sía">${D.sia.map(([x, l, n]) => `<button type="button" class="ro-chip" data-act="u1vf:${E(k)}:${E(x)}" aria-pressed="${x === D.f && !D.sq}">${E(l)}${n != null ? ` <span>${n}</span>` : ""}</button>`).join("")}</div>`;
    const W = !!D.wide, G = [];
    D.xs.forEach(it => { const g = G[G.length - 1]; if (g && g[0] === it.g) g[1].push(it); else G.push([it.g, [it]]); });
    const dk = DALKAR[k](fj);
    const haus = W && G.length ? `<div class="ro-pnh ro-vlh" style="--pn:${dk}" aria-hidden="true">${HAUS[k](fj).map((h, i, A) => `<span${k === "lvorur" && i === 5 ? ' class="ro-vnh"' : i > 1 && !(k === "vvinna" && i < A.length - 1) ? ' class="ro-r"' : ""}>${h}</span>`).join("")}</div>` : "";
    const listi = G.map(([h, L]) => `<div class="ro-gh"><span><b>${E(h)}</b> · ${L.length}</span></div>
      <div class="ro-grp${W ? " ro-tafla" : ""}" style="${W ? "--pn:" + dk : ""}">${L.map(it => W ? toflurod(it, k, fj) : simaRod(it, k)).join("")}</div>`).join("");
    const TOM = { lvorur: "Enginn leigubúnaður skráður", svorur: "Engar söluvörur skráðar", vvinna: "Engin þjónusta skráð" };
    const tomt = `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>${D.sq ? "Ekkert passar við leitina" : D.f || D.fk ? "Ekkert í þessari síu" : TOM[k]}</b>${D.sq || D.f || D.fk || k === "vvinna" ? "" : "Skráðu fyrstu línuna – eða fluttu inn vörulista úr Excel í Stillingum."}</div></div>`;
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    const verd = D.verd && k !== "vvinna" ? `<button type="button" class="ro-btn ro-vlverd" data-act="verdlota:${E(D.teg)}" aria-label="Breyta verði" title="Breyta verði"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l7.9 7.9a1.4 1.4 0 0 1 0 2l-6.1 6.1a1.4 1.4 0 0 1-2 0z"/><circle cx="8.5" cy="8.5" r="1.5"/></svg><span class="ro-hlb">Breyta verði</span></button>` : "";
    return `<div class="ro-skjar ro-pantanir ro-vorur">
      <div class="ro-head"><div class="ro-title" role="heading" aria-level="1">${E(D.titill || "Vörulisti")}</div><span style="flex:1"></span>${bell}${verd}<button type="button" class="ro-btn ro-p" data-act="fabnew:${E(k)}" aria-label="Nýtt: ${E(D.ny)}">+<span class="ro-hlb"> ${E(D.ny)}</span></button></div>
      ${seg}
      <div class="ro-pnbar">${sia}${tegSel}${flSel}</div>
      ${D.vnr ? `<div class="ro-vlvnr">${D.vnr}</div>` : ""}
      ${haus}${listi || tomt}
    </div>`;
  }
  window.roSkjair = Object.assign(window.roSkjair || {}, { lvorur: vorulisti, svorur: vorulisti, vvinna: vorulisti });
})();
