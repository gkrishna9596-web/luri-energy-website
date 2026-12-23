import os
import math, os, sys
from urllib.parse import quote

# Usage: python tools/build.py   (writes the pages into the site folder, one level up)
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EMAIL = "contact@luri.energy"

# Opening screen (home page): the cell in the middle with a button under it. The button starts a
# GLIDE_MS move of the picture into its place in the hero (hero-photo.js) while the page fades in.
GLIDE_MS = 2400
INTRO_JS = """<script>(function(d){
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches||location.hash.length>1)return;
d.classList.add("loading");window.__luriGlide=%d;
if("scrollRestoration" in history)history.scrollRestoration="manual";
var rest=[],going=false;
function ready(){d.classList.add("intro-ready")}
window.addEventListener("luri:hero",ready);window.addEventListener("load",function(){setTimeout(ready,1500)});setTimeout(ready,6000);
document.addEventListener("DOMContentLoaded",function(){
var b=document.querySelector(".intro-btn");if(!b){d.classList.remove("loading");return}
rest=[].slice.call(document.querySelectorAll("body > :not(.intro):not(main):not(script), main > :not(.hero), .hero > .wrap"));
rest.forEach(function(e){e.inert=true});
b.addEventListener("click",function(){if(going)return;going=true;scrollTo(0,0);d.classList.add("unloading");
window.dispatchEvent(new Event("luri:enter"));
setTimeout(function(){window.dispatchEvent(new Event("luri:loaded"))},window.__luriGlide*.42);
setTimeout(function(){d.classList.remove("loading","unloading","intro-ready");rest.forEach(function(e){e.inert=false});
if("scrollRestoration" in history)history.scrollRestoration="auto";
window.dispatchEvent(new Event("luri:done"))},window.__luriGlide+60)})})
})(document.documentElement)</script>""" % GLIDE_MS
INTRO_HTML = """<div class="intro">
  <img class="intro-logo" src="assets/img/luri-logo-light.svg?v=10" alt="Luri Energy" width="76" height="56">
  <button class="intro-btn" type="button"><span class="ico" aria-hidden="true"><svg width="24" height="28" viewBox="0 0 24 28" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><defs><clipPath id="dropclip"><path d="M12 1.8C12 1.8 3 11.6 3 17.6a9 9 0 0 0 18 0C21 11.6 12 1.8 12 1.8Z"/></clipPath></defs><g clip-path="url(#dropclip)" stroke="none"><path class="fill" fill="#59cdf0" d="M-24 4q6-3 12 0t12 0 12 0 12 0 12 0V34H-24Z"/></g><path d="M12 1.8C12 1.8 3 11.6 3 17.6a9 9 0 0 0 18 0C21 11.6 12 1.8 12 1.8Z"/></svg></span><span class="lbl"><b>India&rsquo;s green hydrogen future</b> <em>Starts here</em></span></button>
</div>
"""

NAV = [
    ("about.html", "About"),
    ("technologies.html", "Technologies"),
    ("hydrogen-rnd.html", "Hydrogen R&amp;D"),
    ("applications.html", "Applications"),
    ("collaborations.html", "Collaborations"),
    ("news.html", "News"),
    ("careers.html", "Careers"),
    ("contact.html", "Contact"),
]

MARK = """<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="5.2" fill="#087E8B"/>%s<circle cx="16" cy="16" r="9" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2" opacity=".55"/></svg>""" % "".join(
    '<circle cx="%.2f" cy="%.2f" r="2.6" fill="currentColor"/>' % (16 + 13 * math.cos(math.radians(a)), 16 + 13 * math.sin(math.radians(a)))
    for a in range(-90, 270, 60))

BRAND = '<a class="brand" href="index.html" aria-label="Luri Energy, home"><img src="assets/img/luri-logo-light.svg?v=10" alt="Luri Energy" width="65" height="48"></a>'


def stage(level, label):
    bars = "".join('<i class="on"></i>' if i < level else "<i></i>" for i in range(5))
    return '<span class="stage"><span class="bar" aria-hidden="true">%s</span>%s</span>' % (bars, label)


CONCEPT = lambda: stage(1, "Concept")
LAB = lambda: stage(2, "Laboratory research")
PILOT = lambda: stage(3, "Pilot demonstration")


def head(title, desc, path):
    return """<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
<meta name="description" content="%s">
<link rel="canonical" href="https://luri.energy/%s">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:type" content="website">
<meta property="og:url" content="https://luri.energy/%s">
<meta name="theme-color" content="#123B52">
<link rel="icon" href="assets/img/favicon.svg?v=10" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/style.css?v=40">
<script>(function(d){d.classList.add("js");setTimeout(function(){var h=document.querySelector(".hero-dark");if(h&&!h.classList.contains("has-3d"))d.classList.add("no-3d")},4000);if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.classList.add("anim");setTimeout(function(){if(!window.__luriAnim)d.classList.add("anim-fail")},2500)})(document.documentElement)</script>
</head>
<body>
""" % (title, desc, "" if path == "index.html" else path, title, desc, "" if path == "index.html" else path)


# ---------- Search & AI readiness: share image, structured data, non-blocking fonts
import json as _json
SITE = "https://luri.energy/"
ORG_LD = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": SITE + "#org",
    "name": "Luri Energy",
    "legalName": "Luri Energy Private Limited",
    "url": SITE,
    "logo": SITE + "assets/img/luri-logo-512.png",
    "image": SITE + "assets/img/og-card.png",
    "email": EMAIL,
    "description": "Bengaluru research and development company working on green hydrogen through CAMC alkaline electrolysis, using treated wastewater and saline water as feed, from laboratory to pilot plant.",
    "address": {"@type": "PostalAddress", "addressLocality": "Bengaluru", "addressRegion": "Karnataka", "addressCountry": "IN"},
    "areaServed": "IN",
    "knowsAbout": ["Green hydrogen", "Alkaline water electrolysis", "CAMC electrolysis", "Electrolysis of treated wastewater",
                   "Electrolysis of saline water", "Alternative fuels", "Vaporised petrol and ethanol fuel systems"],
}
SITE_LD = {"@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "#site", "name": "Luri Energy",
           "url": SITE, "publisher": {"@id": SITE + "#org"}, "inLanguage": "en-IN"}

FONT_URL = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap"

def _extra_head(title, desc, path):
    url = SITE + ("" if path == "index.html" else path)
    import html as _h
    page_ld = {"@context": "https://schema.org", "@type": "WebPage", "@id": url, "url": url, "name": _h.unescape(title),
               "description": _h.unescape(desc), "isPartOf": {"@id": SITE + "#site"}, "about": {"@id": SITE + "#org"}, "inLanguage": "en-IN"}
    blocks = [ORG_LD, SITE_LD, page_ld] if path == "index.html" else [ORG_LD, page_ld]
    ld = "\n".join('<script type="application/ld+json">%s</script>' % _json.dumps(b, ensure_ascii=False) for b in blocks)
    return ("""<meta property="og:site_name" content="Luri Energy">
<meta property="og:image" content="{site}assets/img/og-card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Luri Energy — green hydrogen from non-potable water">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{site}assets/img/og-card.png">
{ld}
""").format(site=SITE, title=title, desc=desc, ld=ld)

_plain_head = head
def head(title, desc, path):
    h = _plain_head(title, desc, path)
    # Fonts load without blocking the first paint
    h = h.replace('<link href="%s" rel="stylesheet">' % FONT_URL,
                  '<link rel="preload" as="style" href="{u}" onload="this.onload=null;this.rel=\'stylesheet\'">\n'
                  '<noscript><link rel="stylesheet" href="{u}"></noscript>'.format(u=FONT_URL))
    return h.replace("</head>", _extra_head(title, desc, path) + "</head>", 1)


def header(path):
    links = "\n".join(
        '      <a href="%s"%s>%s</a>' % (f, ' aria-current="page"' if f == path else "", l) for f, l in NAV)
    return """<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    %s
    <nav class="nav" id="nav" aria-label="Main">
%s
      <a class="btn nav-cta" href="collaborations.html#enquiry">Partner with us</a>
    </nav>
    <a class="btn small-btn header-cta" href="collaborations.html#enquiry">Partner with us</a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
  </div>
</header>
<main id="main">
""" % (BRAND, links)


