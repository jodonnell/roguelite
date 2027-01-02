# The champions, looked at once more

Each of the 15 was filmed, and fought by the bot `player`, nine fights each, alone in a room. Ten
were changed, and nothing guards itself: every blow counts. Against these ten the bot wins 79 of 92 fights (86 %), before 72 of 96 (75 %).

| champion              | what is new                                                                               | won, before → now | seconds   | health left |
| --------------------- | ----------------------------------------------------------------------------------------- | ----------------- | --------- | ----------- |
| Lord Fathom           | a tape from wall to wall, and he hauls himself along it; any blow snaps it                 | 2/9 → 8/9         | 18 → 10   | 9 → 59 %    |
| Mother Gibbous        | every swing sheds stars and wears her out                                                  | 3/9 → 8/9         | 20 → 14   | 20 → 48 %   |
| Duke Butterhands      | slides right through the room, and can't stop; no theft, jar or flight                     | 5/9 → 7/9         | 19 → 13   | 34 → 46 %   |
| The Earl of Weeds     | throws his hair in three rows, each wider; then he is bald and falls                       | 6/9 → 7/9         | 25 → 13   | 57 → 52 %   |
| Chancellor Shortcrust | no "eat now, pay later"; two blows, and his own pin rolls him flat                         | 7/9 → 8/9         | 8 → 8     | 43 → 45 %   |
| Nanny Drip            | four drops, one by one, each where you were: keep walking                                  | 16/17 → 14/15     | 8 → 8     | 57 → 63 %   |
| Old Cornerstone       | rears and comes down three times; stones fall ever farther ahead                           | 7/7 → 7/8         | 6 → 8     | 81 → 68 %   |
| Madam Carillon        | a much larger bell that follows, and drops three times                                     | 9/9 → 7/7         | 24 → 15   | 80 → 84 %   |
| Matron Hush           | out of breath after her sweep; doesn't steal                                               | 9/9 → 7/9         | 19 → 12   | 76 → 41 %   |
| Sir Hardback          | less health, longer aim, as his kind is twice as large now                                 | 8/9 → 6/8         | 19 → 12   | 46 → 34 %   |

Left and Right, The Complete Works, Page One, Count Bottomless and Many Returns were good, and fight as they did. Nanny
Drip was measured with 18 fights.

Before above, now below: Lord Fathom, the Earl, Nanny Drip.

![Lord Fathom](../shots/champions-3/fathom.jpg)
![The Earl of Weeds](../shots/champions-3/earl.jpg)
![Nanny Drip](../shots/champions-3/drip.jpg)

- **The floor is free again** half a second after each trick. Weeds, rubble and the fire of the drops are gone from the game,
  and a test holds every champion to it.
- **Size:** many were drawn smaller than where they could be hit, Lord Fathom even smaller than a common Tapewyrm. Now they are
  drawn larger, and the box has room for the crown.
- **Wind-ups:** Lord Fathom now bunches up with his mouth wide open; the others had a pose of their own already. They are still
  red: `tells: true` isn't in main yet. Once it is, it can be set for each of them.
- **Still hard:** Sir Hardback and Matron Hush take 25 to 30 health with a hit, like their new kinds. Nine fights are few: a
  fight or two either way is chance.
- **Outside of this job:** a third of the hits with Mother Gibbous come from spikes in the rooms where moons hang.
- `npm run film champion-<kind>` films any of them; `fairSeconds.ts` has their new lengths.
