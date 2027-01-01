# Below Stairs, for the young heirs

Only bots have played this: **nobody has felt any of it**. Pictures and a clip: `docs/shots/part-1/`.

## What is different
- **A slope instead of a wall.** The castle of heir 3 was as full as any later one. Now it fills up by about one foe for every other heir.
- **Foes work together earlier.** Two that act as one come from heir 4 on (was 7), and halls with waves from heir 7 on (was 4).
- **The Crumbailiff bowls a Sloshpot at you.** Red arrows on the floor warn. Jump it, or strike it back: the ink hits the pie.
- **The Candleback spills its candle** if it falls before it charged, where the blow came from. Not for the first heir.
- **Number Ninety:** spikes only under the stools, so who falls between them lands safely.
- **The Wedding Was Off:** a Candleback that charges over the fuse lights it, and the fireworks burn foes. The Sloshpot spits from the ledge above.
- **Half Each:** the Buttress stands under the stone that the saw cuts off, and no longer near the door.
- **Supper for One was a wall:** all 4 first heirs that fell, and all 7 third heirs, fell there. One of the two Candlebacks under the table is gone.
- **Five things that hang in halls answer a blow.** They are small secrets, see the end.

## Weakest before
Rooms: Number Ninety, The Wedding Was Off, Supper for One; Half Each was mended too, as you died there. Foes: the Candleback (60% fell
without having struck) and the Crumbailiff (struck 0.05 times per foe).

## Numbers
How many come to the lord if they go on and don't turn home (16 families, a bot that plays decently):

| heir   | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 2 and 3 | 4 to 7 |
| ------ | --- | --- | --- | --- | --- | --- | --- | ------- | ------ |
| before | 75% | 50% | 44% | 56% | 44% | 63% | 81% | 47%     | 61%    |
| now    | 63% | 56% | 81% | 88% | 81% | 81% | 75% | 69%     | 81%    |

**How sure:** one heir alone may be off by 24 points, heirs 4 to 7 together by about 12. So heirs 2 to 7 have it easier, and the first is as before
within what chance does. These bots do better than you: of your heirs 4 to 7, none got there.

## Changes to what others share
`company.ts`, `siege.ts`, `run.ts`, `almanac.ts` (how full castles are, and what comes with which heir), `furniture/index.ts`, `pairs/index.ts`,
`src/draw/pairs.ts`, `src/sound/levels.ts`, `src/sound/foes/tricks.ts`, `scripts/film/scenes.ts`, `scripts/sounds/`. In what the doorward does, one bug: he came out inside a wall
if his door was just flying through it. Seven older tests now know of the spilled candle and the slower castles. Toothy Passage is in part 3 too, so its watch is there as well.

## What is weak
- **Who only runs gets through more often:** 87% of heirs 2 to 6 came to the lord, before 74%, with about 60% of their health.
- The bots don't use the secrets on purpose, so nobody knows whether one comes upon them.
- Nobody has listened to the new sounds.

## For AGENTS.md
- **Two foes that act as one:** `src/sim/pairs/`, drawn in `src/draw/pairs.ts`, heard in `src/sound/foes/tricks.ts`. Both moods are idle again before `breaks` is called.
- **Something that hangs and answers a blow:** `src/sim/furniture/answers.ts`.

## Solutions
- Number Ninety: strike the bell on the desk, and the toad licks up whoever waits nearest, however far off.
- The Wedding Was Off: strike the wedding bells, and the fireworks go off. The first time there is cake.
- Half Each: the third blow brings the ham down. It is a cake.
- Toothy Passage: strike the pocket watch, and all foes in sight stand still for about two seconds.
- The Sunken Kitchen: strike all three pans within two and a half seconds. The cauldron pours, and the first time there is gold.
