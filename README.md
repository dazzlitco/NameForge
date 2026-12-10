# NameLama — START HERE

Business name generator: an original implementation of the Namelix (namelix.com) flow, built v1 on 2026-12-06. Brand: **NameLama** (namelama.com) since 2026-12-10 (R-048/R-049) — replaced Zeonym, the coined name locked 2026-12-06 and judged unsuitable for a naming app. Repo renamed to dazzlitco/NameLama on 2026-12-10; domain purchase and custom-domain attach are owner steps, pending at time of writing.

## Run it
Static site, no build step. Open `index.html` (homepage + domain search) and `app.html` (generator), or serve the folder with any static host (GitHub Pages, Cloudflare Pages, Netlify).

## What works
- Generator: keywords + description, styles (Auto, Brandable, Evocative, Short phrase, Compound, Alternate spelling, Non-English, Real words), randomness Low/Medium/High, exclusions, max length 5–25/None, TLD selection
- Domain check: .com/.net live via Verisign RDAP; other TLDs link out for verification
- Save ♥ / dislike learning (localStorage), logo previews, AI feedback, USPTO trademark link
- Domain search across 7 extensions on the homepage

## Continue from here
Read `STATUS.md` for current state and open items, and `RECORD_REGISTER.md` for the build history (R-001 onwards).
