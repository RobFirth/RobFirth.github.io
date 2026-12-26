# Spec: Hundred square stretch (blank grid, no grid, missing numbers)

**Status:** ready to build · **Repos:** `RobFirth.github.io` (`static/kids/games/hundred.js`, `kids.css`), then `firth-family-functions` (kids harness in `tests/`) · **Rules change:** none · **New data:** none (two new keys in the existing `games.hundred` settings) · **Builds on:** #27 (spec), #28 (Hundred square, merged)

## Privacy rule (read first)

`RobFirth.github.io` is public. No children's names, email addresses, ages, year groups or school name in code, test fixtures, committed screenshots, commit messages, PRs or issues.

## Why

The Hundred square works, and for a confident child the plain grid is now easy. The next steps take the support away a bit at a time, while keeping the same rhythm: **work it out first, then the grid hops to show you.** Still calm: no score, no timer, no sound, nothing saved except settings.

## Decisions (agreed)

- Two new settings beside the level, so any mix works (e.g. Tens and ones + Blank + Missing number):
  - **Grid:** Numbers · Blank · No grid
  - **Ask:** Answer · Missing number
- **Blank grid:** every square is blank except the start square. The `0` / `1s` / `10s` axes stay.
- **Missing number:** either the amount (`34 + ? = 57`) or the start (`? + 23 = 57`) is missing, mixed.
- **Typed answers use the tablet's own number keyboard**: an input with `inputmode="numeric"`, no on-screen pad. (On-screen pad is the fallback; see Open for review.)
- Same module, `games/hundred.js`. `games/match.js` and `games/flashcards.js` are not changed; nothing goes to Tricky Words.

## Settings

Saved as `games.hundred = { level, crossing, grid, ask }`; unknown values fall back to defaults on load (a stale `max` is still ignored).

| Setting | Values | Default | Panel label |
|---|---|---|---|
| `level` | `1` · `2` · `3` | `1` | Add tens · Add and take away tens · Tens and ones (unchanged) |
| `crossing` | `true` / `false` (level 3 only) | `false` | Ones can cross a row (unchanged) |
| `grid` | `'numbers'` · `'blank'` · `'none'` | `'numbers'` | Grid: Numbers · Blank · No grid |
| `ask` | `'answer'` · `'missing'` | `'answer'` | Ask: Answer · Missing number |

The panel adds two rows of three and two toggle buttons (`aria-pressed`, the same look as the level buttons). Closing after any change deals a new question, as now.

## Questions

- The sum is picked exactly as now (`pickSum`, same levels, crossing, 1–100, no repeat of `prev`).
- `ask: 'answer'`: the question is the sum, as now: `34 + 23`.
- `ask: 'missing'`: 50/50, the amount or the start is missing, shown as a box: `34 + ☐ = 57`, `61 − ☐ = 40`, `☐ + 23 = 57`, `☐ − 20 = 41`. (One more `rng()` call; still no retry loop.) No repeat means the same sum *and* the same missing part.

## How the child answers

| Grid | Ask: Answer | Ask: Missing number |
|---|---|---|
| Numbers | Tap a square (as now) | Type the number |
| Blank | Tap a square (on the blank grid) | Type the number |
| No grid | Type the number | Type the number |

- **Typing:** one input under the question, `inputmode="numeric"`, `enterkeyhint="done"`, digits only, up to 3 digits, large (≥ 64 px tall, the kids font). **Check** (≥ 64 px) is disabled while the box is empty; the keyboard's Done/Enter key also checks. Check blurs the input so the keyboard closes before the hops.
- **Tapping** stays exactly as now: the marker (★), Hop disabled until there's a guess.

## What the grid shows

