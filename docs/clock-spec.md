# Spec: Clock on the kids page

**Status:** ready to build · **Repos:** `RobFirth.github.io` (game, `static/kids/`), then `firth-family-functions` (kids harness checks in `tests/`) · **Rules change:** none · **New data:** none (one new `localStorage` settings slot)

## Privacy rule (read first)

`RobFirth.github.io` is public. No children's names, email addresses or school name in code, test fixtures, committed screenshots, commit messages, PRs or issues.

## Why

In Year 2, children learn to tell the time to five minutes, including quarter past and quarter to. 12-hour and 24-hour clocks follow in Year 3. A child can often *write* 3:40 before they can reliably *say* it: "three forty" reads straight off the digits, but "twenty to four" puts the minutes first, counts what is left, and names an hour that isn't written. This is a clock to explore: drag the hands, **say the time first**, then tap to see and hear it three ways.

Same calm style as Hundred square and Groups: **no score, no timer, nothing saved except settings**. Tablet first, and properly usable on a phone.

## Decisions (agreed)

- **One activity, "Clock"**, new self-contained module `games/clock.js`. Last tile on the menu.
- **Explore first, no questions.** Q&A comes later on the same clock.
- **Both hands drag** and stay geared together.
- **The child picks the step herself**: ¼ hour, 5 minutes or 1 minute, always on the page.
- **24-hour is on by default** (a deliberate push into Year 3); a grown-up can turn it off.
- **Three cards**: in words, 12-hour, 24-hour. Covered until tapped; a tap shows **and reads aloud** that one.
- **Cog at the bottom**, not top right as in the other games. It holds the three settings. Same 2 s hold.
- **Touch feedback** while dragging, where the device supports it.
- **Prototype**: Rob has approved a clickable prototype (private link in his project notes). It shows the intended look and behaviour; where it and this spec differ, the spec wins.
- No other game module changes. Nothing is copied to Tricky Words.

## Module

`games/clock.js` exports the default game `{ id: 'clock', title: 'Clock', icon, mount(container, ctx) → cleanup }`, plus pure helpers for the harness. `t` is whole minutes since midnight, 0–1439.

- `readSettings(saved)` → settings with bad or missing values replaced by defaults.
- `describe(t)` → everything shown or said about a time (see Wording).
- `snapTo(t, snap)` → nearest multiple of `snap`, wrapped into 0–1439.
- `stepFrom(t, snap, dir)` → the next multiple of `snap` after (`dir` 1) or before (`dir` −1) `t`, wrapped.
- `dragBy(raw, fromAngle, toAngle, hand)` → new unsnapped minutes after a turn. The turn is the shortest way round (−180° to 180°); the minute hand gives 1 minute per 6°, the hour hand 2 minutes per 1°.
- `handAngles(t)` → `{ minute, hour }` in degrees clockwise from 12.
- `pickTime(snap, prev, rng = Math.random)` → a random multiple of `snap` in the day, never `prev` (choose from the list minus `prev`; never loop to retry).

Icon `img/clock.svg` (simple drawn SVG), credited in `img/CREDITS.md`. Styles in `kids.css`, prefixed `.clock-`. One import and one `GAMES` entry in `shell.js`.

## Settings

Saved with `ctx.settings.save` as `games.clock = { snap, cover, labels, h24 }`.

| Setting | Values | Default | Where |
|---|---|---|---|
| `snap` | `15` · `5` · `1` | `5` | On the page |
| `cover` | Cover answers on/off | on | Cog |
| `labels` | Clock labels on/off | on | Cog |
| `h24` | 24-hour on/off | on | Cog |

- The time itself is not saved. The clock opens at 3:40 pm, moved to the nearest step if the saved snap is ¼ hour (3:45 pm).
- **Cog**: bottom right. Press and hold for 2 s with the filling ring, as elsewhere. A short tap does nothing except show "Hold the cog for 2 seconds." The panel has the three toggles (each ≥ 64 px) and Done. Changing a setting keeps the time and covers the cards again.

## The clock

Drawn in SVG.

- **Face**: numbers 1–12, 60 minute marks with every fifth heavier. The right half is tinted pale yellow ("past"), the left half pale purple ("to").
- **Rim arc**: at 1–30 minutes, a yellow arc runs from 12 round to the minute hand (minutes gone). At 31–59, a purple arc runs from the minute hand on to 12 (minutes **left**). Nothing at o'clock. This is the main aid for "to", so it stays on whatever the settings.
- **Clock labels**, outside the rim: o'clock, 5 past, 10 past, quarter past, 20 past, 25 past, half past, 25 to, 20 to, quarter to, 10 to, 5 to. With labels off, only the words "past" and "to" show, inside each half.
- **24-hour ring**: small 13–23 inside the numbers, with 00 at the top. Hidden when `h24` is off.
- **Hands**: minute teal (`--teal-dk`), long, with a knob at the rim; hour red (`--coral-dk`), short and thick, with a knob at its tip. The same two colours mark minutes and hour in all three cards.
- The hour hand always sits at its true place between numbers (3:40 is two thirds of the way from 3 to 4).

