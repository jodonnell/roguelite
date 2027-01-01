# Below Stairs, for the young heirs

Only bots have played this: **nobody has felt any of it**. Pictures and a clip: `docs/shots/part-1/`.

## What is different
- **A slope instead of a wall.** The castle of heir 3 was as full as any later one. Now it fills up by about one foe for every other heir. Two foes that act as one come from heir 4 on (was 7), halls with waves from heir 7 on (was 4).
- **The Crumbailiff bowls a Sloshpot at you.** Red arrows on the floor warn. Jump it, or strike it back: the ink hits the pie.
- **The Candleback spills its candle** on the side the blow came from, if it falls before it charged. Not for the first heir.
- **Number Ninety:** spikes only under the stools, so who falls between them lands safely.
- **The Wedding Was Off:** a Candleback that charges over the fuse lights it, and the fireworks burn foes. The Sloshpot spits from a crate.
- **Half Each:** the Buttress stands by the stone that the saw cuts off, and no longer near the door.
- **Supper for One was a wall:** all 4 first heirs that fell, and all 7 third heirs, fell there. One of the two Candlebacks under the table is gone.
- **Small secrets** in five halls, see the end. Exits and floors to drop through were already easy to tell on the pictures, so they are as they were.

## Numbers
Who comes to the lord, going on and not turning home (`way heirs=7`, 16 families), before and now:
heir 1: 75, 63%. 2: 50, 56. 3: 44, 81. 4: 56, 88. 5: 44, 81. 6: 63, 81. 7: 81, 75. **Heirs 4 to 7 together: 61, 81%.**
- **How sure:** one heir may be off by 24 points, heirs 4 to 7 together by 12. So they have it easier; for heir 1 it may be chance. Bots do better than you: none of your heirs 4 to 7 got there. Measured before the last move of the Sloshpot at the wedding.
- `deep part=1`: 67% of young ones came to the lord, as before. 2 of 18 beat it, before 5: chance, or what `main` changed meanwhile. Strong ones came there 15 times of 18, before 18.
- Weakest foes were the Candleback and the Crumbailiff. Felled before they did anything: 60 to 28%, and 28 to 20%. In all halls 49 to 40%. Halls won: 95 to 98%.

## What is weak
- **Who only runs gets through more often:** 87% of heirs 2 to 6, before 74%, with about 60% of their health. Seven followers instead of five at the next hall that shuts changed nothing (tried, and left out). Next I would try a hall that shuts earlier on the way.
- **Supper for One is still the hardest hall** (0.67 healths, 10 fights). The Buttress still mostly falls before it strikes (57%).
- **Left undone:** the four trap rooms are as they were, and there are no new rooms.
- The bots don't use the secrets on purpose, so nobody knows whether one comes upon them. Nobody has listened to the new sounds.

## Changes to what others share
`company.ts`, `siege.ts`, `run.ts`, `almanac.ts` (how full castles are, what comes with which heir), the lists of furniture and pairs, `src/draw/pairs.ts`, `src/sound/`, `scripts/film/scenes.ts`, `scripts/sounds/`. Toothy Passage is in part 3 too, and so is its watch. One bug of the doorward: he came out inside a wall if his door was flying through it. Nine older tests know of all this now.

## For AGENTS.md
- **Two foes that act as one:** `src/sim/pairs/`, `src/draw/pairs.ts`, `src/sound/foes/tricks.ts`. Both moods are idle again before `breaks` is called.
- **Something that hangs and answers a blow:** `src/sim/furniture/answers.ts`.

## Solutions
- Number Ninety: strike the bell, and the toad licks up whoever waits nearest, however far off.
- The Wedding Was Off: strike the wedding bells, and the fireworks go off. The first time there is cake. Half Each: the third blow brings the ham down. It is a cake.
- Toothy Passage: strike the pocket watch, and all foes in sight stand still for about two seconds.
- The Sunken Kitchen: strike all three pans within two and a half seconds. The cauldron pours, and the first time there is gold.
