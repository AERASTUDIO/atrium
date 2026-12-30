/* Vikan í tölum (2.230.0, tillaga G6) – ein stór tala (velta vikunnar án VSK), breyting frá síðustu viku og staflaðar súlur
   síðustu 8 vikna eftir sviði (Leiga, Sala, Þjónusta). Velta = selt (samþykkt tilboð án pöntunar og pantanir) eftir dagsetningu afhendingar.
   Aðeins fyrir fjármál (admin). Á Yfirliti pantana og sem spjald á Í dag (sjálfgefið falið – kveikt í Sérsníða). */
(function () {
  if (window.__vikutolur) return; window.__vikutolur = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const man = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const vnr = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); };
  const kom = n => String(n).replace(".", ",");
  const mkr = n => n >= 1e6 ? kom((Math.round(n / 1e5) / 10).toFixed(1)) + " m.kr." : Math.round(n / 1e3).toLocaleString("de-DE") + " þ.kr.";
  const ok = () => !!window.salaAPI && tr(() => !window.can || can("fjarmal"), false);
  // sia (valkvætt): { k: "L"|"S"|"V", f: T => bool } – svið og stofnandi á Pantanir › Yfirlit (ro-pantanir-ny.js)
  function gogn(sia) {
    const A = salaAPI, m0 = man(new Date()), W = [];
    for (let i = 7; i >= 0; i--) { const a = new Date(m0); a.setDate(a.getDate() - i * 7); const b = new Date(a); b.setDate(b.getDate() + 6); W.push({ a: iso(a), b: iso(b), nr: vnr(a), L: 0, S: 0, V: 0 }); }
    tr(() => A.seld(), []).forEach(T => { if (sia?.f && !sia.f(T)) return; const d = String(T.fra || T.dags || "").slice(0, 10), w = W.find(x => d >= x.a && d <= x.b); if (!w) return; const af = 1 - (+T.afsl || 0) / 100;
      (T.linur || []).forEach(l => { const v = (tr(() => A.lSum(l, T), 0) || 0) * af; if (l.teg === "leiga" || l.teg === "pakki") w.L += v; else if (l.teg === "sala") w.S += v; else w.V += v; }); });
    if (sia?.k) W.forEach(w => ["L", "S", "V"].forEach(k => { if (k !== sia.k) w[k] = 0; }));
    W.forEach(w => w.t = w.L + w.S + w.V); return W;
  }
  function spjald(sia) {
    if (!ok()) return "";
    const W = gogn(sia), nu = W[7], fyrir = W[6]; if (!W.some(w => w.t)) return "";
    const br = fyrir.t ? Math.round((nu.t - fyrir.t) / fyrir.t * 100) : null, mx = Math.max(1, ...W.map(w => w.t));
    // Í síma (< 600 px) er teiknað á mjórri flöt (320 í stað 590) svo ásletrið minnki ekki niður í ~5 px þegar myndin skalast (7.12.2026)
    const sm = matchMedia("(max-width:599px)").matches, VW = sm ? 320 : 590, FS = sm ? ' style="font-size:12px"' : "";
    const st = [1, 2, 2.5, 5, 10], p10 = Math.pow(10, Math.floor(Math.log10(mx))), top = (st.find(k => k * p10 >= mx) || 10) * p10, H = sm ? 120 : 150, X0 = 46, G = (VW - 30 - X0) / 8, BW = Math.round(G * .53);
    const yy = v => 10 + H - v / top * H;
    const grid = [0, .5, 1].map(f => `<line x1="${X0}" x2="${VW - 10}" y1="${yy(top * f).toFixed(1)}" y2="${yy(top * f).toFixed(1)}" class="vkgl"/><text x="${X0 - 6}" y="${(yy(top * f) + 4).toFixed(1)}" text-anchor="end" class="vktx"${FS}>${!f ? "0" : top >= 1e6 ? kom(Math.round(top * f / 1e5) / 10) + " m" : Math.round(top * f / 1e3) + " þ"}</text>`).join("");
    const bars = W.map((w, i) => { const x = X0 + 8 + i * G; let y = 10 + H; return ["L", "S", "V"].map(k => { const h = w[k] / top * H; if (h < .5) return ""; y -= h; return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${BW}" height="${h.toFixed(1)}" rx="3" class="vk${k}"><title>${E("Vika " + w.nr + " · " + { L: "Leiga", S: "Sala", V: "Þjónusta" }[k] + ": " + mkr(w[k]))}</title></rect>`; }).join("")
      + `<text x="${(x + BW / 2).toFixed(1)}" y="${H + 26}" text-anchor="middle" class="vktx${i === 7 ? " nu" : ""}"${FS}>v${w.nr}</text>`; }).join("");
    const lg = [["L", "Leiga"], ["S", "Sala"], ["V", "Þjónusta"]].filter(([k]) => W.some(w => w[k])).map(([k, n]) => `<span><i class="vk${k}"></i>${n}</span>`).join("");
    return `<section class="card ucard vkcard"><div class="uhch"><h3>Vikan í tölum</h3><span class="m">án VSK · eftir afhendingu</span></div>
      <div class="vkbig"><b style="font-size:32px;font-weight:500;line-height:1.1">${E(mkr(nu.t))}</b>${br == null ? "" : `<span class="${br >= 0 ? "up" : "dn"}">${br >= 0 ? "+" : "−"}${Math.abs(br)} % frá v${fyrir.nr}</span>`}</div>
      <svg viewBox="0 0 ${VW} ${H + 34}" role="img" aria-label="${E("Velta síðustu 8 vikna eftir sviðum")}">${grid}${bars}</svg><div class="vklg">${lg}</div></section>`;
  }
  window.vikuTolur = sia => spjald(sia);
  Object.assign(window.IDAG_EXT = window.IDAG_EXT || {}, { vikutolur: ["Vikan í tölum", "Velta síðustu 8 vikna eftir sviðum (aðeins admin)", 3, () => spjald(), 0] });
})();