FOOTER = """</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        %s
        <p>Luri Energy Private Limited<br>Research and development in green hydrogen, alkaline electrolysis and alternative fuels.</p>
        <p>Bengaluru, Karnataka, India</p>
      </div>
      <div>
        <h2 class="fh">Company</h2>
        <ul>
          <li><a href="about.html">About</a></li>
          <li><a href="news.html">News &amp; insights</a></li>
          <li><a href="careers.html">Careers</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </div>
      <div>
        <h2 class="fh">Work</h2>
        <ul>
          <li><a href="technologies.html">Technologies</a></li>
          <li><a href="hydrogen-rnd.html">Hydrogen R&amp;D</a></li>
          <li><a href="applications.html">Applications</a></li>
          <li><a href="collaborations.html">Collaborations</a></li>
        </ul>
      </div>
      <div>
        <h2 class="fh">Get in touch</h2>
        <ul>
          <li><a href="mailto:%s">%s</a></li>
          <li><a href="https://www.linkedin.com/search/results/companies/?keywords=Luri%%20Energy" rel="noopener">LinkedIn</a></li>
          <li><a href="collaborations.html#enquiry">Collaboration enquiry</a></li>
        </ul>
      </div>
    </div>
    <div class="foot-base">
      <span>&copy; <span id="year">2026</span> Luri Energy Private Limited. All rights reserved.</span>
      <nav aria-label="Legal"><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></nav>
    </div>
  </div>
</footer>
<script src="assets/js/main.js?v=11" defer></script>
</body>
</html>
""" % (BRAND, EMAIL, EMAIL)


def page_hero(crumb, title, lead, extra=""):
    return """<section class="page-hero">
  <div class="wrap">
    <p class="mono crumb"><a href="index.html">Home</a> / %s</p>
    <h1>%s</h1>
    <p class="lead">%s</p>%s
  </div>
</section>
""" % (crumb, title, lead, extra)


def sec_head(no, label):
    return '<div class="sec-head"><span class="mono no">%s</span><span class="mono">%s</span></div>' % (no, label)


# ---------------------------------------------------------------- drawings

def camc_drawing(idp):
    cx, cy, R = 240, 215, 116
    cath = ""
    bubbles = ""
    for a in range(-90, 270, 60):
        x = cx + R * math.cos(math.radians(a)); y = cy + R * math.sin(math.radians(a))
        cath += '<circle cx="%.1f" cy="%.1f" r="22" fill="#fff" stroke="#087E8B" stroke-width="1.6"/>' % (x, y)
        cath += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#087E8B" stroke-width="1.6"/>' % (x - 6, y, x + 6, y)
        for dx, dy, r in ((-30, -8, 2.6), (-27, 6, 1.8), (-34, 2, 1.4)):
            ang = math.radians(a + 180)
            bx = x + (30) * math.cos(ang) + dy * math.cos(ang + math.pi / 2)
            by = y + (30) * math.sin(ang) + dy * math.sin(ang + math.pi / 2)
            bubbles += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="#087E8B" stroke-width=".9"/>' % (bx, by, r)
    zones_top = "".join('<text x="%d" y="19" text-anchor="middle">%d</text><text x="%d" y="457" text-anchor="middle">%d</text>' % (x, i + 1, x, i + 1) for i, x in enumerate((88, 243, 398, 553)))
    zones_side = "".join('<text x="16" y="%d" text-anchor="middle">%s</text><text x="624" y="%d" text-anchor="middle">%s</text>' % (y + 3, c, y + 3, c) for c, y in zip("ABCD", (66, 179, 292, 404)))
    ticks = "".join('<line x1="%d" y1="10" x2="%d" y2="22"/><line x1="%d" y1="448" x2="%d" y2="460"/>' % (x, x, x, x) for x in (165, 320, 475))
    ticks += "".join('<line x1="10" y1="%d" x2="22" y2="%d"/><line x1="618" y1="%d" x2="630" y2="%d"/>' % (y, y, y, y) for y in (122, 235, 348))

    def leader(pts, tx, ty, l1, l2):
        p = " ".join("%.1f,%.1f" % q for q in pts)
        return ('<polyline points="%s" fill="none" stroke="#123B52" stroke-width=".8"/><circle cx="%.1f" cy="%.1f" r="2" fill="#123B52"/>'
                '<text x="%d" y="%d" class="lb">%s</text><text x="%d" y="%d" class="ls">%s</text>') % (p, pts[0][0], pts[0][1], tx, ty, l1, tx, ty + 15, l2)

    def polar(a, r):
        return (cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))

    leaders = leader([polar(-60, 72), polar(-60, 178), (432, polar(-60, 178)[1])], 438, polar(-60, 178)[1] - 3, "SEPARATOR", "around anode")
    c30 = polar(-30, R)
    leaders += leader([(c30[0] + 16, c30[1] - 15), (432, c30[1] - 15)], 438, c30[1] - 18, "CATHODE (−) × 6", "hydrogen side")
    leaders += leader([polar(0, 145), (432, cy)], 438, cy - 3, "ALKALINE", "electrolyte")
    a60 = polar(60, 172)
    leaders += leader([polar(60, 40), a60, (432, a60[1])], 438, a60[1] - 3, "ANODE (+)", "oxygen side")

    o2 = "".join('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="none" stroke="#123B52" stroke-width=".9"/>' % (cx + dx, cy + dy, r)
                 for dx, dy, r in ((-14, -52, 2.2), (10, -55, 1.6), (50, -10, 2), (-52, 14, 1.8), (-8, 54, 2.2), (46, 22, 1.5)))
    return """<svg viewBox="0 0 640 470" role="img" aria-labelledby="%(i)s-t %(i)s-d" font-family="IBM Plex Mono, monospace">
<title id="%(i)s-t">CAMC cell, plan view (schematic)</title>
<desc id="%(i)s-d">A central anode surrounded by a separator and six cathodes, inside a vessel of alkaline electrolyte. Oxygen forms at the anode and hydrogen at the cathodes.</desc>
<style>.lb{font-size:10.5px;fill:#123B52;letter-spacing:.06em;font-weight:500}.ls{font-size:10px;fill:#5a6873}.tb{font-size:9px;fill:#123B52;letter-spacing:.05em}.z{font-size:8px;fill:#5a6873}</style>
<rect width="640" height="470" fill="#fff"/>
<g fill="none" stroke="#123B52"><rect x="10" y="10" width="620" height="450" stroke-width="1.2"/><rect x="22" y="22" width="596" height="426" stroke-width=".6"/></g>
<g stroke="#123B52" stroke-width=".6">%(ticks)s</g>
<g class="z">%(zt)s%(zs)s</g>
<g stroke="#9fb3bd" stroke-width=".7" stroke-dasharray="14 3 2 3"><line x1="58" y1="%(cy)d" x2="422" y2="%(cy)d"/><line x1="%(cx)d" y1="34" x2="%(cx)d" y2="396"/></g>
<circle cx="%(cx)d" cy="%(cy)d" r="160" fill="#F2F6F7" stroke="#123B52" stroke-width="1.5"/>
<circle cx="%(cx)d" cy="%(cy)d" r="153" fill="none" stroke="#123B52" stroke-width=".6"/>
<circle cx="%(cx)d" cy="%(cy)d" r="72" fill="#fff" stroke="#087E8B" stroke-width="1.1" stroke-dasharray="5 4"/>
<circle cx="%(cx)d" cy="%(cy)d" r="40" fill="#e3ebee" stroke="#123B52" stroke-width="1.8"/>
<g stroke="#123B52" stroke-width="1.8"><line x1="%(a1)d" y1="%(cy)d" x2="%(a2)d" y2="%(cy)d"/><line x1="%(cx)d" y1="%(b1)d" x2="%(cx)d" y2="%(b2)d"/></g>
%(o2)s
%(cath)s
%(bub)s
%(leaders)s
<g fill="none" stroke="#123B52" stroke-width=".8"><rect x="400" y="392" width="218" height="56"/><line x1="400" y1="411" x2="618" y2="411"/><line x1="400" y1="430" x2="618" y2="430"/><line x1="552" y1="430" x2="552" y2="448"/></g>
<g class="tb"><text x="408" y="405" font-weight="600">LURI ENERGY · R&amp;D</text><text x="408" y="424">CAMC CELL — PLAN VIEW</text><text x="408" y="443">SCHEMATIC · NOT TO SCALE</text><text x="559" y="443">LE-RD-01</text></g>
<text x="32" y="440" class="z">ELECTRODE COUNT AND SPACING ILLUSTRATIVE ONLY</text>
</svg>""" % dict(i=idp, ticks=ticks, zt=zones_top, zs=zones_side, cx=cx, cy=cy, a1=cx - 9, a2=cx + 9, b1=cy - 9, b2=cy + 9,
                 o2=o2, cath=cath, bub=bubbles, leaders=leaders)


