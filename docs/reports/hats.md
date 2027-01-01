# A promise first, and the ringer who makes it

Three step forward, and each promises one thing. You choose what to do, and the ringer comes with it. Pictures and a clip:
`docs/shots/hats/`. Rules: `src/sim/promises/`, one file for each kind.

- **Fetch a hat.** It lies off the way, in the part where its owner fell. Touch it, and it is worn on top of one's own. The
  last one's gold and jars lie there too.
- **Settle a score.** What felled somebody is there for sure, with the hat on, as a champion where it can be one.
- **Bring home gold:** a bit more than is usual lately, and alive.
- **Be the first** in a part where nobody has been. Once all are open, it is to quiet the bell.
- **Pay:** a third of what a usual run brings home, or half for a lord or a new part. It is at home at once, so no fall and no
  hunter takes it. Breaking a promise costs nothing.
- **To be seen:** the promise at the bottom left, the hat on the map once its room is next to one you know, and on the hooks a
  shadow for each hat that is out there, and a ribbon on each that was fetched.
- **The lucky one** has no hat if the promise is about the last one's hat or its score. Otherwise it runs about as before.
- **One press more** only if the promise is about a later part that is open: then the way leads to the gate, at its door.

## Weighed, with bots, in about 75 runs each: gold that got home in a run, with the pay
- Beginner: 345 without promises, 468 with them. One game of 14,000 does that: without it, promises bring 13% less.
- Decent: 633 without, 801 with them. Then I cut the pay by a third. By reckoning it is about 760 now, but I didn't measure that.
- Chance moves this more than promises do: weigh it again when the other branches are in. I took nothing from elsewhere.
- Kept: 125 of 136 hats, 22 of 32 scores, 16 of 34 sums of gold, and 0 of 28 "be the first".
- The hunter got the beginner in 21 of 75 runs without promises, and in 29 and 28 with them. I don't know if that is chance.

## Shared files that I changed
In `src/sim/`: `state`, `run`, `legacy`, `loot`, `heirs`, `remembered`, `newcomers`, `events`, `stepFoes`, `foes/foe`. In `src/draw/`: `view`,
`hud`, `hud/map`, `hud/purse`, `entrance/`, `pages/heirs` (laid out anew), `pages/summary`. And `session/game`, the bot and the grind.

## Nobody has felt it yet, and I doubt
- whether a hat is worth the detour to a person, and whether "be the first" is too much for a beginner, as no bot managed it;
- whether a small foe, such as the Biter, can be read under its hat: it hides most of it.

## You decide
1. Should the hat lie in the very room where its owner fell? That is the truer story, but may be far or behind shut gates.
2. Should one who falls with the hat on lose it again? Now it is safe as soon as it is touched.

## For AGENTS.md
- "**A promise:** `src/sim/promises/`, with words and picture in `src/draw/promises/`. It comes from what the player lived through."
- "`VOWS=hat npm run balance grind` has each bot promise that, and `none` has nobody promise."
