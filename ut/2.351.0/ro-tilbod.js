/* Ró – Tilboð (4.12.2026). Aðeins þegar Ró er virkt; ro.js kallar á window.roSkjair[tab]().
   Sömu gögn, síur, röð og áfangastaðir og eldri listinn: UI1V.ltilbod/tbl/tbs/tbt (ui1-skjair.js › tlist) skilar
   window.__roTB. Hér er aðeins teiknað, í sama formi og Pantanir (ro-pantanir.js, sömu ro-pn*-klasar):
   - Opin: tveir hópar – Bíða svars (elstu fyrst, „Sent fyrir N dögum“, gulbrúnt eftir 7 daga) og Drög;
   - aðrar síur: eftir mánuði tilboðsins, nýjast fyrst;
   - sími: flokkaður listi, engin upphæð (eins og eldri símalistinn); breiður listi (WIDE()): tafla – Nr., Heiti, (Verkefni), Tímabil, Gildir til, (Stofnandi), Upphæð, Staða;
   - svið (Leiga · Sala · Þjónusta) eru sía, ekki flipar; flipar skjásins: Listi · Yfirlit · Ferill. Engin ný gögn. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const rond = it => tr(() => window.roRL.rond(it.rl), "");
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DS = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const MNL = ["Janúar", "Febrúar", "Mars", "Apríl", "Maí", "Júní", "Júlí", "Ágúst", "September", "Október", "Nóvember", "Desember"];
  const SVID = [["ltilbod", "Öll svið"], ["tbl", "Leiga"], ["tbs", "Sala"], ["tbt", "Þjónusta"]];
  const FLIPAR = [["ltilbod", "Listi"], ["tbyf", "Yfirlit"], ["tbfer", "Ferill"]];
  const dd = s => { const x = s ? new Date(s + "T12:00:00") : null; return x && !isNaN(x) ? x : null; };
  const dagar = s => { const x = dd(s); if (!x) return null; const t = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12); return Math.round((x - t) / 864e5); };
  const stutt = s => { const x = dd(s); if (!x) return ""; const n = dagar(s); return n === 0 ? "Í dag" : n === 1 ? "Á morgun" : n === -1 ? "Í gær" : DS[x.getDay()] + " " + x.getDate() + ". " + MN[x.getMonth()]; };
  const tim = it => { const a = stutt(it.fra), b = it.til && it.til !== it.fra ? stutt(it.til) : ""; return a + (b ? " – " + b : ""); };

  const sent = it => it.stada === "Sent";
  const utr = it => /útrunni/i.test(it.st);
  const bidurLengi = it => sent(it) && !utr(it) && dagar(it.dags) != null && dagar(it.dags) <= -7;
  const hringur = it => it.stada === "Samþykkt" ? "ro-done" : it.stada === "Hafnað" || utr(it) ? "ro-bad" : sent(it) || /staðfest/i.test(it.st) ? "ro-wait" : "";
  const tonn = it => it.stada === "Hafnað" || utr(it) ? " ro-late" : bidurLengi(it) ? " ro-wtxt" : "";
  // Staðan sem texti: „Sent · bíður svars“ verður „Sent fyrir N dögum“ (það sem skiptir máli er hve lengi)
  const stTxt = it => { if (sent(it) && !utr(it)) { const n = -dagar(it.dags); return n > 1 ? "Sent fyrir " + n + " dögum" : n === 1 ? "Sent í gær" : n === 0 ? "Sent í dag" : "Sent"; } return it.st || it.stada; };

  function flokka(xs, f) {
    if (f === "opin") {
      const S = xs.filter(sent).sort((a, b) => String(a.dags).localeCompare(String(b.dags))), D = xs.filter(it => !sent(it));
      return [["Bíða svars", S], ["Drög", D]].filter(([, L]) => L.length);
    }
    const m = new Map(); [...xs].sort((a, b) => String(b.dags).localeCompare(String(a.dags)) || String(b.nr).localeCompare(String(a.nr), "is", { numeric: true }))
      .forEach(it => { const x = dd(it.dags), k = x ? MNL[x.getMonth()] + " " + x.getFullYear() : "Án dagsetningar"; if (!m.has(k)) m.set(k, []); m.get(k).push(it); });
    return [...m];
  }

  const titill = it => it.heiti || it.who || "Tilboð";
  const lin = it => it.linur ? it.linur + (it.linur === 1 ? " lína" : " línur") : "";
  function simaRod(it) {
    return `<div class="ro-row ro-pnr" ${it.at}${rond(it)}><span class="ro-st ${hringur(it)}" title="${E(it.st)}"></span>
      <span><b>${E(titill(it))}</b><small>${E([it.nr, it.heiti ? it.who : "", tim(it)].filter(Boolean).join(" · "))}</small></span>
      <span class="ro-end ro-pnv"><span class="ro-pnhs${tonn(it)}">${E(stTxt(it))}</span></span></div>`;
  }
  const dalkar = (vk, sf) => "18px 64px minmax(0,1fr)" + (vk ? " 84px" : "") + " 168px 96px" + (sf ? " 120px" : "") + " 128px 150px";
  function toflurod(it, vk, sf) {
    const c = (x, cl = "") => `<span class="${cl}">${x}</span>`, no = `<span class="ro-pnno">–</span>`;
    const g = it.gildir ? `<span class="ro-pnd${utr(it) ? " ro-late" : ""}">${E(stutt(it.gildir))}</span>` : no;
    return `<div class="ro-row ro-pnr ro-pnt" ${it.at}${rond(it)}><span class="ro-st ${hringur(it)}"></span>${c(E(it.nr), "ro-pnnr")}
      <span><b>${E(titill(it))}</b><small>${E([it.heiti ? it.who : "", lin(it)].filter(Boolean).join(" · "))}</small></span>
      ${vk ? (it.verk ? c(E(it.verk), "ro-pnm") : no) : ""}${tim(it) ? c(E(tim(it)), "ro-pnd") : no}${["Drög", "Sent"].includes(it.stada) ? g : no}
      ${sf ? (it.sf ? c(E(it.sf), "ro-pnm") : no) : ""}${c(E(it.upph || "–"), "ro-pnkr")}${c(E(stTxt(it)), "ro-pns" + tonn(it))}</div>`;
  }

  function gogn(t) {
    const v = document.getElementById("view"), D = window.__roTB;
    if (D && v && !v.querySelector(".ro-skjar")) return D;
    tr(() => window.UI1V?.[t]?.(), ""); return window.__roTB || null;
  }
  function tilbod() {
    let t = "ltilbod"; try { t = tab; } catch (e) {}
    const D = gogn(t); if (!D) return "";
    const tabs = tr(() => secOf("ltilbod").tabs, []);
    const fl = FLIPAR.filter(([k]) => tabs.some(x => x[0] === k));
    const seg = fl.length > 1 ? `<div class="ro-seg ro-flipar" role="tablist" aria-label="Tilboð">${fl.map(([k, l]) => { const on = k === "ltilbod"; return `<button type="button" role="tab" data-act="tab:${on ? E(t) : k}" aria-pressed="${on}" aria-selected="${on}">${E(l)}</button>`; }).join("")}</div>` : "";
    const svid = SVID.filter(([k]) => k === "ltilbod" || tabs.some(x => x[0] === k));
    const svidSel = svid.length > 2 ? `<label class="ro-pnsvid"><span class="ro-sr">Svið</span><select onchange="doAct('tab:'+this.value)" aria-label="Svið">${svid.map(([k, l]) => `<option value="${k}"${k === t ? " selected" : ""}>${E(l)}</option>`).join("")}</select></label>` : "";
    const sia = `<div class="ro-chips" role="group" aria-label="Sía">${D.sia.map(([k, l, n]) => `<button type="button" class="ro-chip" data-act="u1vf:ltilbod:${k}" aria-pressed="${k === D.f && !D.sq}">${E(l)}${n != null ? ` <span>${n}</span>` : ""}</button>`).join("")}</div>`;
    const W = !!D.wide, G = flokka(D.xs, D.sq ? "" : D.f);
    const vk = W && D.xs.some(it => it.verk), sf = W && D.xs.some(it => it.sf);
    const haus = W && G.length ? `<div class="ro-pnh" style="--pn:${dalkar(vk, sf)}" aria-hidden="true"><span></span><span>Nr.</span><span>Heiti</span>${vk ? "<span>Verkefni</span>" : ""}<span>Tímabil</span><span>Gildir til</span>${sf ? "<span>Stofnandi</span>" : ""}<span class="ro-r">Upphæð án VSK</span><span class="ro-r">Staða</span></div>` : "";
    const listi = G.map(([h, L]) => `<div class="ro-gh"><span><b>${E(h)}</b> · ${L.length}</span></div>
      <div class="ro-grp${W ? " ro-tafla" : ""}" style="${W ? "--pn:" + dalkar(vk, sf) : ""}">${L.map(it => W ? toflurod(it, vk, sf) : simaRod(it)).join("")}</div>`).join("");
    const tomt = `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>${D.sq ? "Ekkert tilboð passar við leitina" : "Engin tilboð hér"}</b>${D.sq ? "" : "Búðu til tilboð eða veldu aðra síu."}${D.sq ? "" : `<button type="button" class="ro-btn ro-t" data-act="fabnew:ltilbod">+ Tilboð</button>`}</div></div>`;
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    return `<div class="ro-skjar ro-pantanir ro-tilbod">
      <div class="ro-head"><div class="ro-title" role="heading" aria-level="1">Tilboð${t !== "ltilbod" ? `<span class="ro-tsub"> · ${E(D.title)}</span>` : ""}</div><span style="flex:1"></span>${bell}<button type="button" class="ro-btn ro-p" data-act="fabnew:ltilbod" aria-label="Nýtt: Tilboð">+<span class="ro-hlb"> Tilboð</span></button></div>
      ${seg}
      <div class="ro-pnbar">${sia}${svidSel}${tr(() => window.roRL.sel(), "")}</div>
      ${haus}${listi || tomt}
    </div>`;
  }
  window.roSkjair = Object.assign(window.roSkjair || {}, { ltilbod: tilbod, tbl: tilbod, tbs: tilbod, tbt: tilbod });
})();