PILOT_SVG = """<svg viewBox="0 0 640 300" role="img" aria-labelledby="pf-t pf-d" font-family="IBM Plex Mono, monospace">
<title id="pf-t">Pilot plant process, simplified</title>
<desc id="pf-d">Feed water passes through conditioning into the electrolyser. Hydrogen and oxygen leave through separate separator vessels; hydrogen goes on to measurement and analysis.</desc>
<style>.t{font-size:10px;fill:#d3e0e6;letter-spacing:.06em}.tg{font-size:8.5px;fill:#fff}</style>
<defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#6fc6cf"/></marker></defs>
<g fill="none" stroke="#d3e0e6" stroke-width="1.3">
  <rect x="20" y="110" width="72" height="100" rx="3"/>
  <path d="M20,140 q9,-5 18,0 t18,0 t18,0 t18,0" stroke-width=".8"/>
  <rect x="132" y="146" width="92" height="68"/>
  <rect x="262" y="104" width="128" height="140"/>
  <rect x="446" y="98" width="42" height="80" rx="21"/>
  <rect x="446" y="190" width="42" height="80" rx="21"/>
  <rect x="534" y="114" width="88" height="52"/>
</g>
<g stroke="#d3e0e6" stroke-width=".7" opacity=".7">
""" + "".join('<line x1="%d" y1="112" x2="%d" y2="236"/>' % (x, x) for x in range(274, 386, 10)) + """
</g>
<g fill="none" stroke="#6fc6cf" stroke-width="1.4">
  <line x1="92" y1="180" x2="130" y2="180" marker-end="url(#ar)"/>
  <line x1="224" y1="180" x2="260" y2="180" marker-end="url(#ar)"/>
  <polyline points="390,138 420,138 420,128 444,128" marker-end="url(#ar)"/>
  <polyline points="390,214 420,214 420,224 444,224" marker-end="url(#ar)"/>
  <line x1="488" y1="140" x2="532" y2="140" marker-end="url(#ar)"/>
  <polyline points="488,232 560,232 560,262" marker-end="url(#ar)"/>
  <polyline points="467,178 467,184 400,184 400,226 392,226" stroke-dasharray="3 3" stroke-width="1"/>
</g>
<g fill="#123B52" stroke="#d3e0e6" stroke-width="1">
  <circle cx="111" cy="156" r="11"/><line x1="111" y1="167" x2="111" y2="180"/>
  <circle cx="510" cy="114" r="11"/><line x1="510" y1="125" x2="510" y2="140"/>
  <circle cx="326" cy="80" r="11"/><line x1="326" y1="91" x2="326" y2="104"/>
</g>
<g class="tg" text-anchor="middle"><text x="111" y="159">FT</text><text x="510" y="117">PT</text><text x="326" y="83">TT</text></g>
<g class="t">
  <text x="56" y="228" text-anchor="middle">FEED</text>
  <text x="178" y="232" text-anchor="middle">CONDITIONING</text>
  <text x="326" y="262" text-anchor="middle">ELECTROLYSER</text>
  <text x="467" y="92" text-anchor="middle">H&#8322;</text>
  <text x="467" y="288" text-anchor="middle">O&#8322;</text>
  <text x="578" y="137" text-anchor="middle">MEASURE</text>
  <text x="578" y="152" text-anchor="middle">&amp; ANALYSE</text>
  <text x="560" y="282" text-anchor="middle">VENT</text>
  <text x="56" y="34">FT FLOW · PT PRESSURE · TT TEMPERATURE</text>
  <text x="56" y="50" opacity=".7">- - - ELECTROLYTE RETURN</text>
</g>
</svg>"""


def enquiry_form(kind, interests=True):
    interest = ""
    if interests:
        opts = ["Joint R&amp;D", "MoU", "Pilot trial", "Technology validation", "Fabrication / manufacturing",
                "Licensing", "Investment", "Deployment study", "Something else"]
        interest = """
    <div class="field full">
      <label for="f-interest">Area of interest</label>
      <select id="f-interest" name="interest" required>
        <option value="">Choose one</option>
        %s
      </select>
    </div>""" % "\n        ".join("<option>%s</option>" % o for o in opts)
    org_label = "Organisation" if interests else "Organisation <span class=\"opt\">(optional)</span>"
    return """<form class="form" data-enquiry="%s" novalidate>
    <div class="field">
      <label for="f-org">%s</label>
      <input id="f-org" name="organisation" autocomplete="organization" %s>
    </div>
    <div class="field">
      <label for="f-name">Contact person</label>
      <input id="f-name" name="name" autocomplete="name" required>
    </div>
    <div class="field">
      <label for="f-email">Email</label>
      <input id="f-email" name="email" type="email" autocomplete="email" required>
    </div>
    <div class="field">
      <label for="f-phone">Phone <span class="opt">(optional)</span></label>
      <input id="f-phone" name="phone" type="tel" autocomplete="tel">
    </div>%s
    <div class="field full">
      <label for="f-msg">Message</label>
      <textarea id="f-msg" name="message" required placeholder="A few lines on what you have in mind is plenty."></textarea>
    </div>
    <div class="hp" aria-hidden="true"><label for="f-web">Website</label><input id="f-web" name="website" tabindex="-1" autocomplete="off"></div>
    <label class="consent full"><input type="checkbox" name="consent" required> <span>I agree that Luri Energy may use these details to reply to my enquiry, as described in the <a href="privacy.html">privacy notice</a>.</span></label>
    <div class="full"><button class="btn" type="submit">Send enquiry <span class="arrow" aria-hidden="true">&rarr;</span></button></div>
    <p class="form-status" role="status" aria-live="polite"></p>
  </form>""" % (kind, org_label, "required" if interests else "", interest)


# ---------------------------------------------------------------- pages
PAGES = {}

