// Tenging appsins við Firebase: innskráning (eingöngu Microsoft-aðgangar fyrirtækisins, frá 1.6.1) og gagnagrunnur (Firestore).
// Appið sjálft (index.html) veit ekkert um Firebase; það fær hlut `db` með get/set/tx/watch og `db.user` (innskráður notandi).
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth, OAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, setPersistence, browserLocalPersistence }
  from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { initializeFirestore, memoryLocalCache, persistentLocalCache, persistentMultipleTabManager, terminate, clearIndexedDbPersistence, doc, getDoc, getDocFromServer, setDoc, onSnapshot, runTransaction, collection, query, where, writeBatch, getDocs, getDocsFromCache, getDocsFromServer, disableNetwork, enableNetwork }
  from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import { firebaseConfig, MS_TENANT, MS_DOMAIN, ADMIN, LEGACY_EMAILS } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// Innskráning helst þótt appinu sé lokað (frá 1.7.0) – notandinn skráir sig út með „Skrá út“ eða er gerður óvirkur af admin.
const persistReady = setPersistence(auth, browserLocalPersistence).catch(e => console.warn("setPersistence", e));
// Staðbundið afrit í símanum/tölvunni: appið virkar án nets og samstillir þegar netið kemur aftur.
// 30.12.2026: „Opna án afrits á tækinu“ (villuspjald ræsingar, þrep notendur) – ef staðbundna afritið (IndexedDB) svarar ekki, t.d. læst af öðrum glugga,
// opnast þessi lota með minnisafriti. Engu er eytt: afritið og óvistuð skrif í því haldast og samstillast næst þegar appið opnast venjulega.
const AN_AFRITS = (() => { try { return sessionStorage.getItem("atr:anafrits") === "1"; } catch (e) { return false; } })();
const fs = initializeFirestore(app, { localCache: AN_AFRITS ? memoryLocalCache() : persistentLocalCache({ tabManager: persistentMultipleTabManager() }), ignoreUndefinedProperties: true });
if (AN_AFRITS) setTimeout(function v() { if (typeof window.toast === "function" && document.getElementById("toast")) window.toast("Opnað án afrits á tækinu: appið virkar ekki án nets fyrr en það er opnað aftur venjulega."); else setTimeout(v, 1000); }, 3000);

const ref = path => doc(fs, ...path.split("/"));
const login = document.getElementById("login");
const loginMsg = document.getElementById("login-msg");
// 10.12.2026: biðstaða á innskráningarhnappnum. Áður gerðist ekkert sýnilegt frá smelli þar til Microsoft-glugginn opnaðist,
// svo fólk ýtti aftur. Hnappurinn er óvirkur og sýnir „Opna Microsoft …“ þar til svar berst; showLogin (villa, höfnun, hætt við)
// losar hann alltaf, og til vara eftir 60 sek. ef ekkert svar berst.
let bidT = 0;
const bid = on => { clearTimeout(bidT);
  document.querySelectorAll("#login-ms, #login-gestur").forEach(b => {
    if (on) { if (b.dataset.bidHtml == null) b.dataset.bidHtml = b.innerHTML; b.disabled = true; b.setAttribute("aria-busy", "true"); if (b.id === "login-ms") b.textContent = "Opna Microsoft …"; }
    else if (b.dataset.bidHtml != null) { b.innerHTML = b.dataset.bidHtml; delete b.dataset.bidHtml; b.disabled = false; b.removeAttribute("aria-busy"); } });
  if (on) bidT = setTimeout(() => bid(false), 60000); };
