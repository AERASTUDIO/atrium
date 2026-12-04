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
      ${s.out.map(a => `<div class="tbsr"><span class="tbsv">Vantar ${E(a.short)} × ${E(a.v.heiti)}</span><span class="tbsb">${a.alts.length ? a.alts.map(x => `<button type="button" class="btn sm" data-act="tbalt:${E(T.id)}:${E(a.v.id)}:${E(x.v.id)}:${a.short}">Nota ${E(x.v.heiti)} <small>· ${x.laus} laus</small></button>`).join("") : `<small class="tblno">Enginn staðgengill laus</small>`}</span></div>`).join("")}
      ${s.shifts.length ? `<div class="tbsr"><span class="tbsv mut">Eða færa um</span><span class="tbsb">${s.shifts.map(x => `<button type="button" class="btn sm" data-act="tbshift:${E(T.id)}:${x.fra}:${x.til}">${x.n > 0 ? "+" : "−"}${Math.abs(x.n)} ${Math.abs(x.n) === 1 ? "dag" : "daga"} <small>· ${df(x.fra)}–${df(x.til)}</small></button>`).join("")}</span></div>` : ""}</section>`;
  }
  const wrapTbL = () => { const D = window.DETAIL_EXT; if (!D?.tb || D.tb.__lausn) return; const o = D.tb; D.tb = id => { const h = o(id); return h && !h.includes("card tblaus") ? h + tbLausnir(id) : h; }; D.tb.__lausn = 1; };
  wrapTbL(); setTimeout(wrapTbL, 0);
  const saveTB = (id, fn) => saveSnapshot(s => { const q = (s.tilbod || []).find(x => x.id === id); if (q) fn(q, s); });
  Object.assign(window.ACT_EXT = window.ACT_EXT || {}, {
    tbalt: (k, r) => { const [id, fra, til, n] = r, v = tr(() => salaAPI.VR().find(x => String(x.id) === String(til)), null); if (!v) return;
      saveTB(id, q => { const L = q.linur || []; let left = +n;
        L.filter(l => String(l.v) === String(fra) && l.teg === "leiga").forEach(l => { if (left <= 0) return; const k2 = Math.min(left, +l.magn || 0); l.magn = (+l.magn || 0) - k2; left -= k2; });
        q.linur = L.filter(l => !(String(l.v) === String(fra) && l.teg === "leiga" && !(+l.magn > 0)));
        const ex = q.linur.find(l => String(l.v) === String(til) && l.teg === "leiga"); if (ex) ex.magn = (+ex.magn || 0) + +n; else q.linur.push({ ...salaAPI.lineFrom(v, q), magn: +n }); })
        .then(() => { toast(n + " × " + v.heiti + " sett í staðinn"); render(); }).catch(e => toast(tr(() => errText(e), "Villa"))); },
    tbshift: (k, r) => { const [id, fra, til] = r; saveTB(id, q => { q.fra = fra; q.til = til; }).then(() => { toast("Tilboðið fært"); render(); }).catch(e => toast(tr(() => errText(e), "Villa"))); }
  });
})();
