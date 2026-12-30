/* Vikuplan starfsfólks og bíla (2.237.0, tillaga F10)
   Afhendingar og skil pantana raðast á fólk (P.starfsmenn) og bíla (P.bill) – Dagatal › Fólk sýnir fólkið nú þegar.
   Hér bætist við: (1) bílar sem auðlind – stillingar.bilar = ["Sendibíll", …], valinn á pöntun; (2) árekstrar næstu 14 daga:
   sami starfsmaður eða sami bíll á tveimur afhendingum/skilum innan 60 mín. – í Bíður mín og á pöntuninni.
   Tími = afhKl / skilKl eða klukkan í fra/til; atriði án klukkutíma eru ekki borin saman (ekki hægt að vita). */
(function () {
  if (window.__vikuplan) return; window.__vikuplan = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const kl = (dt, x) => { const m = /^(\d{1,2}):(\d{2})/.exec(x || "") || /T(\d{2}):(\d{2})/.exec(dt || ""); return m && !(m[1] === "00" && m[2] === "00") ? +m[1] * 60 + +m[2] : null; };
  const BILAR = () => tr(() => S.stillingar.bilar, []) || [];
  const nafn = sk => String(tr(() => ((window.nuUsers ? nuUsers() : []).find(u => u.sk === sk) || STARFS().find(x => x.sk === sk) || {}).nafn, "") || sk).split(" ")[0];
  function atburdir() {
    const a = iso(new Date()), b0 = new Date(); b0.setDate(b0.getDate() + 14); const b = iso(b0), out = [];
    tr(() => salaAPI.PN(), []).forEach(P => {
      if (["Skilað", "Lokið", "Afpöntuð"].includes(P.stada)) return;
      const d1 = String(P.fra || "").slice(0, 10), d2 = String(P.til || "").slice(0, 10), nm = (P.nr || "") + " " + (P.vidskiptavinur || P.tengilidur || "");
      if (d1 && d1 >= a && d1 <= b && P.stada !== "Afhent") out.push({ P, d: d1, m: kl(P.fra, P.afhKl), k: "Afhending", nm });
      if (d2 && d2 >= a && d2 <= b && (P.deild === "leiga" || P.deild === "blandad")) out.push({ P, d: d2, m: kl(P.til, P.skilKl), k: "Skil", nm });
    });
    return out;
  }
  function arekstrar() {
    const ev = atburdir().filter(x => x.m != null), R = [];
    for (let i = 0; i < ev.length; i++) for (let j = i + 1; j < ev.length; j++) {
      const x = ev[i], y = ev[j]; if (x.d !== y.d || x.P.id === y.P.id || Math.abs(x.m - y.m) >= 60) continue;
      (x.P.starfsmenn || []).filter(s => (y.P.starfsmenn || []).includes(s)).forEach(s => R.push({ hver: nafn(s), x, y }));
      if (x.P.bill && x.P.bill === y.P.bill) R.push({ hver: x.P.bill, bill: 1, x, y });
    }
    return R;
  }
  window.vpArekstrar = arekstrar;
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const dag = d => tr(() => dIS(d), d);
  (window.BM_EXT = window.BM_EXT || []).push(() => { if (!tr(() => ON("pantanir"), false)) return []; return arekstrar().slice(0, 4).map(r => ({ grp: "Lager", k: "Árekstur",
    title: `${r.hver} ${r.bill ? "er bókaður" : "er skráð(ur)"} á tvennt ${dag(r.x.d)}`, sub: `${r.x.k} ${r.x.nm.trim()} kl. ${hhmm(r.x.m)} og ${r.y.k.toLowerCase()} ${r.y.nm.trim()} kl. ${hhmm(r.y.m)}`,
    date: r.x.d, pill: "Opna", warn: 1, act: "u1go:pantanir:tb:" + r.y.P.id })); });

  /* Spjald á opinni pöntun: bíll og árekstrar */
  function spjald(id) {
    const P = tr(() => salaAPI.PN().find(x => x.id === id), null); if (!P || ["Skilað", "Lokið", "Afpöntuð"].includes(P.stada) || !tr(() => MCP, false)) return "";
    const B = BILAR(), R = arekstrar().filter(r => r.x.P.id === id || r.y.P.id === id), adm = tr(() => USER.hlutverk === "admin", false);
    if (!B.length && !adm && !R.length) return "";
    return `<section class="card vpcard"><div class="uhch"><h3>Bíll og fólk</h3><span class="m">${E((P.starfsmenn || []).map(nafn).join(", ") || "enginn skráður")}</span></div>
      <div class="vpkr"><label for="vp-bill">Bíll</label><select id="vp-bill" data-vpp="${E(id)}"><option value="">Enginn</option>${B.map(b => `<option${P.bill === b ? " selected" : ""}>${E(b)}</option>`).join("")}</select>
      ${adm ? `<input id="vp-ny" placeholder="Nýr bíll, t.d. Sendibíll" aria-label="Nýr bíll"><button type="button" class="btn sm" data-vpny="1">Bæta við</button>` : ""}</div>
      ${R.map(r => { const o = r.x.P.id === id ? r.y : r.x; return `<div class="vpkw">${E(r.hver)} er líka á ${E(o.k.toLowerCase())} ${E(o.nm.trim())} kl. ${hhmm(o.m)} sama dag.</div>`; }).join("")}</section>`;
  }
  const wrap = () => { const D = window.DETAIL_EXT; if (!D?.tb || D.tb.__vp) return; const o = D.tb; D.tb = id => { const h = o(id); return h && !h.includes("card vpcard") ? h + spjald(id) : h; }; D.tb.__vp = 1; };
  wrap(); setTimeout(wrap, 0); setTimeout(wrap, 500);
  document.addEventListener("change", e => { const s = e.target.closest("[data-vpp]"); if (!s) return; const id = s.dataset.vpp, v = s.value || null;
    saveSnapshot(st => { const q = (st.pantanir || []).find(x => x.id === id); if (q) { if (v) q.bill = v; else delete q.bill; } }).then(() => { toast(v ? "Bíll: " + v : "Enginn bíll"); render(); }).catch(er => toast(tr(() => errText(er), "Villa"))); });
  document.addEventListener("click", e => { if (!e.target.closest("[data-vpny]")) return; const i = document.getElementById("vp-ny"), v = String(i?.value || "").trim(); if (!v) return i?.focus();
    saveSnapshot(st => { st.stillingar = st.stillingar || {}; const b = st.stillingar.bilar || []; if (!b.includes(v)) st.stillingar.bilar = [...b, v]; }).then(() => { toast(v + " bætt við"); render(); }).catch(er => toast(tr(() => errText(er), "Villa"))); });
})();