const showLogin = (msg = "") => { bid(false); window.atriumRasHreinsa?.(); login.hidden = false; loginMsg.textContent = msg; };   // 30.12.2026: „Reyna aftur“ og villa ræsingar víkja fyrir venjulegri innskráningu
// Villur frá Firebase á mannamáli; óþekktar villur halda kóðanum aftast svo hægt sé að greina þær.
const VILLUR = {
  "auth/network-request-failed": "Náði ekki sambandi við Microsoft. Athugaðu nettenginguna og reyndu aftur.",
  "auth/too-many-requests": "Of margar tilraunir. Bíddu í nokkrar mínútur og reyndu aftur.",
  "auth/user-disabled": "Aðgangurinn þinn er óvirkur. Hafðu samband við stjórnanda.",
  "auth/user-cancelled": "Hætt var við innskráninguna hjá Microsoft.",
  "auth/web-storage-unsupported": "Vafrinn leyfir ekki geymslu á tækinu (til dæmis í huliðsglugga). Opnaðu appið í venjulegum glugga.",
  "auth/popup-blocked": "Vafrinn lokaði á innskráningargluggann. Leyfðu sprettiglugga fyrir þessa síðu og reyndu aftur.",
};
const villa = e => VILLUR[e?.code] || ("Innskráning tókst ekki. Reyndu aftur. (" + (e?.code || e?.message || "óþekkt villa") + ")");
const lc = s => String(s || "").trim().toLowerCase();

async function signIn(provider) {
  loginMsg.textContent = ""; bid(true);
  await persistReady;
  try { await signInWithPopup(auth, provider); }   // tókst: hnappurinn bíður áfram þar til onAuthStateChanged felur innskráninguna eða hafnar (showLogin)
  catch (e) {
    // Sumir símar leyfa ekki sprettiglugga – þá er farið á innskráningarsíðuna í staðinn.
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment"].includes(e.code)) {
      try { await signInWithRedirect(auth, provider); } catch (e2) { showLogin(villa(e2)); }
    } else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") {
      showLogin(villa(e));
    } else bid(false);   // notandinn lokaði glugganum sjálfur: engin villa, hnappurinn losnar
  }
}
const msLogin = gestur => {
  const p = new OAuthProvider("microsoft.com");
  // select_account: Microsoft spyr um aðgang en notar innskráningu sem er þegar til staðar í vafranum (MFA samkvæmt reglum Entra).
  // Gestir (2.99.0): án domain_hint, svo Microsoft vísi þeim á eigin innskráningu (t.d. Gmail með kóða í pósti).
  p.setCustomParameters(gestur ? { tenant: MS_TENANT, prompt: "select_account" } : { tenant: MS_TENANT, prompt: "select_account", domain_hint: MS_DOMAIN });
  signIn(p);
};
// 2.108.0: munað hvor hnappurinn var valinn – gestur (utan léns fyrirtækisins) má ekki skrá sig inn um „Starfsfólk“
const leid = v => { try { sessionStorage.setItem("atr:leid", v); } catch (e) {} };
document.getElementById("login-ms").addEventListener("click", () => { leid("s"); msLogin(false); });
document.getElementById("login-gestur")?.addEventListener("click", () => { leid("g"); msLogin(true); });
getRedirectResult(auth).catch(e => showLogin(villa(e)));

// Skrá út (2.44.0, persónuvernd): auk innskráningar hverfa gögn fyrirtækisins af tækinu – afrit Firestore í vafranum (IndexedDB),
// Microsoft-lyklar og staðbundnar stillingar þessarar uppsetningar. Aðrar uppsetningar á sama léni (eigið forskeyti) haldast.
window.aeraSignOut = async () => {
  try { await signOut(auth); } catch (e) {}
  try { await terminate(fs); await clearIndexedDbPersistence(fs); } catch (e) { console.warn("clearIndexedDbPersistence", e); }
  try { if (window.ORG?.lsForskeyti) localStorage.clear(); else { const L = window.localStorage, ADRAR = /^(demo|dev|party|sonik|[a-z0-9]+):/; for (let i = L.length - 1; i >= 0; i--) { const k = L.key(i); if (k && (!ADRAR.test(k) || k.startsWith("u1seen:"))) L.removeItem(k); } } } catch (e) {}
  try { sessionStorage.clear(); } catch (e) {}
  // Slóðin án #t=… (staða gluggans): annars opnaðist næsta innskráning á skjánum sem skráð var út af, t.d. Ég og stillingar (Dagur 8.12.2026)
  location.replace(location.pathname + location.search);
};

