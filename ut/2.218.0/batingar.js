/* Smábætingar (2.216.0) – litlar viðbætur sem tengjast ekki einni einingu. Skrá sig í kjarnann eins og aðrar einingar (BM_EXT o.fl.). */
(function () {
  if (window.__batingar) return; window.__batingar = 1;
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
})();
