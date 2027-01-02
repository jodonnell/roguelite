# Hatboa, as the star of a film

Strips: [before](../shots/anim-hatboa/before.jpg) and [now](../shots/anim-hatboa/now.jpg). To film it: `npm run film hatboa-fight hatboa-jump`.

**What it does now:**
1. It lives in the top of three hatboxes, and its eyes look out from under the lid. Now and then it peeks out, or pats its bow with its tail.
2. It waddles on the edge of its lowest box, and the upper ones come after. It turns in the same way.
3. It notices you with a start: it ducks, its eyes go wide, its tail stands on end.
4. It shoots up as high as it gets, hat and all, to see who that was. Then it scowls.
5. For a blow straight out it draws its head far back behind its box, in a large S. For a blow up it lies down in a heap on its box, looking up.
6. It holds its breath there, its collar quivering. The last sign is always 10 steps before it springs: jaws and collar fly open, the hat tips back, with a knock and a squeak.
7. It springs in an arc, drawn out long, with barbs of its own down behind it. Only its head and neck hurt, and only then.
8. It falls over its rim, its chin bounces on the floor, and it lies there dazed and panting.
9. Twice it tries to lift its head, and can't.
10. It is reeled in again, up over the rim and under its lid.

**Numbers:**
- A third wider and 40% higher (144 by 300, was 108 by 214), and the body that can be hit with it. Health and damage are the same.
  The wind-up takes 70 steps (1.2 s), not 44.
- The `player` bot, 240 fights with one alone: loses 0.0% of its health (was 0.4%), and takes 5.7 s (was 6.3).
- The same bot, 160 times in the halls with one and all their other foes: 10.5% of its health lost (was 9.1%, and chance is
  worth 1.8), and it fell 5 times (was 1). The attic looked worst, so it got 126 more: 17% lost (was 18%), fell 3 times (was 4).
  So about as hard as before.
- How far its outline changes until it springs, in a frame that all of it fits in: 48%, was 24%. The usual motion sheet cuts
  its head off as it rears, and gave 15% for an early version (was 18%), so there **`told` has not doubled**. `alive`: 15%, was 6%.
- **Frame time is over the limit of 5% with five in a room:** 140 ms, was 120 (+17%), painted without a graphics card. With two
  it is 115, was 112 (+2%), but that measurement jumps about more than that. No room's picture has more than one.
  Most of it is the larger area. Fewer parts and one layer of light less took off about 10 ms. Not measured on a real card.
- Looked at in 12 rounds of strips and 4 films, also as small as on a far TV.

**Also changed, a line or so each:**
- `atticBeams`: its Hatboa stands two columns further left, as the larger one stood in a wall.
- `grounds/hatboa.ts` is gone: no more red marks on the floor. `comeApart.ts`, `pairs/hungHat.ts` and `film/scenes.ts` follow.
- The Hung Hat needs two rows more of air, so that pair will be rarer in low rooms. The hall of its tests is higher.
- It has no champion glass, so none had to fit.

**Not so good:**
- On a narrow ledge its chin lies in the air beside it, as high as the ledge.
- Nobody has played this by hand, or heard its sound: only its loudness was measured, and that is like that of the others.