// Les notendaskrána (app/notendur). Skilar null ef aðgangur fæst ekki.
async function readUsers() {
  // 30.12.2026 (2.364.0): engin tímamörk hér. Í 2.362.0 gáfust 10 s + 5 s tímamörk upp og stöðvuðu ræsinguna, þótt Firestore svari oft seint
  // (fellur í afritið á tækinu eftir ~10 s sambandsleysi, eða lengur). Nú er beðið eftir svarinu; opnunarskjárinn (app.html) sýnir skýringu
  // og „Reyna aftur“ eftir 15 s og hún hverfur sjálfkrafa þegar svarið kemur og appið opnast.
  try { const s = await getDocFromServer(ref("app/notendur")); return { ok: true, exists: s.exists(), data: s.exists() ? s.data() : null }; }
  catch (e) {
    if (e.code === "permission-denied") return { ok: false, denied: true };
    try { const s = await getDoc(ref("app/notendur")); return { ok: true, exists: s.exists(), data: s.exists() ? s.data() : null, cached: true }; }
    catch (e2) { return { ok: false, error: e2 }; }
  }
}

let started = false;
window.atrStig = "auth";   // 30.12.2026: þrepin sem ræsingin fer um; app.html (opnunarskjár) segir á hvaða þrepi stöðvaðist ef ekkert gerist í 15 s
onAuthStateChanged(auth, async user => {
  if (!user) { showLogin(); return; }
  const prov = user.providerData?.[0]?.providerId || "";
  const email = lc(user.email || user.providerData?.[0]?.email);
  const legacy = false; // Google-varaleiðin var lögð niður í 1.6.1
  // 2.99.0: gestir (B2B í Microsoft-umhverfi fyrirtækisins, t.d. verktakar) mega skrá sig inn með eigin netfangi.
  // Aðgangurinn ræðst af notendaskránni (Stillingar › Notendur), ekki léninu; reglurnar (firestore.rules) krefjast þess sama.
  const ms = prov === "microsoft.com" && !!email;
  const gestur = ms && !email.endsWith("@" + MS_DOMAIN);
  const deny = async m => { await signOut(auth); showLogin(m); };
  { let v = ""; try { v = sessionStorage.getItem("atr:leid") || ""; sessionStorage.removeItem("atr:leid"); } catch (e) {}
    if (v === "s" && gestur) return deny(`${email} er gestaaðgangur. Skráðu þig inn með hnappnum „Gestur“.`); }
  if (!legacy && !ms) return deny(prov === "microsoft.com" ? "Microsoft gaf ekki upp netfang fyrir þennan aðgang. Hafðu samband við admin." : `${email || "Þessi aðgangur"} hefur ekki aðgang að appinu. Skráðu þig inn með Microsoft-aðgangi @${MS_DOMAIN}.`);

  if (!started) window.atrStig = "notendur";
  let r = await readUsers();
  // Fyrsta skipti (ný uppsetning): notendaskráin er ekki til – fyrsti admin (fyrirtaeki.js) stofnar hana við fyrstu innskráningu.
  // Reglurnar leyfa það aðeins því netfangi og aðeins ef skráin er ekki til.
  if (ms && email === lc(ADMIN.email) && ((r.ok && !r.exists) || r.denied)) {
    const now = new Date().toISOString();
    const data = { notendur: { [lc(ADMIN.email)]: { nafn: ADMIN.nafn, sk: ADMIN.sk, hlutverk: "admin", virkur: true, stofnad: now, breytt: now } }, uppfaert: now };
    try { await setDoc(ref("app/notendur"), data); r = { ok: true, exists: true, data }; } catch (e) { console.warn("Gat ekki stofnað notendaskrá", e); }
  }
  if (!r.ok && !legacy) {
    return deny(r.denied ? `${email} hefur ekki aðgang að appinu. Biddu admin um að bæta þér við í Stillingum › Notendur.` : "Gat ekki athugað aðgang (ekkert net?). Reyndu aftur.");
  }
  const users = r.data?.notendur || {};
  let me = users[email];
  if (ms && !(me && me.virkur)) return deny(me ? `Aðgangur ${email} hefur verið gerður óvirkur.` : `${email} hefur ekki aðgang að appinu. Biddu admin um að bæta þér við í Stillingum › Notendur.`);
  if (legacy) me = { ...(users[lc(ADMIN.email)] || { nafn: ADMIN.nafn, sk: ADMIN.sk }), hlutverk: "admin", virkur: true, varaleid: true };

  login.hidden = true;
  if (started) return; started = true;
  const U = { email, nafn: me.nafn || user.displayName || email, sk: me.sk || "", hlutverk: me.hlutverk || "starfsmadur", varaleid: !!me.varaleid, provider: prov, gestur };
  // Gestur hefur hvorki pósthólf, dagatal né OneDrive hjá fyrirtækinu – Microsoft-tengingin (ms.js) er ekki boðin honum.
  window.MS_GESTUR = gestur;

  // Skrá síðustu innskráningu (hljóðlaust; mistekst ef reglur leyfa ekki).
  if (ms) runTransaction(fs, async t => {
    const s = await t.get(ref("app/notendur")); if (!s.exists()) return;
    const d = s.data(); if (!d.notendur?.[email]) return;
    d.notendur[email].sidast = new Date().toISOString(); t.set(ref("app/notendur"), d);
  }).catch(() => {});
  // Notkun (2.97.0): hver notandi skráir sig sem virkan í mánuðinum (UTC) – s = skrifstofa, v = vettvangur. Grunnur áskriftar (Stillingar › Áskrift).
  if (ms) { const mo = new Date().toISOString().slice(0, 7); setDoc(ref("app/notkun"), { [mo]: { [email]: U.hlutverk === "vettvangur" ? "v" : "s" } }, { merge: true }).catch(() => {}); }

  window.atrStig = "gogn";
  window.aeraStart({
    email, user: U,
    async get(path) { const s = await getDoc(ref(path)); return { exists: s.exists(), data: () => s.data() }; },
    // Ekki beðið eftir svari netþjóns: skrifin geymast staðbundið strax og fara upp þegar netið er til staðar.
    set(path, data) { return setDoc(ref(path), data); },
    // Breyting á nýjustu útgáfu skjalsins á netþjóni – svo breytingar tveggja notenda á sama tíma skrifi ekki yfir hvor aðra.
    tx(path, fn) {
      return runTransaction(fs, async t => {
        const s = await t.get(ref(path)); const out = fn(s.exists() ? s.data() : {});
        t.set(ref(path), out); return out;
      });
    },
    // Mörg skrif í einu (hópur): set eða delete á einstök skjöl. Skipt í búta (Firestore leyfir 500 í hóp); síðasta skrifið fer síðast.
    async commit(list) {
      for (let i = 0; i < list.length; i += 400) {
        const b = writeBatch(fs);
        for (const o of list.slice(i, i + 400)) o.del ? b.delete(ref(o.path)) : b.set(ref(o.path), o.data);
        await b.commit();
      }
    },
    // Fylgist með heilu safni (t.d. "verkefni"), mögulega síuðu: filter = [reitur, gildi, aðgerð?] (t.d. ["eigandi", netfang] eða ["adilar", netfang, "array-contains"]).
    watchCol(name, filter, cb, onErr) {
      const q = filter ? query(collection(fs, name), where(filter[0], filter[2] || "==", filter[1])) : collection(fs, name);
      return onSnapshot(q, { includeMetadataChanges: true },
        s => cb({ docs: s.docs.map(d => d.data()), pending: s.metadata.hasPendingWrites, fromCache: s.metadata.fromCache }), onErr);
    },
    // 2.145.16: allt safnið lesið einu sinni (ekki í beinni). Úr geymslu á tækinu ef hún er nýrri en maxAge (ms), annars af netþjóni.
    async getColOnce(name, { maxAge = 7 * 864e5, key } = {}) {
      const k = "atr-col-" + (key || name), t = +(localStorage.getItem(k) || 0), q = collection(fs, name);
      if (Date.now() - t < maxAge) { try { const c = await getDocsFromCache(q); if (!c.empty) return { docs: c.docs.map(d => d.data()), fromCache: true }; } catch (e) {} }
      const sv = await getDocsFromServer(q); try { localStorage.setItem(k, String(Date.now())); } catch (e) {}
      return { docs: sv.docs.map(d => d.data()), fromCache: false };
    },
    // 2.163.0: fljótleg endurnýjun (Endurhlaða) – tenging við Firestore rofin og opnuð aftur svo öll söfn í beinni samstillast við netþjóninn
    async reconnect() { try { await disableNetwork(fs); } finally { await enableNetwork(fs); } },
    // 2.94.4: endurnýja innskráningarlykil (notað ef fyrsta lestur fær permission-denied rétt eftir innskráningu)
    async refresh() { try { await auth.currentUser?.getIdToken(true); } catch (e) {} },
    // 2.119.2: innskráningarlykill fyrir köll á Cloud Functions (t.d. reikningur úr Payday)
    async idToken() { return auth.currentUser ? auth.currentUser.getIdToken() : null; },
    watch(path, cb, onErr) {
      return onSnapshot(ref(path), { includeMetadataChanges: true },
        s => cb({ exists: s.exists(), data: () => s.data(), pending: s.metadata.hasPendingWrites, fromCache: s.metadata.fromCache }), onErr);
    }
  });
});

