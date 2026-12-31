# More champions

Five new ones, the weakest three mended, and all of them last longer and say something first.
Pictures and a clip: `docs/shots/champions-2/`.

## Those that there were

| Champion                      | Only larger?                         | Now                                                                                                             |
| ----------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Sir Hardback (biter)          | Yes: three lunges instead of one     | **Mended.** Lure it into a wall, and its teeth are stuck in that                                                |
| Old Cornerstone (buttress)    | Yes: three runs instead of one       | **Mended.** Each bang shakes a stone off the ceiling. It trips over what lies there                             |
| The Complete Works (omnibus)  | Yes: it leaps, only higher           | **Mended.** Its slam sends gusts both ways, and draws them in again. One that has hit nobody blows it wide open |
| Count Bottomless (sloshpot)   | Partly, but its ball goes back to it | Lasts longer                                                                                                    |
| Matron Hush (overdue)         | Middling: she comes from behind      | As it was                                                                                                       |
| Many Returns, Madam Carillon, | No. Each has an idea of its own      | Last longer                                                                                                     |
| Mother Gibbous, Aunt Drip,    |                                      |                                                                                                                 |
| Page One                      |                                      |                                                                                                                 |

## The new ones

| Champion                                | Its idea                                                                                                          | The answer                                                                      |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Left and Right** (lonesole)           | Two boots of one giant, tied together. One up, one down, and now and then a leap                                  | Hit the one that stands. Or dare the one that is up, twice: they trip           |
| **Duke Butterhands** (slipsmith)        | Slides through you, and makes off with your health in a jar, which he drinks                                      | Jump, and he ends in the wall. Or catch him and beat it out of him              |
| **Chancellor Shortcrust** (crumbailiff) | "Eat now. Pay later." Stand still at the cake and be healed, but his rolling pin is larger then. The cake is gone | Hit him, and the cake is yours at the end. Hit him while the pin is away, twice |
| **Lord Fathom** (tapewyrm)              | Hangs three measuring tapes through where you stood. Then all go red, and snap                                    | Cut them. All three, and he lies there for longer                               |
| **The Earl of Weeds** (dandelord)       | Floats out of reach and sows. His weeds turn red as they ripen                                                    | Mow them young: their fluff takes his hair. Without hair he falls               |

Each lifts its crown as you come in, says one line, and shows what it will leave: gold, a cake, something to wear.

## How long they last

Bots, in seconds, in a bare hall. Bots hit about twice as fast as I would think a person does, so I count on 1.5 to 2 times that.

| Champion              | Beginner | Decent  | Expert  |
| --------------------- | -------- | ------- | ------- |
| Left and Right        | 13       | 11      | 9       |
| Duke Butterhands      | 40       | 17      | 18      |
| Chancellor Shortcrust | 16       | 13      | 18      |
| Lord Fathom           | 16       | 9       | 7       |
| The Earl of Weeds     | 24       | 14      | 13      |
| The old ones          | 10 to 38 | 8 to 23 | 6 to 21 |

Before this job the old ones took such bots 3 to 7 seconds. Mother Gibbous isn't in the last row: the bots don't walk up to her in a bare
hall. In rooms of the castle she took them about 20 seconds.

## The ten weakest things, twice

First, played in rooms of real castles:

1. Quick blows held a champion still until it fell, and some never attacked. After the fourth blow it has had enough ("Enough!"), and does its trick at once.
2. Each blow made its rest longer. No more.
3. One opening was most of a fight. It takes 1.6 times as much then, not twice.
4. The Earl could be bald before he had sown. His hair sits tight until then.
5. His pips fell through ledges, so whoever stood on one was safe. They take root there now.
6. Under a low ceiling his pips went into that, and nothing came up.
7. The new ones hardly ever wore the crown: two Chancellors in 300 castles. Rare kinds are picked more often now.
8. The Duke fell in five seconds.
9. What they say covered the map.
10. Nothing new had a warning of its own to hear.

Then:

1. Whoever went to the other end of a hall was forgotten there. A champion that was hit comes after you.
2. Lord Fathom hung there for three seconds before he did anything.
3. "Enough!" was said when nothing followed.
4. The Earl's crying "my hair!" and a snapping tape were far louder than the rest.
5. Page One was still over in five seconds.
6. Aunt Drip can be bounced on all through her trick. She has more health, but that is **not solved**.
7. The Chancellor is flat for too long. Shorter.
8. Count Bottomless was too short.
9. Lord Fathom's whips take a lot from him: whoever cuts well is done in seven seconds. **Left so.**
10. The Duke's jar is half hidden behind him while he slides. It is plain to see once he runs. **Left so.**

## Still weak

- I can't hear. The sounds were measured only.
- Page One, Lord Fathom and Sir Hardback are short for whoever is good.
- The Chancellor and the Earl are still rare, as their kinds are in few rooms: about 9 each in 300 castles.
- In rooms with many ledges the Duke has little to slide on, and waits.

## What changed outside of the champions

- `hurt.ts` and `stepFoes.ts`: how blows stop a crowned foe. For all others it is as it was.
- `shots.ts`, `shotWays.ts`, `ownWays.ts`: stones, pips and weeds. `strike.ts`: tapes can be cut.
- `events.ts`: "hails" and "feat". `scripts/sounds/`: feats are in the book of sounds.

## To change in AGENTS.md

Add under "Adding to the game":

- **A champion:** `src/sim/champions/` and `src/draw/champions/`, and a line in `HARMFUL` of `tricks.test.ts` and `slopes.test.ts`.
  - It has a `greeting`, one short and funny line. What it leaves is shown before the fight, so give it `gold` that is worth it.
  - `trick` is one attack more (`strike`), something on top of the usual one (`extra`), or all that it does (`acts`). `minds` is asked in every step,
    `traits` says what else is different, `isTwo` makes two of it, `offers` a bargain.
  - Whoever finds the answer to the trick gets `dazeLord(run, foe, steps)`: it lies there, and takes more.
  - What is to be seen besides is a "feat" with a `what` of its own: `src/draw/effects/feats.ts` and `src/sound/feats.ts`.
    What it hangs up in the room is drawn in `src/draw/champions/realms/`.
  - Its warning is in `src/sound/foes/lords.ts` or `tricks.ts`. Kinds that are in few rooms need `chances`.
- After four blows in a row a champion isn't stopped any more until it has struck: `scorn.ts`.
