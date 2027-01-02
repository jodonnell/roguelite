# The sounds of a fight
**Nobody has heard any of this.** I measured it: each sound by itself, and 21 fights of bots, once as `main` was and once as it is now. To listen,
`npm run sounds pages hits foes warnings` makes a page with a button for each sound. The music is as it was.

![Hits before, and now](../shots/sounds-felt/hits.jpg)

**What was weakest: hits.** One low thump lay over what each foe is made of, and a peck was as loud as the heaviest blow.

| | before | now |
| --- | --- | --- |
| How alike hits on two materials are, where 1 is the same | 0.86 | 0.72 |
| From a peck to the heaviest blow | 1 dB | 5 dB |
| How alike two foes are as they break | 0.90 | 0.78 |
| Warnings drowned in 21 fights, of 240 | 1 | 0 |
| The faintest tenth of warnings stands out by (mean of the fights) | 12.7 dB | 14.6 dB |
| The loudest moment of all, where 1 would clip | 0.80 | 0.80 |
| The loudest moment of a fight, on average | 0.58 | 0.60 |

- **A hit sounds like what the foe is made of, and as heavy as the blow is.** Eleven materials, and larger foes sound lower. The weight is the
  one that `oomph-in` shows, so eye and ear agree. I merged that branch. What does little is the same hit through a cushion, and no "donk".
- **Heavy blows:** the silence and the deep thump come with the first. Those within 0.9 seconds after it are softer, as an open lord rang 419 times.
- **An enemy's end:** what was the same for all is half as loud, and its own pieces are louder.
- **Feet:** each hero has steps of its own, about 20 dB softer than a hit. A landing is the louder the further the fall. New, so judge it first.
- **Coins:** a long row stayed on one high note. Now it runs down and up again, and gets softer.
- **Being hurt:** the same two falling notes lie under all nine cries.
- **Buying from a guest:** three coins are counted down, and a drawer shuts.
- **Many at once:** when one thing falls on four foes, two are heard, and a blow that hits many adds less.
  Before that, heavier hits had brought one such moment to 0.91.
- **Warnings:** all else goes down by 8 dB under them, and not 3. Those of common foes and traps are at most 4 dB apart, and were 6.

**Foes that have only the plain voice: none.** All have a warning, a strike and a hit of their own. But some were hard to tell apart. Four have a
new warning: the candleback beats its wings, the dandelord sings three notes, the hatboa squeaks, and the omnibus lets its pages run.
The nearest now are biter and rubric, and buttress and inglecrook (0.89 both).

**Left alone:** dashes, the light of a room that is won, and a purchase on the pages. They are neither shrill nor too loud.
**For an ear to judge:** whether steps tire after an hour (`FEET` in `heroes/steps.ts`), whether 8 dB under warnings is heard as pumping
(`LEFT_TO_WARN` in `output.ts`), and whether metal rings too long. Paper foes (biter, leaflet, omnibus) still break nearly alike.

**For whoever merges:** `oomph-in` and the trials that `main` took out clashed in five files. Nothing used `src/session/wild.ts` any more, so it is gone.
`npm run sounds hits` is new, and tells how alike hits are.