- **Numbers:** as now.
- **Blank:** the start square shows its number; every other square is an empty button (still `aria-label`led with its number, so screen readers aren't left out). With Missing number, the squares the question gives are shown: both start and answer for a missing amount; only the answer for a missing start. As the hops play, each square's number appears as it's landed on; at the result the whole grid fills in. Reduced motion: everything at once.
- **No grid:** before Check the grid space stays empty (the layout doesn't jump), with the question and the input in the side area. At Check the grid appears there, with numbers, and hops.
- After Check / Hop the grid always hops the real sum, start → answer, tens then ones, with the same marks, wraps and working line as now. The question line fills in: `34 + ☐ = 57` becomes `34 + 23 = 57`.
- If a typed number is on the grid, it gets the ★ marker so they can see where their answer was (for a missing amount, the ★ goes on `start + typed` instead, where their hops would have landed, if that's on the grid).

## Results

- Right: "You worked it out!" with the same small cheer.
- Wrong: calm, the same shape as now: "You thought 32. It's 23." No cross, no red, no score.
- After the result: input and grid locked until 🎲; ↺ replays the hops.

## Layout

- Unchanged sizes: squares ≥ 64 px and no page scroll at 800×1280 and 1280×800; playable at 390×844 with the "Best on a tablet" note.
- The input sits directly under the question, near the top in portrait and in the top half of the side area in landscape, so the keyboard doesn't cover it.
- With the keyboard open the page must not scroll or break: check at 1280×400 and 800×700 (a viewport shrunk by the keyboard) that the question, input and Check are all visible.

## Module

- New pure helpers, exported for the harness:
  - `pickQuestion(level, opts, prev, rng = Math.random)` → `{ ...sum, missing: null | 'amount' | 'start' }` (`opts.ask` decides; `prev` is the last question).
  - `questionText(q)` → `'34 + 23'` / `'34 + ☐ = 57'` / `'☐ + 23 = 57'`; `solution(q)` → the number that answers it (answer, amount or start).
  - `readSettings` grows `grid` and `ask`.
- `pickSum`, `validSums`, `hopPath`, `cellOf` unchanged.

## Tasks

1. **Site PR** (feature branch from `main`): `hundred.js`, `kids.css` (`.hundred-` prefix), `docs/CHANGELOG.md` line under Unreleased → Added.
2. **Kids harness PR** (functions repo):
   - **Pure:** over many seeds, `ask: 'missing'` gives both `amount` and `start` and never repeats `prev` (sum and missing part); `ask: 'answer'` never sets `missing`; `questionText` and `solution` for every form, both ops; `readSettings` falls back for bad `grid` / `ask`.
   - **UI:** the panel's two new rows, saved and restored; Blank shows only the given squares, fills in as it hops, and all at the result; No grid has no grid before Check and one after; the input is numeric (`inputmode`, `enterkeyhint`), digits only, max 3; Check disabled when empty; Enter checks; Check closes the keyboard (input blurred); right and wrong results for each form; ★ placement for a typed answer; locked after the result; ↺ and 🎲; reduced motion; `ctx.say` never called.
   - **Layout:** every grid × ask mix at the five sizes, and the two "keyboard open" sizes.
   - Other suites unchanged.

## Verify

- All four suites green; report the new kids count against the baseline (730).
- `match.js` and `flashcards.js` byte-identical to `main`.
- `node --check` on changed modules; privacy scan of the site diff.

## Settled in review

- **Keyboard on the Fire tablet:** build with the tablet's own number keyboard. If, on the tablet, it covers too much (landscape especially) or offers letters, swap in an on-screen 0–9 pad with ⌫, same place, same Check, as a follow-up. It's small, so it isn't built now.
- The missing number is shown as a box, `☐`.

## Deploy (wait for me)

Merge the site PR, wait for Pages, and I'll try it on a Fire tablet. No rules deploy.

## Out of scope

Near tens (+9, +11, −19 …); building the answer with hop buttons; sums past 100; sound; scores, timers or saved progress; any change to Match, Flashcards or Tricky Words.

## Acceptance checks

- [ ] Grid and Ask settings in the panel, any mix, saved; bad values fall back.
- [ ] Blank: only the given squares show numbers until the hops; the grid fills in by the result.
- [ ] No grid: no grid until Check, then it hops.
- [ ] Missing number: amount and start both appear; the question line fills in at the result.
- [ ] Typed answers use the tablet's number keyboard; Done checks; the keyboard closes before the hops.
- [ ] Right and wrong are both calm; no score, cross or sound.
- [ ] Squares ≥ 64 px and no scroll at 800×1280 and 1280×800; playable at 390×844; question and input visible with the keyboard open.
- [ ] `match.js` and `flashcards.js` unchanged.
