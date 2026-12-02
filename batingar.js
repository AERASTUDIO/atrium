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
})();
