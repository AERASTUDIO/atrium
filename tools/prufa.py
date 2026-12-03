#!/usr/bin/env python3
"""Sjálfvirk prófun á Atrium (2.220.0) – keyrð fyrir hverja útgáfu.

Opnar sýniútgáfuna (/dev/?demo, engin raunveruleg gögn) í Chromium, fer í gegnum alla flipa og opnar fyrstu færslu í hverjum,
í tölvu og síma, ljósu og dökku, sem admin, starfsmaður og vettvangur. Fellur ef:
  - villa kemur upp í JavaScript (pageerror, console.error eða villuvakt),
  - síða er breiðari en skjárinn í síma (lárétt skrun),
  - appið opnast ekki (enginn #view).

Notkun (úr rót geymslunnar):  python3 tools/prufa.py          # allt
                               python3 tools/prufa.py --fljott # aðeins admin, tölva og sími
Krefst: pip install playwright && playwright install chromium (í Cloud Shell eða á tölvu).
Skilar 0 ef allt er í lagi, annars 1 og lista yfir villur.
"""
import asyncio, functools, http.server, os, socketserver, sys, threading

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # geymslan
VEFROT = os.path.dirname(ROT)                                         # slóðin verður /<mappa>/dev/
MAPPA = os.path.basename(ROT)
FLJOTT = "--fljott" in sys.argv
HLUTVERK = [("demo", "admin")] if FLJOTT else [("demo", "admin"), ("demo=starfsmadur", "starfsmaður"), ("demo=vettvangur", "vettvangur")]
TAEKI = [(1440, "tölva"), (390, "sími")]
HUNSA = ("favicon", "Failed to load resource", "net::ERR", "fonts.googleapis", "firebase", "googleapis.com", "Download the React DevTools")


def thjonn():
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(H, directory=VEFROT)
    s = socketserver.TCPServer(("127.0.0.1", 0), h); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, s.server_address[1]


async def keyra(port):
    from playwright.async_api import async_playwright
    villur, n = [], 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for q, hl in HLUTVERK:
            for w, tk in TAEKI:
                for th in (["light"] if FLJOTT else ["light", "dark"]):
                    ctx = await b.new_context(viewport={"width": w, "height": 900}, is_mobile=w < 1000, has_touch=w < 1000, color_scheme=th)
                    pg = await ctx.new_page(); E = []
                    pg.on("pageerror", lambda e: E.append("JS: " + str(e)[:220]))
                    pg.on("console", lambda m: (m.type == "error" and not any(x in m.text for x in HUNSA) and E.append("console: " + m.text[:220]))
                          or ("[villuvakt]" in m.text and E.append("villuvakt: " + m.text[:220])))
                    await pg.goto(f"http://127.0.0.1:{port}/{MAPPA}/dev/?{q}")
                    try:
                        await pg.wait_for_function("() => typeof S !== 'undefined' && S && document.querySelector('#view')", timeout=20000)
                    except Exception:
                        villur.append(f"{hl} · {tk} · {th}: appið opnaðist ekki"); await ctx.close(); continue
                    await pg.wait_for_timeout(800)
                    try: await pg.evaluate(f"setTheme('{th}')")
                    except Exception: pass
                    tabs = await pg.evaluate("(typeof TABS !== 'undefined' ? TABS : []).slice()")
                    for t in tabs:
                        stadur = f"{hl} · {tk} · {th} · {t}"
                        fyrir = len(E)
                        await pg.evaluate(f"(()=>{{DETAIL=null; tab={t!r}; render();}})()"); await pg.wait_for_timeout(200)
                        await pg.evaluate("(()=>{const e=document.querySelector('#view [data-open]'); if(e) e.click();})()"); await pg.wait_for_timeout(300)
                        if w < 1000:
                            breidd = await pg.evaluate("document.documentElement.scrollWidth")
                            if breidd > w + 2: E.append(f"lárétt skrun: {breidd}px > {w}px")
                        n += 1
                        for e in E[fyrir:]: villur.append(f"{stadur}: {e}")
                    await ctx.close()
        await b.close()
    return villur, n


def main():
    s, port = thjonn()
    try:
        villur, n = asyncio.run(keyra(port))
    finally:
        s.shutdown()
    einstakar = list(dict.fromkeys(villur))
    if einstakar:
        print(f"✗ {len(einstakar)} villur í {n} skjám:")
        for v in einstakar[:60]: print("  -", v)
        sys.exit(1)
    print(f"✓ Engar villur – {n} skjáir prófaðir ({len(HLUTVERK)} hlutverk × {len(TAEKI)} tæki).")


if __name__ == "__main__":
    main()