PAGES["index.html"] = ("Luri Energy — Green hydrogen research from alternative water sources, Bengaluru",
"Luri Energy is a Bengaluru R&D company developing CAMC alkaline electrolysis for green hydrogen from treated wastewater and saline water, from laboratory to pilot plant.",
"""<section class="hero hero-dark hero-photo">
  <div class="hero-stage" id="hero-stage">
    <div class="hero-media">
      <img src="assets/img/hero-cell.webp?v=2" width="2226" height="1448" fetchpriority="high" alt="Artist&rsquo;s impression of a CAMC electrolysis cell at sunrise: a central anode with cathodes around it in a glass vessel, bubbles rising, hydrogen and oxygen leaving through separate pipes.">
      <canvas class="hero-gl" aria-hidden="true"></canvas><canvas class="hero-fx" aria-hidden="true"></canvas>
    </div>
    <div class="hud" aria-hidden="true">
      <span class="tag tag-gas tag-h2" data-anchor="h2out">HYDROGEN OUT<b>H&#8322;</b></span>
      <span class="tag tag-gas tag-o2" data-anchor="o2out">OXYGEN OUT<b>O&#8322;</b></span>
    </div>
    <div class="stage-cap mono" aria-hidden="true"><span>CAMC cell &middot; artist&rsquo;s impression</span></div>
  </div>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <h1>Hydrogen <br>from <br>non-potable water</h1>
      <p class="lead">An Indian research company working on electrolysis that runs on treated wastewater and saline sources &mdash; taking it from the lab bench to a working pilot plant, and from there to industry with the right partners.</p>
      <div class="cta-row">
        <a class="btn" href="technologies.html">Explore our technologies <span class="arrow" aria-hidden="true">&rarr;</span></a>
        <a class="btn-text" href="collaborations.html">Collaborate with Luri Energy</a>
      </div>
    </div>
  </div>
  <div class="wrap hero-bottom">
    <dl class="hero-facts">
      <div><dt>Main focus</dt><dd>Green hydrogen &amp; alkaline electrolysis</dd></div>
      <div><dt>Where it stands</dt><dd>Pilot demonstration</dd></div>
      <div><dt>Looking for</dt><dd>Industry, academic &amp; investment partners</dd></div>
    </dl>
  </div>
</section>

<section>
  <div class="wrap">
    %s
    <div class="split" style="margin-bottom:48px">
      <h2>Five lines of research, one direction.</h2>
      <p class="muted" style="font-size:1.05rem">Most of our effort goes into hydrogen. The rest grew out of the same lab and the same question: how do you make cleaner energy with the resources India actually has? Each line is marked with how far along it really is.</p>
    </div>
    <div class="rows">
      <a class="row" href="technologies.html#green-hydrogen"><span class="n">01</span><h3>Green hydrogen</h3><p>Hydrogen generation research carried through to pilot-scale demonstration.</p>%s<span class="arrow" aria-hidden="true">&rarr;</span></a>
      <a class="row" href="technologies.html#camc"><span class="n">02</span><h3>CAMC alkaline electrolysis</h3><p>A cell layout with one central anode and several cathodes around it.</p>%s<span class="arrow" aria-hidden="true">&rarr;</span></a>
      <a class="row" href="technologies.html#water"><span class="n">03</span><h3>Alternative water resources</h3><p>Treated STP wastewater and saline water as feed, with the pretreatment each one needs.</p>%s<span class="arrow" aria-hidden="true">&rarr;</span></a>
      <a class="row" href="technologies.html#vpg"><span class="n">04</span><h3>Alternative fuels &amp; VPG</h3><p>Vaporised petrol and ethanol for fuel-system applications.</p>%s<span class="arrow" aria-hidden="true">&rarr;</span></a>
      <a class="row" href="technologies.html#automotive"><span class="n">05</span><h3>Automotive &amp; gas technologies</h3><p>Applied studies, mostly shaped around specific industrial problems.</p>%s<span class="arrow" aria-hidden="true">&rarr;</span></a>
    </div>
  </div>
</section>

<section class="band-navy">
  <div class="wrap">
    %s
    <div class="split even">
      <div>
        <h2>The pilot plant is where the lab results get tested.</h2>
        <p style="margin-top:22px">Small cells on a bench tell you whether an idea works. A pilot plant tells you whether it keeps working &mdash; for hours, with real feedwater, real pumps and real instruments. That&rsquo;s what ours is for.</p>
        <ul class="checklist">
          <li>Build an operating record under steady, logged conditions</li>
          <li>Measure gas quality, energy use and stability over time</li>
          <li>Learn what the electrodes and separator need over long runs</li>
          <li>Find the problems that only appear at scale</li>
        </ul>
        <a class="btn-text" style="color:#fff" href="hydrogen-rnd.html">See the hydrogen R&amp;D programme <span class="arrow" aria-hidden="true">&rarr;</span></a>
      </div>
      <figure class="pilot-figure">
        %s
        <figcaption>Simplified process. The actual plant has more instrumentation and safety interlocks than shown here.</figcaption>
      </figure>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    %s
    <div class="split even" style="align-items:center">
      <div>
        <p class="big-figure">9<small>kg of water</small></p>
        <p class="fig-note">The minimum needed to make one kilogram of hydrogen by electrolysis, set by the chemistry (2H&#8322;O &rarr; 2H&#8322; + O&#8322;). Purification losses push the real number higher.</p>
      </div>
      <div class="prose">
        <h2 style="margin-bottom:22px">Why we care where the water comes from.</h2>
        <p>Conventional electrolysers want very clean, deionised water. Producing it takes energy and, in many parts of India, competes with drinking and farming for the same supply.</p>
        <p>Treated sewage and saline water are already there in large quantities. Our research asks how much conditioning they need before they can feed an electrolyser, and whether the cell itself can be made more tolerant of what&rsquo;s left.</p>
        <p class="muted small">We don&rsquo;t put raw seawater straight into a cell. Every feed goes through a conditioning step, and we describe that step alongside any result we publish.</p>
      </div>
    </div>
  </div>
</section>

<section class="band-mist">
  <div class="wrap">
    %s
    <div class="split" style="margin-bottom:40px">
      <h2>Where things stand.</h2>
      <p class="muted">We label every line of work on a five-step scale: concept, laboratory research, pilot demonstration, validated, commercial. Nothing here is a commercial product yet, and we&rsquo;d rather you heard that from us. <a href="technologies.html#scale">How we use the scale</a>.</p>
    </div>
    <div class="table-wrap">
      <table class="board">
        <thead><tr><th scope="col">Line of work</th><th scope="col">Stage</th><th scope="col">Current focus</th></tr></thead>
        <tbody>
          <tr><td>Hydrogen generation</td><td>%s</td><td>Running the pilot plant to build a logged operating record.</td></tr>
          <tr><td>CAMC electrolysis</td><td>%s</td><td>Electrode geometry, spacing and materials; preparing a reviewed schematic.</td></tr>
          <tr><td>Alternative water</td><td>%s</td><td>Characterising treated STP water and saline feed, and the conditioning each needs.</td></tr>
          <tr><td>Vaporised fuels (VPG)</td><td>%s</td><td>Bench testing of petrol and ethanol vaporisation.</td></tr>
          <tr><td>Automotive &amp; gas</td><td>%s</td><td>Scoping studies with potential industrial collaborators.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="band-ink">
  <div class="wrap">
    %s
    <div class="cta-block">
      <div>
        <h2>Let&rsquo;s turn clean-energy research into something that runs in a plant.</h2>
        <p class="lead" style="margin-top:22px">We work with industry, universities, investors and fabrication partners. If you have a site, a problem, a test rig or capital that fits, we&rsquo;d like to hear from you.</p>
        <div class="cta-row" style="margin-top:30px"><a class="btn" href="collaborations.html#enquiry">Start a conversation <span class="arrow" aria-hidden="true">&rarr;</span></a><a class="btn-text" href="collaborations.html">Ways to work with us</a></div>
      </div>
      <ul class="formats">
        <li>Joint R&amp;D</li><li>MoUs</li><li>Pilot trials</li><li>Technology validation</li><li>Fabrication</li><li>Licensing</li><li>Investment</li><li>Deployment studies</li>
      </ul>
    </div>
  </div>
</section>
""" % (sec_head("01", "What we work on"), PILOT(), LAB(), LAB(), LAB(), CONCEPT(),
       sec_head("02", "Pilot plant"), PILOT_SVG, sec_head("03", "Water"), sec_head("04", "Status"),
       PILOT(), LAB(), LAB(), LAB(), CONCEPT(), sec_head("05", "Partner with us")))

