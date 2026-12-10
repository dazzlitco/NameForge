## Latest: R-071 mobile header fix (2026-12-10)
- Homepage section nav hidden ≤760px (logo + CTA remain), CTA shrunk; app nav font shrinks, Home link hidden ≤480px, Saved names always visible. Core/category pages already hid .navlinks ≤760px. Assets ?v=60. Headless 390px render verified index/app/category/logo-maker headers fit.

## Latest: R-070 og-image URL cache-bust (2026-12-10)
- og:image + twitter:image now https://namelama.com/og-image?v=2 on all 137 pages (template + 6 core, category pages regenerated), so platforms that cached the old teal share image re-scrape the 2026 deep-green/lime lockup. Sitemap/titles/metas unchanged.

## Latest: R-069 category form deep-link fix (2026-12-10)
- Plain GET form (action=app.html, keywords+hidden desc/style) replaces broken inline onsubmit (quote-truncated attribute). Intro duplication + footer arrow wrap fixed. 130 pages regenerated, sitemap identical 137. Chrome re-test pending.

## Latest: R-068 sitemap resubmitted in GSC (2026-12-10)
- Owner resubmitted sitemap in GSC — showing 137 pages. Bing resubmission unconfirmed. Watch indexing + GA4.

## Latest: R-067 homepage internal linking (2026-12-10) — see RECORD_REGISTER R-067
- Homepage "Popular name generators" section (16 category cards + hub link, before final CTA); footer "Popular Generators" column (8 categories + hub) on all 137 pages via template regen. Assets ?v=59.

## Earlier: R-066 category pages Wave 4 (2026-12-10) — see RECORD_REGISTER R-066
- 47 more category pages live (130 total + index, 8 groups incl. new Education); sitemap 137 URLs. No candidates skipped. Wave 5 = diminishing returns; next SEO lever blog guides / GSC-driven pages. Owner: resubmit sitemap in GSC/Bing.

## Earlier: R-065 category pages Wave 3 (2026-12-10) — see RECORD_REGISTER R-065
- 30 more category pages live (83 total + index); sitemap 90 URLs. Gaming/social handles skipped as off-brand. Wave 4 candidates in R-065. Owner: resubmit sitemap in GSC/Bing.

## Latest: R-064 category pages Wave 2 (2026-12-10) — see RECORD_REGISTER R-064
- 28 more category pages live (53 total + /name-generators index, 7 groups); sitemap 60 URLs, llms.txt regenerated. Wave 3 candidates recorded in R-064. Owner: resubmit sitemap in GSC/Bing.

## Latest: R-063 category pages Wave 1 (2026-12-10) — see RECORD_REGISTER R-063
- 25 category pages (/<slug>-name-generator) + /name-generators index live; scripts/build_categories.py + scripts/categories.py in repo (Wave 2 data-only). Namelix has no category pages/sitemap; Brandolia blog-led — category SEO is open territory. Sitemap 32 URLs, llms.txt updated, footer link site-wide, /app accepts desc/style deep-link params. Assets ?v=58.

# Namelix Clone / NameLama — STATUS
Last updated: 2026-12-10 (R-071 mobile header fix; assets ?v=60; 130 category pages, sitemap 137 URLs; namelama.com live)

## Current state
- Repo: https://github.com/dazzlitco/NameLama (public, main; renamed from dazzlitco/Zeonym by owner 2026-12-10, old URL 301-redirects) — every build step pushed. Source at `~/workspace/namelix-site/` (static site, no build step).
- **LIVE: https://namelama.com/** (domain purchased + attached by owner 2026-12-10; verified HTTP 200, NameLama title; OpenRouter key added on the deployment). Also https://namelama.pages.dev/ (Cloudflare Pages project renamed/recreated for the NameLama brand, 2026-12-10; zeonym.pages.dev now NXDOMAIN). Env vars confirmed live by user 2026-12-10; /api/generate returns source:"ai".
- Mirror: https://dazzlitco.github.io/NameLama/ (GitHub Pages, same repo content, demo engine only — no /api functions).
- Old addresses nameforge-9xh.pages.dev and zeonym.pages.dev no longer resolve; namelama.pages.dev is the live one.
- **BRAND: NameLama — namelama.com** (user decision 2026-12-10, R-048; RDAP-verified unregistered, no exact-name conflict). Replaces Zeonym (locked R-028, retired as unsuitable for a naming app; zeonym.com purchase was never confirmed). Repo rename DONE 2026-12-10 (dazzlitco/NameLama). namelama.com purchased + attached, LIVE 2026-12-10.

