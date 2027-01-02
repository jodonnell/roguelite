# The Tollcrab isn't beaten by standing there any more

## The fight, as a player lives through it
**Before:** I stand at its bell and strike. After a dozen blows it reels, and I go on striking. It pants after all it does,
also when it has just hit me. What it does costs me 5 or 6. I have no reason to move, and I win.

![Before: blows alone make it reel, and it lies there for more of them](../shots/stand-crab/before.jpg)

**Now**, in three short sentences:
1. **If it misses you, it lies open. If it hits you, it goes right on.** That goes for all it does.
2. **Ring its bell to the top note, and it claps at you.** It shuffles up, opens its claws wide, and waits for 1.3 seconds.
3. **Be gone, and it hits its own bell:** stars for 2.5 seconds, and each blow counts twice. So I want it to clap.

![Now, above: who stays is clapped. Below: who steps away has it hit itself, and strikes](../shots/stand-crab/now.jpg)

Blows alone never make it reel. Every blow still counts in full at all times, and it has 2200 health as before. The clap is the
old one: it warns for 76 steps and not 46, and takes 33 before armor and not 22 (14 to 20 from a Bellguard). A chip takes 10
and not 8. Its gallop warns a little longer. It swings through the hall twice and not three times, which was a long wait. If it
cracks it stops for a moment, but isn't open.

## Measured, with the heroes of today's `main`
| | before | now |
| --- | --- | --- |
| Bellguard, 146 health, 12.6 damage, only strikes: won | 3 of 8 | **0 of 8** |
| the same, and jumps every 2 seconds: won | 6 of 8 | **0 of 8** |
| of its blows, how many met a crab at rest | 48 of 99 | 8 of 62 |
| `player` bot, all heroes, 108 fights: won | 57 % | 54 % |
| the same with 1.7 times the health: won | 88 % | 83 % |
| how long a fight takes that it wins, the middle one | 54 and 60 s | 51 and 52 s |
| how much of the fight the crab is open to it | 34 %, for nothing | 37 %, for answers |

`standing.test.ts` passes with `bellChamber` in it. `oneThing` and `clearFloor` pass as they were. To see it: `npm run film
tollcrab-claps tollcrab-misses`.

## What is weak
- **Three heroes still win some fights by standing there** with 1.7 times the health: Angler, War Horse and Doorward. Their plain
  blows parry or ride through attacks, and a parried attack is an answered one. Over all nine heroes it is 15 %, as before, and
  22 % (before 28 %) from the very end of the blade. The test allows 3 of 18 and has 3 or fewer: a stronger hero may break it.
- The bot is at the edge of what was allowed (5 points less), which can be chance. Nobody has heard yet if the top note says "go".
