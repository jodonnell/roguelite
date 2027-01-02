# No lord falls to who only stands there and swings

Each hero fought each of the 11 lords by itself, 12 times at two strengths, and only walked up and struck. **Before, 13 pairs of a hero and a lord were won in at least half of the fights at the strength of the Debug page, and 8 at a player's. Now the most is 2 of 12.** Whoever moves and dodges wins about as often as before: the differences are within chance, and largest for the Doorward.

"Debug" is the family that the Debug page gives in each part. "Player" is what a player had who won like this: the Bellguard has 146 health and 12.6 damage, and the others as much more than their own as he has.

Wins of 12 before → now. All heroes and lords that aren't here won nothing, before and now.

| Hero | Debug | Player |
| --- | --- | --- |
| War Horse | Long Table, Waking Room and Last Will 12 → 0, Long Roofs 12 → 1, Record Hall 10 → 0, Under the Bed 10 → 2, Organ Loft and Weigh House 6 → 0, Bell Chamber 2 → 0 | Long Table and Waking Room 12 → 0, Long Roofs 8 → 0, Bell Chamber 6 → 1, Organ Loft 5 → 1, Last Will and Under the Bed 3 → 0, Weigh House 1 → 0 |
| Angler | Long Roofs 12 → 0, Organ Loft 11 → 0, Waking Room 5 → 0, Drying Loft 2 → 0 | Organ Loft 12 → 0, Waking Room 9 → 0, Bell Chamber 6 → 0, Long Table and Long Roofs 1 → 0 |
| Doorward | Record Hall and Last Will 12 → 0, Bell Chamber and Under the Bed 5 → 0, Weigh House 1 → 0 | Bell Chamber 9 → 0, Organ Loft and Record Hall 2 → 0 |
| Beekeeper | Drying Loft 12 → 0 | none |
| Bellguard | Under the Bed 0 → 1 | Bell Chamber 1 → 0 |
| Grandmother | none | Organ Loft 1 → 1 |

## Why, and what holds now

- **War Horse:** a mistake. Whom it had ridden down couldn't hurt it for a moment, and each kick began that moment again. Now it ends.
- **Angler:** each swing of the oar scooped up a new shield. Now **a catch shields only once it has landed on the boat** (a fifth of a second).
- **Doorward:** the door kept his back also while he swung it. Now **while he swings the door, it isn't on his back.**
- **Beekeeper:** with nine bees there was nearly always a wall. Now **bees need a second to settle before they block**, not half of one. Those that carry her stay settled. The comb around her shows it, as before.
- **Huffkin and Dame Treble:** the strongest blows knocked them over from right at their feet. Now that needs some room, as all else does.
- **Bridegone:** blows made him crack in the middle of his bow. Now **he ends what he has begun**, and bows again at once to whom he has hit, if they stay. Each bow has its full wind-up:

![Before above, now below: the second bow](../shots/stand-heavy/bows.jpg)

## Whoever moves

The `player` bot, same fights before → now: all heroes in the Drying Loft, Long Roofs and Organ Loft **115 → 113 of 135**. War Horse 46 → 47 of 66, Beekeeper 34 → 33 of 36, Angler 54 → 51 of 54. That is within chance, but the Angler was hardly ever hurt and now loses more health in a fight (0.18 → 0.42 of a life). To make up for it, the Angler takes a quarter less from each hit, and the Doorward a hair less (0.86 of it, not 0.88). The Doorward is the one to watch: **99 → 91 of 112** in eight halls, mostly lost in the Weigh House. That may still be chance (about 1 in 9). The Bellguard and his numbers are untouched.

## The test, and what is left

`standing.test.ts` judges each hero by itself: two fights at each strength, and ten more only for who won one. More than 3 of 12 fails. On the old rules 13 of its 22 judgements fail. It takes 15 s, and was 8 s. On the Long Roofs the War Horse loses narrowly at Debug strength: it won 4 of 32 in another round. Left alone: the Bridegone's whirl passes over whoever stands close to him.
