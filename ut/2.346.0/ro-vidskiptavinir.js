/* Ró – Viðskiptavinir (4.12.2026). Aðeins þegar Ró er virkt. Sömu gögn, síur, röðun og áfangastaðir og eldri listinn:
   UI1V.vsk/vskl/vsks/vskt (ui1-skjair.js › vskMain) skilar window.__roVS. Hér er aðeins teiknað, í sama formi og Pantanir:
   - raðað eftir nafni: eitt spjald með stafalínum (eins og Tengiliðir); eftir viðskiptum: stærstir fyrst;
   - sími: listi – upphafsstafir, heiti, tengiliður; hægra megin fjöldi opinna verkefna, annars viðskipti 12 mán. (aðeins admin);
   - breiður listi (WIDE()): tafla – Heiti, Samskipti, Verkefni, Viðskipti 12 mán. (með stiku), Staða;
   - svið og röðun eru fellilistar; flipar skjásins: Listi · Yfirlit. Engin ný gögn. */
(function () {
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SVID = [["vsk", "Öll svið"], ["vskl", "Leiga"], ["vsks", "Sala"], ["vskt", "Þjónusta"]];
  const no = `<span class="ro-pnno">–</span>`;
  const upph = n => { const L = String(n || "?").split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)); return (L.length > 1 ? L[0][0] + L[1][0] : String(n || "?").slice(0, 2)).toLocaleUpperCase("is"); };
  const av = it => `<span class="ro-av ro-vsav" aria-hidden="true">${E(upph(it.nafn))}</span>`;
  const verk = it => it.n ? it.n + (it.n === 1 ? " verkefni" : " verkefni") : "";

  function simaRod(it) {
    const undir = it.teng || it.nf || it.sm;
    return `<div class="ro-row ro-pnr ro-vsr" ${it.at}>${av(it)}
      <span><b>${E(it.nafn)}</b>${undir ? `<small>${E(undir)}</small>` : ""}</span>
      <span class="ro-end ro-pnv">${it.n ? `<b>${E(verk(it))}</b>` : ""}<small>${E(it.n ? "" : it.kr || "Óvirkur")}</small></span></div>`;
  }
  // Velta (Viðskipti 12 mán.) aðeins fyrir admin: D.fj = can("fjarmal") – annars er dálkurinn og röðun eftir viðskiptum ekki til
  const dalkar = fj => "28px minmax(0,1.5fr) minmax(0,1.3fr) 104px" + (fj ? " 180px" : "") + " 96px";
  function toflurod(it, mx, fj) {
    const c = (v, cl = "") => `<span class="${cl}">${v}</span>`;
    const sam = it.nf || it.sm ? `<span class="ro-vss"><span>${E(it.nf || it.sm)}</span>${it.nf && it.sm ? `<small>${E(it.sm)}</small>` : ""}</span>` : no;
    const vid = it.rv ? `<span class="ro-vkt"><span>${E(it.kr)}</span><span class="ro-bar" aria-hidden="true"><i style="width:${Math.max(3, Math.round(it.rv / mx * 100))}%"></i></span></span>` : no;
    return `<div class="ro-row ro-pnr ro-pnt ro-vsr" ${it.at}>${av(it)}<span><b>${E(it.nafn)}</b>${it.teng ? `<small>${E(it.teng)}</small>` : ""}</span>
      ${sam}${it.n ? c(E(verk(it)), "ro-pnm") : no}${fj ? vid : ""}${c(it.n ? "Í gangi" : "Óvirkur", "ro-pns" + (it.n ? "" : " ro-vsoff"))}</div>`;
  }

  function gogn(t) {
    const v = document.getElementById("view"), D = window.__roVS;
    if (D && D.key === t && v && !v.querySelector(".ro-skjar")) return D;
    tr(() => window.UI1V?.[t]?.(), ""); return window.__roVS || null;
  }
  function stafir(xs) {
    const G = []; xs.forEach(it => { const l = String(it.nafn || "?").charAt(0).toLocaleUpperCase("is"); const g = G[G.length - 1]; if (g && g[0] === l) g[1].push(it); else G.push([l, [it]]); });
    return G;
  }
  function vidskiptavinir() {
    let t = "vsk"; try { t = tab; } catch (e) {}
    const D = gogn(t); if (!D) return "";
    const tabs = tr(() => secOf("vsk").tabs, []), yf = tabs.some(x => x[0] === "vskyf");
    const seg = yf ? `<div class="ro-seg ro-flipar" role="tablist" aria-label="Viðskiptavinir"><button type="button" role="tab" data-act="tab:${E(t)}" aria-pressed="true" aria-selected="true">Listi</button><button type="button" role="tab" data-act="tab:vskyf" aria-pressed="false" aria-selected="false">Yfirlit</button></div>` : "";
    const svid = SVID.filter(([k]) => k === "vsk" || tabs.some(x => x[0] === k));
    const svidSel = svid.length > 2 ? `<label class="ro-pnsvid"><span class="ro-sr">Svið</span><select onchange="doAct('tab:'+this.value)" aria-label="Svið">${svid.map(([k, l]) => `<option value="${k}"${k === t ? " selected" : ""}>${E(l)}</option>`).join("")}</select></label>` : "";
    const rada = !D.fj ? "" : `<label class="ro-pnsvid"><span class="ro-sr">Raða</span><select onchange="doAct('u1vf:vsksort:'+this.value)" aria-label="Raða eftir"><option value="nafn"${D.so === "nafn" ? " selected" : ""}>Eftir nafni</option><option value="vid"${D.so === "vid" ? " selected" : ""}>Eftir viðskiptum</option></select></label>`;
    const sia = `<div class="ro-chips" role="group" aria-label="Sía">${D.sia.map(([k, l, n]) => `<button type="button" class="ro-chip" data-act="u1vf:vsk:${k}" aria-pressed="${k === D.f && !D.sq}">${E(l)}${n != null ? ` <span>${n}</span>` : ""}</button>`).join("")}</div>`;
    // Eftir nafni: eitt spjald með stafalínum (eins og Tengiliðir) – mörg eins línu spjöld yrðu sundurlaus
    const W = !!D.wide, G = D.xs.length ? [[D.sq ? "Leitarniðurstöður" : D.so === "nafn" ? "Eftir nafni" : "Eftir viðskiptum 12 mán.", D.xs]] : [], st = D.so === "nafn" && !D.sq;
    const rodir = L => st ? stafir(L).map(([l, R]) => `<div class="ro-vsl" role="heading" aria-level="2">${E(l)}</div>` + R.map(it => W ? toflurod(it, D.mx, D.fj) : simaRod(it)).join("")).join("") : L.map(it => W ? toflurod(it, D.mx, D.fj) : simaRod(it)).join("");
    const haus = W && G.length ? `<div class="ro-pnh" style="--pn:${dalkar(D.fj)}" aria-hidden="true"><span></span><span>Heiti</span><span>Samskipti</span><span>Verkefni</span>${D.fj ? "<span>Selt 12 mán. án VSK</span>" : ""}<span class="ro-r">Staða</span></div>` : "";
    // F11: í stafrófsröð eru stafalínurnar flokkunin – hópfyrirsögnin „Eftir nafni · N“ ofan á þær væri tvöföld (fjöldinn er í síunni)
    const listi = G.map(([h, L]) => `${st ? "" : `<div class="ro-gh"><span><b>${E(h)}</b> · ${L.length}</span></div>`}
      <div class="ro-grp${W ? " ro-tafla" : ""}" style="${W ? "--pn:" + dalkar(D.fj) : ""}">${rodir(L)}</div>`).join("");
    const tomt = `<div class="ro-grp" style="margin-top:var(--ro-s4)"><div class="ro-empty"><b>${D.sq ? "Enginn viðskiptavinur passar við leitina" : D.f ? "Enginn viðskiptavinur í þessari síu" : "Engir viðskiptavinir ennþá"}</b>${D.sq || D.f ? "" : "Skráðu þann fyrsta – eða fluttu inn lista úr Excel í Stillingum."}</div></div>`;
    const bell = document.querySelector("#view .smbell")?.outerHTML || "";
    return `<div class="ro-skjar ro-pantanir ro-vidsk">
      <div class="ro-head"><div class="ro-title" role="heading" aria-level="1">Viðskiptavinir${t !== "vsk" ? `<span class="ro-tsub"> · ${E(D.title)}</span>` : ""}</div><span style="flex:1"></span>${bell}<button type="button" class="ro-btn ro-p" data-act="fabnew:vsk" aria-label="Nýtt: Viðskiptavinur">+<span class="ro-hlb"> Viðskiptavinur</span></button></div>
      ${seg}
      <div class="ro-pnbar">${sia}${svidSel}${rada}</div>
      ${haus}${listi || tomt}
    </div>`;
  }
  window.roSkjair = Object.assign(window.roSkjair || {}, { vsk: vidskiptavinir, vskl: vidskiptavinir, vsks: vidskiptavinir, vskt: vidskiptavinir });
})();