PAGES["about.html"] = ("About Luri Energy — Indigenous clean-energy research, Bengaluru",
"Who Luri Energy is, what we are trying to do, and how we work: indigenous research, pilot demonstration and partnership in green hydrogen and alternative fuels.",
page_hero("About", "A research company with a focused, determined goal.",
"Luri Energy Private Limited develops clean-energy technology in India, for Indian conditions. We started with hydrogen and the water it&rsquo;s made from, and we&rsquo;re still mostly there.") + """
<section>
  <div class="wrap">
    %s
    <div class="split">
      <h2>How we got here.</h2>
      <div class="prose">
        <p>Luri Energy was set up to do applied energy research that ends in hardware, not just papers. The founding team came out of engineering and laboratory work, and the first question they took on was a practical one: could an electrolyser be built that doesn&rsquo;t depend on large volumes of highly purified water?</p>
        <p>That question led to the Central Anode&ndash;Multiple Cathodes (CAMC) cell design, to testing with treated wastewater and saline sources, and eventually to a pilot plant where the ideas could run for long enough to be judged properly.</p>
        <p>Along the way, the same lab picked up related work in vaporised fuels and automotive and gas systems. Those lines are smaller and earlier, and we say so.</p>
      </div>
    </div>
  </div>
</section>

<section class="band-mist">
  <div class="wrap">
    %s
    <div class="grid-3">
      <div class="item"><span class="mono">Vision</span><h3>Clean energy that India can make itself, from resources it already has.</h3></div>
      <div class="item"><span class="mono">Mission</span><h3>Develop, demonstrate and hand over working energy technology &mdash; with evidence for every claim.</h3></div>
      <div class="item"><span class="mono">Values</span>
        <ul class="checklist" style="margin:0">
          <li><strong>Evidence first.</strong> A result counts when it&rsquo;s measured, dated and repeatable.</li>
          <li><strong>Plain language.</strong> We describe the stage of our work as it is.</li>
          <li><strong>Built here.</strong> Indigenous design, local fabrication where we can.</li>
          <li><strong>Safety by default.</strong> Hydrogen is handled with respect, always.</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    %s
    <div class="split">
      <div>
        <h2>From bench to partner, in that order.</h2>
        <p class="muted" style="margin-top:20px">We don&rsquo;t skip steps. Each one has to produce a record the next one can rely on.</p>
      </div>
      <ol class="steps">
        <li><div><strong>Laboratory research</strong><span>Small cells, controlled feeds, short runs. Is the idea sound?</span></div></li>
        <li><div><strong>Pilot demonstration</strong><span>Real feedwater, longer runs, logged instruments. Does it hold up?</span></div></li>
        <li><div><strong>Validation</strong><span>Dated test reports, calibrated measurement, independent checks where possible.</span></div></li>
        <li><div><strong>Partnership &amp; scale-up</strong><span>Working with industry and fabricators on the specific site and duty.</span></div></li>
      </ol>
    </div>
  </div>
</section>

<section class="band-mist">
  <div class="wrap">
    %s
    <div class="split">
      <h2>Leadership &amp; governance</h2>
      <div class="prose">
        <p>Luri Energy is a private limited company registered in India. Its directors and research leads oversee technical direction, safety and the review of anything we publish.</p>
        <p>Full profiles of our leadership team are on their way to this page. In the meantime, you can reach the people responsible for partnerships and research through the <a href="contact.html">contact page</a>.</p>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    %s
    <div class="split">
      <h2>Bengaluru, Karnataka.</h2>
      <div class="prose">
        <p>We work out of Bengaluru, close to one of the country&rsquo;s densest clusters of engineering colleges, research institutes, fabricators and industrial buyers. That proximity matters for a hardware company: most of what we need &mdash; machining, instrumentation, testing, people &mdash; is within a day&rsquo;s reach.</p>
        <p><a href="contact.html">Visiting or writing to us &rarr;</a></p>
      </div>
    </div>
  </div>
</section>
""" % (sec_head("01", "Our story"), sec_head("02", "What we stand for"), sec_head("03", "How we work"),
       sec_head("04", "People"), sec_head("05", "Location")))

PAGES["technologies.html"] = ("Technologies — Green hydrogen, CAMC alkaline electrolysis & alternative fuels | Luri Energy",
"Luri Energy's technology portfolio: green hydrogen, CAMC alkaline electrolysis, hydrogen from alternative water resources, vaporised fuels (VPG) and automotive & gas research.",
page_hero("Technologies", "What we&rsquo;re building, and how far along it is.",
"Five lines of work. Each comes with a plain statement of its stage and of what we are not yet claiming.",
"""
    <nav class="jump" aria-label="On this page"><a href="#green-hydrogen">Green hydrogen</a><a href="#camc">CAMC electrolysis</a><a href="#water">Alternative water</a><a href="#vpg">Alternative fuels &amp; VPG</a><a href="#automotive">Automotive &amp; gas</a></nav>""") + """
<section class="band-mist" id="scale" style="padding:56px 0">
  <div class="wrap">
    <p class="mono" style="color:var(--navy);margin-bottom:18px">How we label our work</p>
    <div class="scale">
      <div>%s<strong>Concept</strong><span>An idea with a technical rationale. Studies and calculations, no hardware yet.</span></div>
      <div>%s<strong>Laboratory research</strong><span>Tested on the bench, at small scale, under controlled conditions.</span></div>
      <div>%s<strong>Pilot demonstration</strong><span>Running on a pilot rig with real inputs and logged instruments.</span></div>
      <div>%s<strong>Validated</strong><span>Performance backed by dated, calibrated test reports.</span></div>
      <div>%s<strong>Commercial</strong><span>Available to buy, with warranty and support.</span></div>
    </div>
  </div>
</section>

<div class="wrap">
  <article class="tech" id="green-hydrogen">
    <div class="tech-head"><span class="mono">01 &middot; Green hydrogen</span>%s</div>
    <div class="split rev">
      <div class="prose">
        <h2 style="margin-bottom:22px">Hydrogen made by splitting water with clean electricity.</h2>
        <p>Green hydrogen is hydrogen produced by electrolysis using renewable power. It can replace fossil hydrogen in refineries and fertiliser plants, and it can store energy or fuel processes that are hard to electrify directly.</p>
        <p>Our hydrogen programme covers the electrolyser itself, the water that feeds it and the balance of plant around it. It has moved from laboratory cells to a pilot plant, where we&rsquo;re now building a continuous operating record.</p>
        <p><a href="hydrogen-rnd.html">Read about the pilot plant and research programme &rarr;</a></p>
      </div>
      <div>
        <div class="aside-box"><h3>Working on now</h3><ul><li>Long-duration pilot runs</li><li>Gas purity and energy-use measurement</li><li>Balance-of-plant and safety systems</li></ul></div>
        <div class="aside-box caution"><h3>Not claiming yet</h3><ul><li>Commercial availability</li><li>A production cost per kilogram</li><li>Certification of the system</li></ul></div>
      </div>
    </div>
  </article>

  <article class="tech" id="camc">
    <div class="tech-head"><span class="mono">02 &middot; CAMC alkaline electrolysis</span>%s</div>
    <div class="split even" style="align-items:center">
      <div class="prose">
        <h2 style="margin-bottom:22px">One central anode. Several cathodes around it.</h2>
        <p>In a conventional alkaline electrolyser, flat anodes and cathodes alternate in a stack. CAMC &mdash; Central Anode&ndash;Multiple Cathodes &mdash; arranges them differently: a single anode in the middle, surrounded by a separator, with a ring of cathodes outside it.</p>
        <p>Oxygen forms at the anode and hydrogen at the cathodes, so the gases are generated in distinct zones of the cell. We are studying how this geometry affects current distribution, gas separation, and tolerance to the impurities that come with less-pure feedwater.</p>
        <p>Alkaline electrolysis uses nickel-based electrodes rather than platinum-group metals, and its chemistry is mature and well understood &mdash; a sound base to build new geometry on.</p>
      </div>
      <figure class="drawing">%s<figcaption>Schematic for explanation. A technically reviewed drawing with dimensions will be published once approved.</figcaption></figure>
    </div>
    <div class="grid-2" style="margin-top:40px">
      <div class="aside-box"><h3>Research questions</h3><ul><li>Electrode spacing, area ratio and materials</li><li>Separator choice and gas crossover</li><li>Behaviour with conditioned non-potable feed</li><li>Durability and scale-up path</li></ul></div>
      <div class="aside-box caution"><h3>Not claiming yet</h3><ul><li>Efficiency figures &mdash; these will come with test reports</li><li>Patent status beyond what is formally filed</li><li>Superiority over established designs</li></ul></div>
    </div>
  </article>

  <article class="tech" id="water">
    <div class="tech-head"><span class="mono">03 &middot; Alternative water resources</span>%s</div>
    <div class="split rev">
      <div class="prose">
        <h2 style="margin-bottom:22px">Treated wastewater and saline water as electrolyser feed.</h2>
        <p>Sewage treatment plants (STPs) discharge large volumes of treated water that are rarely reused. Coastal and inland saline water is plentiful too. Neither is clean enough to go straight into a standard electrolyser.</p>
        <p>We study what each source contains, what conditioning it needs, and where the operating limits lie. The aim is to reduce dependence on highly purified water &mdash; not to pretend purification isn&rsquo;t needed.</p>
      </div>
      <div>
        <div class="aside-box"><h3>Working on now</h3><ul><li>Feed characterisation: salts, organics, solids</li><li>Conditioning steps matched to each source</li><li>Effect of residual impurities on the cell</li></ul></div>
        <div class="aside-box caution"><h3>Not claiming yet</h3><ul><li>Direct seawater electrolysis</li><li>Salt recovery or purification as a product</li></ul></div>
      </div>
    </div>
  </article>

  <article class="tech" id="vpg">
    <div class="tech-head"><span class="mono">04 &middot; Alternative fuels &amp; VPG</span>%s</div>
    <div class="split rev">
      <div class="prose">
        <h2 style="margin-bottom:22px">Vaporised petrol and ethanol for cleaner combustion.</h2>
        <p>Liquid fuels burn more completely when they&rsquo;re delivered as vapour. Our VPG (vaporised petrol gas) work looks at vaporising petrol and ethanol blends for fuel systems, and at what that means for combustion, emissions and safety.</p>
        <p>This is bench-scale work. We&rsquo;ll publish results as they&rsquo;re validated, with the method alongside.</p>
      </div>
      <div><div class="aside-box caution"><h3>Not claiming yet</h3><ul><li>Fuel-economy or emissions figures</li><li>Vehicle-level validation</li></ul></div></div>
    </div>
  </article>

  <article class="tech" id="automotive">
    <div class="tech-head"><span class="mono">05 &middot; Automotive &amp; gas technologies</span>%s</div>
    <div class="split rev">
      <div class="prose">
        <h2 style="margin-bottom:22px">Applied studies for specific industrial problems.</h2>
        <p>Our automotive and gas work is mostly shaped by conversations with potential partners: gas handling, fuel-system components, and where hydrogen or vaporised fuels might fit into existing equipment.</p>
        <p>If you have a problem in this area, it&rsquo;s a good time to talk &mdash; the programme is still being defined. <a href="collaborations.html#enquiry">Get in touch</a>.</p>
      </div>
      <div><div class="aside-box"><h3>Typical starting points</h3><ul><li>Feasibility and scoping studies</li><li>Component testing</li><li>Joint proposals</li></ul></div></div>
    </div>
  </article>
</div>
""" % (stage(1, ""), stage(2, ""), stage(3, ""), stage(4, ""), stage(5, ""),
       PILOT(), LAB(), camc_drawing("tech"), LAB(), LAB(), CONCEPT()))

