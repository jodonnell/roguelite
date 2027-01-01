# Won rooms are quick, and the lucky one

![Three hats, and the purse that bursts after a fall](../shots/lucky-one/three-hats.jpg)

**To see it:** `npm run film lucky-one` (seed 15, or `docs/shots/lucky-one/chase.mp4`), `heaps-lucky`, `heaps-lord`, `heaps-hunter`, `heaps-boots`, `footed-purse`, `haste-warhorse`.

- **Won rooms are quick.** There the hero runs 45% faster on the ground (the gallop 15%), and stops that at once if there is
  anything to fight. Jumps, dashes and falls are as ever.
- **The lucky one.** Whoever felled the last heir wears its hat in the next castle, and has half of its gold. It gasps, runs as its
  kind does, shouts from the next room, and fights once it is out of breath. Beaten, it drops the gold and three cakes, and the hat
  hangs at the hero's hip for the rest of the run. If it wins again, it wears two hats, then three. After spikes or a trap, the nearest foe claims the deed. Nobody claims a lord's.
- **No gold is gone after a fall.** A quarter gets home, half is with the lucky one, a quarter in the hunter's hoard. Without a lucky
  one the hunter gets three quarters, and all if it felled the heir. What nobody won back by the end of the next run is the hunter's too, and then that lucky one is gone. The page shows a purse that bursts into heaps.
- **The Purse with Feet** follows the Deep Purse: 5 points more get home with each of five levels, out of the lucky one's half. It costs 600, and each level half as much again.

## What was measured, with bots

| Families of ten heirs             | Longest row who brought nothing: before, now | Feathers of heir 10: before, now | The critic's before |
| --------------------------------- | -------------------------------------------- | -------------------------------- | ------------------- |
| beginners who look for the basket | 8, **0 or 1** (8 families each)              | 6.1, **13.0**                    | 7 and 4.9           |
| decent, who never take it         | 9, **0 or 1** (4 and 6 families)             | 2.0, **11.3**                    | 9 and 2.5           |

- "Now" has main's pay for clearing rooms as well. Without that it was 1 and 12.6, and 1 and 12.2: so the split is what does it.
- **With and without the lucky one,** the same 40 heirs: 332 and 282 gold got home, 57% and 62% fell. At first 75% fell with it. So the
  hunter now waits during a chase, and there is cake. A chase takes 22 seconds in the middle (11 to 65), and the fight 4.
- **Feather prices can stay.** The Purse with Feet pays for itself after some 25 falls with purses of 500, and after 6 with 2,000. For 21 heirs, the same gold in health and damage brought as much, and wins fights too.

## What changes the gold at a fall

- **No quirk, bargain or other feather keeps gold at a fall,** so there was nothing to join. Great-Aunt and the great window have one get up again, and nothing is shared out. Hole in the Pocket and Uncle's Savings spill gold before a fall, and that stays in the castle. The carp's deposit is safe. The first heir has 200 in its boots. Blueprints are lost.
- **The hunter's bell** hangs only while it wears the hat of somebody it felled, and it learns only by those.

## What is weak

- **The hoard grows large:** 800 to 2,000 by heir 10 for beginners, 1,400 to 6,600 for others. In 4 of 14 families somebody won it, up to 3,900 at once. That may be too much: a smaller share for the hunter would mend it.
- A third of the bots never beat their lucky one, and in the tall flue it confuses them. Nobody has listened to the sounds. Three hats on a small foe are tiny on the page.
- `claude/boss-memory` clashes in `summary.ts` and three more files. Keep its words: my `stack` there makes room for them.

## For AGENTS.md

- Under "A foe": "It can be the lucky one. If its head isn't at the top of its body, say where in `src/draw/lucky/pose.ts`."
- Under "A stat": "What becomes of gold at a fall is in `src/sim/heaps.ts`, and only `footedPurse` changes it."