### Dragging

- Pointer events with capture; `touch-action: none` on the clock only.
- Pressing near a hand picks it up. Where the hands overlap, the inner part of the face takes the hour hand and the outer part the minute hand. Pressing away from both does nothing.
- The hand turns by how far the finger turns, so it never jumps to the finger. The total is kept unsnapped and the clock shows `snapTo(total, snap)`.
- Passing 12 with the minute hand moves the hour on or back. Passing midday or midnight changes am/pm by itself.
- Every new time covers the cards again (when `cover` is on).

### Touch feedback

- While dragging only: `navigator.vibrate(9)` each time the shown time changes, or `navigator.vibrate(26)` instead when the hour changes. Export these as `TICK_MS` and `HOUR_TICK_MS`.
- These are 75% of the first version tried, set by Rob on his own phone. Don't change them.
- Wrapped in try/catch and silent where missing (iPhones and most tablets). Nothing may depend on it. No setting for it. Independent of Sound.

### Buttons

- **Snap switch** (¼ hour · 5 minutes · 1 minute): changing it moves the clock to the nearest step. On narrow screens the labels may shorten to "5 min" and "1 min".
- **◀ Back** and **On ▶**: one step, using `stepFrom`.
- **Surprise me**: a random time at the current step, cards covered.
- **am · morning / pm · after midday**: moves the time by 12 hours.
- **Day strip** above am/pm: midnight to midnight, dark to light to dark, with a marker at the time. Display only.
- **Keyboard**: the clock is focusable (`role="slider"`); arrow keys step it. Its `aria-valuetext` must not give the answer while the cards are covered.

## Cards

- **Covered**: the card's title and "Say it, then tap".
- **Tap**: that card uncovers and is read aloud. Tapping it again reads it again. The others stay covered.
- `cover` off: all three always show; a tap just reads.
- **Sound**: use `ctx.say`, only on a tap, never by itself. With Sound off or no voice (`ctx.canSpeak()` false), don't call it and hide the speaker icon; the cards still uncover. Speech is unreliable on Fire tablets, so nothing depends on it.

| Card | Shows (3:40 pm) | Small line | Reads |
|---|---|---|---|
| In words | twenty to four | 20 more minutes until 4:00 | twenty to four in the afternoon |
| 12-hour | 3:40 pm | "three forty" | three forty, P M |
| 24-hour | 15:40 | "fifteen forty" · 3 + 12 = 15 | fifteen forty |

## Wording

British English. `describe(t)` follows these rules.

**In words**
- 0 minutes: "four o'clock". 1–30: "… past" this hour. 31–59: "… to" the **next** hour, counting the minutes left.
- 15 is "quarter", 30 is "half". Other multiples of 5 are the number alone ("twenty to four"). Anything else adds "minutes" ("twenty-three minutes to four"), or "minute" for one.
- Small line: "5 minutes after 3:00", or "20 more minutes until 4:00" ("1 more minute"). At o'clock it is the part of the day.
- Part of the day, read after the words: before 1 am "at night", to midday "in the morning", to 6 pm "in the afternoon", to 9 pm "in the evening", then "at night". It follows the time itself, so 11:45 is "quarter to twelve in the morning".
- Exactly 00:00 and 12:00 use "midnight" and "midday" instead.

**12-hour**: the hour then the minutes; under ten minutes is "oh five"; o'clock at 0 minutes. Read with "A M" or "P M" after a pause.

**24-hour**: always two digits each side. Hours under ten are "oh three"; 00 is "zero zero", or "zero hundred" on the hour; on the hour is "fifteen hundred"; under ten minutes is "oh five". Helper after the dot: from 13 up, `3 + 12 = 15`; at 12, "12 stays 12"; at 00, "a new day starts at 00"; otherwise "same hour as am".

Keep the 24-hour words in one small function, as they may change to match what is taught in class.

| `t` | In words, as read | 12-hour, as shown small | 24-hour | 24-hour words |
|---|---|---|---|---|
| 0 | twelve o'clock, midnight | twelve o'clock | 00:00 | zero hundred |
| 5 | five past twelve at night | twelve oh five | 00:05 | zero zero oh five |
| 60 | one o'clock in the morning | one o'clock | 01:00 | oh one hundred |
| 185 | five past three in the morning | three oh five | 03:05 | oh three oh five |
| 237 | three minutes to four in the morning | three fifty-seven | 03:57 | oh three fifty-seven |
| 390 | half past six in the morning | six thirty | 06:30 | oh six thirty |
| 391 | twenty-nine minutes to seven in the morning | six thirty-one | 06:31 | oh six thirty-one |
| 719 | one minute to twelve in the morning | eleven fifty-nine | 11:59 | eleven fifty-nine |
| 720 | twelve o'clock, midday | twelve o'clock | 12:00 | twelve hundred |
| 725 | five past twelve in the afternoon | twelve oh five | 12:05 | twelve oh five |
| 940 | twenty to four in the afternoon | three forty | 15:40 | fifteen forty |
| 1185 | quarter to eight in the evening | seven forty-five | 19:45 | nineteen forty-five |
| 1425 | quarter to twelve at night | eleven forty-five | 23:45 | twenty-three forty-five |

