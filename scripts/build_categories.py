#!/usr/bin/env python3
"""Render NameLama category pages from categories.py (own design/copy).
Outputs <slug>-name-generator.html + name-generators.html, updates sitemap.xml
and llms.txt. Re-run after adding categories (Wave 2 = data-only)."""
import html, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from categories import CATEGORIES

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://namelama.com"
GA = """<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-F5JHV3Q32R"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-F5JHV3Q32R');</script>"""
HEADER = """<header><div class="nav"><a class="logo" href="index.html" aria-label="NameLama home"><img class="logo-img" src="/brand/logo" alt="NameLama" width="660" height="123"></a>
<nav class="navlinks"><a href="name-generators.html">Name Generators</a><a href="create-logo.html">Logo Maker</a><a href="domain-search.html">Domain Search</a></nav>
<a class="btn" href="app.html">Start naming →</a></div></header>"""
FOOTER = """<footer>
  <div class="foot-grid">
    <div class="foot-brand">
      <a class="logo" href="index.html" aria-label="NameLama home"><img class="logo-img" src="/brand/logo-light" alt="NameLama" width="660" height="123"></a>
      <p>NameLama is a free AI business name generator to help brand owners, developed by <a href="https://dazzlit.com" target="_blank" rel="noopener" style="color:#B5EA29;font-weight:600">Dazzlit</a> team.</p>
    </div>
    <div class="foot-col"><h4>Product</h4>
      <a href="app.html">Name Generator</a>
      <a href="domain-search.html">Domain Search</a>
      <a href="create-logo.html">Logo Maker</a>
    </div>
    <div class="foot-col"><h4>Explore</h4>
      <a href="index.html#why">Why a branded name?</a>
      <a href="index.html#concepts">Brand concepts</a>
      <a href="index.html#styles">Naming styles</a>
      <a href="index.html#demo">Live demo</a>
    </div>
    <div class="foot-col"><h4>Popular Generators</h4>
      <a href="coffee-shop-name-generator.html">Coffee Shop Name Generator</a>
      <a href="restaurant-name-generator.html">Restaurant Name Generator</a>
      <a href="clothing-brand-name-generator.html">Clothing Brand Name Generator</a>
      <a href="bakery-name-generator.html">Bakery Name Generator</a>
      <a href="salon-name-generator.html">Salon Name Generator</a>
      <a href="tech-startup-name-generator.html">Tech Startup Name Generator</a>
      <a href="etsy-shop-name-generator.html">Etsy Shop Name Generator</a>
      <a href="youtube-channel-name-generator.html">YouTube Channel Name Generator</a>
      <a href="name-generators.html">All 130 Name Generators →</a>
    </div>
    <div class="foot-col"><h4>Legal</h4>
      <a href="privacy.html">Privacy Policy</a>
      <a href="terms.html">Terms of Service</a>
    </div>
  </div>
  <div class="foot-bar"><div class="foot-bar-in">
    <span>© 2026 NameLama. All rights reserved.</span>
    <span>Domain checks via Verisign RDAP · Trademark screen is a quick first check, not legal clearance.</span>
  </div></div>
</footer>"""

def esc(s): return html.escape(s, quote=True)
def by_slug(s): return next(c for c in CATEGORIES if c["slug"] == s)

def faqs(c):
    t, tl = c["title"], c["title"].lower()
    return [
      (f"How do I generate {tl} name ideas with NameLama?",
       f"Enter a few keywords above — we've prefilled {c['keywords']} as a starting point — then walk the guided steps: style, randomness and settings. NameLama generates brandable names ranked by how well they fit your {tl}, with live .com availability highlighted on every card."),
      (f"What makes a good {tl} name?",
       f"Short, pronounceable and ownable. The best {tl} names hint at the experience without describing the whole offer, so the brand can grow. Check the tips above for what works in this category specifically."),
      (f"Are the example {tl} names available to use?",
       "The examples on this page are inspiration only — availability isn't claimed for them. Run the generator to see fresh names checked live against the domain registry, and screen any finalist for trademarks before committing."),
      (f"Is the {tl} name generator free?",
       "Yes. NameLama is free with no account required. You can generate names, check domains, preview a logo for each name and save favourites in your browser."),
      (f"Can I get a logo and domain for my {tl} name?",
       "Yes — every generated name shows a logo preview and domain status. Open a name's details for domain variants and trademark first-check links, or send it to the free Logo Maker to design the final mark."),
    ]

