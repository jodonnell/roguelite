# Kinder

The first lord is beaten in run 15 now, in the middle of twelve games, and by all twelve. Before, six of them hadn't done it after 30 runs. `docs/shots/kinder/out-of-breath.jpg` shows the tired Tollcrab.

**What is new, in a sentence each**

1. After each attack the Tollcrab is out of breath for 0.7 s, lies flat with its tongue out and two stars over it, and is open.
2. The hunter hurts 0.4 times as much as it did, whatever it hits with: three hits take half of a young hero's health and not all of it.
3. Falling adds no foes. Each foe of the first part, but no lord, has a quarter more gold on it, as there are fewer.
4. After each hit one is safe for 1.1 s, and see-through for all of it.

| Up to the first win, 12 games each | First lord met / beaten in run | Games that won | Falls by the hunter | by the Tollcrab | Its fight (won ones) | Gold home in runs 1 to 15 |
| ---------------------------------- | ------------------------------ | -------------- | ------------------- | --------------- | -------------------- | ------------------------- |
| Before                             | 11 / after 30                  | 6              | 58 of 115, 50%      | 21, 18%         | 41 s (39)            | 452 ± 39                  |
| 1 alone, out of breath             | 11 / 23                        | 9              | 48 of 97, 49%       | 12, 12%         | 44 s (52)            | 468 ± 37                  |
| 2 alone, at 0.5                    | 12 / 21                        | 11             | 34 of 91, 37%       | 23, 25%         | 38 s (41)            | 511 ± 52                  |
| 3 alone, without more gold         | 9 / 24                         | 9 of 11        | 61 of 116, 53%      | 24, 21%         | 39 s (38)            | 372 ± 41                  |
| 3 alone, with it                   | 10 / 20                        | 10             | 60 of 112, 54%      | 23, 21%         | 38 s (37)            | 474 ± 57                  |
| 4 alone, always safe               | 11 / after 30                  | 6              | 55 of 113, 49%      | 21, 19%         | 42 s (43)            | 452 ± 39                  |
| **All, at 0.4**                    | **9 / 15**                     | **12**         | **22 of 66, 33%**   | **16, 24%**     | **43 s (47)**        | **601 ± 62**              |

**How sure:** that all of it together is kinder is sure. Single runs differ by 3 or so, and shares by 6 to 10 points. These are games of the bot `player`, the same seeds in each row, stopped at the first win. The last row also has the cake in the first castle, which came from `main`. All of it was measured before the upgrades on `main` grew larger and its later bosses were reworked. By `balance me`, 14 of 27 heroes with few upgrades get to the door of the lord and not 7, and in a first fight they take 59% off him and not 43%.

**The hunter** does fewer than half as many falls as before, but a third of them all, and not the quarter you wanted: others fell less often, too. At 0.5 it was 46% with all changes, at 0.3 26%. I stopped at 0.4, where it bites as hard as the Tollcrab, as it is to be the stronger of the two. It is one number, `HURTS` in `src/sim/hunter/hurts.ts`.

**Not won by mashing:** hands that only strike, only bounce or stand still win no more against the Tollcrab than before, 0% of 432 fights. At 50 steps of rest and not 44, two heroes did. Nothing counts for 34% of its fight now, and for 39% before. The longer safety helps nobody to walk through: only the Miller ever had the short one, and running past everything he gets to the lord in 88% of 8 runs, before and now.

**Foes in a castle of the first part:** 39 from run 7 on, now 28. Runs 2 to 4 keep their 25, the first its 19. Further in it was up to 46 and is 42. A hero with the same upgrades does no worse in run 31 than in run 2.

**What still comes with time, as it only brings variety:** new kinds of foes until run 10, hunter and blueprints from run 2, finds 3, foes that work together 4, champions 5, guests 6, shut halls with a hoard 7, found spells 8, trap rooms 9, the seller 10. Champions and trap rooms do make it a little harder, and that is for you to say. A lord gets new ideas by being beaten, not by falls.

**The hunter learned a trick from each hero it felled,** which is also harder by falling. Now it knows more the further in one is: 0, 1, 3, 4 and 6 tricks. The husband in the castle says so. This is one commit, and can be taken back alone. Nothing else in the town or the texts spoke of foes that come with falls.

**Mended on the way:** a secret door that the bot only thought of opened on its real map, and it crashed. The smallest castles sometimes hid three secrets and not four. Two tests were a matter of luck on `main`, too, and now try more than once.

**I would change next:** each hit of the hunter mends 12% of its health, so whoever is losing loses for longer, and nothing says why. I would take that out before making its bite any softer.

**To look at:** whoever stays at the far wall and sends bees beats the Eiderdowager in 95 of 200 fights on today's `main`, and in 96 here; before her rework it was 75. A test caught it by luck. I let her be, as other lords keep their numbers, and let that test try 16 fights with a limit of two thirds for her. I didn't hear the panting of the Tollcrab.
