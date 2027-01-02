# The War Horse

**How it is played:** charge, ram with the lance, and stop or turn before the wall. What I found, with the `player` bot in all
five areas and against ten bosses, and in films of the single blows and of boss fights:

1. Joy: getting up to a gallop, and throwing what stands in the way aside.
2. Joy: kicking off from an enemy and away at speed.
3. Drag: it ran on like a cart. Stopping took 80 pixels, and turning round cost all of the speed.
4. Drag: the lance swept over the back in the middle of a gallop, and could go into an enemy without hitting it.
5. Drag: just running to and fro did much of the work, and a rule that nothing told of gave gallops away.

| What is different                              | before   | now                    |
| ---------------------------------------------- | -------- | ---------------------- |
| Stopping from a gallop                         | 80 px    | 43 px                  |
| Turning with the stick, back at a gallop after | 53 steps | 23 steps               |
| Running over an enemy, in plain lance blows    | 4        | 2.2 (3.8 at full tilt) |

- **Lance at a gallop:** the whole horse stretches behind it, it reaches what it seems to reach, and it cracks and thuds.
- **Spell key, standing:** it rears up, then charges through any guard. This costs a horseshoe.
- **Spell key, galloping:** it stops with a stamp of both hooves. This costs nothing, and the stamp hits harder.
- **In the air** it steers as well as the others. The words for its keys say all of this, and the untold rule is gone.
- Its upgrade (Thunder Hooves) and its three finds stay as they were.

The lance at a gallop, then the charge from a stand and the stamp, each before (top) and now (bottom):

![The lance](../shots/hero-warhorse/lance-before-now.jpg)
![The charge and the stamp](../shots/hero-warhorse/stamp-before-now.jpg)

| `player` bot                                        | before | now  |
| --------------------------------------------------- | ------ | ---- |
| Boss fights won, of 90                              | 60%    | 60%  |
| Rooms cleared, of 44                                | 84%    | 84%  |
| Health lost in a room                               | 18     | 12   |
| Time in a room                                      | 28 s   | 30 s |
| Boss fights won by only galloping to and fro, of 90 | 6%     | 1%   |

- Nobody has heard the new sounds yet, and a bot can't tell how the steering feels: try both first. No picture was made as on a far TV.
- Each area was played through only 6 to 8 times: too few to tell the two horses apart there.
- Shared files changed: a line each in `draw/shows/index.ts` and `test/bot/mind.ts`; `stenotaphIdeas.test.ts` counts only what is written.
