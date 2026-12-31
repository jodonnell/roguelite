# Sparks

All that flies, flashes and bursts is now cut from one painted sheet of leaded glass.
Pictures are in `docs/shots/sparks/`: `six.jpg` and `fight.mp4` show before (left) and after
(right), `bursts.jpg` the parts one by one, `numbers.jpg` and `numbers.mp4` the numbers.

## What there is

- **Behind and before.** Rings, light and most splinters lie behind the hero and the foes. Only
  what is short or small flies before them. Light never adds up, however many foes are hit.
- **A blow** cracks open where it lands, and is as large as the part of the health it takes. One
  that hits many is shared among them. One that fells adds a ring and the foe's own colors.
  The last one of a room has two rings and rays, and then its open doors light up.
- **Swings** leave a strip of panes, clearer towards the hilt. Dashes and plunges leave slivers,
  and a slam breaks the ground open just as far as it hurts.
- **Jars and chests** fall apart along their own lead. **Coins** spin, glint when they touch the
  floor and fly to the purse. The door behind the hero shuts with splinters in the boss's room.
- **Numbers** of quick blows on one foe add up: with each blow the number hops and grows. They look
  for a place where they cover neither the hero nor a warning. The smallest is half as large again
  as the old ones, and as bright.
- **Found weapons** burst in their own light. The pecks of the woodpecker, soup, the toll of the
  clapper and what is found or taken are drawn from the same sheet, so no blow makes a new font.
- **Comfort**, in `src/session/comfort.ts`: shaking full, less or none, and flashes full or fewer.
  It starts with the least if the computer asks for less motion.

How long a freeze lasts and how far the picture shakes is as it was.

## What it costs

Milliseconds of script in a frame, for effects and hero in a fight of six, drawing left out.
It was measured in a cloud machine without a graphics card, so the card's own work isn't in it.

|           | before | after |
| --------- | -----: | ----: |
| mean      |   2.26 |  0.12 |
| 90 of 100 |    2.8 |   0.2 |
| 99 of 100 |   12.9 |   0.8 |

## What is weak

- A foe that is hit is white for the whole freeze, so with four at once there is a white patch.
  That is drawn in `src/draw/foes/`, and doesn't listen to "fewer flashes" yet.
- The door of the boss's room has no moving picture: it is just shut, and splinters fly.
- The purse is a fixed place in `effects.ts` (`PURSE`), which has to follow if the page moves it.
- Numbers can lie over a foe for a moment, if many are hit at once.
- The end of the tollcrab's new fight has not been watched with these sparks. That of one of the pair
  in the organ loft has.
- If the hero is hurt in the same moment as a room's last blow, the two bursts overlap.

## What a person should judge

- Whether blows feel as strong as before, with less light in front of them.
- Whether added-up numbers say more than single ones.
- Whether the last blow of a room is too much by the tenth room.

## Outside of my job

- `heroes/figure.ts` throws no splinters any more: `effects.ts` does. Two tests of those splinters,
  and the parts about dashes and plunges in a third, went from `figure.test.ts`.
- `view.ts` has a layer behind the foes, `things/props.ts` says where a prop's panes are, and
  `glass/part.ts` tells when a picture is painted. `glass/rings.ts` is gone. `glass/shards.ts`
  stays, as the pages use it.
- `hero.ts` paints the light of swings ahead. `weapons/flying.ts` has one word less.
- `pages/page.ts` hands `comfort` to the pages.

## For the others

- **Controls:** no page shows the comfort setting yet, so a player can't change it. A row among the
  options is `hands.comfort.chooseNext("shake")` or `("flashes")`, with `comfort.choices` to show.
- **Weapons:** bursts and slivers take `bladeLight` from whatever is held. A new one needs nothing
  here, unless it pushes an event of its own.
- **Foes:** how they shatter is left alone. It goes well with the ring, but the flames of the
  candleback are brighter than all else that flies.
- **Sound:** nothing new is pushed as an event. Worth a voice later: a coin that reaches the purse
  (a tiny high ring, each a little higher), the boss's door (a heavy stone thud and a rattle of
  glass), and doors that light up (a soft chime, far away).

## The painted things

All that is held, thrown, broken and picked up is painted like the characters now, by `docs/art/standard.md`. Before is
on the left or above, after on the right or below: `weapons.jpg`, `shots.jpg`, `props-and-loot.jpg` and `trinkets.jpg`
in `docs/shots/sparks/`, and all of it in a fight in `painted-fight.jpg` (dark above, lit below).

- **Weapons:** the six that are found, the soup in the ladle and the heap that a weapon stands in. Their tips are where
  they were, and no test was changed.
- **Shots:** all of them, those of champions too. Only the ring of the knell and the tail of the star are as they were, as
  they are light without lead.
- **Props and loot:** jars, chest, strongbox, coins, cake and the pages that one stands on. Jars and chests are duller
  than before, so that they come last.
- **Trinkets and lecterns:** the seven things to throw back, what two of them leave behind, and the stand with its book.

**What I chose**

- What was red and doesn't hurt isn't red now: the handle of the ladle, the tiles of the steeple, the combs of both birds,
  the pink jar, the cherry (it is a plum) and the stitches of the pages.
- The squeal was two bolts side by side. Without the lines between their panes they were the sign of the SS, so it is one
  jagged crest now. It is as large as it was.
- The coin that flies to the purse is painted in `src/draw/sparks/sheet.ts`, so it was changed there to match.

**What is weak**

- The spells over the lecterns were to stay as they are. Beside the painted book they look flat now. So do the pictures of
  finds (`src/draw/finds/`) and of upgrades, which were not in the job.
- Painting takes two to three times as long as before, 10 to 100 ms for each picture. It still happens ahead and beside
  the game, not in a fight.
- Some foes are yellow and violet as the jars are. I never took one for the other, but I knew where they were.

**To be judged by a person:** whether the pretzel reads as a pretzel in a fast swing, and whether jars are now too dull to be
found in a dark corner.

**Changed outside of my job:** `src/draw/stands.ts` (the heap) and `src/draw/lecterns.ts` (the stand).