// Sjálfvirk uppfærsla: þegar appið er opnað aftur er athugað hvort ný útgáfa sé komin,
// og ef svo er endurhleðst appið sjálft (gerist þegar VERSION í sw.js er hækkað).
if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  /* 2.145.16: ný útgáfa endurhleður appið ekki lengur sjálf eftir á (það olli tvöfaldri endurhleðslu: endurhlaða → 5–10 s → aftur).
     Ef notandinn bað um endurhleðslu (smellti á merkið) og ný útgáfa var að sækjast er beðið eftir henni og hlaðið einu sinni.
     Annars birtist lítil tilkynning með „Endurhlaða“ og nýja útgáfan tekur gildi næst þegar appið er opnað. */
  window.__swWantReload = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    if (window.__swWantReload) { reloading = true; location.reload(); return; }
    // 9.12.2026: fyrsta opnun eftir útgáfu – síðan (index.html) kemur ný af netinu en skrárnar úr eldra skyndiminni, svo appið birtist
    // blandað (t.d. gamla neðri stikan og Í dag í nýja útlitinu). Ef nýja útgáfan tekur við fyrstu 20 s eftir opnun er endurhlaðið einu sinni,
    // áður en notandinn er byrjaður að vinna; síðar kemur áfram tilkynningin „Endurhlaða“ (2.145.16 – engin tvöföld endurhleðsla).
    // 2.168.0: aðeins ef útgáfa ÞESSARAR uppsetningar breyttist (sw.js fylgir nýjasta kóðanum – festar uppsetningar fá annars falska tilkynningu)
    Promise.resolve(window.atrNyUtgafa ? window.atrNyUtgafa() : "?").then(nv => { if (!nv) return;
      // Fyrstu 20 s eftir opnun: endurhlaða strax (aðeins ef útgáfa þessarar uppsetningar breyttist – festar uppsetningar endurhlaðast ekki við dev-útgáfu)
      if (performance.now() < 20000 && !document.querySelector("input:focus, textarea:focus")) { reloading = true; location.reload(); return; }
      try { (window.toast || (() => {}))("Ný útgáfa af appinu er komin", () => { reloading = true; location.reload(); }, "Endurhlaða"); } catch (e) {} });
  });
  navigator.serviceWorker.register(new URL("sw.js", document.baseURI).href, { updateViaCache: "none" }).then(reg => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
    setInterval(check, 30 * 60 * 1000);
  }).catch(() => {});
}
