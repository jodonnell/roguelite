# The upgrades at home

Ten were mended, and three are gone. Only bots and films have seen this: **nobody has felt any of it.**
Before and after: `docs/shots/grind-tree/` (the tree, and four upgrades). To film any page: `tree-<name>` in `scripts/film/`.

| Upgrade                                                             | Felt in the next room?                   | Verdict                                                                                              |
| ------------------------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Deep Purse, Footed Purse                                            | no, both only gold                       | **joined**: The Purse with Feet                                                                      |
| Warm Pie                                                            | no: cakes are rare                       | **rebuilt**: clear a room, and a pie flies to you and heals                                          |
| Dog's Ear                                                           | no: it opened before castles held spells | **rebuilt**: a spell waits at each start                                                             |
| Sixth Bee                                                           | hardly: one bee more among five          | **rebuilt**: two more bees a step                                                                    |
| Helm That Answers                                                   | only if you play badly                   | **rebuilt**: rings when you catch a blow; half as loud when you are hit                              |
| Sourdough Spine                                                     | no: you saw what did _not_ happen        | **cut**; the Leaky Sack: a full smash blows up flour on both sides, and still no hit stops his swing |
| Iron Petticoat                                                      | hardly: 5 small steps                    | **rebuilt**: 3 steps of 8 to 10%                                                                     |
| Lucky Penny                                                         | no: 1 blow in 12                         | **mended**: the first step is 1 in 8; all five give as much as before                                |
| One More Stroke, One More Spoonful                                  | no: +4% and +4 health                    | **mended**: +12% and +12 health, at 2200 instead of 900                                              |
| One More Button                                                     | no, the same again for armor             | **cut**: the two above are enough to go on with                                                      |
| Whetstone, Heavier Handle; Porridge, Second Breakfast; Quilted Vest | as numbers                               | keep: these are the many steps you want                                                              |
| Honey Thimble, Spare Egg, Youngest                                  | yes; the egg once you fall               | keep                                                                                                 |
| Nimble Wrists, Parting Word, Long Goodbye                           | yes                                      | keep                                                                                                 |
| Swallow Ribbon, Bramble Garters, Second Wind, Long Second           | yes                                      | keep                                                                                                 |
| Cloud Boots, Heavy Heels, Careless Match, Piano, Wings              | yes                                      | keep                                                                                                 |
| Jar, Helping Hand, Packed Trunk                                     | yes                                      | keep                                                                                                 |
| Moths, Firm Handshake                                               | yes, if you are struck at                | keep                                                                                                 |
| Second Wave, Long Look, and the heroes' eggs                        | yes                                      | keep                                                                                                 |
| Second Helpings, Else's Pocket, Second Knock, Thunder Hooves        | yes                                      | left to those who work on these heroes                                                               |

**Your "every 3rd":** no upgrade says anything of breaking furniture, or "every third". I didn't find what you read. If you see it again, tell me its name.
All say what they do in at most eight words.

**Prices, only proposed:** Spare Egg 1000 to 700, since it is what one longs for first. Somebody's Piano 1000 to 800, beside the Match at 340.
Dog's Ear 180 to 240, as it is worth more now. Each upgrade you own raises all prices, so two fewer also makes the rest a little cheaper.

**To judge by hand:** Is a pie after each room too kind (8, 12, 15% of health)? Nine bees: merry, or a muddle? Does the helm make you want to duck?
Is the flour too much with the miller's own? Does a spell at the start crowd the Packed Trunk? It lies 5 cells ahead, but in some 5% of starts on a floor above.

**What bots say** (27 runs each, all steps bought; so few that 15 points may be luck). They got to the first lord, before and now: pie 26% and 44%, Dog's Ear 22% and 41%, helm 30% and 33%, bees 67% and 63%; with none of these 26%.
The miller's spine 67%, the sack 37%, without either 30%. He clears as many rooms with the sack as with the spine (5.2 and 5.4; 4.0 without). So the sack may be the weaker one: play him.

**Small changes in what others share:** `loot.ts` and `clearing.ts` (pie), `stats.ts`, `events.ts` and `bellguard.ts` (helm), `hero.ts` and `hurt.ts` (spine gone), `timidTaper.ts`, `trial.ts`, `draw/things.ts`, `draw/lecterns.ts` (can be shown without words), `balance.mjs`.

**For AGENTS.md, at "An upgrade":** say that `does` has at most eight words, and that it has `shows` (a number) or `brings` (a line for each step). What stats can't do goes in `src/sim/tricks/bought/`, and its show on the page in `src/draw/upgrades/demos/plays.ts`.

**Left:** shows for the purse, petticoat and penny, which have only a picture; the prices above.
