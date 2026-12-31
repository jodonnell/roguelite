# Two more weapons that are found: one falls, one hangs

A clip of both: [weapons-4.mp4](../shots/weapons-4/weapons-4.mp4). In the hands of three heroes: [hands.jpg](../shots/weapons-4/hands.jpg).

| weapon                  | its rule                                                                                                                                                                           | its weakness                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Overpacked Suitcase** | The farther you fall, the harder you land. It bursts to both sides, also on a foe's head, and throws you up to land on the next one. A blow on the way down is harder too          | One has to get up first. On flat ground it is a plain blow            |
| **Clingy Sloth**        | Up and attack: it grabs the ceiling and you swing. Fast, you kick whoever is in the way. Lean into it for speed, reach up again for the next hold, jump to fly off, down to let go | Slow at the ends of a swing, where a touch hurts. Shots still hit you |

![The suitcase: carried, ridden down, and all the laundry](../shots/weapons-4/suitcase.jpg)
![The sloth: it grabs, kicks, swings on, and flies off](../shots/weapons-4/sloth.jpg)

**To see them:** start with `/?debug&seed=5`, and in the console:
`{ const { run } = game.screen; run.rooms[run.at].stands.push({ weapon: "sloth", x: run.hero.x, y: run.hero.y }) }`
and press up. The other is `"suitcase"`. Or `npm run film sloth suitcase`. Three small claws on the ceiling show where the sloth would hold on.

## What was weakest, and is mended

1. The suitcase looked like two barrels, and like trousers in a fall. It is one piece of leather now, and is ridden down.
2. It hid the hero's face in a jump, and stood in the floor.
3. The sloth's face was a scribble, and its arm too thin to see.
4. It couldn't reach the ceiling in the halls of the lords. Now it can from 89 of 100 places to stand in all rooms, and a test checks each lord's hall.
5. The bellguard was drawn striking ahead when he struck up, with every weapon that can. That was so before, and is mended for all of them.

And an old bug that the bots came upon: when the doorward took up a weapon of the kind that he had while his door stood, he later got its steadiness twice, until hits healed him. That is mended in his knack, with a test.

## What is weak still

- The browser tests (`npm run test:e2e`) were not run.
- Played by script only, nobody has by hand. Is swinging in a real fight a joy, or too fast to aim?
- Numbers are a first guess. No bot knows either trick, so the balance says nothing about them.
- With a ceiling so near, one can cross many halls without touching the floor. Spikes and foes below then matter less.
- The arm goes through ledges between the hero and the ceiling.
- Two rooms with an open sky or a very high roof give it little to hold: `starRoof` and `thirteenth`.

## What should be changed in AGENTS.md

Under **A weapon**: its trick may have `tows`, called in each step just before the hero is moved, which may still change its speed.
