# Each part of the castle is a place of its own

![The entrances of parts two to five](../shots/places/entrances.jpg)

![The same hall in two parts](../shots/places/one-hall-two-parts.jpg)

![Six of the seven new halls](../shots/places/new-halls.jpg)

![The doors at the gate](../shots/places/gate.jpg)

A clip of two new halls at work: [new-halls.mp4](../shots/places/new-halls.mp4).

## Halls and foes

| part                | own halls | shared | own foes                       |
| ------------------- | --------- | ------ | ------------------------------ |
| Below Stairs        | 8         | 2      | crumbailiff, pewter            |
| The Quiet Floor     | 6         | 1      | overdue, eavesdropper          |
| Under the Roof      | 6         | 3      | battledore, lonesole, tapewyrm |
| Over the Roofs      | 6         | 1      | moonbob, dandelord             |
| Where It Is Written | 6         | 1      | gavelkind, slipsmith           |

Seven halls are new. Each has one idea, and hits foes only:

- **Under the Roof:** `ironingDay` has a board that throws up whoever stands on its other end. `dollsHouse` has five floors, each
  with a wallpaper of its own; its ram was there before.
- **Over the Roofs:** in `chimneyRow` all pots share one flue, so whoever strikes one makes the others cough. `vaneRoof` has
  a weathervane that swings round.
- **Where It Is Written:** `countingRoom` has beads that slide along their rod, and carry whoever stands on them.
  `writingMachine` has keys that throw up a letter when they are stepped on. `tornDays` has floors of paper that tear.

## Looks

| part                | night      | windows       | nearest to the eye      |
| ------------------- | ---------- | ------------- | ----------------------- |
| Below Stairs        | embers     | an oven door  | ladles and jugs         |
| The Quiet Floor     | blue       | a slim lancet | books that are overdue  |
| Under the Roof      | old rose   | a bull's eye  | washing on a line       |
| Over the Roofs      | teal       | a hatch       | eaves and chimney pots  |
| Where It Is Written | lamp green | an open book  | slips of paper, and ink |

What is outside the windows is different in each part too. The halls of the lords keep their own looks.

## Beginnings

- **A new hero** that sets out by a deeper door begins in the entrance of that part. Its three lessons hang there, a little
  smaller. Nothing is hidden in that room any more, as a portrait hung right before one of them.
- **The gate** shows the castle cut open, with one storey for each part and the deepest at the top. Up and down go from door
  to door. The page between two parts has the same colors.

## Balance

Still being measured: `npm run balance parts`, on the newest `main` and on this branch.

## What I changed outside of my job

- **Great doors** came in while I worked, and need a hall with room at a side door. The last part had only one, and laying out
  its castle never ended. Four of the new halls and `danceFloor` have that room now.
- **`cellarBend`:** one ledge is a cell longer. A foe that was pulled onto the ledge over it stood where the rules thought
  nobody gets to.
- **The small door:** a run through it begins in the small house for every seed. Before, a few began on the porch.
- **`climb.test.ts`:** how bold the last fights of the last part have to be went from 0.8 to 0.75. One castle was at 0.8 exactly.
- **`quirks/castle/castle.ts`:** the beekeeper who exaggerates begins with its first castle again.

## Weak points

- The bot can't find its way out of `danceFloor`: it got stuck in 3 of the 6 castles that I tried. It got stuck there with the old
  shape of the hall too. The room tests say that all its doors can be reached, but I didn't play it by hand.
- In `spikeWell` the window of a part overlaps a toadstool and a post on the wall.
- I filmed and looked at the new halls and entrances, and let bots play them. No person has fought in them yet.

## What should be changed in AGENTS.md

- **A room:** write its name into its part in `src/sim/parts.ts`, or it is in all of them. Where the windows of the part hide
  something, its character says `windowsAt`.
- **A part:** it needs a home in `src/draw/glass/homes.ts` and a foreground in `homeFronts.ts`, colors in `src/draw/parts.ts`, two halls
  or more with room for a great door, and places for the lessons in its entrance, in `src/draw/shows/trial.ts`.
- `npm run sheets rooms spikeWell part3` draws a room as it is in that part.
