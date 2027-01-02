# The Butlerfly, as the star of a film

Strips: [before](../shots/anim-butlerfly/before.jpg) and [now](../shots/anim-butlerfly/now.jpg). To film all nine attacks in a
row: `npm run film butlerfly-does-all`.

**What he does now**

1. He struts: knees high, chest out, nose up, and his tower sways after him. His feet stay where he sets them.
2. In between he sets his bow right, strokes his moustache or looks down his nose, and he turns round with his wings after him.
3. Each attack begins with a start: eyes wide, brows up, feelers back. Then he scowls.
4. Each has an outline of its own: a sprinter in his blocks with the dome, a pitcher with a long flag of linen, a discus
   thrower with his tray, heels in the floor at the cloth, as tall as he gets with the dome over you.
5. Before he soars he folds his wings around himself and coils up into a chrysalis, which springs open.
6. The last sign is always 14 steps before a blow: both feelers up, their lamps lit, wings wide, and a small service bell.
7. He lets go at once, with a smear of linen or silver for 4 steps, goes too far, and finds his feet again.
8. When he has missed he pants, hands on his knees and his moustache hanging, and then sets his bow right.
9. Under his own tower he sits dazed on his wings, feels for what is on his head, and it is a plate.
10. At the end he sits there just like that, and has his own supper.

**Numbers**

- He is a sixth larger, and the body that can be hit with him. Health, damage and gold are the same. Wind-ups take 10 to 18
  steps longer, and last 0.87 to 1.23 s.
- The `player` bot, 6 seeds with each hero: wins 80% (was 75%), by 54 s (was 57). It is hit less by the napkin (1.1 times a
  fight, was 1.5) and from above (1.0, was 1.3).
- Motion: alive 66% (was 6%). Told 66% in the mean of his nine attacks (was 38%): **not quite double**, and least before he
  soars, 47% (was 56%), as he makes himself small there instead of wide.
- **Frame time is over the limit of 5% with several of him.** Four in one room: 8.0 ms, was 6.7 (+18%), without a graphics
  card. There is only ever one, and that is within what I can measure: 9.1, 8.3 and 6.3 ms before, 8.6, 8.4 and 6.9 now.
  His scripts were trimmed after that, and not timed again in the whole game.
- Looked at in about eleven rounds: strips of all he does, 12 scenes filmed in his room, and as small as on a far TV.

**Also changed**

- `figure.ts` has one new word, `isSeldom`: no time is spent on a part while it has no size. Nobody else uses it yet.
- `tray.ts` is gone: his tower is a part of him now. So is the orange ring around the cloth that he grips.
- His blows hurt from the step on in which they are seen to arrive. He has no champion glass, so none had to fit.

**Seen outside of this job, and left**

- What he throws still has the red edge and the red rings on the floor that all shots have (`danger/warnings.ts`).
- The task named `boss-butlerfly.md`, which isn't on any branch. I read `butler-fight.md` and `stand-butler.md` instead.