PAGES["hydrogen-rnd.html"] = ("Hydrogen R&D and pilot plant | Luri Energy",
"Luri Energy's green hydrogen pilot plant and research programme: process, research focus, testing and validation, safety and frequently asked questions.",
page_hero("Hydrogen R&amp;D", "The hydrogen programme, and the pilot plant it runs on.",
"What we&rsquo;re testing, how we test it, and how we decide a result is good enough to publish.") + """
<section>
  <div class="wrap">
    %s
    <div class="split rev">
      <div class="prose">
        <h2 style="margin-bottom:22px">A plant built to answer questions, not to sell hydrogen.</h2>
        <p>The pilot plant takes our CAMC electrolysis work out of the laboratory and runs it at a scale where pumps, controls, heat and gas handling all start to matter. It is a research facility. Its job is to produce data we trust.</p>
        <p>We publish capacity, purity and operating hours alongside the dated test report each figure comes from. The first dataset is in internal review.</p>
      </div>
      <div class="aside-box"><h3>Pilot plant at a glance</h3>
        <ul>
          <li><strong>Stage:</strong> pilot demonstration</li>
          <li><strong>Technology:</strong> CAMC alkaline electrolysis</li>
          <li><strong>Feeds under study:</strong> conditioned STP water, conditioned saline water</li>
          <li><strong>Location:</strong> Bengaluru region</li>
          <li><strong>Visits:</strong> for prospective partners, by appointment</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="band-mist">
  <div class="wrap">
    %s
    <h2 style="margin-bottom:36px;max-width:18em">From water source to a number we can stand behind.</h2>
    <ol class="flow">
      <li><strong>Water source</strong><span>Treated STP water or saline water, sampled and characterised.</span></li>
      <li><strong>Conditioning</strong><span>Pretreatment matched to the source: filtration, softening or desalting as needed.</span></li>
      <li><strong>Electrolyser</strong><span>CAMC alkaline cell splits water into hydrogen and oxygen.</span></li>
      <li><strong>Gas handling &amp; safety</strong><span>Separation, drying, measurement, venting and interlocks.</span></li>
      <li><strong>Test &amp; validation</strong><span>Logged data, calibrated instruments, dated reports.</span></li>
    </ol>
  </div>
</section>

<section>
  <div class="wrap">
    %s
    <div class="grid-2">
      <div class="item"><span class="mono">A</span><h3>Contaminant tolerance</h3><p>How residual salts and organics from conditioned feeds affect electrodes, separator and electrolyte over time &mdash; and how much conditioning is enough.</p></div>
      <div class="item"><span class="mono">B</span><h3>Less dependence on ultra-pure water</h3><p>Whether the CAMC layout lets us relax feedwater purity requirements. This is a research objective, not a result yet.</p></div>
      <div class="item"><span class="mono">C</span><h3>System efficiency</h3><p>Energy per unit of hydrogen across the whole plant, not just the cell. Measured, not modelled.</p></div>
      <div class="item"><span class="mono">D</span><h3>Durability &amp; scale-up</h3><p>Degradation rates over long runs, maintenance needs, and what changes when the cell gets bigger.</p></div>
    </div>
  </div>
</section>

<section class="band-mist">
  <div class="wrap">
    %s
    <div class="split" style="margin-bottom:36px">
      <h2>Test data</h2>
      <p class="muted">Every published result will show the date, the operating conditions, how it was measured, when the instrument was last calibrated, and the uncertainty where we know it. If a column is missing, the result isn&rsquo;t ready.</p>
    </div>
    <div class="table-wrap">
      <table class="board">
        <thead><tr><th scope="col">Date</th><th scope="col">Parameter</th><th scope="col">Operating conditions</th><th scope="col">Method / instrument</th><th scope="col">Calibration</th><th scope="col">Result &plusmn; uncertainty</th></tr></thead>
        <tbody><tr class="empty"><td colspan="6">First dataset in internal review. It will appear here once approved.</td></tr></tbody>
      </table>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    %s
    <div class="notice">
      <span class="mono">Please note</span>
      <div>
        <p><strong>This is a pilot demonstration, not a commercial product.</strong> The plant is operated by trained staff under written procedures, with gas detection, pressure relief, ventilation and emergency shutdown in place.</p>
        <p class="muted">Hydrogen is flammable across a wide range of concentrations in air. Nothing on this site should be read as guidance for building or operating electrolysis equipment.</p>
      </div>
    </div>
  </div>
</section>

<section class="band-mist">
  <div class="wrap">
    %s
    <div class="split">
      <h2>Questions we get asked.</h2>
      <div class="faq">
        <details><summary>Do you put seawater straight into the electrolyser?</summary><div><p>No. Saline water and treated wastewater both go through a conditioning step first. What that step involves depends on the source, and we describe it alongside any result we publish.</p></div></details>
        <details><summary>Can I buy a CAMC electrolyser?</summary><div><p>Not yet. The technology is at pilot demonstration. We&rsquo;re open to pilot trials and validation projects with partners who have a specific site or application in mind.</p></div></details>
        <details><summary>What does CAMC stand for?</summary><div><p>Central Anode&ndash;Multiple Cathodes. It describes the cell layout: one anode in the centre, surrounded by a separator and a ring of cathodes. See <a href="technologies.html#camc">the technology page</a> for a schematic.</p></div></details>
        <details><summary>Why alkaline electrolysis and not PEM?</summary><div><p>Alkaline electrolysis doesn&rsquo;t need platinum-group metal catalysts, its materials are widely available, and its chemistry is well understood. That makes it a practical base for experimenting with cell geometry and less-pure feed.</p></div></details>
        <details><summary>Can we visit the pilot plant?</summary><div><p>Prospective partners can visit by appointment. <a href="contact.html">Contact us</a> with a little about your organisation and interest.</p></div></details>
      </div>
    </div>
  </div>
</section>
""" % (sec_head("01", "Pilot plant"), sec_head("02", "Process"), sec_head("03", "Research focus"),
       sec_head("04", "Testing &amp; validation"), sec_head("05", "Safety"), sec_head("06", "FAQ")))

