# Pages

Every page around the castle is now stained glass, painted by the same painter as its rooms. Pictures are in
`docs/shots/pages/`. The heroes in them are those of this branch: `claude/bellguard` brings the others in glass.

## What is there

| Page             | What it is                                                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Title**        | A great window of a castle in pieces, that dawns from its middle. "Game Name" stands where the name will be. Any key, button or click begins.               |
| **Heirs**        | Three lancets. The chosen one lights up from the hero outwards. A hero with a long weapon is made to fit.                                                   |
| **Upgrades**     | The tail of a great hen: each upgrade is a feather with its picture, in a ring with a piece for each level. It lights up more with each one, and stays lit. |
| **End of a run** | Whoever it was stands in a lancet with how it went. A light flies to the next empty pane of the family's window and lights it. Those who won have a star.   |
| **Bookmark**     | The pause: the heir, the keys that this heir has, and two rows of panes for the volume.                                                                     |
| **In a run**     | Panes of health, gold, fireflies, a map and the lord's bar. More health means more panes. Red edges and a beating bar warn below 30%.                       |

- Prices are gold when they can be paid, and dim when not. An upgrade that is complete has a star.
- There is room for 30 upgrades. An upgrade is still one file and one line, and `feather` in it says where in the tail it
  sits. Until it gets a picture in `src/draw/upgrades/`, a plain stone stands in for it.
- The family's window shows up to 32 heirs. When it is full, its oldest row moves out, and a line says how many there were.
- Keys are drawn as keys, or as a gamepad's buttons if that was used last. In a run they are shown only in the family's
  first, and each only until it was used. Dash and fireflies are shown when an heir has them, once each time the game is
  opened.
- Letters are Grenze SemiBold, under the SIL Open Font License. The license is next to it in `assets/fonts/`, and ships.
- Pages fade into each other in 0.3 seconds. A press counts again 0.2 seconds after a page has come, and on the last page
  after 0.7. Until its glass is painted, a page is seen
  in flat, dark colors.

## How it was tried

- All of `npm run check` and all seven browser tests pass. One of these is new: a mouse alone leads into the castle.
- With scripts, I went from the title into a run and its pause with a mouse alone and with a made-up gamepad alone, and with
  the mouse also to the end of a run and back. Nobody has held a real gamepad.
- I tried 30 upgrades with 22 made-up ones, families of 1, 12, 20, 40 and 44, and a window of 1024 by 768.
- I merged this with `claude/foes`, `claude/sound` and `claude/bellguard` in a copy that I threw away. The heroes in glass
  fit on the title, in the lancets and in the family's window.

## The five weakest things, twice

1. First: quills crossed the pictures of inner feathers once there were many upgrades; the title and the family's window
   heard no clicks; no gold was drawn as a 0 on top of its coin; the family's window had no heading; the keys on the
   bookmark stood in uneven columns, and the corners of its frame didn't meet.
2. Then: pages were empty until their glass was painted, the title too; the light at a new pane lit empty ones next to it;
   the bookmark popped up; the bars around the picture had a color of their own; the health bar had no frame until painted.

All of these are fixed.

## Who felled the heir, and the names of rooms

After the first playtest (`docs/reports/playtest.md` on `claude/critic`, findings 5 and 10):

- The last page says in one line who or what felled the heir, with its picture. Each foe, champion and piece of furniture that
  hurts has a line of its own, and so have spikes. The family's window keeps a round mark of it on each pane; winners keep
  their star. A new foe without a line in `src/draw/pages/felledLines.ts` gets a plain one.
- The rules remember it in `src/sim/feller.ts`. A shot belongs to the foe that stood nearest to it when it was thrown, so where
  two of a kind that throw stand close together, the wrong one can be blamed.
- While there are foes, the name of a room is small in the lower right corner, and goes at the first blow, given or taken. Once
  the room is won, its name and tale are written large, as a reward. Rooms without foes have them at once.
- In a room of waves the large name waits until "The hoard is yours!" has gone. Champions and bosses keep their bars to
  themselves: the corner is clear of both.
- Weak: a hero who leaves within a second of the last blow doesn't see the large name until it comes back.

Pictures: `docs/shots/pages/room-names.jpg` and `docs/shots/pages/family.jpg`.

## What is weak

- I only saw it drawn by software, at a few frames a second. How it moves, and how fast it is, has to be judged on a real
  screen.
- On this branch the bellguard is missing, or there in parts, until its glass is painted. That took the better part of a
  minute here, and should be a few seconds at 60 frames. `claude/bellguard` shows plain shapes until then.
- Of the 30 feathers, 22 are still closed. The tail will only be at its best with more upgrades.
- The map lies over the room without anything behind it, and is busiest where a lamp hangs there.
- The pages have no sounds of their own beyond those that were there.

## What I changed outside my job

- **Rules:** `src/sim/legacy.ts` keeps the family: each heir with gold, rooms and whether it won. In `src/sim/upgrades/`,
  `page` became `feather`.
- **Session:** `game.ts` begins with a title and can be told what a mouse chose. `buttons.ts` can be pressed from a click, and
  knows whether keys or a gamepad were used last. `volume.ts` can be set at once. `feathers.ts` is new.
- **The glass:** the light in the air moved from `alight.ts` to `air.ts`, and `paint.ts` and `filter.ts` were opened a little,
  so that pages can use them. Rooms should look as before.
