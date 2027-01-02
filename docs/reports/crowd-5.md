# The monsters of Where It Is Written, side by side

[The six best pictures now](../shots/crowd-5/best.jpg), [before](../shots/crowd-5/before.jpg) and
[now](../shots/crowd-5/now.jpg), and [as small as on a far TV](../shots/crowd-5/far.jpg): before above, now below.
"Before" is this evening's larger monsters without these mends. Films: `npm run film five-crowd-`, 16 real fights.

**The ten things found** (the `player` bot, 101 rooms of 21 castles)
1. Large ones stood in each other, up to six in one place. _Mended._
2. Letters stood inside the Slipsmith and the Rubric, and heaped up in one spot. _Mended._
3. The hammer hung inside those who stand on the floor. It hangs over their heads now. _Mended._
4. It wound up with its head out of the top of the picture, or its handle in the stone. It sinks a bit first. _Mended._
5. The Circumspect swung at a hero a floor below, whom it can't reach. _Mended._
6. The light on the floor added up to a white smear under a crowd. They share one light now. _Mended._
7. Company filled the rooms with large ones. Past two a screen, letters come along instead. _Mended._
8. A hammer hung right over the floor door of `pendulumLoft`, and of `pageWell`. None does now, in 4,204 entries. In
   `writingMachine` and `guardedHoard` one was moved aside from below where one lands. _Mended._
9. The pages of a raised Omnibus go into the stone or out of the picture near a wall or a low ceiling. _Left._
10. The Omnibus does nearly half of all the harm that is done here. _Left, for whoever balances._

**The one new rule:** large monsters make room for each other. Whoever is about to attack stays, the others step aside,
and nobody gets ready while standing in one who attacks. It is in `elbowRoom.ts`; taking turns is as it was.

|                                                 | Before | Now |
| ----------------------------------------------- | -----: | --: |
| Large ones who wind up more than half in another|     73 |  15 |
| Two who wind up in one place, letters included  |    121 |  45 |
| Wind-ups mostly out of the picture              |     38 |  21 |
| Health lost in a room                           |   22.5 | 20.5 (±3) |

**How hard it is:** on 7c88690fe the bot lost 41 health a room (±5, 79 rooms) and was hit 1.6 times, now 20 and 0.7. So
the area is **about half as hard as it was, not the same**. That came with the longer wind-ups of the new animations;
these mends change it by less than chance. I tried shorter waits to make up for it: no clear change, so I left them out.

**Left, or not checked**
- Letters still overlap by their tails when they wind up in a row, as in a word.
- Nobody has listened. Measured, no two wind-ups of this area are among the 24 pairs that sound most alike.
- A player's hands haven't tried it, and the browser tests were not run.
- Shared files: one line each in `stepFoes.ts` and `foe.ts`, company in `company.ts` (the floor doors hold for all areas),
  light in `draw/foes.ts`. `film/page.ts` waits now until all glass is painted: some films showed blank monsters.
