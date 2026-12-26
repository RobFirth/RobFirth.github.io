# Changelog

All notable changes to robertfirth.co.uk will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/).

---

## [Unreleased]

### Added
- Kids page at `/kids/`: a separate, touch-first page for tablets with its own bright look, sign-in, a games menu and a press-and-hold grown-ups corner (sound, timer, sign out). Not linked from the site nav and marked `noindex`.
- First game, Match: a face-down memory game pairing a picture with its word, with word sets, 6/8/10 pairs, an optional timer and a celebration at the end. Nothing is saved.
- Picture files for the game, with sources and licences in `static/kids/img/CREDITS.md`.
- Match can combine word sets: set tiles toggle, so one or more sets can be chosen, and a "mix" tile chooses them all. Sizes follow the combined word count.
- Second game, Flashcards: one sight word at a time, large, in coloured decks. Next and back by tap, swipe or keyboard, an optional speaker button, and an "All done!" screen. Two word modes, switched by a grown-up behind a press-and-hold button, each with an "All" deck; a Focus deck of words a grown-up picks; mixed decks show each card in its group colour. A grown-up can mark decks with a rosette. Not a quiz: no score, no timer, and nothing leaves the device.
- Flashcards: a third word mode, Tricky (1), with the Year 1 common exception words from the national curriculum in four decks, between the two existing modes.
- Flashcards: an "i" button beside the grown-ups cog opens a bubble with a "How to use" guide for children and grown-ups. A plain tap opens it; it changes nothing. A host page can add its own sections to the bubble.
- Hundred square on the kids page: a calm tool for adding and taking away tens and then ones. A sum comes from a 🎲 button, the child taps where they think they'll land, then Hop shows the tens hops and the ones hops on a 1–100 grid with 1s and 10s axes, each square landed on shaded (tens teal, ones red), with wraps drawn and a working line. Tablet first. No score, no timer, no sound; only a grown-up's level and crossing settings are saved, on the device.
- Hundred square stretch: a grown-up can hide the grid's numbers (only the given squares show until the hops) or the whole grid (it appears after Check), and ask for the missing number (`34 + ☐ = 57` or `☐ + 23 = 57`). Typed answers use the tablet's own number keyboard. Still no score, timer or sound.
- Groups on the kids page: equal groups and multiplication. Two wheels spin, one for the size of each group (the tables a grown-up picks from 2, 3, 4, 5 and 10) and one for how many groups (1–12). The child works out the answer first, typed or made from tens and ones pieces (ten ones always exchange for a ten; an undo button steps back after going over), then Check builds the groups as rings of dots with running totals. Grown-up settings: order (groups × size, or mixed), an array view after the groups, and the answer mode; in tens and ones mode the dots finally regroup into tens bars and ones. Tablet first. No score, no timer, no sound; only the settings are saved, on the device.
- Groups: tapping either wheel spins both, like the Spin button (not while they're turning or the groups are building).
- Bonds on the kids page: part-part-whole and number bonds for Reception, in two modes. Part-whole shows the three-circle model with one circle missing; the child taps the answer on big 0–10 tiles (a wrong tile greys out with a hint), then the counters fill in, both number sentences appear (`7 + 3 = 10`, `3 + 7 = 10`) and a star is added; ten stars bring confetti. Pairs is a memory game where the two parts of a bond pair up (3 and 7 make 10), reusing Match's logic. Grown-up settings: wholes (any of 5–10, default 10), which circle is missing (a part, the whole or mixed), counters (ten frames or numbers only) and the pairs cards' colours (the smaller part coral and the larger teal, or all one colour). Only the settings are saved, on the device.
- Clock on the kids page: a clock to explore for telling the time. Either hand drags and the other follows, in quarter-hour, 5-minute or 1-minute steps the child picks. The child says the time, then taps a covered card to see and hear it: in words ("twenty to four"), 12-hour or 24-hour. The "to" side shows the minutes left until the next hour. Phones that support it give a light tick at each step. Grown-up settings, behind a cog at the bottom: cover answers, clock labels and 24-hour. No score, no timer; only the settings are saved, on the device.
- Clock: the digital clock, 12-hour and 24-hour, has its own panel with the analogue clock and always shows, changing with the hands. A separate am/pm switch beside it changes both. A grown-up can hide the digits ("Show digital").
- Clock: the cards now only say the time, two ways for any clock: "Past and to" ("quarter to eight") and "Just the numbers" ("seven forty-five am"). The 24-hour clock is shown but not spoken.
- Espresso: dial-in charts on the bean page, below the shot form and collapsed by default: where shots land against the 25–32 s, 1:1.8–2.2 target, and shot time by shot number with grind changes marked. Newest shot highlighted, older ones fade. Shown from three shots; open or closed is remembered on the device.
- Espresso: the all-beans Ageing charts stop at 6 weeks off roast, with a note when shots run past the edge and a 6 weeks / All switch, and can show caff, decaf or all bags.
- Espresso: the bean page's Dial-in chart can show shot time by days off roast instead of shot number (remembered on the device; offered when the bean has a roast date).
- Espresso: a collapsed Charts card on the bean list covering every bean, archived included: where shots land with the four most recent bags in colour; grind and shot time by days off roast, one line per bag; and caff, decaf or all heat maps of grind × time and time × ratio, drawn as smoothed density contours in viridis with each shot as a dot (Smooth or Detailed).
- Coffee (was Espresso): V60 pour-over brews on the bean page. An Espresso | V60 switch opens on the method of the bean's newest log. A quick brew log (grind clicks, coffee and water, then an optional Sour / Balanced / Bitter, time and notes) is prefilled from the newest brew. Own brews can be edited and deleted, and any brew can be made the current V60 recipe. A collapsed dial-in chart of grind by brew, coloured by taste, appears from three brews. The bean list counts brews as use and shows the last-used method's recipe. The all-beans charts stay espresso-only.

### Fixed
- Clock: on the hour, the numbers card says "three pm", not "three o'clock"; 12:00 is "twelve noon" and "twelve midnight".
- Clock: 12:00 in words is "midday" or "twelve noon", not "twelve o'clock".
- Hundred square: on an 800-wide landscape screen the Missing number question no longer spills out of its column.

### Changed
- Family page: reads the account's role after sign-in. Child accounts go to `/kids/`; an account without a role is asked to sign out and sign in again.
- Espresso: the bean list shows the most recently used bean first (its newest shot, by anyone, or when it was added if later), as separate bordered tiles with a "Last shot …" line. Archived beans still sort below active ones and are dimmed. The list no longer scrolls inside its card.

---

## [1.0.0] — 2026-03-21

### Summary
Complete rebuild of robertfirth.co.uk. Replaces the legacy Jekyll/Cayman site (last meaningfully updated ~2018) with a modern Hugo static site reflecting Dr Rob Firth's current role as an AI researcher at the STFC Hartree Centre.

### Added
- Hugo static site generator with custom theme (no third-party theme dependency)
- GitHub Actions CI/CD pipeline for automated build and deploy
- Dark theme with amber accent (`#f59e0b`)
- Three-page structure: Home, Interests, Contact
- Homepage hero with professional headshot and contact links
- Tile grid showcasing five areas of focus
- Interests page with anchor-linked sections
- Contact page with styled cards for Email, GitHub, LinkedIn, ORCID
- Five compressed WebP photos (230KB total):
  - Professional headshot (Hartree Centre)
  - AI in Healthcare Symposium presentation (Liverpool, June 2025)
  - Business of Science Conference panel (×2)
  - Liverpool City Region AI Summit 2024
- Typography system: Archivo (titles), JetBrains Mono (UI), Source Serif 4 (body)
- CNAME file for custom domain `robertfirth.co.uk`
- Project documentation: SPEC.md, ADR.md, CHANGELOG.md

### Removed
- Jekyll site and Cayman theme
- All legacy content (publications, blog posts, posters, code snippets, photos page)
- Locally stored university/institutional logos (~10+ images)
- `pyresid` Python package documentation
- Bundled fonts directory
- `Gemfile`, `Gemfile.lock`, `.gemspec`
- `jekyll-cayman-theme-master.zip`

### Changed
- Bio updated from postdoctoral researcher (Southampton, 2016) to AI researcher (Hartree Centre, STFC)
- Contact links updated: removed Twitter (`@astro_berto`), added ORCID and current LinkedIn
- Default branch will change from `master` to `main` (required by GitHub Actions workflow)
- GitHub Pages deployment source changes from built-in Jekyll to GitHub Actions

---

## [0.x] — 2016–2018 (Legacy)

The original Jekyll site, based on the Cayman theme. Described academic work at the University of Southampton including Type Ia supernova research, the Isaac Physics project, publications, conference posters, code snippets, and personal photography. Last substantive commit circa 2018.

---

# Release Notes — v1.0.0

## What's new

This is a ground-up rebuild of robertfirth.co.uk as a clean, professional site reflecting Rob's current work in AI research.

**Highlights:**
- Modern dark theme with a developer aesthetic
- Ethical AI & Responsible Innovation is the lead focus area, reflecting ODI Data Ethics Professional certification
- Five areas of focus presented as an interactive tile grid
- Photos from recent speaking engagements (AI in Healthcare Symposium, Business of Science Conference, Liverpool AI Summit)
- Links to ORCID, the UKRI Intelligent Observatory press release, and the AI in Healthcare Symposium
- Fast: Hugo builds in ~45ms, site loads with zero JavaScript dependencies
- Lightweight: entire site including images is under 300KB

**Deployment:**
1. Archive the old site to an `archive/old-site` branch
2. Push the new Hugo site to `main`
3. Change GitHub Pages source to "GitHub Actions" in repo settings
4. Custom domain continues via CNAME

**What's next:**
- Family apps section with Google OAuth (recipes, dashboards) — deferred to a future phase
- Old content archival decisions (publications, posts) — at owner's discretion
- Potential font upgrade to Moderat Bold (commercial, currently using Archivo as substitute)