## What the site is now
- Homepage (index.html): animated hero + working keyword form, live demo section (real generator inline), "Why a branded name?" (bubble cluster with real brand logos — Google centre + user-supplied Netflix, Alphabet, Roblox, Meta, Disney+, YouTube, DeepSeek, Spotify, Amazon — plus the live Shrink Ray widget), concepts gallery (4 AI brand boards), How it works, Style explorer, Brand studio, domain-checker strip, CTA, full footer.
- /app (app.html): centred wizard card on teal gradient — GUIDED STEPS (R-054): 1 Brand Info → 2 Name Style (8 styles with examples) → 3 Randomness (Safer/Balanced/More creative) → 4 Settings (optional; blacklist, max-length slider, 13 TLD toggles) → Generate on final step only; numbered indicator + progress bar, Next/Back, Enter=Next, no skipping ahead; settings + keywords persist (nl_prefs) pre-selected; homepage hero keywords land on Step 2 with NO auto-generation in and auto-starts. Results: 5-column mosaic of logo-preview cards (cards.js, shared with homepage demo), green ✓ .com badge / explicit taken label, heart save, hover/tap actions, more-info modal (feedback, exact + try/get/my + TLD domain list, US/UK/CA/AU/EU trademark links, logo handoff). Progressive batches: 24 immediately, up to 3 more auto-appended, explicit Generate-more end state; "Available .com only" filter; Saved view in same grid (nf_liked/nf_saved feed the AI prompt).
- Logo Maker (create-logo.html + logo.js): 36-icon library + letter mode, 12 palettes + custom colours, 10 typefaces, 6 layouts, 5 mark shapes, 4 backgrounds, fine-tune sliders, Shuffle/Undo, saved designs (localStorage zeonym_logos), 8 variations per render, font-embedded SVG/PNG exports (512/1024/2048), favicon + app icon, Copy SVG.
- Domain Search (domain-search.html): 9-TLD live checker (.com/.net via Verisign RDAP; others honestly "unknown") + similar-names generator.
- Privacy + Terms (privacy.html, terms.html): honest in-house drafts matching real data flows; lawyer pass still recommended before public launch.
- Footer identical on all 6 pages: 4 link columns, Dazzlit credit line, "© 2026 NameLama. All rights reserved." bar.
- Backend (functions/api/): generate.js v8 (R-058 model rotation; R-057 fit-and-available + R-056 relevance + R-053 speed retained) — multi-provider (9 providers; OpenRouter primary) with session-sticky weighted model rotation: AI_POOL env (`model@weight;provider:model@weight`) > starter pool (gpt-4o-mini@2, claude-sonnet-5.5@1, deepseek-chat@1, gemini-3.6-flash@1 via the one OpenRouter key) > legacy AI_PROVIDER/AI_MODEL; AI_POOL=off disables; total-failure fallback to next pool entry (max 2 entries, partial success never falls back); response tags provider/model/fallback and the app shows a small muted model tag, 2–3 CONCURRENT names-only model calls (feedback is local now) with 18s hard timeouts + soft deadlines (proceed on ≥2 calls at 2.5s; RDAP stragglers unknown past 1.6s), pool ≈72 for count=24 checked 46 deep, RDAP checks capped so calls+checks ≤49 subrequests, brief-anchored prompt (fit test per name, morpheme coinage, letter-soup banned, availability a bonus never the goal), tiered/quota fit×availability ranking (avail +12/unknown +3; first 24 surfaces up to 8 clean available fits when pool has them), suffix-soup gate (-ara/-ova/-aze/-gine/-vae/-alis/-lora/-ique), expanded trademark screen (Nestle/Vogue/Electra/character names/Google-like -gle) with modal warning, root/tail diversity caps, phrase-shape enforcement, pronounceability gate, clean-key dedupe. Measured live R-057 (5 briefs): server 2.3–3.5s final runs, available 13/8/9/15/10 of 24, zero soup/trademark in top 10s. domain.js — server RDAP batch (unconfirmed = "unknown", never guessed).
- All CSS/JS references carry ?v=57 version strings (R-062 bump). App results are globally ranked by fit×availability composite across batches ("best fits first · N with .com available"), unknown domain statuses resolve in the background via batched /api/domain?names= (R-054), Cancel sits in the results header while generating and lands visible below the sticky bar (scroll-margin, R-054), wizard footer is sticky with Back/Next/Generate.