def head(title, desc, url, schema):
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:site_name" content="NameLama"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}/og-image"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{esc(title)}"><meta name="twitter:description" content="{esc(desc)}"><meta name="twitter:image" content="{BASE}/og-image">
<script type="application/ld+json">{json.dumps(schema)}</script>
{GA}
<link rel="icon" type="image/png" sizes="512x512" href="/favicon.png"><link rel="apple-touch-icon" href="/favicon.png"><link rel="stylesheet" href="styles.css?v=59"><link rel="stylesheet" href="pages.css?v=59"></head>
<body>
{HEADER}
"""

def category_page(c):
    t, tl = c["title"], c["title"].lower()
    url = f"{BASE}/{c['slug']}-name-generator"
    title = f"{t} Name Generator — Brandable {t} Names | NameLama"
    desc = (f"Generate brandable {tl} names with AI, ranked by fit with live .com "
            f"availability and a logo preview on every name. Free, no account needed.")
    faq = faqs(c)
    schema = [
      {"@context":"https://schema.org","@type":"WebApplication","name":f"NameLama {t} Name Generator",
       "url":url,"applicationCategory":"BusinessApplication","operatingSystem":"Web",
       "description":desc,"offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}},
      {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"NameLama","item":BASE+"/"},
        {"@type":"ListItem","position":2,"name":"Name Generators","item":BASE+"/name-generators"},
        {"@type":"ListItem","position":3,"name":f"{t} Name Generator","item":url}]},
      {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[
        {"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]},
    ]
    examples = [e.strip() for e in c["examples"].split(",")]
    tips = [x.strip() for x in c["tips"].split(";;")]
    related = [by_slug(s.strip()) for s in c["related"].split(",")]
    ex_html = "".join(f'<div class="cat-ex">{esc(e)}</div>' for e in examples)
    tips_html = "".join(f"<li>{esc(x)}</li>" for x in tips)
    faq_html = "".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q,a in faq)
    rel_html = "".join(f'<a class="cat-rel" href="{r["slug"]}-name-generator.html">{esc(r["title"])} Name Generator →</a>' for r in related)
    return head(title, desc, url, schema) + f"""
<section class="page-hero cat-hero">
  <p class="cat-crumb"><a href="index.html">Home</a> · <a href="name-generators.html">Name Generators</a> · {esc(t)}</p>
  <h1>{esc(t)} Name Generator</h1>
  <p>{esc(c['intro'].split('. ')[0])}.</p>
  <form class="cat-form" onsubmit="event.preventDefault();var kw=document.getElementById('cat-kw').value;location.href='app.html?keywords='+encodeURIComponent(kw)+'&desc='+encodeURIComponent({json.dumps(c['brief'])})+'&style={c['style']}'">
    <input id="cat-kw" value="{esc(c['keywords'])}" aria-label="Keywords for your {esc(tl)}">
    <button class="btn cat-go" type="submit">Generate {esc(tl)} names →</button>
  </form>
  <p class="micro cat-micro">Free · No account needed · Best-fit names first, available .coms highlighted</p>
</section>
<main class="prose cat-main">
  <h2>Naming your {esc(tl)}</h2>
  <p>{esc(c['intro'])}</p>
  <h2>{esc(t)} name ideas to spark your own</h2>
  <p>Examples in the spirit of the category — inspiration only, availability not claimed. Generate fresh names above to see live .com checks.</p>
  <div class="cat-grid">{ex_html}</div>
  <h2>How to name your {esc(tl)}</h2>
  <ul class="cat-tips">{tips_html}</ul>
  <h2>{esc(t)} naming FAQs</h2>
  <div class="cat-faq">{faq_html}</div>
  <h2>Related name generators</h2>
  <div class="cat-rels">{rel_html}</div>
  <div class="cat-cta">
    <h2>Ready to name your {esc(tl)}?</h2>
    <p>Generate brandable names ranked by fit, check the .com live, and preview a logo for every name.</p>
    <a class="btn cat-go" href="app.html?keywords={esc(c['keywords'].replace(' ', '%20'))}&desc={esc(c['brief'].replace(' ', '%20'))}&style={c['style']}">Start naming →</a>
    <p class="cat-cta-links"><a href="create-logo.html">Logo Maker</a> · <a href="domain-search.html">Domain Search</a> · <a href="name-generators.html">All categories</a></p>
  </div>