## Layout

- Look follows the kids page: background `#FFF8E7`, ink `#1F2A44`, Andika, touch targets ≥ 64 px. Leave the top left free for Home (72 px).
- **Landscape**: clock, snap switch and step buttons on the left; cards, day strip, am/pm and cog on the right.
- **Portrait**: snap switch beside Home, then the clock, step buttons, the three cards, day strip, then am/pm and the cog sharing the bottom row.
- **No page scroll** at 600×1024, 1024×600, 800×1280, 1280×800 and 390×844. The prototype does scroll in portrait, so the cards must be shorter here (about 64–72 px, with the small line beside or tucked under the time). Give the spare height to the clock: at least 360 px across at 600×1024 and 280 px at 390×844.
- If space is still short, drop the day strip first. Never shrink touch targets.
- Nothing may move when a card uncovers, including the longest words: "twenty-nine minutes to twelve".
- At 320×568 and on phones on their side it may scroll, but with no sideways overflow.
- **Menu**: seven tiles must still fit without scrolling at the sizes the suite tests (four rows of two on narrow phones, one row of seven on short landscape screens). Tablet menus unchanged unless they overflow.
- **Reduced motion**: there is no animation to remove apart from the cog's ring, which follows the existing pattern.

## Step 0 (stop if any check fails)

- Both repos on clean, current `main`. When this spec was written, site was `553bb33` and functions `f55da93`.
- Run the page, rules, kids and functions suites; record all four. Kids was **1073** at `f55da93`.
- Hash every file in `static/kids/games/` and `static/kids/data/` on `main`.

## Tasks

1. **Site PR** (feature branch from `main`, not this spec branch): `games/clock.js`, `img/clock.svg`, credits, CSS, `GAMES` entry, `docs/CHANGELOG.md` line under Unreleased → Added.
2. **Kids harness PR** (functions repo):
   - **Pure logic**: every row of the wording table; over all 1440 minutes, `describe` never gives "undefined", uses "to" only for 31–59 and names the next hour there (12 → one, 23:xx → twelve); `snapTo` and `stepFrom` wrap at both ends of the day; `stepFrom` from an off-step time lands on the next step, not one past it; `dragBy` across 12 both ways for each hand; `pickTime` stays on the step and never repeats; `readSettings` drops bad values.
   - **UI**: tile shown last; dragging the minute hand past 12 moves the hour; dragging the hour hand 60° moves two hours; crossing midday changes am/pm, the strip and the 24-hour card; pressing away from the hands does nothing; each snap; Back, On, Surprise me, am/pm and arrow keys; cards covered on open and after every new time; a tap uncovers and reads only its own card, with the exact words; the rim arc's side and length at 0, 20, 30, 40 minutes; each setting, and that they persist; a short tap on the cog doesn't open the panel and a 2 s hold does.
   - **Sound**: `ctx.say` only on a card tap; never with Sound off or no voice, and the cards still uncover.
   - **Touch feedback**: with `navigator.vibrate` stubbed, one 9 per step and one 26 (not both) when the hour changes, none for buttons; with it missing or throwing, dragging still works.
   - **Layout**: the sizes above, card heights unchanged when uncovered, and the seven-tile menu.
   - Prefer waiting for a state over fixed sleeps, and shorten the hold for all but one hold check, so the run time barely grows.
   - Other suite counts unchanged.

## Verify

- All four suites green; report the new kids count and run time against Step 0.
- Every other game and data file byte-identical to `main`.
- `node --check` on every changed module.
- No names, addresses or school name in the site diff.

## Deploy (wait for me)

Merge the site PR, wait for Pages, and I'll try it on my phone (touch feedback) and a Fire tablet (dragging, speech, upright fit). No rules deploy.

## Out of scope

Questions ("make twenty to four", "what time is this?"), durations and "one hour later", seconds, Roman numerals, the current time, a setting for touch feedback, any change to other games or Tricky Words.

## Acceptance checks

- [ ] Either hand drags smoothly, the other follows, and passing 12 moves the hour on.
- [ ] The child can switch between ¼ hour, 5 minutes and 1 minute without a grown-up.
- [ ] "To" times show the minutes left and name the next hour.
- [ ] Cards stay covered until tapped, then show and read the right words.
- [ ] 24-hour is on by default and matches am/pm.
- [ ] The cog is at the bottom and needs a 2 s hold.
- [ ] Android phones tick at each step and buzz a little longer on the hour; other devices work the same without it.
- [ ] No page scroll at the listed sizes, upright or on its side.
- [ ] Other games unchanged.
