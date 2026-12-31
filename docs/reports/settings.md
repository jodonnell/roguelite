# Settings

Pictures are in `docs/shots/settings/`: `page.jpg`, `red-blind.jpg` (a fight as somebody sees it who can't tell red: without
thorns above, with them below), `tollcrab.jpg` and `thorns.mp4`.

## What there is now

- **The page was there already**, from the job about controls, under the name "Options": sound, music, sounds, shaking,
  flashes, words, numbers, whole screen, rumble, keys. I built no second one. It is called "Settings" now, on the title, at
  the pause and at its top. Quit is where it was.
- **New: "Danger: Red / Red with thorns".** With thorns, whatever is about to hurt grows pale thorns, like the tips of the spikes on
  the floor. They are half out while it warns, and spring out when it hurts. So one rule holds: what has thorns hurts.
- It holds for foes, bosses, traps and all that flies or burns. The thorns stand on the edge of what the rules hit, also
  around a claw alone, and reach 22 pixels out. What sleeps, rests, is dazed or is the hero's own has none.
- **The page shows it at once:** a blot of ink flies beside the row, and its thorns spring out as one chooses.
- It is kept between visits. It changes nothing in the rules, and at first all is as it was.

## How to see it

- Title, "Settings", "Danger". Or in a run: pause, Enter.
- `npm run film thorns`: a mixed fight, the same without thorns, toasters, the great clock, the Tollcrab.

## The five weakest things, all mended

Thorns that were red, that crossed between flames, that lay behind the ink, that stood in the corners of a box around the
Tollcrab, and a page that only told of them.

## What is still weak

- Red ground where something will land, and the ways of the moon and the clock, are told by their lines and panes, not by thorns.
- A trap in its wind-up has thorns only where its moving part is by then. Some, such as the soup, have none until they strike.
- On a small shot the thorns hide much of what it is. One sees that it hurts, and less of what flies.
- The page has 13 rows, and is full. The next one needs a second page.
- The bookmark still has its two rows for sound, as it had: the same knobs, not others.
- Nobody who can't tell red has tried it. `red-blind.jpg` is worked out.

## Tests

`npm run check` isn't green on this VM: of 10,611 tests, 3 took longer than they may, all bots in fights (Hundredwight, Stenotaph,
`lords.test.ts`). A run before that had 3 as well, mostly others. `src/sim` is as in `main`. All else passes.

## For AGENTS.md

- "**What hurts** gets its thorns by itself, from `harmsOf` of a foe, `harms` of a trap and the box of a shot. `harms` of a trap
  is asked in the wind-up too, so it must be right there as well, or be empty." (`trap.ts` still says: only in a strike.)
- "**A setting** is a line in `COMFORT_CHOICES`, one in `OPTION_ROWS`, and its words in `src/draw/pages/options.ts`."
