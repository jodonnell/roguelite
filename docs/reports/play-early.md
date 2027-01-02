# The first ten runs, played by a critic

The bot `player` played eight families of ten runs each, with all pages between the runs, before and after. I watched films of the
opening, the first boss, the first falls and the hen. The opening is the best part: windows show each move, and nothing has to be read.
One goes on because of "what can I buy now" and a new hero. One stops because the first boss looks out of reach and nothing new comes.

## Mended
| 79 runs of `player` in the same 8 families | before | now |
| --- | --- | --- |
| reached the first boss | 22 | 43 |
| went past it | 3 | 18 |
| families that went past it within ten runs | 2 of 8 | 7 of 8 |
| killed by the Vespergilt | 34 | 29 |
| minutes a run | 3.4 | 4.6 |

- **The Tollcrab has 1600 health instead of 2200, for everybody** (`tollcrab.ts`; measured below with half, until it was beaten once). The Bellguard needed about 300. In the first runs
  the Tollcrab still had 82 to 98 % left. Heroes who bought nothing win 44 % of these fights (`judge`), and won 15 %.
- **The Vespergilt lets whoever has under 300 gold go by**, and says so in large letters. ![First try, and now](../shots/play-early/hunter.jpg)
- **Each of the first ten castles has a kitchen that nobody has seen.** From the 6th on there often was none (`almanac.ts`).
- **"So close: the boss had 31% left"** now comes before "will try that again", which nearly always hid it. ![Before and now](../shots/play-early/close.jpg)
- No keys are explained in the middle of a boss fight, the Foxglove's card can be read, and the arrow is off the text at the way in.

## The five large ones, the most important first
1. **The Vespergilt still ends one run in three.** A hit takes about 38 of a first hero's 63 health, mostly as one walks into its room.
   I would have no hit of it take more than a third of all health until it was met three times, and let it wake only after a second.
2. **The Bellguard is everybody's first hero, and the slowest at bosses.** Without upgrades he won none of 6 fights, also with the easier boss,
   and took 73 seconds where the middle is 45. I would let the blow that he gives back hit three times as hard. Few fights: measure again.
3. **After the 6th run there is no new monster** until one is past the boss: seven live in the kitchens, and all have been met by then.
   I would bring one visitor from the next area into each castle from the 7th run on, alone in a room, rather than make more.
4. **More than half of the time there is nobody to fight** (55 %). `wickWalk` takes 18 seconds, 6 of them with foes; `giantTable` 33 and 15.
   I would open a short way out near the last foe of a large room. Part of it is the bot, which doesn't read the map as a person does.
5. **The first boss is always the Tollcrab until it is beaten**, often three times or more. I would let the Butlerfly take turns from the third on.

## Weak, and not done
- Eight families are few, and each change leads to other castles: the Vespergilt's share was between 24 and 37 % with the same rule.
- A smaller first fight for runs 2 to 6 was dropped: fewer got to the boss. `beginner` has hardly played the last version.
- "Before" is from the start of this job, so what was merged from `main` since then is in "now" as well.
- `judge ... spent=0` counts as if it wasn't given: use 1. Films of replays leave part of the walls unpainted.
- Tests put a boss up as beaten before (`atBoss`), at its usual strength. In `me.test.ts` the bot gets the 300 gold.
