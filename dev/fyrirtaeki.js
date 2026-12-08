/* Þróunaruppsetning Atrium (frá 2.13.0). Slóð: https://atrium.aerastudio.is/dev/ (sýniútgáfa: ?demo)
   Hlutlaus „sjálfgefin“ uppsetning með eigin gögnum (Firebase atrium-499a2) þar sem einingar eru þróaðar og prófaðar
   áður en þær fara til fyrirtækjanna. Ekkert merki fyrirtækis – aðeins Atrium. Byggð á hlutlausu sýniútgáfunni (demo/).
   dev/index.html er búin til sjálfvirkt úr ../app.html með tools/uppsetningar.py – ekki breyta henni beint.
   Engin leyndarmál hér – þetta eru opinber auðkenni. */
window.ORG = {
  nafn: "Atrium",
  len: "aerastudio.is",                 // innskráning með Microsoft-aðgangi AERA
  vefur: "",
  appUrl: "https://atrium.aerastudio.is/dev/",
  lsForskeyti: "dev:",                  // eigið svæði í localStorage (sama lén og hinar uppsetningarnar)

  litir: { ljos: "#F6F7F8", dokk: "#121416" },
  ms: { appNafn: "Atrium", clientId: "bc976045-0274-48bb-a5c3-3a39aa987fd0", tenant: "ed06b359-9189-4e32-aeaa-7454e6be768f", gestir: "aerastudio.onmicrosoft.com" },   // Entra-forritið „Atrium“ hjá AERA

  admin: { email: "dagur@aerastudio.is", nafn: "Dagur Fannar Möller", sk: "DFM", titillIS: "Eigandi", titillEN: "Owner" },
  legacyEmails: [],

  od: { verkefni: "Atrium/Verkefni", stofa: "Atrium/Stofa", reikningar: "Atrium/Stofa/Reikningar", snidmat: "Atrium/Stofa/Sniðmát", oflokkad: "Óflokkað", mitt: "Atrium" },
  odLocal: "",
  sp: "aerastudio.sharepoint.com:/sites/Atrium-Dev",   // Documents › Atrium
  spLocal: "%UserProfile%\\AERA Studio ehf\\Atrium - Dev - Documents",
  postmappa: "Atrium",
  postholf: "",
  sigLogo: "icons/atrium-doc-logo.png",
  docLogo: "icons/atrium-doc-logo.png",
  // Nýja einingaskiptingin (2.14.0): kjarni, pakkar og tengingar – flokkuð valmynd og ný Stillingar › Einingar. Prófað hér fyrst.
  personuvernd: { netfang: "aera@aerastudio.is", svaedi: "Belgíu (Google europe-west1, innan EES)" },   // persónuvernd (2.44.1): hýsingarsvæði Firestore; netfang: valfrjálst, annars admin
  pakkaval: true,
  ro: "alltaf",                      // 4.12.2026 (ósk Dags): nýja útlitið (Ró) alltaf á í dev, enginn rofi í Stillingar › Útlit; ?ro=0 slekkur í þeirri heimsókn til samanburðar
  n3: "alltaf",                      // 8.12.2026: N3-útlitið alltaf á í dev (var rofi á tæki, ?utlit=n3, sem týndist við útskráningu); ?utlit=0 slekkur í þeirri heimsókn
  innflV2: true,                     // 2.114.4: flutningur og vátrygging í innflutningsreikni eins og á aðflutningsskýrslu (prófað í dev fyrst)
  leidVal: true,                     // 2.114.2: leiðaval til prófunar (Stillingar › Einingar) – aðeins á þessu tæki
  leid: "complete",                  // verðleið (2.97.0; dev aftur á Complete frá 28.10.2026): core · pro · complete – ræður hvaða pakkar eru opnir
  // Útlit I (2.23.0): dökk vinstri stika með undirflipum, listi og spjald hlið við hlið á tölvu. Prófað hér fyrst.
  utlit: "I",
  // Stöður verkefna (2.15.4): fjórar stöður sem lýsa hvar verkið stendur; „Lokið“ er falin staða sem aðeins hnappurinn
  // „Loka verkefni“ setur (verkefnið fer þá úr verkefnum í gangi). Admin getur breytt í Stillingum.
  stodur: [{ n: "Fyrirspurn", c: "slate" }, { n: "Í vinnslu", c: "blue" }, { n: "Í bið", c: "amber" }, { n: "Afhent", c: "teal" }, { n: "Lokið", c: "green", lokid: true, falin: true }],
  // Einingar: engar læstar og kveikt á öllum, líka þeim sem eru sjálfgefið óvirkar (Leiga, Sala, Deildir) – til að þróa og prófa.
  claude: true,   // 2.164.0: Claude-aðstoð í boði (Cloud Function claude, CLAUDE=1 í functions/.env) – admin kveikir í Stillingar › Einingar
  einingar: { leiga: true, sala: true, deildir: true, pantanir: true, qr: true, innflutningur: true, snjall: true, pferli: true, vgreind: true, aukaverk: true, rlinur: true, erindi: true },
  // Nýtt símaútlit (2.45.0, simi.js og simi.css): listar beint úr neðri stiku, flipar sem renna, hreinni haus og Heim. Prófað hér fyrst.
  simi: "I",
  // Hönnunarkerfi (2.49.0, kerfi.css): ein leturstærðaröð, hnappar og reitir í tölvu og síma. Prófað hér fyrst.
  kerfi: true,
  u4: true,          // 2.177.0: nýja útlitið (U4) sjálfgefið á dev – notandi getur valið fyrra útlit í Stillingum
  // Firebase-verkefnið atrium (atrium-499a2). Opinber auðkenni vefforrits, ekki leyndarmál.
  firebase: {
    apiKey: "AIzaSyAGCMEK5HdNqLEHH9UXe8B3zL9m9-bnzu0",
    authDomain: "atrium-499a2.firebaseapp.com",
    projectId: "atrium-499a2",
    storageBucket: "atrium-499a2.firebasestorage.app",
    messagingSenderId: "994735129710",
    appId: "1:994735129710:web:659e01ea77443ad794127f",
    // Ýtitilkynningar (2.64.0): opinber VAPID-lykill. Hver uppsetning hefur sitt eigið par (2.97.1); einkalykillinn er aðeins hjá Google.
    vapidKey: "BIyM49LUBM7hm4PsnuI2MJivW6Vl9m2jSQmD_0d0wjneXHJLhTQHMnbXuTMXJ1qMnZlAoTudyofK0xdeMbuzwtI"
  }
};
// 2.114.2: leiðaval til prófunar – „Skoða sem Core/Pro“ í Stillingar › Einingar geymir valið á tækinu (dev:leidPrufa) og ræður hér
try { const l = localStorage.getItem((window.ORG.lsForskeyti || "") + "leidPrufa");   /* app.html setur forskeytið á localStorage síðar – hér er lesið beint */ if (["core", "pro", "complete"].includes(l)) window.ORG.leid = l; } catch (e) {}
