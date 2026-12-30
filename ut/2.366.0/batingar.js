/* Smábætingar (2.216.0) – litlar viðbætur sem tengjast ekki einni einingu. Skrá sig í kjarnann eins og aðrar einingar (BM_EXT o.fl.). */
(function () {
  if (window.__batingar) return; window.__batingar = 1;
  // 2.226.0: „Ekki núna“ á línu í Bíður mín (it.fela = lykill) – falið á þessu tæki
  window.bmFalid = k => { try { return !!localStorage.getItem("bmfela:" + (window.ORG?.lsForskeyti || "") + k); } catch (e) { return false; } };
  Object.assign(window.ACT_EXT = window.ACT_EXT || {}, { bmfela: (k, r) => { try { localStorage.setItem("bmfela:" + (window.ORG?.lsForskeyti || "") + r.join(":"), new Date().toISOString()); } catch (e) {} render(); } });
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const iso = () => new Date().toISOString().slice(0, 10);
  // Bíður mín: send tilboð sem eru útrunnin (gildir liðið) – framlengja eða loka
  (window.BM_EXT = window.BM_EXT || []).push(() => {
    if (!tr(() => tbOK(), false) || !window.salaAPI) return [];
    const ti = iso(), xs = tr(() => salaAPI.TB(), []).filter(T => T.stada === "Sent" && !T.bidur && T.gildir && String(T.gildir).slice(0, 10) < ti);
    return xs.slice(0, 5).map(T => ({ grp: "Svör", k: "Tilboð", title: (T.nr || "") + " " + (T.heiti || ""), sub: "Útrunnið " + tr(() => dateIS(new Date(String(T.gildir).slice(0, 10) + "T12:00")), T.gildir) + " – framlengja eða loka", date: T.gildir, pill: "Útrunnið", open: "tb:" + T.id }));
  });
  // 2.217.0: Bíður mín – afhendingar á morgun (pakka í dag) – staðfestar pantanir sem fara út á morgun
  (window.BM_EXT = window.BM_EXT || []).push(() => {
    if (!window.salaAPI || !tr(() => ON("pantanir"), false)) return [];
    const m = new Date(); m.setDate(m.getDate() + 1); const mo = m.toISOString().slice(0, 10);
    const xs = tr(() => salaAPI.PN(), []).filter(P => P.stada === "Staðfest" && String(P.fra || "").slice(0, 10) === mo && (!window.tbMine || tbMine(P)));
    if (!xs.length) return [];
    if (xs.length > 2) return [{ grp: "Lager", k: "Afhending", title: xs.length + " afhendingar á morgun", sub: xs.map(P => P.nr).join(", ") + " – taka saman í dag", date: mo, pill: "Skoða", act: "tab:pantanir" }];
    return xs.map(P => ({ grp: "Lager", k: "Afhending", title: (P.nr || "") + " " + (P.heiti && P.heiti !== "Pöntun" ? P.heiti : ""), sub: "Afhending á morgun" + (P.vidskiptavinur || P.tengilidur ? " · " + (P.vidskiptavinur || P.tengilidur) : "") + " – taka saman í dag", date: mo, pill: "Opna", open: "tb:" + P.id }));
  });

  /* 2.224.0 (F14): Ekki laust? Tillaga að lausn – á opnum tilboðum (Drög/Sent), eins og á pöntunum:
     staðgengill sem er laus (sama heiti eða flokkur, svipað verð) eða að færa dagsetninguna um 1–3 daga.
     Undirleiga frá samstarfsaðila bíður svara Sonik um hverjir það eru og á hvaða verði. */
  function tbLausnir(id) {
    const T = tr(() => salaAPI.TB().find(x => x.id === id), null); if (!T || !["Drög", "Sent"].includes(T.stada) || !window.pnSubs || !tr(() => MCP, false)) return "";
    const s = tr(() => pnSubs(T), null); if (!s || !s.out.length) return "";
    const E = x => String(x ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const df = x => tr(() => { const d = new Date(x + "T12:00"); return d.getDate() + ". " + ["jan", "feb", "mar", "apr", "maí", "jún", "júl", "ágú", "sep", "okt", "nóv", "des"][d.getMonth()]; }, x);
    return `<section class="card tblaus"><div class="uhch"><h3>Ekki allt laust</h3><span class="m">Tillögur að lausn</span></div>
      ${s.out.map(a => `<div class="tbsr"><span class="tbsv">Vantar ${E(a.short)} × ${E(a.v.heiti)}</span><span class="tbsb">${a.alts.length ? a.alts.map(x => `<button type="button" class="btn sm" data-act="lausnalt:${E(T.id)}:${E(a.v.id)}:${E(x.v.id)}:${a.short}">Nota ${E(x.v.heiti)} <small>· ${x.laus} laus</small></button>`).join("") : `<small class="tblno">Enginn staðgengill laus</small>`}</span></div>`).join("")}
      ${s.shifts.length ? `<div class="tbsr"><span class="tbsv mut">Eða færa um</span><span class="tbsb">${s.shifts.map(x => `<button type="button" class="btn sm" data-act="lausnfaera:${E(T.id)}:${x.fra}:${x.til}">${x.n > 0 ? "+" : "−"}${Math.abs(x.n)} ${Math.abs(x.n) === 1 ? "dag" : "daga"} <small>· ${df(x.fra)}–${df(x.til)}</small></button>`).join("")}</span></div>` : ""}</section>`;
  }
  const wrapTbL = () => { const D = window.DETAIL_EXT; if (!D?.tb || D.tb.__lausn) return; const o = D.tb; D.tb = id => { const h = o(id); return h && !h.includes("card tblaus") ? h + tbLausnir(id) : h; }; D.tb.__lausn = 1; };
  wrapTbL(); setTimeout(wrapTbL, 0);
  const saveTB = (id, fn) => saveSnapshot(s => { const q = (s.tilbod || []).find(x => x.id === id); if (q) fn(q, s); });
  Object.assign(window.ACT_EXT = window.ACT_EXT || {}, {
    lausnalt: (k, r) => { const [id, fra, til, n] = r, v = tr(() => salaAPI.VR().find(x => String(x.id) === String(til)), null); if (!v) return;
      saveTB(id, q => { const L = q.linur || []; let left = +n;
        L.filter(l => String(l.v) === String(fra) && l.teg === "leiga").forEach(l => { if (left <= 0) return; const k2 = Math.min(left, +l.magn || 0); l.magn = (+l.magn || 0) - k2; left -= k2; });
        q.linur = L.filter(l => !(String(l.v) === String(fra) && l.teg === "leiga" && !(+l.magn > 0)));
        const ex = q.linur.find(l => String(l.v) === String(til) && l.teg === "leiga"); if (ex) ex.magn = (+ex.magn || 0) + +n; else q.linur.push({ ...salaAPI.lineFrom(v, q), magn: +n }); })
        .then(() => { toast(n + " × " + v.heiti + " sett í staðinn"); render(); }).catch(e => toast(tr(() => errText(e), "Villa"))); },
    lausnfaera: (k, r) => { const [id, fra, til] = r; saveTB(id, q => { q.fra = fra; q.til = til; }).then(() => { toast("Tilboðið fært"); render(); }).catch(e => toast(tr(() => errText(e), "Villa"))); }
  });

  /* 2.240.0 (nr. 67): verðbreyting í lotu – % eða kr. á leigu- eða söluverð, allt eða einn flokkur, námundun; forskoðun áður en vistað er.
     Síðasta breyting geymd (stillingar.verdLota = { t, af, breytt: [{ id, f, gamalt, nytt }] }) og má afturkalla. Eldri tilboð halda sínu verði. */
  function verdLota(deild) {
    const F = deild === "sala" ? "soluverd" : "leiguverd", VR = tr(() => salaAPI.VR(), []).filter(v => +v[F] > 0), fls = [...new Set(VR.map(v => v.flokkur).filter(Boolean))].sort((a, b) => a.localeCompare(b, "is"));
    const sid = tr(() => S.stillingar.verdLota, null), E2 = x => String(x ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const VEF = !!tr(() => salaAPI.vefverd(), false);   // ORG.vefverd: breytt og námundað er á verðinu með VSK, eins og það er á vefnum
    const krs = n => Math.round(VEF ? salaAPI.medVsk(n) : n).toLocaleString("de-DE") + " kr.";
    sheet.innerHTML = `<h3 id="sheet-h">Breyta verði – ${deild === "sala" ? "söluverð" : "leiguverð"}${VEF ? " með VSK" : ""}</h3>
      <div class="two"><label>Vörur<select id="vl-fl"><option value="">Allt (${VR.length})</option>${fls.map(f => `<option>${E2(f)}</option>`).join("")}</select></label>
      <label>Breyting<span style="display:flex;gap:6px"><input id="vl-n" inputmode="decimal" value="5" style="flex:1"><select id="vl-t" style="width:80px"><option value="p">%</option><option value="k">kr.</option></select></span></label></div>
      <label>Námundun<select id="vl-r"><option value="1">Engin</option><option value="10">Næstu 10 kr.</option><option value="100" selected>Næstu 100 kr.</option><option value="500">Næstu 500 kr.</option></select></label>
      <div id="vl-pv" class="lgval" style="max-height:320px;overflow:auto"></div><div id="f-msg"></div>
      <div class="actions">${sid && sid.breytt?.length ? `<button type="button" class="btn" id="vl-aft">Afturkalla síðustu (${sid.breytt.length})</button>` : ""}<button type="button" class="btn" id="vl-x">Hætta við</button><button type="button" class="btn primary" id="vl-ok">Vista</button></div>`;
    sheetwrap.hidden = false; const $ = i => document.getElementById(i);
    const reikna = () => { const fl = $("vl-fl").value, n = +String($("vl-n").value).replace(",", ".") || 0, p = $("vl-t").value === "p", r = +$("vl-r").value || 1;
      return VR.filter(v => !fl || v.flokkur === fl).map(v => { const g = +v[F], m = VEF ? Math.round(salaAPI.medVsk(g) * 100) / 100 : g, y0 = Math.max(0, Math.round((p ? m * (1 + n / 100) : m + n) / r) * r), y = y0 === m ? g : VEF ? salaAPI.anVsk(y0) : y0; return { v, g, y }; }).filter(x => x.y !== x.g); };
    const pv = () => { const L = reikna(); $("vl-pv").innerHTML = L.length ? L.slice(0, 60).map(x => `<div class="lgvr lgvk"><b>${E2(x.v.heiti)}</b><small>${krs(x.g)} → <b>${krs(x.y)}</b></small></div>`).join("") + (L.length > 60 ? `<div class="hint">og ${L.length - 60} til viðbótar</div>` : "") : `<div class="hint">Engin breyting.</div>`; $("vl-ok").textContent = L.length ? `Vista ${L.length} ${L.length === 1 ? "verð" : "verð"}` : "Vista"; $("vl-ok").disabled = !L.length; };
    ["vl-fl", "vl-n", "vl-t", "vl-r"].forEach(i => { $(i).oninput = pv; $(i).onchange = pv; }); pv();
    $("vl-x").onclick = closeSheet;
    $("vl-ok").onclick = () => { const L = reikna(); if (!L.length) return; const I = new Map(L.map(x => [String(x.v.id), x.y]));
      saveSnapshot(s => { (s.vorur || []).forEach(v => { if (I.has(String(v.id))) v[F] = I.get(String(v.id)); }); s.stillingar = s.stillingar || {}; s.stillingar.verdLota = { t: new Date().toISOString(), af: tr(() => ME(), ""), breytt: L.map(x => ({ id: x.v.id, f: F, gamalt: x.g, nytt: x.y })) }; })
        .then(() => { toast(L.length + " verð uppfærð"); closeSheet(); render(); }).catch(e => { const m = $("f-msg"); if (m) m.innerHTML = `<div class="msg err">${E2(tr(() => errText(e), "Villa"))}</div>`; }); };
    const af = $("vl-aft"); if (af) af.onclick = () => saveSnapshot(s => { const B = (s.stillingar?.verdLota?.breytt) || []; (s.vorur || []).forEach(v => { const b = B.find(x => String(x.id) === String(v.id)); if (b && +v[b.f] === +b.nytt) v[b.f] = b.gamalt; }); s.stillingar.verdLota = { ...s.stillingar.verdLota, breytt: [], afturkallad: new Date().toISOString() }; })
      .then(() => { toast("Verðbreyting afturkölluð"); closeSheet(); render(); }).catch(e => toast(tr(() => errText(e), "Villa")));
  }
  Object.assign(window.ACT_EXT = window.ACT_EXT || {}, { verdlota: (k, r) => verdLota(r[0] || "leiga") });
})();
