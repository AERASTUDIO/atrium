/* Ró – Reikningar (4.12.2026). Aðeins þegar Ró er virkt (og aðeins admin sér Reikninga, eins og áður).
   Sömu gögn, síur, hópar, röð og áfangastaðir og eldri listinn: UI1V.trk (ui1-skjair.js) skilar window.__roRK –
   óreikningsfært (eftir verkefni), afhentar pantanir án reiknings og reikningar. Hér er aðeins teiknað, í sama formi og
   Pantanir og Tilboð (ro-pn*-klasar):
   - Óinnheimt (sjálfgefið): þrír hópar – Óreikningsfært · Pantanir án reiknings · Ógreiddir reikningar;
   - upphæð sést í síma líka (eldri símalistinn sýndi hana); gjalddagi rauður ef fram yfir, gulbrúnn innan 3 daga;
   - flipar skjásins: Listi · Yfirlit; „+ Reikningur“ opnar sama og áður (rknew:). Engin ný gögn. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DS = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const dd = s => { const x = s ? new Date(s + "T12:00:00") : null; return x && !isNaN(x) ? x : null; };
  const dagar = s => { const x = dd(s); if (!x) return null; const t = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12); return Math.round((x - t) / 864e5); };
  const stutt = s => { const x = dd(s); if (!x) return ""; const n = dagar(s); return n === 0 ? "Í dag" : n === 1 ? "Á morgun" : n === -1 ? "Í gær" : DS[x.getDay()] + " " + x.getDate() + ". " + MN[x.getMonth()]; };
  const bil = (a, b) => a ? stutt(a) + (b && b !== a ? " – " + stutt(b) : "") : "";
  const no = `<span class="ro-pnno">–</span>`;

  // Óreikningsfært: hópurinn segir það þegar – staðan sýnir klukkustundirnar í staðinn
  // Raðir: þrjár tegundir, eitt form – { hringur, nr, titill, undir, dags, gjd, staða, upphæð, tónn }
  const fra = x => ({ at: x.at, st: x.engin ? "ro-bad" : "", nr: "", t: x.who, u: x.verk, dags: bil(x.d0, x.d1), gjd: "", s: x.engin ? "Ekkert tímagjald" : x.h || "Óreikningsfært", tonn: x.engin ? " ro-late" : "", upph: x.upph });
  const pon = P => ({ at: P.at, st: "ro-wait", nr: P.nr, t: P.who || P.heiti, u: P.who ? P.heiti : "", dags: stutt(P.dags), gjd: "", s: "Án reiknings", tonn: " ro-wtxt", upph: P.upph });
  const rei = r => ({ at: r.at, st: r.stada === "Greitt" ? "ro-done" : r.late ? "ro-bad" : r.stada === "Ógilt" ? "" : "ro-wait", nr: r.nr, t: r.who, u: r.verk, bk: r.bk, dags: stutt(r.dags), gjd: r.gjd ? stutt(r.gjd) : "", gtonn: r.late ? " ro-late" : r.brat ? " ro-wtxt" : "",
    s: r.late && r.stada !== "Ógilt" ? "Fram yfir" : r.stada, tonn: r.late ? " ro-late" : "", upph: r.upph, ogilt: r.stada === "Ógilt" });

  function simaRod(x) {
    const haegri = x.gjd && x.s !== "Greitt" && x.s !== "Ógilt" ? (x.s === "Fram yfir" ? "Fram yfir · " : "Gjalddagi ") + x.gjd : x.s;
    return `<div class="ro-row ro-pnr${x.ogilt ? " ro-lidid" : ""}" ${x.at}><span class="ro-st ${x.st}"></span>
      <span><b>${E(x.t || "–")}</b><small>${E([x.nr, x.u].filter(Boolean).join(" · "))}</small></span>
      <span class="ro-end ro-pnv"><b>${x.upph ? E(x.upph) : ""}</b><small class="${x.tonn || x.gtonn || ""}">${E(haegri)}</small></span></div>`;
  }
  const DALKAR = "18px 64px minmax(0,1fr) 150px 112px 128px 132px";
  function toflurod(x) {
    const c = (v, cl = "") => `<span class="${cl}">${v}</span>`;
    return `<div class="ro-row ro-pnr ro-pnt${x.ogilt ? " ro-lidid" : ""}" ${x.at}><span class="ro-st ${x.st}"></span>${x.nr ? c(E(x.nr), "ro-pnnr") : no}
      <span><b>${E(x.t || "–")}${x.bk || ""}</b><small>${E(x.u || "")}</small></span>
      ${x.dags ? c(E(x.dags), "ro-pnd") : no}${x.gjd ? c(E(x.gjd), "ro-pnd" + (x.gtonn || "")) : no}${c(E(x.s), "ro-pns" + (x.tonn || ""))}${x.upph ? c(E(x.upph), "ro-pnkr") : no}</div>`;
  }

  function gogn() {
    const v = document.getElementById("view"), D = window.__roRK;
    if (D && v && !v.querySelector(".ro-skjar")) return D;
    tr(() => window.UI1V?.trk?.(), ""); return window.__roRK || null;
  }
  function reikningar() {
    if (!tr(() => can("fjarmal"), false)) return "";   // aðeins admin sér reikninga – ekki treyst á að stikan feli liðinn
    const D = gogn(); if (!D) return "";
    const tabs = tr(() => secOf("trk").tabs, []), yf = tabs.some(x => x[0] === "rkyf");
    const seg = yf ? `<div class="ro-seg ro-flipar" role="tablist" aria-label="Reikningar"><button type="button" role="tab" data-act="tab:trk" aria-pressed="true" aria-selected="true">Listi</button><button type="button" role="tab" data-act="tab:rkyf" aria-pressed="false" aria-selected="false">Yfirlit</button></div>` : "";
    const sia = `<div class="ro-chips" role="group" aria-label="Sía">${D.sia.map(([k, l, n]) => `<button type="button" class="ro-chip" data-act="u1vf:trk:${k}" aria-pressed="${k === D.f && !D.sq}">${E(l)} <span>${E(n)}</span></button>`).join("")}</div>`;
    const W = !!D.wide, allt = D.f === "allt" && !D.sq;
    const G = [["Óreikningsfært", D.ub.map(fra)], ["Pantanir án reiknings", D.pn.map(pon)], [allt ? "Ógreiddir reikningar" : "Reikningar", D.rk.map(rei)]].filter(([, L]) => L.length);
    const haus = W && G.length ? `<div class="ro-pnh" style="--pn:${DALKAR}" aria-hidden="true"><span></span><span>Nr.</span><span>Kaupandi</span><span>Dags.</span><span>Gjalddagi</span><span>Staða</span><span class="ro-r">Upphæð án VSK</span></div>` : "";
    const listi = G.map(([h, L]) => `<div class="ro-gh"><span><b>${E(h)}</b> · ${L.length}</span></div>
      <div class="ro-grp${W ? " ro-tafla" : ""}" style="${W ? "--pn:" + DALKAR : ""}">${L.map(W ? toflurod : simaRod).join("")}</div>`).join("");
    const tomt = `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>Ekkert hér</b>Veldu aðra síu eða búðu til reikning.</div></div>`;
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    const man = tr(() => window.manadarReikn?.(), "");   // Mánuðurinn í Atrium fyrstu 10 daga mánaðar (manadar.js, Yfirferð 8.12)
    return `<div class="ro-skjar ro-pantanir ro-reikn">
      <div class="ro-head"><div class="ro-title" role="heading" aria-level="1">Reikningar</div><span style="flex:1"></span>${bell}<button type="button" class="ro-btn ro-p" ${D.nyr} aria-label="Nýtt: Reikningur">+<span class="ro-hlb"> Reikningur</span></button></div>
      ${seg}
      ${man ? `<div class="ro-rkman">${man}</div>` : ""}
      <div class="ro-pnbar">${sia}</div>
      ${D.anVerk ? `<div class="ro-eldra ro-rkan">${D.anVerk}</div>` : ""}
      ${haus}${listi || tomt}
    </div>`;
  }
  window.roSkjair = Object.assign(window.roSkjair || {}, { trk: reikningar });
})();
