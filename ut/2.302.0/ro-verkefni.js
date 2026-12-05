/* Ró – Verkefni (4.12.2026). Aðeins þegar Ró er virkt. Verkefni er undir „Meira“ í stikunni, eða í hópnum Vinna þar sem
   Pantanir eru ekki (t.d. AERA). Sömu gögn, síur, röð og áfangastaðir og eldri listinn: UI1V.verk/lverk/sverk/tverk
   (ui1-skjair.js › vlist) skilar window.__roVK. Hér er aðeins teiknað, í sama formi og Pantanir (ro-pn*-klasar):
   - Í gangi / Mín: flokkað eftir skilum – Komið fram yfir · Skil næstu 7 daga · Síðar · Án skiladags · Afhent (sama röð innan hóps: nýjast fyrst);
   - tímar á móti áætlun: gulbrúnt yfir 80 %, rautt yfir 100 % (U3-stöðulitir);
   - sími: listi; breiður listi (WIDE()): tafla – Nr., Heiti, (Svið/Verkflokkur), Starfsfólk, Tímar, Skil, Staða;
   - svið (Leiga · Sala · Þjónusta) og verkflokkar eru fellilistar; flipar skjásins: Listi · Yfirlit. Engin ný gögn. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const rond = it => tr(() => window.roRL.rond(it.rl), "");
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DS = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];
  const MN = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sep.", "okt.", "nóv.", "des."];
  const SVID = [["verk", "Öll svið"], ["lverk", "Leiga"], ["sverk", "Sala"], ["tverk", "Þjónusta"]];
  const dd = s => { const x = s ? new Date(s + "T12:00:00") : null; return x && !isNaN(x) ? x : null; };
  const dagar = s => { const x = dd(s); if (!x) return null; const t = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12); return Math.round((x - t) / 864e5); };
  const stutt = s => { const x = dd(s); if (!x) return ""; const n = dagar(s); return n === 0 ? "Í dag" : n === 1 ? "Á morgun" : n === -1 ? "Í gær" : DS[x.getDay()] + " " + x.getDate() + ". " + MN[x.getMonth()] + (x.getFullYear() !== today.getFullYear() ? " " + x.getFullYear() : ""); };
  const H = n => tr(() => num(Math.round((+n || 0) * 10) / 10), String(Math.round((+n || 0) * 10) / 10));
  const no = `<span class="ro-pnno">–</span>`;

  // Skilað (Afhent) er ekki seint og ekki „á næstunni“ – skiladagurinn er liðinn frestur, ekki opinn (5.12.2026)
  const skilad = it => it.lokid || it.skilad;
  const seint = it => !skilad(it) && it.skil && dagar(it.skil) < 0;
  const bratt = it => !skilad(it) && it.skil && dagar(it.skil) >= 0 && dagar(it.skil) <= 7;
  const hlutf = it => it.a ? it.h / it.a : 0;
  const ttonn = it => hlutf(it) >= 1 ? " ro-late" : hlutf(it) >= .8 ? " ro-wtxt" : "";
  const hringur = it => it.lokid ? "ro-done" : seint(it) ? "ro-bad" : it.h > 0 ? "ro-half" : "";
  const timar = it => H(it.h) + (it.a ? " / " + H(it.a) : "") + " klst.";

  function flokka(xs, f) {
    if (f !== "gangi" && f !== "min") return [[f === "lokid" ? "Lokið" : f === "fsp" ? "Fyrirspurnir" : f === "afh" ? "Afhent" : f === "seint" ? "Komið fram yfir" : f === "skil7" ? "Skil næstu 7 daga" : "Verkefni", xs]];
    const opin = xs.filter(it => !skilad(it)), sk = xs.filter(skilad);
    const G = [["Komið fram yfir", opin.filter(seint)], ["Skil næstu 7 daga", opin.filter(bratt)], ["Síðar", opin.filter(it => it.skil && !seint(it) && !bratt(it))], ["Án skiladags", opin.filter(it => !it.skil)], [sk[0]?.stada || "Afhent", sk]];
    return G.filter(([, L]) => L.length);
  }

  function simaRod(it) {
    const haegri = seint(it) ? "Skil " + stutt(it.skil) : it.skil ? "Skil " + stutt(it.skil) : it.stada;
    return `<div class="ro-row ro-pnr${it.lokid ? " ro-lidid" : ""}" ${it.at}${rond(it)}><span class="ro-st ${hringur(it)}"></span>
      <span><b>${E(it.heiti || it.nr)}</b><small>${E([it.nr, it.who].filter(Boolean).join(" · "))}</small></span>
      <span class="ro-end ro-pnv"><b class="${ttonn(it).trim()}">${E(timar(it))}</b><small class="${seint(it) ? "ro-late" : ""}">${E(haegri)}</small></span></div>`;
  }
  const upph = n => { const L = n.split(/\s+/).filter(Boolean); return (L.length > 1 ? L[0][0] + L[L.length - 1][0] : n.slice(0, 2)).toUpperCase(); };
  const folk = L => L.length ? `<span class="ro-vkf" title="${E(L.join(", "))}">${L.slice(0, 3).map(n => `<i>${E(upph(n))}</i>`).join("")}${L.length > 3 ? `<i>+${L.length - 3}</i>` : ""}</span>` : no;
  const dalkar = sv => "18px 64px minmax(0,1fr)" + (sv ? " minmax(0,.6fr)" : "") + " 96px 150px 128px 100px";
  function toflurod(it, sv) {
    const c = (v, cl = "") => `<span class="${cl}">${v}</span>`, r = hlutf(it);
    const tm = `<span class="ro-vkt"><span class="${ttonn(it).trim()}">${E(timar(it))}</span>${it.a ? `<span class="ro-bar" aria-hidden="true"><i class="${ttonn(it).trim()}" style="width:${Math.min(100, Math.round(r * 100))}%"></i></span>` : ""}</span>`;
    return `<div class="ro-row ro-pnr ro-pnt${it.lokid ? " ro-lidid" : ""}" ${it.at}${rond(it)}><span class="ro-st ${hringur(it)}"></span>${c(E(it.nr), "ro-pnnr")}
      <span><b>${E(it.heiti || it.nr)}</b><small>${E(it.who)}</small></span>${sv ? (it.svid ? c(E(it.svid), "ro-pnm") : no) : ""}
      ${folk(it.folk)}${tm}${it.skil ? c(E(stutt(it.skil)), "ro-pnd" + (seint(it) ? " ro-late" : bratt(it) ? " ro-wtxt" : "")) : no}${c(E(it.stada), "ro-pns")}</div>`;
  }

  function gogn(t) {
    const v = document.getElementById("view"), D = window.__roVK;
    if (D && D.key === t && v && !v.querySelector(".ro-skjar")) return D;
    tr(() => window.UI1V?.[t]?.(), ""); return window.__roVK || null;
  }
  function verkefni() {
    let t = "verk"; try { t = tab; } catch (e) {}
    const D = gogn(t); if (!D) return "";
    const tabs = tr(() => secOf("verk").tabs, []), yf = tabs.some(x => x[0] === "verkyf");
    const seg = yf ? `<div class="ro-seg ro-flipar" role="tablist" aria-label="Verkefni"><button type="button" role="tab" data-act="tab:${E(t)}" aria-pressed="true" aria-selected="true">Listi</button><button type="button" role="tab" data-act="tab:verkyf" aria-pressed="false" aria-selected="false">Yfirlit</button></div>` : "";
    const svid = SVID.filter(([k]) => k === "verk" || tabs.some(x => x[0] === k));
    const svidSel = svid.length > 2 ? `<label class="ro-pnsvid"><span class="ro-sr">Svið</span><select onchange="doAct('tab:'+this.value)" aria-label="Svið">${svid.map(([k, l]) => `<option value="${k}"${k === t ? " selected" : ""}>${E(l)}</option>`).join("")}</select></label>` : "";
    const flSel = D.fls.length ? `<label class="ro-pnsvid"><span class="ro-sr">Verkflokkur</span><select onchange="doAct('u1vf:${E(D.key)}V:'+this.value)" aria-label="Verkflokkur"><option value="">Allir verkflokkar</option>${D.fls.map(x => `<option${x === D.fv ? " selected" : ""}>${E(x)}</option>`).join("")}</select></label>` : "";
    const sia = `<div class="ro-chips" role="group" aria-label="Sía">${D.sia.map(([k, l, n]) => `<button type="button" class="ro-chip" data-act="u1vf:${E(D.key)}:${k}" aria-pressed="${k === D.f && !D.sq}">${E(l)}${n != null ? ` <span>${n}</span>` : ""}</button>`).join("")}</div>`;
    const W = !!D.wide, G = flokka(D.xs, D.sq ? "" : D.f), sv = W && new Set(D.xs.map(it => it.svid)).size > 1;
    const haus = W && G.length ? `<div class="ro-pnh" style="--pn:${dalkar(sv)}" aria-hidden="true"><span></span><span>Nr.</span><span>Heiti</span>${sv ? `<span>${D.vfl ? "Verkflokkur" : "Svið"}</span>` : ""}<span>Starfsfólk</span><span>Tímar</span><span>Skil</span><span class="ro-r">Staða</span></div>` : "";
    const listi = G.map(([h, L]) => `<div class="ro-gh"><span><b class="${h === "Komið fram yfir" ? "ro-late" : ""}">${E(h)}</b> · ${L.length}</span></div>
      <div class="ro-grp${W ? " ro-tafla" : ""}" style="${W ? "--pn:" + dalkar(sv) : ""}">${L.map(it => W ? toflurod(it, sv) : simaRod(it)).join("")}</div>`).join("");
    const tomt = `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>${D.sq ? "Ekkert verkefni passar við leitina" : "Engin verkefni hér"}</b>${D.sq ? "" : "Stofnaðu verkefni eða veldu aðra síu."}</div></div>`;
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    return `<div class="ro-skjar ro-pantanir ro-verkefni">
      <div class="ro-head"><div class="ro-title" role="heading" aria-level="1">Verkefni${t !== "verk" ? `<span class="ro-tsub"> · ${E(D.title)}</span>` : ""}</div><span style="flex:1"></span>${bell}<button type="button" class="ro-btn ro-p" data-act="fabnew:verk" aria-label="Nýtt: Verkefni">+<span class="ro-hlb"> Verkefni</span></button></div>
      ${seg}
      <div class="ro-pnbar">${sia}${svidSel}${tr(() => window.roRL.sel(), "")}${flSel}</div>
      ${haus}${listi || tomt}
    </div>`;
  }
  window.roSkjair = Object.assign(window.roSkjair || {}, { verk: verkefni, lverk: verkefni, sverk: verkefni, tverk: verkefni });
})();
