# Enemies that swoop

Two new enemies, the Dustpanic and the Highstrung, hang high, rear up and dive through where the hero was. The Biter and the
Overdue now attack sooner and from farther off. **Against a strong player the goals are not reached:** the new two strike
before they fall in 46% of cases, not in two thirds. No player has met them yet: all of this is from bots, films and my own eyes.

- **Dustpanic**, areas 1 and 2, from the third run on: a dustpan that panics at every crumb. *Step aside when it has swept its brushes up, or hit it as it comes.*
![At rest, winding up, striking, hit](../shots/swoopers/dustpanic.jpg)
- **Highstrung**, areas 3 to 5: a kite that bit through its own string and still feels it tug. *It pulls itself taut, then dives; down there it has no wind.*
![At rest, winding up, striking, hit](../shots/swoopers/highstrung.jpg)
- Both wind up for 0.9 s. A dive that misses leaves them on the floor for over a second, and a blow into the dive throws them down for longer.
- **Biter**, before above and now below: it rears up at once, higher, and lunges from farther off. Its wind-up is 1.0 s, and was 1.3 s. ![Biter](../shots/swoopers/biter.jpg)
- A real fight in area 1, beside walkers: ![Fight](../shots/swoopers/fight.jpg)

| Struck before it fell | Before | Now |
| --- | --- | --- |
| Strong: Dustpanic, Highstrung | not there | 31% of 26, 54% of 48 |
| Strong: Biter, Overdue | 25% of 53, 16% of 37 | 41% of 22, 22% of 32 |
| Young: Dustpanic | not there | **70% of 90** |
| Strong: halls with any of the four in which they hit | 2 of 21 | 10 of 62 (goal: every second) |
| Lives lost in a hall, strong; young | 0.06; 0.066 | 0.07; 0.071 (limit 0.073) |

- **Why not two thirds:** one or two blows of a strong hero fell them, often up there, from a ledge or with a knack. More health would make them sponges. So few halls also swing by 10 points from run to run. Area 4 got hardest: 0.11 lives lost in a hall, from 0.07.
- **Left alone:** Gavelkind, Skylurk, Dingle, Sockdolager and Battledore. They strike rarely too (Skylurk 0%, Dingle 6%), but don't dive. The new two have no champions.
- **Changed beside them:** a siege's last wave is led by one that can wear a crown, if it has one. The page of all monsters shows each only once. No room gets more of a kind than are enough, which is one Dustpanic.
- **Tests I changed:** two in `visitor` and `casting` counted visitors wrongly once a kind had two homes. In `absurd`, all finds at once may now leave 100 things and not 80: of 60 such fights, main has 2 above 80 and this branch 1, so it was luck which one the test got.
- To measure: `npm run halls 1 player strong`, `npm run halls 4 player young`. To see them: `npm run film swoop-`.