## Latest: R-062 deep green + lime retheme (2026-12-10) — see RECORD_REGISTER R-062
- Site palette now matches the 2026 logo: Lama Green #074539 / Green Deep #053228 / Green Bright #0E8563 / Lama Lime #B5EA29 / Lime Deep #4E7A00 / Ink #0A2019 / Available Emerald #0A7C55 (brand/BRAND.md Colour system v3). Hero stage card redesigned (deep-green gradient, icon on light tile, Name white / Lama lime). OG image = 2026 lockup. Zero teal/amber hex left in site code. Assets ?v=57.

## Earlier: R-061 new user logo (2026-12-10) — see RECORD_REGISTER R-061
- User-supplied logo (dark-green N + white llama profile + lime accent, Name dark/Lama lime) in header (40px) + footer (42px, reversed white/lime variant) on all 6 pages; favicon + apple-touch-icon = new icon; served /brand/logo, /brand/logo-light, /brand/icon, /favicon.png via base64 Pages Functions.

## Earlier: R-060 GA4 + owner SEO setup (2026-12-10) — see RECORD_REGISTER R-060
- GA4 gtag.js (G-F5JHV3Q32R) in <head> of all 6 pages; guarded events: generate_names (style/randomness/model) on successful generation, logo_export (format) on logo download.
- Owner completed: www→apex redirect rule, Always Use HTTPS, GSC property + sitemap submitted, Bing Webmaster Tools added.

