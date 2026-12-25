/* Pakka í dag (2.223.0, tillaga F5) – pakklisti dagsins fyrir lagerinn.
   Allar pantanir sem fara út í dag og á morgun (Ný/Staðfest), flokkaðar eftir pöntun: tími, framvinda pökkunar (t.d. 6 af 8)
   og hvað vantar. „Pakka“ opnar pökkunina í pantanir2.js (skanni eða talning – ein lína getur verið margir hlutir).
   Birtist á Í dag (IDAG_EXT, sjálfgefið á þegar eitthvað þarf að pakka) og í síma. Netþjónninn (functions: pakkaMorgun) sendir lista kl. 7. */
(function () {
  if (window.__pakklisti) return; window.__pakklisti = 1;
  const tr = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dISO = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const on = () => tr(() => ON("pantanir"), false) && !!window.salaAPI && !!window.pnPickState;

  function listi() {
    if (!on()) return [];
    const t = new Date(), ti = dISO(t); t.setDate(t.getDate() + 1); const mo = dISO(t);
    return tr(() => salaAPI.PN(), []).filter(P => ["Ný", "Staðfest"].includes(P.stada) && [ti, mo].includes(String(P.fra || "").slice(0, 10)))
      .map(P => { const s = tr(() => pnPickState(P), { rows: [], tot: 0, done: 0 }); return { P, s, dag: String(P.fra).slice(0, 10) === ti ? "idag" : "morgun", kl: /^\d{1,2}:\d{2}/.test(P.afhKl || "") ? P.afhKl : "" }; })
      .filter(x => x.s.tot > 0)
      .sort((a, b) => (a.dag === b.dag ? 0 : a.dag === "idag" ? -1 : 1) || String(a.kl || "99").localeCompare(String(b.kl || "99")));
  }
  window.pakkListi = listi;

  function rowH(x) {
    const { P, s } = x, vantar = s.tot - s.done, allt = vantar <= 0;
    const pill = allt ? `<span class="pkp ok">Tilbúið</span>` : s.done ? `<span class="pkp warn">${vantar} vantar</span>` : "";
    const ht = (P.heiti && P.heiti !== "Pöntun" ? P.heiti : "") || P.vidskiptavinur || P.tengilidur || "";
    const vant = !allt && s.done ? s.rows.filter(r => r.got < r.magn).slice(0, 3).map(r => (r.magn - r.got) + " × " + r.heiti).join(", ") : "";
    return `<div class="pkr${allt ? " ok" : ""}"><a class="pkm" href="#" data-open="tb:${E(P.id)}">${x.kl ? `<span class="pkt">${E(x.kl)}</span>` : ""}
      <span class="pkn"><b>${E((P.nr || "") + (ht ? " " + ht : ""))}</b><small>${E(s.done + " af " + s.tot + " komið" + (P.afhending === "sent" ? " · keyrt" + (P.afhStadur ? " á " + P.afhStadur : "") : P.afhending === "sott" ? " · sótt" : ""))}${vant ? " · " + E(vant) : ""}</small>
      <span class="pkbar" aria-hidden="true"><i style="width:${s.tot ? Math.round(s.done / s.tot * 100) : 0}%"></i></span></span></a>
      ${pill}${allt ? "" : `<button type="button" class="btn sm" data-act="pakka:${E(P.id)}">Opna pakklista</button>`}</div>`;
  }
  function spjald() {
    const L = listi(); if (!L.length) return "";
    const i = L.filter(x => x.dag === "idag"), m = L.filter(x => x.dag === "morgun"), ok = i.filter(x => x.s.done >= x.s.tot).length;
    return `<section class="card pkcard"><div class="uhch"><h3>Pakka</h3><span class="m">${i.length ? `Í dag ${ok} af ${i.length} tilbúnar` : "Ekkert í dag"}${m.length ? ` · ${m.length} á morgun` : ""}</span></div>
      ${i.length ? `<div class="pkg">Í dag</div>${i.map(rowH).join("")}` : ""}${m.length ? `<div class="pkg">Á morgun</div>${m.map(rowH).join("")}` : ""}</section>`;
  }
  window.pakkSpjald = spjald;
  Object.assign(window.IDAG_EXT = window.IDAG_EXT || {}, { pakka: ["Pakka", "Afhendingar dagsins og morgundagsins – hvað er komið og hvað vantar", 3, spjald, 1] });
  Object.assign(window.ACT_EXT = window.ACT_EXT || {}, { pakka: (k, r) => { const id = r[0]; if (id && window.pnPickScan) pnPickScan(id); } });
})();
