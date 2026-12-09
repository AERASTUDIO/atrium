#!/usr/bin/env python3
"""Býr til app-tákn Atrium og hverrar uppsetningar (frá 9.12.2026, tillaga „C · Frost“ í nýja útlitinu):
grafít Atrium-merkið á ljósri norðurljósaþoku (sömu litir og ljósa útlitið í ro-nytt.css) og merki fyrirtækisins í miðjunni (í „atríuminu“).

  python3 tools/takn.py              -> Atrium-táknið (dev): icons/atrium-frost.svg, atrium-frost-maskable.svg, atrium-frost-favicon.svg
  python3 tools/takn.py aera sonik   -> líka <m>/takn.svg og <m>/takn-maskable.svg fyrir þessar uppsetningar
  node tools/takn-png.js [aera sonik] -> PNG úr SVG (Playwright): icons/atrium-frost-192/512/maskable-512/apple-touch.png
                                        og <m>/icon-192, icon-512, icon-maskable-512, apple-touch-icon fyrir uppsetningarnar sem eru nefndar

Ný skráarheiti Atrium-táknsins (atrium-frost-*) eru aðeins í app.html og dev/manifest.webmanifest, svo dev fær nýja táknið strax
en festar uppsetningar (ut/<útgáfa>/app.html) halda gamla tákninu þar til þær fá nýja útgáfu.
Tákn uppsetninganna (<m>/icon-*.png) eru ekki fest við útgáfu: keyrðu takn.py/takn-png.js með þeim aðeins þegar nýja útlitið
fer á þær (sama útgáfa), hækkaðu ?v= á táknum í uppsetningar.py og <m>/manifest.webmanifest, og minntu iPhone-notendur á að setja appið upp aftur. party.is er ekki í TAKN fyrr en Dagur segir til.
Favicon notar einfaldaða skuggamynd merkisins (brotin verða skörð), því brotin sjást ekki í 16 px."""
import os, re, base64
ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# merki: útgáfa fyrir ljósan grunn; b: breidd merkis í % af tákninu
TAKN = {
  "aera":  {"merki": "icons/merki-ljos.svg", "b": 19},
  "sonik": {"merki": "sonik/merki-ljos.svg", "b": 23},
}
# Fletir Atrium-merkisins (0–100) og litur hvers flatar: ytri flötur, innri flötur, brot
FLETIR = [("0,0 72,0 58,14 0,14","0,14 58,14 72,28 0,28","72,0 72,28 58,14"),
  ("100,0 100,72 86,58 86,0","86,0 86,58 72,72 72,0","100,72 72,72 86,58"),
  ("100,100 28,100 42,86 100,86","100,86 42,86 28,72 100,72","28,100 28,72 42,86"),
  ("0,100 0,28 14,42 14,100","14,100 14,42 28,28 28,100","0,28 28,28 14,42")]
LITIR = ("#1C1B26", "#4A4A5C", "#8C8CA3")
SKUGGAMYND = ["0,0 72,0 58,14 72,28 0,28", "100,0 100,72 86,58 72,72 72,0", "100,100 28,100 42,86 28,72 100,72", "0,100 0,28 14,42 28,28 28,100"]
THOKA = ('<radialGradient id="a1" cx=".15" cy="0" r=".75"><stop offset="0" stop-color="#B9A5FF" stop-opacity=".9"/><stop offset="1" stop-color="#B9A5FF" stop-opacity="0"/></radialGradient>'
  '<radialGradient id="a2" cx=".95" cy=".1" r=".65"><stop offset="0" stop-color="#96C8FF" stop-opacity=".85"/><stop offset="1" stop-color="#96C8FF" stop-opacity="0"/></radialGradient>'
  '<radialGradient id="a3" cx=".55" cy="1.08" r=".7"><stop offset="0" stop-color="#FFCDB9" stop-opacity=".75"/><stop offset="1" stop-color="#FFCDB9" stop-opacity="0"/></radialGradient>'
  '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ECEBF3"/><stop offset="1" stop-color="#DCDDE5"/></linearGradient>')
def grunnur(rx=0):
  r = f' rx="{rx}"' if rx else ""
  return "".join(f'<rect width="100" height="100"{r} fill="url(#{i})"/>' for i in ("bg", "a1", "a2", "a3"))
def inner(p):
  s = open(os.path.join(ROT, p), encoding="utf-8").read(); vb = re.search(r'viewBox="([^"]+)"', s).group(1)
  return vb, s[s.index(">", s.index("<svg")) + 1:s.rindex("</svg>")]
def nest(p, w):
  x = 50 - w / 2
  if p.endswith(".png"):
    d = base64.b64encode(open(os.path.join(ROT, p), "rb").read()).decode()
    return f'<image x="{x}" y="{x}" width="{w}" height="{w}" href="data:image/png;base64,{d}" preserveAspectRatio="xMidYMid meet"/>'
  vb, b = inner(p); return f'<svg x="{x}" y="{x}" width="{w}" height="{w}" viewBox="{vb}" preserveAspectRatio="xMidYMid meet">{b}</svg>'
def merki(s):
  o = (1 - s) / 2 * 100; l, m, d = LITIR
  f = "".join(f'<polygon points="{a}" fill="{l}"/><polygon points="{b}" fill="{m}"/><polygon points="{c}" fill="{d}"/>' for a, b, c in FLETIR)
  return f'<g transform="translate({o:.2f} {o:.2f}) scale({s})">{f}</g>'
def svg(t, mask):
  # maskable: merkið innan miðjuhrings (r = 40%) svo Android klippi það ekki
  s = .54 if mask else .66; k = .54 / .66 if mask else 1
  logo = nest(t["merki"], round(t["b"] * k, 2)) if t else ""
  return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512"><defs>{THOKA}</defs>'
          f'{grunnur()}{merki(s)}{logo}</svg>')
def favicon():
  s = .64; o = (1 - s) / 2 * 100
  f = "".join(f'<polygon points="{p}" fill="{LITIR[0]}"/>' for p in SKUGGAMYND)
  return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><defs>{THOKA}</defs>'
          f'{grunnur(22)}<g transform="translate({o:.2f} {o:.2f}) scale({s})">{f}</g></svg>')
def skrifa(p, s): open(os.path.join(ROT, p), "w", encoding="utf-8").write(s)
import sys
for m in sys.argv[1:]:
  t = TAKN[m]; skrifa(f"{m}/takn.svg", svg(t, False)); skrifa(f"{m}/takn-maskable.svg", svg(t, True)); print("Tákn:", m)
skrifa("icons/atrium-frost.svg", svg(None, False)); skrifa("icons/atrium-frost-maskable.svg", svg(None, True))
skrifa("icons/atrium-frost-favicon.svg", favicon()); print("Tákn: Atrium (icons/atrium-frost*) og favicon")