</main>
{FOOTER}
</body></html>
"""

def index_page():
    url = f"{BASE}/name-generators"
    title = "Business Name Generators by Category | NameLama"
    desc = ("Free AI name generators for coffee shops, clothing brands, bakeries, salons, "
            "startups and more — brandable names ranked by fit with live .com availability.")
    schema = [
      {"@context":"https://schema.org","@type":"WebApplication","name":"NameLama Name Generators",
       "url":url,"applicationCategory":"BusinessApplication","operatingSystem":"Web",
       "description":desc,"offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}},
      {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"NameLama","item":BASE+"/"},
        {"@type":"ListItem","position":2,"name":"Name Generators","item":url}]},
      {"@context":"https://schema.org","@type":"ItemList","itemListElement":[
        {"@type":"ListItem","position":i+1,"name":f"{c['title']} Name Generator",
         "url":f"{BASE}/{c['slug']}-name-generator"} for i,c in enumerate(CATEGORIES)]},
    ]
    groups = {}
    for c in CATEGORIES: groups.setdefault(c["group"], []).append(c)
    body = ""
    for g, cs in groups.items():
        cards = "".join(
          f'<a class="cat-card" href="{c["slug"]}-name-generator.html"><b>{esc(c["title"])} Name Generator</b>'
          f'<span>{esc(c["keywords"])}</span></a>' for c in cs)
        body += f'<h2>{esc(g)}</h2><div class="cat-cards">{cards}</div>'
    return head(title, desc, url, schema) + f"""
<section class="page-hero cat-hero">
  <p class="cat-crumb"><a href="index.html">Home</a> · Name Generators</p>
  <h1>Name Generators by Category</h1>
  <p>Start from a generator tuned to your business type — keywords, brief and style prefilled, best-fit names first, live .com availability on every card.</p>
  <form class="cat-form" onsubmit="event.preventDefault();location.href='app.html?keywords='+encodeURIComponent(document.getElementById('cat-kw').value)">
    <input id="cat-kw" placeholder="Or enter your own keywords, e.g. coffee delivery" aria-label="Keywords">
    <button class="btn cat-go" type="submit">Start naming →</button>
  </form>
  <p class="micro cat-micro">Free · No account needed</p>
</section>
<main class="prose cat-main">{body}
  <div class="cat-cta"><h2>Don't see your category?</h2>
  <p>The main generator handles any business — describe it in your own words and NameLama ranks names by fit.</p>
  <a class="btn cat-go" href="app.html">Open the name generator →</a></div>
</main>
{FOOTER}
</body></html>
"""

def main():
    for c in CATEGORIES:
        p = os.path.join(ROOT, f"{c['slug']}-name-generator.html")
        open(p, "w").write(category_page(c))
    open(os.path.join(ROOT, "name-generators.html"), "w").write(index_page())
    # sitemap
    urls = [("/", "1.0", "weekly"), ("/app", "0.9", "weekly"),
            ("/name-generators", "0.9", "weekly"),
            ("/create-logo", "0.8", "monthly"), ("/domain-search", "0.8", "monthly")]
    urls += [(f"/{c['slug']}-name-generator", "0.8", "monthly") for c in CATEGORIES]
    urls += [("/privacy", "0.3", "yearly"), ("/terms", "0.3", "yearly")]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u, pr, cf in urls:
        sm += ["  <url>", f"    <loc>{BASE}{u}</loc>",
               "    <lastmod>2026-12-10</lastmod>",
               f"    <changefreq>{cf}</changefreq>",
               f"    <priority>{pr}</priority>", "  </url>"]
    sm.append("</urlset>")
    open(os.path.join(ROOT, "sitemap.xml"), "w").write("\n".join(sm) + "\n")
    # llms.txt: append category section (idempotent)
    llms = open(os.path.join(ROOT, "llms.txt")).read()
    marker = "\n## Name generators by category\n"
    if marker in llms: llms = llms.split(marker)[0].rstrip() + "\n"
    lines = [marker.strip(), ""]
    lines.append(f"- [Name Generators by Category]({BASE}/name-generators): Index of category name generators, each with prefilled keywords, example names, naming tips and FAQs.")
    for c in CATEGORIES:
        lines.append(f"- [{c['title']} Name Generator]({BASE}/{c['slug']}-name-generator): Brandable {c['title'].lower()} names ranked by fit with live .com availability.")
    open(os.path.join(ROOT, "llms.txt"), "w").write(llms.rstrip() + "\n\n" + "\n".join(lines) + "\n")
    print(f"built {len(CATEGORIES)} category pages + index, sitemap {len(urls)} urls")

if __name__ == "__main__":
    main()
