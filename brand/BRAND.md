# NameLama — Brand Identity v2 (2026-12-10, R-049)

**Name:** NameLama (namelama.com) — the naming expert with a face. "Name" says what it does; "Lama" (the llama pun) makes it stick.
**Idea:** the friendly naming expert. The mark is a geometric llama head — tall ears up, listening for your brief — in a petrol-teal squircle, with an amber muzzle. Warm, confident, a little playful; never cartoonish.
**History:** replaces the Zeonym identity (v1, 2026-12-06, R-030 — preserved in `BRAND-zeonym-v1.md` and the `zeonym-*.svg` masters). The coined name was judged unsuitable for a naming app (user decision, 2026-12-10, R-048).

## Logo
- **Primary mark:** `namelama-icon.svg` — petrol gradient squircle, white llama head, amber inner ears + muzzle.
- **Lockups:** `namelama-logo-horizontal.svg` (ink/teal wordmark, light backgrounds), `namelama-logo-horizontal-light.svg` (white/amber wordmark, dark backgrounds), `namelama-icon-mono.svg` (single-colour ink).
- **Wordmark:** two-tone titlecase "NameLama" — "Name" in ink (white on dark), "Lama" in Lama Teal (amber on dark). No domain extension in any logo or design — straight "NameLama".
- Clear space: height of one ear on all sides. Minimum size: 16 px icon (favicon-tested silhouette) / 96 px lockup.
- Don't: recolour the gradient, rotate the mark, redraw the face, add shadows, or set the wordmark in another typeface.

## Colour system (v3 — deep green + lime, adopted 2026-12-10, R-062; supersedes teal/amber)
Sampled from the 2026 logo PNG (median of dominant clusters): deep green `#074539`, lime `#B5EA29`.
| Role | Name | Hex | Use |
|---|---|---|---|
| Primary | Lama Green | `#074539` | brand, primary buttons, links (white text, 10.9:1) |
| Gradient end / hover | Green Deep | `#053228` | gradient pair, hover states, footer |
| Gradient start / bright | Green Bright | `#0E8563` | gradient pair, highlights (white text 4.6:1) |
| Accent | Lama Lime | `#B5EA29` | logo hill, key CTAs, highlights on dark (ink text on lime, 12.0:1 — never white text on lime) |
| Accent text | Lime Deep | `#4E7A00` | lime-coloured text on light backgrounds (5.1:1 on white) |
| Text / dark | Lama Ink | `#0A2019` | headings, wordmark, dark surfaces |
| Secondary text | Slate | `#4E6259` | body copy, captions |
| Background tint | Sand | `#F4F7EC` | warm-green section backgrounds |
| Background tint | Mist | `#EEF5EF` | cool-green section backgrounds, cards |
| Functional | Available Emerald | `#0A7C55` | ".com available" states — deep emerald, kept clearly distinct from lime accent |
| Functional | Warning Amber | `#E8A33D` | warnings only (carried description, trademark risk) |
| Base | White | `#FFFFFF` | primary background |

Gradient: 150deg, Green Bright → Lama Green → Green Deep. Deep green is the brand; lime is the energy, never a base. Usage ratio ≈ 60% light neutrals / 20% ink / 12% green / 8% lime.

## Typography
- **Display / headings:** Space Grotesk (600/700) — geometric, tech-literate, distinctive (kept from v1).
- **Body / UI:** Inter (400/500/600) — neutral, highly legible (kept from v1).
- **Wordmark:** Space Grotesk Bold, tight tracking (-1), titlecase "NameLama", two-tone as above. Production version to be outlined as vector paths.

## Voice
Confident, plain, a little playful. The Lama is a guide, not a guru: we talk about *names* and *brands*, never "solutions" or "synergy". Short sentences. The product proves itself by showing available names, not by promising magic.

## Files
SVG masters in this folder. Board: `namelama-brand-board.html` (project records folder). Zeonym v1 masters kept for history — do not use in new material.

## Addendum 2026-12-10 — new logo adopted (R-061)
User supplied a new logo: dark-green (#054437) "N" with white llama-profile negative space + lime (#B5EA29) hill accent; wordmark "Name" dark green / "Lama" lime. Source PNGs: ~/workspace/user/media_library/image/NameLama_Llama-Inspired_Logo.png (horizontal), NameLama_Llama_Monogram_Logo.png, NameLama_Llama-Icon.png. Processed derivatives (white-keyed, trimmed, quantized): namelama-logo-2026.png, namelama-logo-2026-light.png (reversed for dark footer), namelama-icon-2026.png, namelama-favicon-2026.png — kept locally (binary pushes are text-only); live site serves them via functions/brand/*.js + functions/favicon.png.js at /brand/logo, /brand/logo-light, /brand/icon, /favicon.png. Site retheme to deep green + lime completed same day (R-062) — see Colour system v3 above.
