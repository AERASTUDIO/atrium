/* Auðkenni (2.227.0) – G1 tákn fyrir búnað og G4 litaauðkenni viðskiptavina.
   bunTakn(vara | lína, stærð?) → lítið línutákn (1,75 px, ávalir endar) eftir flokki og heiti vörunnar: hátalari, hljóðnemi, skjár,
     mixer/borð, magnari, ljós, reykvél, truss, tjald, borð/stólar, snúrur, pakki, vinna. Sjálfgefið: kassi.
   vskAv(nafn) → upphafsstafir á lit sem er reiknaður úr nafninu, alltaf sá sami (sex litir úr litakerfi U3). */
(function () {
  if (window.__audkenni) return; window.__audkenni = 1;
  const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fold = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/þ/g, "th").replace(/ð/g, "d").replace(/æ/g, "ae").replace(/ö/g, "o");
  const P = {
    hat: '<path d="M7 3.5h10v17H7z"/><circle cx="12" cy="8.5" r="2"/><circle cx="12" cy="15" r="3"/>',
    hlj: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
    skj: '<rect x="3" y="4.5" width="18" height="11.5" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
    mix: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 9v6M12 9v6M16.5 9v6"/><circle cx="7.5" cy="11" r="1.1"/><circle cx="12" cy="13.5" r="1.1"/><circle cx="16.5" cy="10" r="1.1"/>',
    amp: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="8" cy="12" r="2.2"/><path d="M13 10.5h5M13 13.5h5"/>',
    lys: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
    rey: '<path d="M4 15h11v5H4zM15 17h3"/><path d="M8 12c0-2 2-2 2-4s-2-2-2-4M12.5 12c0-2 2-2 2-4s-2-2-2-4"/>',
    tru: '<path d="M3 8h18v8H3z"/><path d="M3 8l4.5 8L12 8l4.5 8L21 8"/>',
    tja: '<path d="M2.5 19L12 5l9.5 14z"/><path d="M12 5v14M8.5 19l3.5-6 3.5 6"/>',
    bor: '<path d="M3 9h18M5 9v10M19 9v10M7 9l2-4h6l2 4"/>',
    sno: '<path d="M4 12a8 8 0 0 1 16 0"/><path d="M4 12v5M20 12v5M2.5 17h3M18.5 17h3"/>',
    pak: '<path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4z"/><path d="M3.5 8L12 12l8.5-4M12 12v8"/>',
    vin: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
    box: '<rect x="4" y="6" width="16" height="13" rx="1.5"/><path d="M4 10h16M10 13.5h4"/>'
  };
  // Röðin skiptir máli: nákvæmari orð fyrst (t.d. „ljósaborð“ er borð/mixer, ekki ljós)
  const REGLUR = [
    ["mix", /mixer|hljodbord|ljosabord|stjornbord|styring|console|dmx/],
    ["amp", /magnar|amp\b|amplifier/],
    ["hlj", /hljodnem|mic\b|mikrof|headset|ulxd|sm58|beta ?58/],
    ["hat", /hatalar|bassab|line ?array|monitor|speaker|subwoof|\bsub\b|pa[- ]?kerfi|hljodkerfi/],
    ["skj", /skjar|skjav|sjonvarp|\btv\b|led[- ]?vegg|led[- ]?skja|projector|myndvarp|tjaldskja/],
    ["rey", /reykvel|hazer|thokuvel|fog/],
    ["lys", /ljos|led ?par|par ?can|moving|hreyfil|spot|wash|lampi|perur?\b/],
    ["tru", /truss|stand|stagur/],
    ["tja", /tjald|samkomutjald|partytjald/],
    ["bor", /bord|stol|bekk|sviðs|svid|pall/],
    ["sno", /snur|kapal|kapl|kapli|framleng|xlr|hdmi|rafm/],
  ];
  function tegundAf(x) {
    if (!x) return "box";
    const v = x.v && window.salaAPI ? (salaAPI.VR() || []).find(y => String(y.id) === String(x.v)) || x : x;
    if (v.tegund === "pakki" || x.teg === "pakki") return "pak";
    if (v.tegund === "vinna" || x.teg === "vinna") return "vin";
    // Heitið ræður fyrst (t.d. „Truss“ í flokknum Ljós), svo flokkurinn
    for (const t of [fold([x.heiti, v.heiti].filter(Boolean).join(" ")), fold(v.flokkur)]) for (const [k, re] of REGLUR) if (t && re.test(t)) return k;
    return "box";
  }
  window.bunTegund = tegundAf;
  window.bunTakn = (x, cls = "") => `<span class="bunt${cls ? " " + cls : ""}" aria-hidden="true"><svg viewBox="0 0 24 24">${P[tegundAf(x)]}</svg></span>`;

  const ini = n => { const w = String(n || "?").replace(/\b(ehf|hf|sf|slf|ses|ohf)\.?/gi, "").trim().split(/\s+/).filter(Boolean); return ((w[0] || "?")[0] + (w.length > 1 ? w[1][0] : (w[0] || "")[1] || "")).toUpperCase(); };
  window.vskLitur = n => { let h = 7; for (const c of String(n || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 6; };
  window.vskAv = (n, cls = "") => n ? `<span class="vav vav${vskLitur(n)}${cls ? " " + cls : ""}" aria-hidden="true">${E(ini(n))}</span>` : "";
})();
