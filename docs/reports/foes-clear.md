# Foes that one doesn't lose

It went on from here in [foes-clear-2.md](foes-clear-2.md).

**The idea: in a fight, whoever fights has an edge of light.** Each foe has a pale violet one, the hero a wider one of cream.
Nothing else in the castle has it. As a foe winds up its edge turns red, and the edges go when the room is won. No rule has changed.

![Before, a and b, at the same step of six fights](../shots/foes-clear/moments.jpg)

[fight.mp4](../shots/foes-clear/fight.mp4): 20 seconds, before and now. [closer.jpg](../shots/foes-clear/closer.jpg): two larger.

- **`/?debug&foes=b` is how it is now:** the edges. I took it as fewer foes are lost, and the rooms keep their colors.
- **`/?debug&foes=a`**: no edges. Walls, floors and furniture hold back light and color until the room is won. A dark foe stays dark.
- **`/?debug&foes=off`**: as it was. In a and b nobody is dimmed for being out of breath. The setting "danger" does a and b at once.

**Why they got lost**, in 25 fights of five heroes in all five parts:

1. The game itself dimmed a foe that is out of breath, just when one should hit it: 70% of those were lost. Worst of all sockdolager,
   moonbob, rubric and battledore.
2. As dark and as colored as the wall: biter, circumspect, overdue, dandelord, skylurk (by color).
3. Too much around it: jars, chests, lamps and books are as bright as foes. Leaflet, candleback, omnibus, buttress, crumbailiff.
4. Small as well: biter and leaflet. Our sparks cover only 2 to 3% of a foe. Nearly nobody attacks from out of the picture
   (7 of 2649 looks), so there is no mark at its edge.

**The numbers** of `npm run clear`, on the same 4430 looks. "Lost" is a foe that differs less from what is around it than that differs
in itself. "Rivals" is how much of the picture is as striking as the foe.

|     | lost | lost, out of breath | lost, winding up | hero lost | rivals | a frame, 11 foes  |
| --- | ---- | ------------------- | ---------------- | --------- | ------ | ----------------- |
| off | 27%  | 70%                 | 18%              | 40%       | 7.3%   | 173 ms, 119 draws |
| a   | 22%  | 54%                 | 15%              | 31%       | 5.6%   | 173 ms, 119 draws |
| b   | 19%  | 48%                 | 16%              | 28%       | 5.3%   | 174 ms, 119 draws |

Frames are timed without a graphics card, so only the difference counts. Not tried: a real TV, which decides in the end.
By light and color alone a red wind-up is no clearer than a foe at rest (both 16% lost): its red and its "!" must do that.

**Still the worst, lost in b:** rubric 65%, battledore 56%, sockdolager 47%, moonbob 41%, overdue 31%; the rooms tornDays 31%,
dollsHouse 25%, cellarBend 24%, chimneyRow 23%, dryDock 22%. The first two were seen only 17 and 16 times.
**For AGENTS.md:** "After a change to foes, walls or furniture, `npm run clear` tells who gets lost", and "The pale violet edge
means a foe, cream the hero: use neither for anything else". The colors are in `docs/art/standard.md` already.
`claude/runaway-lord` clashes in `src/draw/foes/figure.ts`. Keep this branch's lines: its `restingLight` isn't needed in b.
