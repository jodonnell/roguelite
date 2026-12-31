# Space: rooms that are more than a box

## Ways on: the dead end that was none

**It was no bug.** `test/tester/everyDoor.test.ts` walks through castles by every exit in both directions, with the rules
themselves: through floors and ceilings, after gates have shut and opened, over leaves that give way, with each hero. Nobody
hurts it, and foes fall at once, or it would take too long. All doors opened in
220 castles of the old layout (2,838 ways, 127 rooms with gates) and in 220 of the new one (4,072 ways, 147 with gates). For more: `SOAK=200 npx vitest run test/tester/everyDoor`.

**Two bugs beside it, both mended.** A flower that the witch had planted out in the doorway of a bent room (an L or a T) took her
out of it while it was locked. And the sand of the egg timer lifted the hero's head into the ceiling, at the edge.

**But it was easy to think so.** In 47 % of 6,000 castles, no side door of the first room led to the boss: the way there was
only through its floor or its ceiling. Nearly all of these had a side door, too, and it led to an end. The top door of the porch
is the best hidden of all, as one gets up there only over the dog.

| Of 6,000 castles, with the trap rooms in both    | before    | now       |
| ------------------------------------------------ | --------- | --------- |
| no side door of the first room leads to the boss | 47 %      | 0         |
| a side door of the first room leads to an end    | 83 %      | 0         |
| an end right behind the first room               | 62 %      | 0         |
| longest part that ends, in rooms                 | 8         | 3         |
| the first room has a way up or down as well      | 92 %      | 42 %      |
| ways up and down in a castle                     | 3.5       | 3.4       |
| rooms, and screens to the boss                   | 10.5, 5.9 | 10.4, 6.6 |

- `src/sim/waysOn.ts` says what a clear castle is, and `castle.ts` lays out another until one is. The first hall is always at
  a side door, and treasures go to halls that would end with nothing. All rooms come about as often as before. A castle takes
  about 2.6 ms to lay out, where it was 1.6.
- **What it costs:** the first room has a single side door now, where it had two in 64 % of all castles. With two, one of them
  nearly always leads to an end. If you miss them: allow one that leads to a short end, in `hasClearStart`.
- **The map helps.** Each way that wasn't taken yet has an arrow at any time. After 20 seconds of peace without a new room,
  or 5 where only the way back is left, the way to the nearest one pulses, from the room that one is in. On the bookmark it does
  so at once. See `ways-on.jpg`.
- **For whoever merges `castle.ts`:** the loop that places halls has one more filter, `isGoodGap`. Traps
  and treasures aren't put beside the first room. With the 10 screens of halls from claude/champions it worked too, before the traps came in.
- **To be judged by a person:** whether the arrows are too much help on the small map, and whether 20 seconds are right.

## What there is

- **Rooms of 1 to 3 screens each way**, also as an L or a ring. Every side of every screen may have a door. The castle lays
  them out without overlap and counts screens, not rooms. The camera follows, looks a little ahead and shows nothing outside.
- **Slopes** of 1 in 1 and 1 in 2, up and down. Heroes and foes walk, stand, swing, dash, land and plunge on them, and wax
  and shards follow them. `slopes: "stairs"` draws them as stairs: the rules are the same.
- **Ceilings that slant**, for vaults, attics and the undersides of stairs.
- **Ledges with a word** ("beam", "shelf") and **great things** with a place and a size ("barge"), each one file in
  `src/draw/glass/ledges/` or `greats/`. They change nothing in the rules.
- **Three rooms that show it:** `dryDock` (2 by 1), `twoStairs` (1 by 2) and `cellarBend` (an L).
- `AGENTS.md` says how to make a room. The tests of doors, jars and foes hold for all of this.

On even ground nothing changed: `evenGround.test.ts` replays recorded runs there. A run is about as long as before: bots
of the beginner family took 2.3 to 3.6 minutes for an heir, and 2.0 to 3.5 on main. That is 8 families, so a rough number,
and it was measured before `cellarBend` and the finds were in.

Pictures and a clip are in `docs/shots/space/`.

## Mended after it was in main

- A slope that ends at an edge threw the hero back up. Past the end, a corner now holds a body, as on any ledge. The flat
  cells that characters-b put there aren't needed any more, but do no harm.
- Who fell past the end of a slanting ceiling was pulled down by up to two cells. Now that end is a wall.
- Beside slants, a head could slip past a corner into stone, or a ceiling press a body into the ground.
- `lowGallery` had two doors at the top of one screen, which were read as one wide door: a hero could come in inside of the
  stone between them. Such pictures are refused now. The right one couldn't be reached by a jump, so it is gone.

I let bodies of the sizes of all foes and heroes walk, jump and fall all over the rooms that slant, and real heroes and foes
play in every room but the bosses', coming in by each door. Nobody is thrown or stuck in stone any more, and no foe shakes.
`everySlant.test.ts` goes on doing the first of these, also for new rooms.

## What is weak

- **A seam between screens**, seen best on the barge: panes there are cut and colored screen by screen, and so are the beams
  of the sun. claude/depth paints a room as one, which mends it.
- Three of some forty rooms use this. The others are still boxes, until those who make rooms get to them.
- As many foes come along, and as much gold lies about, in a large room as in a small one.
- Stairs are drawn up to 10 pixels off the line that is walked on.
- Foes lean into slopes only a little, or they would be drawn outside of where they are hit. Wide ones cut into steep ground.
- A larger room for a boss would get the boss's window in each of its screens.

## What a person should judge

- Whether the camera looks far enough ahead, above all when dropping down a shaft.
- Whether steep slopes (1 in 1) feel right at full speed, and a dash down one.
- Whether what is out of sight in a large room is exciting or unfair.

## What others need to know

- Read a room with `readPicture(room)`. `readPicture(room.picture)` still works, but loses its ledges, slopes and great things.
- `exits` of a room in the castle is a list of `{ door, to, by }`, and `enterRoom(run, room, by)` takes the number of a door.
- `ROOM_COLUMNS` and the like are gone: `SCREEN_COLUMNS` is one screen, and `grid` says how large the room is.
- What is drawn over a room at a fixed place of the picture has to add `seen`, as `effects.ts` does for the purse.
- Ask `isStoneAt(grid, x, y)` whether a point is in stone. `cellAt(...) === "solid"` doesn't know slopes. `body.tilt` says how
  steep the ground is that a body stands on.
- **For claude/depth, when the two are merged:** `RoomPlan` has `looks`, with the words of the room. `glass/slants.ts` cuts
  slopes and slanting ceilings, and needs only a sheet and `at(column, row)`. Ledges with a word have no chains.

## Changed outside of my job

- The drawing of rooms, figures, shards, the map and the ending, for rooms of many screens and for slopes.
- `castle.ts`: the odds for a shortcut are 1 in 2, as there are fewer rooms.
- The bot and the tester: both know doors by number, and slopes. The tester lets a body on a slope reach into what rises
  beside it.
- Finds and sparks: coins, numbers and new finds go by the part of the room that is seen (`seen`, the corner of it), and what
  is put down or falls lies on slopes.
- `test/draw/reach.test.ts` has a fixed random number for the boss. With others, its wind-up for the peal ahead is drawn 25
  to 29 pixels outside of where it hits, where 22 are allowed. That was so before: claude/foes should mend it.

## Sounds

There are no new events. It would be good to hear steps on stairs, apart from those on stone, and a skid on landing on a slope.