- **Shared drawing:** `view.ts`, `stage.ts` (the font, the size and the color of the bars), `style.css`, `index.html` (an icon
  and the font's license), `main.ts`.
- **Removed:** Open Sans, which nothing uses any more.
- **`AGENTS.md`:** the line on adding an upgrade.
- **Tests:** those that began on the page of heirs now go past the title first.

## A second look at all pages

- **From a death into the next fight** took six to nine presses and long waits. Now a press goes on from a fall once 50 steps of
  it were seen, the summary takes presses sooner. Played in a browser by a script that presses at once, it took 171 steps: about 3
  seconds at full speed. Nobody has timed a person at it yet.
  A key that is still held on the way in does nothing there until it is pressed again.
- **The summary** says large what the family can light next, with a bar for how near that is. It says so if little was left of the
  lord, or if nobody had come as far. A win has a line of its own, where there was a hole.
  The window of the family has three rows instead of four, to make room for that.
- **The title** has its menu on dark glass, larger, with the chosen one in gold. It lay on the bright path before.
- **Pause:** all keys are told in one size. **Chronicle:** its keys are in the middle, below the window.
- **All that can fell an heir** by now has its words and its picture: foes, champions, furniture, traps, candles and spikes.
- **Names of rooms** were looked at in a fight (small), in a room that was won (large) and while somebody talks (none).
- Upgrades, wardrobe, keep, cards, options, keys, gate, endings and the castle of the day were looked at. The page of heirs was left to `claude/play-9`.

Still weak: the great name of a room lies behind its
ledges, and can be hard to read there. The second line of a pair on the summary gets smaller when both are long.

## What the art director found weak

- **Gate:** candles that can be lit are brighter, and so is the glass behind them. Only those that the family can't light yet are
  shadows. After a first win that is all but three.
- **Chronicle:** what isn't done is a drawing in one color, bright enough to be read. What is done has its colors.
- **Title:** the ways on stand in a row on the sill of the window, so that the castle and its gate are whole. Left and right lead
  along it, and up and down still do.
- **Pause:** how to play this heir. The key, the name and the way of its attack, dash, knack and found spell, in full, and what
  its hero is about. `src/draw/pages/howTo.ts` takes all of it from the files of the heroes, weapons, spells and sets, so it says
  whatever `claude/play-9` makes of them. What all heroes can do is one line below.

What there is to wear, find, cast and light, and where it is explained:

| Thing        | Told as it is met              | Told again at the pause | What was mended                                                |
| ------------ | ------------------------------ | ----------------------- | -------------------------------------------------------------- |
| Weapon       | Where it stands                | Yes                     | The pause only said "Attack"                                   |
| Spell        | On its book                    | Yes                     | Nothing                                                        |
| Find         | On its card                    | Yes                     | Nothing                                                        |
| Set          | On the card that wakes it      | Yes                     | The pause gave its name, but not what it does                  |
| Knack        | At the top, until it is used   | Yes                     | The pause broke off at the first comma                         |
| Dash         | At the top, until it is used   | Yes                     | Told once for all heroes, though each has another. Now to each |
| Candle       | At the gate, and on a day      | No                      | "No candles lit" stood beside "All as it was"                  |
| Auntie's lot | She says it, and then her page | No                      | Her page said the same two lines as she does                   |

Stands and books said "Up: take it", whichever key was set. They show the key now.

Still weak: the pieces of a set have a line of their own (`blurb` in `src/sim/gear/sets/`) that is shown nowhere. The pause doesn't
say which candles burn. With more than five finds and sets, the oldest finds are told by name alone.

## From one run to the next

After findings 5, 9, 18 and 19 of the last playtest:

- **Three pages** lie between two runs: what happened, who goes next, and the hen. From her it goes right into the castle. Two
  more come only now and then: what to keep, if there is a choice, and a part of the end of the story, three times in all.
- **Wardrobe and gate** are two small doors over the way in, once the family knows of them. Up leads there from the way in, and
  back leads home to the hen. A door glows and has a star while there is something behind it that the family hasn't
  seen: a piece, enough to make one, or a candle. `src/sim/news.ts` knows what, and the save remembers it.
- The spell key doesn't lead straight in any more, as nothing is left to skip.
- **The chronicle** opens from the title only, which has the same star. A secret deed that was just done is shown openly.
- **What to keep:** after a pick the ring goes on to the next piece. The page is left out if no more is worth keeping than there
  is room for. What is no better than the family's own is melted, as before.
- **The opening** shows the five who are there from the start, and it is the bellguard who goes.

Pictures: `docs/shots/pages/doors-at-the-hen.jpg` and `docs/shots/pages/opening.jpg`.

Still weak: if the page of what to keep is left out, only the star at the wardrobe tells that something was kept. The title shows
all heroes, also those who join the family later.

## For whoever merges

- `claude/tree` clashes with the doors in `game.ts`, `upgrades.ts`, its plate and `game.test.ts`. Take its page, and add:
  `cutHenDoors(on)` in the plate; `createHenDoors` with its `view`, `draw` and `lights`, and `tellDoor`, in the page; and
  in `game.ts` what `nextDoor` says before its own `nextFeather`, with "go" in the place of a door. Its hint "Straight in" stood
  where the doors are, and goes.
- What hurts the hero is told to `hurtHero` as a knack needs it, and `fellerBy` in `src/sim/feller.ts` makes of that who
  felled it. Furniture says `{ piece: piece.kind }`.