## Earlier: R-059 technical SEO pack (2026-12-10) — see RECORD_REGISTER R-059
- Canonicals + OG/Twitter tags on all 6 pages (titles/descriptions verbatim, og:image https://namelama.com/og-image 1200x630 via functions/og-image.js base64), homepage WebApplication + Organization JSON-LD (honest fields only), real robots.txt + sitemap.xml (6 clean URLs) + llms.txt. www serves duplicate 200 — owner to add www→apex redirect in Cloudflare. Next optional: GSC/Bing sitemap submission, GA4.

## Earlier: R-058 model rotation (2026-12-10) — see RECORD_REGISTER R-058
- User approved starter-pool rotation after namelama.com went live. Session-sticky weighted pool via the single OpenRouter key (mini@2/Sonnet 5.5@1/DeepSeek chat@1/Gemini 3.6 Flash@1; slugs+pricing verified via OpenRouter models API; weighted avg ~$0.0037 per 24-name generation), AI_POOL env to customise/disable, one-entry fallback on total failure, model tag in API response + muted tag in results UI. Mock harness 20/20 (distribution, stickiness, parsing, fallback 500/429/hang, legacy paths). Assets ?v=54; commit 5ef3b43. LIVE-VERIFIED on namelama.pages.dev (model tags: mini + DeepSeek direct, Sonnet leg currently fails via the OpenRouter key -> fallback to mini works, +~8s; owner to check OpenRouter Anthropic data-policy/provider settings or trim AI_POOL). OPEN ISSUE: POST namelama.com/api/generate hung from sandbox while pages.dev + .com static/domain API work — verify in real browser; check .com zone/WAF rules if reproduced. Stronger-model tuning deferred until user purchases other APIs; direct-provider pool entries work when those keys are added.

## Earlier: R-057 fit-and-available first batch (2026-12-10) — see RECORD_REGISTER R-057
- Chrome side-by-side verdict fixes: pool 72 checked 46 deep, quota ranking surfaces >=8 clean available fits in first 24 when pool has them, suffix-soup gate, expanded trademark screen, pattern-diversity caps, Cancel halts queued batches (explicit token invalidation + abort), description carried-over warning + clear affordance, Short phrase produces real 2-3 word phrases, rationale references actual brief connection (Gentisafe = gentle+safe). Live final: dental 13/24, bookstore 8/24, EV 9/24, wedding 15/24, language 10/24 available; server 2.3-3.5s; zero soup/trademark in top 10s. Assets ?v=53; commits f1c62dc + 6bd1284.

## Earlier: R-056 relevance-first generation (2026-12-10) — see RECORD_REGISTER R-056
- User directive: fit above availability ("the available name must be a perfect fit for that business too. It is most important"). Prompt brief-first with per-name fit test, morpheme coinage, soup banned; composite fit×availability ranking; pronounceability gate; feedback explains brief connection; benchmark-#2 fixes: clean-key dedupe, literalism penalty, trademark-risk screen + modal warning. Live: server 1.5–2.9s, avail 3–9/24, names visibly on-brief (SnugGroom/Cuddlemat for anxious-dog grooming). Assets ?v=52.

## Earlier: R-055 polish pass (2026-12-10) — see RECORD_REGISTER R-055
- After R-054 Chrome verification PASSED (first batch 15/24 available, 69/96 total): step changes scroll the wizard card/indicator into view below the sticky header (smooth; instant with reduced-motion; no scroll when already visible); homepage header + hero buttons relabelled "Start naming →" (they enter the wizard, not generate — inline demo keeps "Generate names"); ranking pill is now fixed bottom-centre while generating, never covering the top card row, zero layout shift; keywords placeholder "e.g. coffee, delivery, fast" + lightened placeholder colour; results-header "Create New Names" hidden until a generation exists. Assets ?v=51; jsdom assertions pass.

## Earlier: R-054 guided step flow + R-053 verification fixes (2026-12-10) — see RECORD_REGISTER R-054
- User directive: no sharp jump from seed keywords to generation — Step 1 Brand Info → Step 2 Name Style → Step 3 Randomness → Step 4 Settings (optional) → Generate only on the final step; hero keywords land on Step 2, no auto-generation. Also fixed: Cancel clipped under sticky bar (scroll-margin-top), "check" badges never resolving (background batched resolution + count/re-rank updates), local feedback boilerplate/wrong (factually checked, keyword-root aware), ranking-banner layout shift (overlay pill), appending pauses behind open modal. jsdom 42/42 pass. Assets ?v=50 (superseded by ?v=51, R-055).

## Earlier: R-053 tuning pass (2026-12-10) — see RECORD_REGISTER R-053 for measurements
- Speed: names-only model output + soft deadlines; count=24 server ~4.5s → 2.3–3.1s live. Availability: bigger pool (48), coined-name prompt, near-dupe suppression; fitness 1/24 → 17/24 available final run, coffee 8/24 → 12/24. UX: global ranking insertion, results-area Cancel, sticky wizard generate footer. Commits 8bef779 + ed03c3f, ?v=49, live-verified API; Chrome perceived-timing check still parent's to run.

## Earlier: R-052 live generation hang — diagnosed + fixed (2026-12-10)
- Live test at namelama.pages.dev: generation stalled in "Ranking available names first…" (coffee shop 0 cards/6 min; fitness app 3 taken cards then stall). Root cause reproduced in jsdom: cards.js lookFor() used signed >> on an unsigned hash → negative icon index for ~50% of names → iconSVG threw inside renderBatch → startGenerate (no try/finally) left the spinner running forever. Fixed with unsigned >>> shifts.
- Hardening: per-card render containment, owner-token batch loading, 21s hard deadline race on the AI fetch (never-settling fetch falls through to local names), guaranteed terminal state in finally, Generate→Cancel button with real cancellation, bounded local batching (attempts + wall-clock), RDAP/modal domain deadlines.
- Also fixed: no Register link for registered domains in the modal; Save pill no longer overlaps Domains; mosaic 5 cols from 1100px; quality floor both paths (min 4 letters, generic-fragment blocklist, keyword-echo rejected — no more "App"/"Ren").
- Tests: jsdom frontend harness (501→254ms first cards/96 terminal; AI 300ms→334ms; AI 500→157ms; RDAP hang→102ms; fetch-never-settles→21.2s deadline, terminal) + server harness (AI 300ms→389ms ranked; provider 500→502/1ms; provider hang→502/18s; no-key→501; RDAP hang→200/3.7s). Live re-test in user's Chrome still required to claim speed fixed.

## Earlier: R-051 speed/flow/design rebuild (2026-12-10)
- Trigger: user complaint (very slow, awkward flow) + live Namelix benchmark (R-050: first cards ~3–5s, progressive streaming, wizard tabs, mosaic logo cards, more-info modal). Diagnosis: count=24 took 230s/HTTP 530 — one giant model call + sequential top-up + no provider timeout + subrequest-limit pressure.
- Rebuilt: generate.js v4 (parallel calls, hard timeouts, availability ranking, clean fast errors), wizard-card app with persistent settings, progressive batch streaming with explicit end state, shared cards.js mosaic design (app + homepage), more-info modal with prefix-variant domains + 5-register trademark links. Deliberately not copied: thematic pills, premium/sponsored cards, hover-only actions, unfiltered taken names.
- Earlier: R-049 NameLama rebrand (2026-12-10)
- Identity v2: geometric llama-head mark (amber muzzle/inner ears) in a petrol-teal squircle; two-tone wordmark "Name" ink / "Lama" teal; palette Lama Teal #0E6E7E / Teal Deep #0A4F5C / Teal Bright #1593A8 / Lama Amber #F2A81D / Lama Ink #0F2226 / Sand #F7F3EA / Mist #F2F6F5 (Available Green #17B978 kept); Space Grotesk + Inter unchanged. Masters in brand/namelama-*.svg, system in brand/BRAND.md, board at namelama-brand-board.html (project records). Zeonym v1 files kept for history.
- Applied to all 6 pages + CSS palette remap + default palette "NameLama Teal"; favicon → brand/namelama-icon.svg; contact emails privacy@namelama.com / legal@namelama.com; localStorage keys unchanged (zeonym_logos kept). Grep-verified zero user-visible "Zeonym" in site code.

## Earlier: R-045 full audit (2026-12-06)
- All JS syntax-checked; all JS↔HTML element references, data-logo and data-asset keys, chip values, internal links/anchors, CSS balance verified clean.
- Fixed: logo.js duplicate SVG gradient IDs (variation/saved cards rendered with the stage palette — now unique per SVG, Node-verified); app.html dead #saved anchor; asset version strings normalized to ?v=45.
- Also fixed in the addendum: generate.js crashed (CF 1101) when keywords arrived as a string instead of an array — asArr() coercion now guards keywords/exclude/avoid/liked.
- Open findings: app.html helper copy still says "— as on Namelix." (owner's copy call); favicon export doesn't embed fonts (letter-mode marks only); app.html aiMode latches off after one failed AI attempt per session (deliberate).

## Decisions on record
- AI: OpenRouter primary, one key, all models; 9 providers supported. Model rotation per session since R-058 (starter pool, gpt-4o-mini weighted base). Stronger-model testing/tuning deferred until user purchases other model APIs (user, 2026-12-10); direct-provider pool entries plug in when keys arrive.
- Brand: NameLama (2026-12-10); no domain extensions in logos/designs ("NameLama" only). Zeonym retired; earlier runners-up were Nymorphic, Akamark.
- Records (this file + RECORD_REGISTER.md) are mirrored in the repo root so any future AI can continue from them; never put secrets in them.

## Next steps (owner / pending)
1. DONE 2026-12-10: namelama.com purchased + attached, live at https://namelama.com/.
2. Stronger-model testing/tuning once user purchases other model APIs (rotation layer R-058 ready; add keys + AI_POOL entries).
3. Production outlined-vector NameLama wordmark (noted in brand/BRAND.md).
4. Known product gaps if building resumes: in-app multi-register trademark search; full brand-identity kit generator.