PAGES["applications.html"] = ("Applications of green hydrogen and alternative fuels | Luri Energy",
"Where Luri Energy's research could be applied: industrial energy, the hydrogen ecosystem, water and resource recovery, alternative fuels, and future applications under evaluation.",
page_hero("Applications", "Where this could be useful.",
"These are the uses we are designing towards. None of them is a deployed product today; each one is marked as under evaluation until a partner project proves otherwise.") + """
<section>
  <div class="wrap">
    <div class="grid-2">
      <div class="item"><span class="mono">01</span><h3>Industrial energy</h3><p>On-site hydrogen for plants that use it as a feedstock or process gas &mdash; chemicals, metals, glass, food processing &mdash; replacing delivered or fossil-derived supply.</p>%s</div>
      <div class="item"><span class="mono">02</span><h3>The hydrogen ecosystem</h3><p>Electrolysers that fit India&rsquo;s emerging hydrogen value chain: production near industrial clusters, storage, and supply to refineries and fertiliser producers.</p>%s</div>
      <div class="item"><span class="mono">03</span><h3>Water &amp; resource recovery</h3><p>Pairing hydrogen production with sewage treatment plants and saline sources, so water that&rsquo;s currently discharged becomes an input.</p>%s</div>
      <div class="item"><span class="mono">04</span><h3>Alternative fuels</h3><p>Vaporised petrol and ethanol for fuel systems, and hydrogen blending where it makes technical and safety sense.</p>%s</div>
      <div class="item"><span class="mono">05</span><h3>Future applications</h3><p>Energy storage alongside solar and wind, backup power and mobility. We list these honestly as long-range; they depend on results we don&rsquo;t have yet.</p>%s</div>
      <div class="item"><span class="mono">&mdash;</span><h3>Have a use case we haven&rsquo;t listed?</h3><p>Many of our best questions have come from people describing a problem at their own site.</p><p style="margin-top:14px"><a href="collaborations.html#enquiry">Tell us about it &rarr;</a></p></div>
    </div>
  </div>
</section>
""" % tuple([stage(1, "Under evaluation")] * 5))

PAGES["collaborations.html"] = ("Collaborate with Luri Energy — R&D, pilots, MoUs and investment",
"Work with Luri Energy on joint R&D, MoUs, pilot trials, technology validation, fabrication, licensing, investment or deployment studies in green hydrogen and alternative fuels.",
page_hero("Collaborations", "We do our best work with other people&rsquo;s problems.",
"Industry gives us real sites and duties. Universities give us methods and people. Fabricators make the hardware real. Investors make the timeline possible. Here&rsquo;s how we work with each.") + """
<section>
  <div class="wrap">
    %s
    <dl class="deflist">
      <div><dt>Joint R&amp;D</dt><dd>Shared research projects with defined questions, milestones and IP terms agreed up front.</dd></div>
      <div><dt>MoUs</dt><dd>Framework agreements with academic and industrial partners for longer-term work.</dd></div>
      <div><dt>Pilot trials</dt><dd>Running our technology on your feedwater or at your site, with shared data.</dd></div>
      <div><dt>Technology validation</dt><dd>Independent testing of our systems by laboratories and institutions.</dd></div>
      <div><dt>Fabrication &amp; manufacturing</dt><dd>Building cells, stacks and skids with local engineering and manufacturing partners.</dd></div>
      <div><dt>Licensing</dt><dd>Making validated technology available to companies positioned to scale it.</dd></div>
      <div><dt>Investment</dt><dd>Funding to move from pilot to validated and from validated to commercial.</dd></div>
      <div><dt>Deployment studies</dt><dd>Feasibility work for a specific site, duty and water source.</dd></div>
    </dl>
  </div>
</section>

<section class="band-mist">
  <div class="wrap">
    %s
    <div class="split">
      <div>
        <h2>How it usually goes.</h2>
        <p class="muted" style="margin-top:20px">No long proposal needed to start. A short note is fine.</p>
      </div>
      <ol class="steps">
        <li><div><strong>You get in touch</strong><span>Send a few lines through the form below. We reply within a few working days.</span></div></li>
        <li><div><strong>First conversation</strong><span>A call to understand what you have in mind and whether we&rsquo;re a good fit.</span></div></li>
        <li><div><strong>NDA or MoU</strong><span>If it makes sense, we put a confidentiality or framework agreement in place.</span></div></li>
        <li><div><strong>Scoped work</strong><span>A defined project with milestones, responsibilities and how results will be shared.</span></div></li>
      </ol>
    </div>
  </div>
</section>

<section id="enquiry" style="scroll-margin-top:80px">
  <div class="wrap">
    %s
    <div class="split">
      <div>
        <h2>Tell us what you have in mind.</h2>
        <p class="muted" style="margin-top:20px">Everything you send goes to the founding team. We don&rsquo;t share enquiries with anyone else.</p>
      </div>
      %s
    </div>
  </div>
</section>
""" % (sec_head("01", "Ways to work together"), sec_head("02", "Process"), sec_head("03", "Collaboration enquiry"),
       enquiry_form("Collaboration enquiry")))

PAGES["news.html"] = ("News & insights | Luri Energy",
"Announcements, events, publications and technical notes from Luri Energy.",
page_hero("News &amp; insights", "News &amp; insights",
"Announcements, publications and technical notes. We post when there&rsquo;s something verified to say, so this page grows slowly.") + """
<section>
  <div class="wrap">
    <div class="split">
      <div><p class="mono" style="color:var(--navy)">Latest</p></div>
      <ul class="news-list">
        <li>
          <time datetime="2026-12">December 2026</time>
          <div><span class="tag">Announcement</span><h3>A new home for Luri Energy online</h3><p>This website is the first place we&rsquo;ll publish our pilot plant results, technical notes and partnership news. Test data will appear on the <a href="hydrogen-rnd.html">Hydrogen R&amp;D page</a> as it&rsquo;s approved.</p></div>
        </li>
      </ul>
    </div>
  </div>
</section>
<section class="band-mist">
  <div class="wrap">
    <div class="split">
      <h2>What you&rsquo;ll find here.</h2>
      <dl class="deflist" style="grid-template-columns:1fr">
        <div><dt>Announcements</dt><dd>Partnerships and MoUs, once both sides have agreed to announce them.</dd></div>
        <div><dt>Technical notes</dt><dd>Short write-ups of methods and results, with author, reviewer and date.</dd></div>
        <div><dt>Publications &amp; patents</dt><dd>Papers and filings, listed with their formal status.</dd></div>
        <div><dt>Events</dt><dd>Conferences, talks and open days.</dd></div>
      </dl>
    </div>
  </div>
</section>
""")

