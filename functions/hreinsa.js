/* Persónuupplýsingar teknar úr texta áður en hann fer til Hugins (Anthropic) – 2.223.0.
   Huginn þarf ekki kennitölur, símanúmer, kortanúmer eða reikningsnúmer til að flokka erindi eða semja tilboð;
   upprunalegu gögnin eru áfram í Atrium (Firestore og pósthólfi fyrirtækisins) og appið fyllir þau inn sjálft.
   Netföng og nöfn eru ekki tekin út: þau þarf til að tengja erindi við viðskiptavin og svara.
   Heimilisföng eru ekki tekin út: afhendingarstaður er hluti af verkinu.
   hreinsa(texti) → { texti, fjoldi } ; fjöldinn er skráður (ekki gildin sjálf). */
const REGLUR = [
  // Greiðslukort: 13–19 tölustafir, mega vera bil eða bandstrik á milli (Luhn-prófað svo pantananúmer sleppi)
  ["[kortanúmer]", /\b(?:\d[ -]?){12,18}\d\b/g, s => luhn(s.replace(/\D/g, ""))],
  // Íslenskt bankareikningsnúmer: 0000-26-000000 eða 0000 26 000000
  ["[reikningsnúmer]", /\b\d{4}[ -]\d{2}[ -]\d{6}\b/g],
  // IBAN (IS, 2 vartölur og 22 tölustafir, með eða án bila)
  ["[IBAN]", /\bIS\d{2}(?:[ ]?\d){22}\b/gi],
  // Kennitala: DDMMÁÁ-NNNN eða 10 tölustafir; dagsetningarhlutinn verður að vera gildur
  ["[kennitala]", /\b([0-7]\d)([01]\d)(\d{2})[- ]?(\d{3})([890])\b/g, (s, m) => { const d = +m[1] % 40, mo = +m[2]; return d >= 1 && d <= 31 && mo >= 1 && mo <= 12; }],
  // Símanúmer: +354 / 00354 og 7 tölustafir sem byrja á 4–8 (farsímar 6–8, heimasímar 4–5)
  ["[símanúmer]", /(?:(?:\+|00)354[ -]?)?\b[4-8]\d{2}[ -]?\d{4}\b/g]
];
function luhn(d) { if (d.length < 13 || d.length > 19) return false; let s = 0, alt = false;
  for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (alt) { n *= 2; if (n > 9) n -= 9; } s += n; alt = !alt; } return s % 10 === 0; }

function hreinsa(texti) {
  let t = String(texti ?? ""), fjoldi = 0;
  for (const [stadg, re, ok] of REGLUR) {
    t = t.replace(re, (...a) => { const s = a[0], m = a.slice(0, -2); if (ok && !ok(s, m)) return s; fjoldi++; return stadg; });
  }
  return { texti: t, fjoldi };
}
module.exports = { hreinsa };
