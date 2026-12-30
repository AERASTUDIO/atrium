/* Uppsetning party.is (Bardús ehf.) á Atrium (frá 2.10.0). Slóð: https://atrium.aerastudio.is/party/ (sýniútgáfa: ?demo)
   party/index.html er búin til sjálfvirkt úr ../app.html með tools/uppsetningar.py – ekki breyta henni beint.
   Slóðir á skrár hér eru miðaðar við rót appsins (index.html hefur <base href="../">).
   Engin leyndarmál hér – þetta eru opinber auðkenni. Ófyllt gildi (TODO) bíða upplýsinga frá party.is. */
window.ORG = {
  nafn: "Party.is",
  // Til bráðabirgða: innskráning með Microsoft-aðgangi AERA (dagur@aerastudio.is) þar til party.is fær eigið Microsoft 365.
  // Þá: len → party.is, ms → Entra-forrit party.is, admin → fyrsti admin party.is, og party/firestore.rules uppfærðar.
  len: "aerastudio.is",
  vefur: "party.is",
  appUrl: "https://atrium.aerastudio.is/party/",
  lsForskeyti: "party:",               // eigið svæði í localStorage (sama lén og AERA)

  logo: { ljos: "party/merki.png", dokk: "party/merki.png" },
  merki: { ljos: "party/merki.png", dokk: "party/merki.png" },
  litir: { ljos: "#EEF3FE", dokk: "#24418F" },   // litur stöðustiku í síma
  ms: { appNafn: "Atrium", clientId: "bc976045-0274-48bb-a5c3-3a39aa987fd0", tenant: "ed06b359-9189-4e32-aeaa-7454e6be768f", gestir: "aerastudio.onmicrosoft.com" },   // til bráðabirgða: Entra-forrit AERA

  admin: { email: "dagur@aerastudio.is", nafn: "Dagur Fannar Möller", sk: "DFM", titillIS: "Eigandi", titillEN: "Owner" },   // til bráðabirgða
  legacyEmails: [],

  od: { verkefni: "Party/Verkefni", stofa: "Party/Stofa", reikningar: "Party/Stofa/Reikningar", snidmat: "Party/Stofa/Sniðmát", oflokkad: "Óflokkað", mitt: "Atrium" },
  odLocal: "",
  sp: "aerastudio.sharepoint.com:/sites/Atrium-Party",   // til bráðabirgða hjá AERA (frá 2.10.4) – Documents › Party; flyst til party.is með eigin M365
  spLocal: "%UserProfile%\\AERA Studio ehf\\Atrium - Party - Documents",
  postmappa: "Party",
  postholf: "",
  sigLogo: "party/sig-logo.png",
  docLogo: "party/doc-logo.png",
  // Nýja einingaskiptingin og útlitið (pakkaval, 2.21.0 – eins og Dev) og allar einingar opnar; admin síar í Stillingar › Einingar
  personuvernd: { netfang: "aera@aerastudio.is", svaedi: "Belgíu (Google europe-west1, innan EES)" },   // persónuvernd (2.44.1): hýsingarsvæði Firestore; netfang: valfrjálst, annars admin
  pakkaval: true,
  leid: "pro", aukapakkar: ["yfirsyn"],   // verðleið (2.97.0): Pro + Yfirsýn (rekstrarlínur)
  ro: "alltaf",                      // 28.12.2026 (Dagur): nýja útlitið (Ró) alltaf á, eins og í dev og AERA; ?ro=0 slekkur í þeirri heimsókn. Eldri útgáfur (2.167.1) hunsa þetta
  n3: "alltaf",                      // 28.12.2026 (Dagur): nýja útlitið (N3) alltaf á, eins og í dev og AERA; ?utlit=0 slekkur í þeirri heimsókn
  // Útlit I (2.35.0, fyrst eftir Dev): dökk vinstri stika, listi og spjald hlið við hlið á tölvu. Síminn er óbreyttur.
  utlit: "I",
  vefverd: true,                     // 30.12.2026 (Dagur): leiguverð eins og í vefversluninni: skiladagur ekki talinn, fullt verð hvern dag, verð án VSK mega hafa aura (sala.js)
  einingar: { leiga: true, sala: true, deildir: true, pantanir: true, rlinur: true },
  // Hönnunarkerfi (2.49.0, kerfi.css): ein leturstærðaröð, hnappar og reitir í tölvu og síma.
  kerfi: true,
  // Símaútlit (2.45.0–2.49, simi.js og simi.css): Í dag · Leita · (Skanna) · Tímar · Meira.
  simi: "I",
  // Firebase-verkefni party.is (atrium-party). Opinber auðkenni vefforrits, ekki leyndarmál.
  firebase: {
    apiKey: "AIzaSyBWuSkYZ7vLIKoEfvSTMbUXr18l0JZztDs",
    authDomain: "atrium-party.firebaseapp.com",
    projectId: "atrium-party",
    storageBucket: "atrium-party.firebasestorage.app",
    messagingSenderId: "922712024534",
    appId: "1:922712024534:web:9d78f780b4a67dfba1f077",
    // Web Push (ýtitilkynningar, 26.10.2026): opinber VAPID-lykill úr Firebase › Cloud Messaging. Einkalykillinn er aðeins hjá Google.
    vapidKey: "BHd-lVK3cEVXaJ2D71UbK4LrYYs4QZDTVKaye0ybXVaO6wxCQdK4VkImAyr6xzGrNYW8EGesAFoO9GhRK3OPKxs"
  }
};