PAGES["careers.html"] = ("Careers at Luri Energy — Green hydrogen jobs and research internships, Bengaluru",
"Open roles, research opportunities and internships at Luri Energy, a Bengaluru clean-energy R&D company working on green hydrogen and alkaline electrolysis.",
page_hero("Careers", "Work on hardware that doesn&rsquo;t exist yet.",
"At Luri Energy, everyone touches real equipment and real decisions. If you like measuring things carefully and fixing what breaks, you&rsquo;ll fit in.") + """
<section>
  <div class="wrap">
    %s
    <div class="role">
      <div>
        <p class="meta">Full-time &middot; Bengaluru &middot; Pilot plant</p>
        <h3>Process Engineer &mdash; Green Hydrogen</h3>
        <p class="muted">Help run and improve our electrolysis pilot plant: operating procedures, instrumentation, data logging and the day-to-day engineering that keeps long test runs going.</p>
        <ul><li>Degree in chemical, mechanical or electrochemical engineering</li><li>Hands-on comfort with process equipment and instruments</li><li>Careful about safety and records</li></ul>
      </div>
      <div><a class="btn small-btn" href="mailto:%s?subject=Application%%3A%%20Process%%20Engineer%%20%%E2%%80%%94%%20Green%%20Hydrogen">Apply by email</a></div>
    </div>
    <div class="role">
      <div>
        <p class="meta">3&ndash;6 months &middot; Bengaluru &middot; Laboratory</p>
        <h3>Research internships</h3>
        <p class="muted">For students in chemistry, chemical, mechanical, electrical or materials engineering. Interns work on a defined piece of the research programme with a supervisor.</p>
      </div>
      <div><a class="btn small-btn" href="mailto:%s?subject=Internship%%20enquiry">Enquire</a></div>
    </div>
    <div class="role">
      <div>
        <p class="meta">Flexible &middot; Academic</p>
        <h3>Research opportunities</h3>
        <p class="muted">For PhD students, postdocs and faculty interested in electrolysis, water treatment for electrolysis or alternative fuels. Often arranged through an institutional MoU.</p>
      </div>
      <div><a class="btn small-btn" href="collaborations.html#enquiry">Get in touch</a></div>
    </div>
  </div>
</section>
<section class="band-mist">
  <div class="wrap">
    <div class="split">
      <h2>Applying</h2>
      <div class="prose">
        <p>Send a CV and a short note on why this work interests you to <a href="mailto:%s">%s</a>, with the role in the subject line. A cover letter isn&rsquo;t required; a paragraph is enough.</p>
        <p class="muted">Don&rsquo;t see a role that fits? Write to us anyway if you think you could help.</p>
      </div>
    </div>
  </div>
</section>
""" % (sec_head("01", "Open positions"), EMAIL, EMAIL, EMAIL, EMAIL))

PAGES["contact.html"] = ("Contact Luri Energy",
"Contact Luri Energy in Bengaluru for collaborations, pilot visits, media, careers and general enquiries.",
page_hero("Contact", "Get in touch.",
"For partnerships, use the <a href=\"collaborations.html#enquiry\">collaboration form</a>. For anything else, write here.") + """
<section>
  <div class="wrap">
    <div class="split">
      <div class="contact-card">
        <dl>
          <div><dt>Email</dt><dd><a href="mailto:%s">%s</a></dd></div>
          <div><dt>Location</dt><dd>Bengaluru, Karnataka, India</dd></div>
          <div><dt>Pilot plant visits</dt><dd>By appointment, for prospective partners</dd></div>
          <div><dt>Elsewhere</dt><dd><a href="https://www.linkedin.com/search/results/companies/?keywords=Luri%%20Energy" rel="noopener">LinkedIn</a></dd></div>
        </dl>
      </div>
      %s
    </div>
  </div>
</section>
""" % (EMAIL, EMAIL, enquiry_form("Website enquiry", interests=False)))

PAGES["privacy.html"] = ("Privacy notice | Luri Energy", "How Luri Energy handles information sent through this website.",
page_hero("Privacy", "Privacy notice", "Short version: we collect only what you send us, use it to reply, and don&rsquo;t track you.") + """
<section><div class="wrap"><div class="prose">
<h3>What we collect</h3><p>When you send an enquiry, we receive the details you enter: name, organisation, email, optional phone number and your message. This site does not use analytics, advertising cookies or third-party trackers. Fonts are loaded from Google Fonts, and the home page&rsquo;s 3D model library from jsDelivr; both receive your IP address when the page loads.</p>
<h3>How we use it</h3><p>Only to respond to your enquiry and, where relevant, to continue the conversation you started. We do not sell or share your details with third parties.</p>
<h3>How long we keep it</h3><p>For as long as needed to deal with your enquiry and any resulting work, and then delete it unless we are required to keep it.</p>
<h3>Your rights</h3><p>You can ask to see, correct or delete the information we hold about you by writing to <a href="mailto:%s">%s</a>.</p>
<p class="muted small">Last updated December 2026.</p>
</div></div></section>
""" % (EMAIL, EMAIL))

PAGES["terms.html"] = ("Terms of use | Luri Energy", "Terms of use for the Luri Energy website.",
page_hero("Terms", "Terms of use", "The conditions for using this website.") + """
<section><div class="wrap"><div class="prose">
<h3>Information on this site</h3><p>Content on this website describes research and development work in progress. It is provided for general information and is not an offer, a specification or engineering guidance. Stages, results and plans may change as the work develops.</p>
<h3>Intellectual property</h3><p>Text, drawings and images on this site belong to Luri Energy Private Limited unless stated otherwise, and may not be reused without permission.</p>
<h3>Links</h3><p>We are not responsible for the content of external sites we link to.</p>
<h3>Contact</h3><p>Questions about these terms can be sent to <a href="mailto:%s">%s</a>.</p>
<p class="muted small">Last updated December 2026.</p>
</div></div></section>
""" % (EMAIL, EMAIL))

SCENE_FOR = {"about.html": "network", "technologies.html": "stack", "hydrogen-rnd.html": "molecules", "applications.html": "flow",
             "collaborations.html": "rings", "news.html": "pages", "careers.html": "atom", "contact.html": "globe"}
os.makedirs(os.path.join(OUT, "assets", "img"), exist_ok=True)
for path, (title, desc, body) in PAGES.items():
    with open(os.path.join(OUT, path), "w", encoding="utf-8", newline="\n") as f:
        html = head(title, desc, path) + header(path) + body + FOOTER
        scene = SCENE_FOR.get(path)
        if scene:
            html = html.replace('<section class="page-hero">', '<section class="page-hero has-stage">\n  <div class="page-stage" data-scene="%s" aria-hidden="true"><canvas></canvas></div>' % scene, 1)
            html = html.replace("</body>", '<script type="module" src="assets/js/scene3d.js?v=10"></script>\n</body>')
        if path == "index.html":
            html = html.replace("</body>", '<script src="assets/js/hero-photo.js?v=4" defer></script>\n</body>')
            # Opening screen, shown every time the home page opens; skipped for reduced motion and #links.
            # Jost, close to the logo's lettering, for the opening line only (just the letters it uses, a few KB)
            jost = "https://fonts.googleapis.com/css2?family=Jost:wght@300;400&text=" + quote("".join(sorted(set("INDIA\u2019S GREEN HYDROGEN FUTURE India\u2019s green hydrogen future Starts here")))) + "&display=swap"
            jost = jost.replace("&", "&amp;")
            html = html.replace("</head>", '<link rel="preload" as="style" href="%s" onload="this.onload=null;this.rel=\'stylesheet\'">\n</head>' % jost, 1)
            html = html.replace("</head>", INTRO_JS + "\n</head>", 1)
            html = html.replace("<body>\n", "<body>\n" + INTRO_HTML, 1)
        f.write(html)

# favicon.svg is made from the official logo; not generated here

with open(os.path.join(OUT, "robots.txt"), "w") as f:
    f.write("User-agent: *\nAllow: /\n\nSitemap: https://luri.energy/sitemap.xml\n")

import datetime as _dt
_today = _dt.date.today().isoformat()
urls = "".join("  <url><loc>https://luri.energy/%s</loc><lastmod>%s</lastmod></url>\n" % ("" if p == "index.html" else p, _today) for p in PAGES)
with open(os.path.join(OUT, "sitemap.xml"), "w") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s</urlset>\n' % urls)

# llms.txt: a plain-text guide to the site for AI assistants (llmstxt.org)
import html as _html
_llms = ["# Luri Energy", "",
         "> " + ORG_LD["description"], "",
         "Luri Energy Private Limited is based in Bengaluru, Karnataka, India. Contact: " + EMAIL + ".",
         "Figures and stages on this site describe research in progress; the company does not yet claim commercial availability, production cost per kilogram or system certification.",
         "", "## Pages", ""]
for _p, _v in PAGES.items():
    _t = _html.unescape(_v[0]).split(" — ")[0]
    _llms.append("- [%s](%s%s): %s" % (_t, SITE, "" if _p == "index.html" else _p, _html.unescape(_v[1])))
with open(os.path.join(OUT, "llms.txt"), "w", encoding="utf-8") as f:
    f.write("\n".join(_llms) + "\n")

print("wrote", len(PAGES), "pages")
