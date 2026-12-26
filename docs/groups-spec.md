# Spec: Groups on the kids page

**Status:** ready to build · **Repos:** `RobFirth.github.io` (game, `static/kids/`), then `firth-family-functions` (kids harness checks in `tests/`) · **Rules change:** none · **New data:** none (one new `localStorage` settings slot)

## Privacy rule (read first)

`RobFirth.github.io` is public. No children's names, email addresses or school name in code, test fixtures, committed screenshots, commit messages, PRs or issues.

## Why

Year 2 is on equal groups and multiplication this half-term (continuing into spring). The statutory Year 2 tables are 2, 5 and 10, and children learn that multiplication can be done in any order. This is a calm practice tool in the same style as Hundred square: **no score, no timer, no sound, nothing saved except settings**. The child spins two wheels, **works out the answer first**, then sees it built as equal groups of dots.

Built **tablet first**; it must still be playable on a phone.

## Decisions (agreed)

- **One game, "Groups"**, new self-contained module `games/groups.js`. Last tile on the menu.
- **Two real spinning wheels** (drawn in SVG), not flicking number tiles.
  - **Table wheel** = the size of each group. Its segments are the tables a grown-up has chosen (default 2, 5, 10).
  - **Groups wheel** = how many groups, segments 1–12.
- **Dots** are the only objects for now.
- **Answer first**: the child types the answer before Check, as in Hundred square's Missing number (tablet number keyboard).
- **Order**: a grown-up setting. *Groups × size* always shows `4 × 5` for 4 groups of 5. *Mixed* shows `4 × 5` or `5 × 4`, 50/50 (same pattern as Hundred square's Ask). **The picture is always groups of the table's size**, so `5 × 4` still builds 4 groups of 5: both sentences give the same answer.
- **Array view** is a grown-up setting, not every round. It only rearranges the dots into rows (one row per group); it has nothing to do with tens and ones.
- **Two ways to answer** (grown-up setting): a **typed number** (default) or **tens and ones** pieces, tapped into the answer slot. Both stay.
- **Prototype**: Rob has a clickable prototype made in web chat (private link in his project notes). It shows the intended look and flow; where it and this spec differ, the spec wins.
- **No sound**: never calls `ctx.say`.
- `match.js`, `flashcards.js` and `hundred.js` are **not changed**. Nothing is copied to Tricky Words. If a helper from `hundred.js` seems worth sharing and would need changing, stop and ask.

## Module

`games/groups.js` exports the default game `{ id: 'groups', title: 'Groups', icon, mount(container, ctx) → cleanup }`, plus pure helpers for the harness:
- `readSettings(saved)` → settings with bad or missing values replaced by defaults.
- `pickSpin(settings, prev, rng = Math.random)` → `{ size, groups, flipped }`.
- `sentence(spin)` → `'4 × 5'` or `'5 × 4'` (flipped); `answer(spin)` → `size × groups`.
- `wheelAngle(segments, value, turns)` → the final rotation (degrees) that puts `value`'s segment centre under the pointer after `turns` full turns.
- `countOn(spin)` → `[5, 10, 15, 20]`.

Icon `img/groups.svg` (simple drawn SVG), credited in `img/CREDITS.md`. Styles in `kids.css`, prefixed `.groups-`. One import and one `GAMES` entry in `shell.js`.

## Settings (grown-ups panel)

Press-and-hold cog for 2 s, same pattern as Flashcards and Hundred square. Saved with `ctx.settings.save` as `games.groups = { tables, order, show, answer }`. Closing the panel after a change spins a new question.

| Setting | Values | Default |
|---|---|---|
| `tables` | any non-empty subset of `[2, 3, 4, 5, 10]` (toggle tiles; the last one can't be turned off) | `[2, 5, 10]` |
| `order` | `'fixed'` (Groups × size) · `'mixed'` | `'fixed'` |
| `show` | `'groups'` · `'array'` (Groups then array) | `'groups'` |
| `answer` | `'type'` (Typed number) · `'pieces'` (Tens and ones) | `'type'` |

## Random rules

- `size` is drawn uniformly from `tables`; `groups` uniformly from 1–12; `flipped` is `false` when `order` is fixed, 50/50 when mixed.
- Never return the same `{ size, groups }` as `prev`. Pick from the full list of pairs minus `prev`; never loop to retry. (With one table there are still 11 other pairs.)

## Wheels

- Two wheels side by side (portrait: above the answer area; landscape: on the left). A fixed pointer (triangle) at the top of each. Segments alternate two calm tints, numbers large and upright enough to read when stopped.
- **Spin**: one big button spins both. The result is chosen first with `pickSpin`, then each wheel rotates with ease-out to `wheelAngle(…)` with 3–5 extra full turns. About 2.5 s; the groups wheel starts 300 ms after the table wheel. Wheels keep their angle between spins (always spin forward).
- While spinning, Spin, the answer box and the panel cog don't respond.
- After both stop, the sentence appears large: `4 × 5 =` followed by the answer box.
- A sum is **not** dealt on open: the first screen shows the wheels and "Spin to start".
- **Reduced motion**: no rotation animation; the wheels jump to their results.

## Answer

Two modes, set in the grown-ups panel.

### Typed number (`answer: 'type'`)

- A drawn answer box (not the ☐ glyph) holding an `<input inputmode="numeric" pattern="[0-9]*">`, digits only, up to 3. It focuses after the spin so the number keyboard opens.
- **Check** (≥ 64 px) is disabled until there's at least one digit. The keyboard's Done/Enter also checks. The keyboard closes (input blurs) before the dots build.

### Tens and ones (`answer: 'pieces'`)

- The answer box is read-only and shows `?` until a piece is placed, then the value of the pieces (2 tens and 2 ones → `22`).
- Under it, a dashed **slot** ("Tap a ten or a one" when empty) and two buttons ≥ 64 px: **ten** (with a small bar of 10 dots) and **one** (a single dot). Each tap adds that piece to the slot; tens sit before ones. Tapping a piece in the slot removes it.
- **Ten ones make a ten**: the slot never holds 10 loose ones. When the tenth one is added, the ten ones slide together and shrink away (about 500 ms), a ten bar pops in at the end of the tens, and a line under the slot says "10 ones make 1 ten" for about 1.5 s. Buttons and pieces don't respond during the exchange. Reduced motion: the swap happens at once, with the line. This practises exchanging, the step behind crossing a ten in Hundred square.
- Limits: 12 tens and 9 ones (the answer is at most 120). **one** is disabled at 12 tens and 9 ones; **ten** at 12 tens.
- No keyboard appears in this mode.
- Check is disabled until there's at least one piece. Pieces and buttons lock during the build and after the result, until the next spin.
- **Make tens**: after the groups (and the array, if set), wait `ARRAY_DELAY_MS`, then the dots regroup into the answer as tens bars and loose ones (20 → two bars; 35 → three bars and five dots), with the line `3 tens and 5 ones = 35`. She can compare it with her own pieces, which stay in the slot. ↺ replays from the groups. Reduced motion: shown at once.

## Groups (the check)

- Rings appear one at a time (about 400 ms each), each a circle holding `size` dots in a fixed, easy-to-subitise pattern: 2 as a pair, 3 a triangle, 4 a square, 5 dice-five, 10 two rows of five. Rings sit in a grid (up to 4 across in landscape, 3 in portrait), all visible without scrolling at tablet sizes for 12 groups of 10.
- Under each ring as it appears, the running total: 5, 10, 15, 20. A working line builds beside the sentence: `5, 10, 15, 20`.
- **Result**:
  - Right: "You worked it out! 4 × 5 = 20", a small cheer (respect reduced motion).
  - Wrong: "You thought 15. It's 20." Calm, no cross, no red, no score.
- **Array** (`show: 'array'`): 800 ms after the last ring, the rings fade and the dots slide into an array of `groups` rows by `size` columns, with the same sentence below. With reduced motion, the array replaces the rings at once.
- After the result: Spin for the next sum, or ↺ to replay the build. The answer box is locked until the next spin.
- **Reduced motion**: all rings (and the array, if set) appear at once.

## Layout

- Look follows the kids page: background `#FFF8E7`, ink `#1F2A44`, Andika. Buttons ≥ 64 px.
- At **800×1280** and **1280×800**: no page scroll; wheels at least 260 px across; 12 rings of 10 dots fit.
- At **390×844**: playable with no horizontal overflow; wheels may shrink to fit; the result area may scroll if needed.
- Room for the on-screen keyboard: in landscape, the sentence and answer box must stay visible above a keyboard covering the bottom ~45% of the screen.

## Test timing

The Hundred square hops made the kids run over 15 minutes. Export the timing constants (`SPIN_MS`, `STAGGER_MS`, `RING_MS`, `ARRAY_DELAY_MS`), and give the harness a way to shorten them for most UI checks (e.g. reading a scale factor the harness sets before mount). Keep at least one check that runs at real speed. If this needs a change to `shell.js` beyond the `GAMES` entry, ask first.

## Step 0 (stop if any check fails)

- Both repos on clean, current `main`. When this spec was written, site was `c2e1d11` and functions `bdd88a4`; the V60 PRs may have landed since, which is fine.
- Run the page, rules, kids and functions suites; record all four. Kids was **805** at `bdd88a4`.
- Hash `match.js`, `flashcards.js` and `hundred.js` on `main`.

## Tasks

1. **Site PR** (feature branch from `main`, not this spec branch): `games/groups.js`, `img/groups.svg`, credits, CSS, `GAMES` entry, `docs/CHANGELOG.md` line under Unreleased → Added.
2. **Kids harness PR** (functions repo):
   - **Pure logic, over many seeds**: `readSettings` keeps or defaults `answer`; `size` always in `tables`; `groups` in 1–12; no repeat of `prev`; fixed never flips; mixed flips sometimes and not always; a single-table setting still works; `readSettings` drops bad values, empty `tables` and unknown tables.
   - **`wheelAngle`**: for every segment of a 3-segment and a 12-segment wheel, the final angle puts that segment's centre under the pointer (within 1°), and adds the requested turns.
   - **UI**: tile shown last; "Spin to start" on open; controls locked while spinning; both wheels show the dealt numbers when stopped; sentence order follows `flipped`; Check disabled until a digit; Enter checks; right and wrong results; rings and running totals match `countOn`; `5 × 4` (flipped) still builds 4 groups of 5; array view when set; ↺ replays; panel settings persist and the last table can't be turned off; closing after a change spins anew; reduced motion shows results at once; `ctx.say` never called with sound on.
   - **Tens and ones**: no keyboard input in this mode; box shows `?` then the pieces' value; ten and one add, tapping a piece removes it; the tenth one exchanges for a ten (19 + one → 2 tens, 0 ones, the line shown, controls locked during it, instant with reduced motion); limits 12 tens and 9 ones; Check disabled until a piece; right and wrong results use the pieces' value; Make tens shows the right bars and ones and line for answers with and without ones (e.g. 20, 35, 120); it follows the array when both are set; controls locked after the result.
   - **Layout**: 12 groups of 10 fit with no scroll at 800×1280 and 1280×800; wheels ≥ 260 px there; no horizontal overflow at 390×844; menu still fits with five tiles at the existing phone sizes (adjust the four-tile rules if needed, tablet unchanged).
   - Other suite counts unchanged.

## Verify

- All four suites green; report the new kids count and run time against Step 0.
- `match.js`, `flashcards.js` and `hundred.js` byte-identical to `main`.
- `node --check` on every changed module.
- No names, addresses or school name in the site diff.

## Deploy (wait for me)

Merge the site PR, wait for Pages, and I'll try it on a Fire tablet. No rules deploy.

## Out of scope

Answering with hundreds pieces; division (sharing and grouping — planned for Spring Unit 6), objects other than dots, missing number (`4 × ☐ = 20`), sound, tables beyond 2/3/4/5/10, any change to the other games or Tricky Words.

## Acceptance checks

- [ ] Two wheels really spin and land exactly on the dealt numbers; reduced motion jumps.
- [ ] The child must type an answer before Check.
- [ ] Groups always show `groups` rings of `size` dots, with running totals, whichever way round the sentence is.
- [ ] Mixed order shows both `a × b` and `b × a`; fixed shows only groups × size.
- [ ] Array view appears only when set.
- [ ] Tens and ones mode: pieces build the answer with no keyboard; a tenth one always exchanges for a ten; Make tens shows the answer as bars and ones.
- [ ] Calm right/wrong results, no score.
- [ ] 12 groups of 10 fit at tablet sizes; playable at 390×844.
- [ ] No sound; other games unchanged.
