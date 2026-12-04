# Spec: Hundred square on the kids page

**Status:** ready to build · **Repos:** `RobFirth.github.io` (game, `static/kids/`), then `firth-family-functions` (kids harness checks in `tests/`) · **Rules change:** none · **New data:** none (one new `localStorage` settings slot) · **Built in:** site #28, functions #27

## Privacy rule (read first)

`RobFirth.github.io` is public. No children's names, email addresses or school name in code, test fixtures, committed screenshots, commit messages, PRs or issues.

## Why

Year 2 maths is on addition and subtraction this half-term, using a hundred square to add and take away tens and then ones. This is a calm practice tool for that, not a game: **no score, no timer, nothing saved except settings**. The main point is **working it out first**: the child sees a sum, taps where they think they'll land, and then the grid hops there to show them.

Built **tablet first** (Fire tablets). Phones work but get a "Best on a tablet" note; there is no separate phone layout.

## Decisions (agreed)

- Sums come only from a **🎲 button** (random). No typed sums.
- **A guess is required**: Hop stays disabled until the child has placed a marker.
- **The grid does the hopping**, animated; the child doesn't tap each hop.
- **Grid is 1–100**: 1–10 on the top row, 91–100 on the bottom row. Down a row = +10, right a square = +1.
- **No sound**: the game never calls `ctx.say`, even when sound is on.
- New, self-contained module **`games/hundred.js`**. `games/match.js` and `games/flashcards.js` are **not changed**, and nothing is copied to Tricky Words (no `npm run sync` needed).

## Module

- `games/hundred.js` exports the default game `{ id: 'hundred', title: 'Hundred square', icon, mount(container, ctx) → cleanup }`, plus pure helpers for the harness:
  - `validSums(level, { crossing })` → every allowed `{ start, op, amount }` for those settings.
  - `pickSum(level, opts, prev, rng = Math.random)` → one sum (see Random rules).
  - `hopPath({ start, op, amount })` → `{ tens: [n, …], ones: [n, …], answer }`, the squares visited in order.
  - `cellOf(n)` → `{ row, col }` (both 0-based; `row = ⌈n/10⌉ − 1`, `col = (n − 1) % 10`).
- One import and one `GAMES` entry in `shell.js`. Icon `img/hundred.svg` (simple drawn SVG), credited in `img/CREDITS.md`. Styles in `kids.css`, prefixed `.hundred-`.

## Settings (grown-ups panel)

Opened by holding a cog for 2 s, the same press-and-hold as Flashcards (reuse the pattern; don't import from `flashcards.js`). Saved with `ctx.settings.save` as `games.hundred = { level, crossing }`; unknown values fall back to defaults on load. (Changed during the build: there is no `max` setting; every sum stays on the full 1–100 grid, and 100 can be the start or the answer.)

| Setting | Values | Default |
|---|---|---|
| `level` | `1` + tens · `2` ± tens · `3` ± anything | `1` |
| `crossing` | `true` / `false` (only affects level 3; hide or disable it on 1 and 2) | `false` |

## Random rules

| Level | Op | Amount |
|---|---|---|
| 1 | `+` | 10, 20, … 90 |
| 2 | `+` or `−` | 10, 20, … 90 |
| 3 | `+` or `−` | 11–99 with **both** digits non-zero (always some tens and some ones) |

- The start and the answer are both between 1 and 100 (inclusive).
- **Crossing off** (level 3) means the ones hops stay on one row: the square after the tens hops and the answer are on the same row (`cellOf(p).row === cellOf(answer).row`). So 43 + 25 and 38 + 12 are allowed; 38 + 25, 40 + 13 and 61 − 21 are not (61 − 20 = 41, then 41 − 1 = 40 wraps up a row).
- **Crossing on** allows both.
- `pickSum`: on levels 2 and 3, choose `+` or `−` 50/50, then pick uniformly from `validSums` for that op. Never return a sum equal to `prev` (same start, op and amount). Never loop to retry; picking from the list means nothing is ever thrown away. If one op has no valid sums for the settings, use the other.
- A sum is ready when the game opens; 🎲 replaces it.

## Hops

- **Tens first, then ones.** For `+`, each ten moves down one row; each one moves right one square, wrapping from the end of a row (e.g. 40) to the start of the next (41). For `−`, the tens move up and the ones move left, wrapping from 41 back to 40.
- Example `34 + 23`: tens 44, 54; ones 55, 56, 57.
- About 350 ms per hop, with a 500 ms pause between the tens and the ones. Each square visited keeps a mark, tens marks and ones marks in two different styles each square a hop lands on is shaded like a tile with a thick border outline: teal for tens (start + 10, + 20, …), red for ones, matching the axes. (Changed during the build, by choice: tens and ones now differ by colour only.) A wrap is drawn clearly, with a short curved arrow from the end of one row to the start of the next.
- **Reduced motion:** no animation. All marks and the answer appear at once.

## Screen

- **Sum line** above the grid, large: `34 + 23`. Under it, a working line that builds as the hops play: `34 + 20` → `34 + 20 + 3` → `34 + 20 + 3 = 57`. On levels 1 and 2 it's just `27 + 30 = 57`.
- **Prompt:** "Where will you land?" until a guess is placed.
- **Grid:** 100 square buttons, each labelled with its number (`aria-label` too). The start square is highlighted from the moment the sum appears.
- **Axes** (added during the build): from a `0` at the top-left corner, a red arrow along the top pointing right labelled `1s`, and a teal arrow down the left pointing down labelled `10s`. No numbers along the axes.
- **Guess:** tapping a square places the marker (e.g. a ⭐ or a pin, not just colour). Tapping another square moves it. The start square can be guessed (it's just wrong).
- **Buttons:** 🎲 (new sum), **Hop** (disabled until there's a marker), ↺ (replay the hops; shown after the first Hop). Buttons ≥ 64 px.
- **While hopping**, the grid and buttons don't respond.
- **Result:**
  - Right: the marker and the answer square match, with a small cheer, "You worked it out!" (a little confetti or a pop; respect reduced motion).
  - Wrong: both squares stay marked, with a calm line like "You thought 47. It's 57." No cross, no red, no score.
  - After the result, the grid is locked until 🎲 (↺ still works).
- **Layout:** portrait puts the sum line and buttons above the grid; landscape puts the grid on the left with the sum line and buttons on the right. Squares are as large as fit; at **800×1280** and **1280×800** each square must be **≥ 64 px**. No page scroll at tablet sizes.
- **Phones:** when the viewport's shorter side is under 600 px, show a small "Best on a tablet" note. Squares shrink to fit; it must still be playable at 390×844 with no horizontal overflow.
- Look follows the kids page: background `#FFF8E7`, ink `#1F2A44`, Andika.

## Step 0 (stop if any check fails)

- Both repos on clean, current `main`. When this spec was written, the site was at `1a7776f` and functions at `94d1ecd`; the V60 PRs (site #26, functions #25 and #26) may have landed since, which is fine.
- Run the page, rules, kids and functions suites and record all four as the baseline. Kids was **596** at `94d1ecd`. Stop if any suite fails.
- Hash `games/match.js` and `games/flashcards.js` on `main` so you can check them at the end.

## Tasks

1. **Site PR** (feature branch from `main`, not this spec branch): `games/hundred.js`, `img/hundred.svg`, credits, CSS, `GAMES` entry, `docs/CHANGELOG.md` line under Unreleased → Added.
2. **Kids harness PR** (functions repo, alongside the existing kids checks):
   - **Pure logic, over many seeds:** start and answer always in 1–100; amount never 0; level 1 is always `+` and a multiple of 10; levels 1–2 amounts are multiples of 10 ≥ 10; level 3 amounts have both digits non-zero; crossing off never changes row during the ones; crossing on does produce some row changes; no repeat of `prev`; both ops appear on levels 2–3; 100 can be the start or the answer.
   - **`hopPath`:** the worked examples above, a `+` wrap (38 + 5), a `−` wrap (61 − 21), and a landing on a multiple of ten (38 + 12).
   - **UI:** tile shown; a sum on open; Hop disabled before a guess and enabled after; the guess moves; hops play in order and the working line builds; right and wrong results; grid locked after the result; ↺ replays; 🎲 gives a new sum and clears marks; settings persist and bad saved values fall back; the panel hides crossing on levels 1–2; reduced motion shows the result straight away; `ctx.say` never called with sound on.
   - **Layout:** squares ≥ 64 px and no scroll at 800×1280 and 1280×800; the phone note and no horizontal overflow at 390×844. Screenshots at those sizes plus the existing ones.
   - Other suite counts unchanged.

## Verify

- All four suites green; report the new kids count against the Step 0 baseline.
- `match.js` and `flashcards.js` byte-identical to `main` (hash), so Tricky Words' Upstream check stays green.
- `node --check` passes on every changed module.
- No names, addresses or school name in the site diff.

## Deploy (wait for me)

Merge the site PR, wait for Pages, and I'll try it on a Fire tablet. No rules deploy.

## Out of scope

Sound; the child doing the hops; typed sums; a 1–20 strip for younger children; an info bubble; progress tracking or anything saved besides settings; any change to Match, Flashcards or Tricky Words.

## Acceptance checks

- [ ] The child can't Hop without placing a guess.
- [ ] Every sum keeps the start and the answer on the grid (1–100), with no zero amounts and no repeats in a row.
- [ ] Crossing off never wraps the ones onto another row; crossing on can.
- [ ] Tens hops come first, then ones; wraps are drawn; the working line ends `= answer`.
- [ ] Right and wrong results are both calm, with no score or cross.
- [ ] Reduced motion: no animation, result shown at once.
- [ ] Squares ≥ 64 px and no scroll at 800×1280 and 1280×800; playable at 390×844 with the tablet note.
- [ ] No sound, even with sound on.
- [ ] `match.js` and `flashcards.js` unchanged.
