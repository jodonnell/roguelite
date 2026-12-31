# Upgrades, second round

![The tail with the five new feathers](../shots/upgrades-2/tail.jpg)
![A keen first blow](../shots/upgrades-2/keen.jpg)
![The honey pot breaks](../shots/upgrades-2/pot.jpg)
![Four bounces, written in chalk](../shots/upgrades-2/hops.jpg)
![What the attic has put out](../shots/upgrades-2/attic.jpg)

These are staged: hero, levels and foes were put together for them.

## How I judged the eighteen

First fight: is it felt right after buying? Play: does one do anything else because of it? Next: does one want the next level?

| Upgrade            | First fight | Play | Next | Before                          | Now                                                                                       |
| ------------------ | ----------- | ---- | ---- | ------------------------------- | ----------------------------------------------------------------------------------------- |
| Thick Porridge     | no          | no   | no   | a longer bar, six times         | At full health a hit costs half. 4: it scalds all near. 6: one deadly hit a room doesn't  |
| River Whetstone    | hardly      | no   | no   | a fifth more, six times         | The first blow to an unhurt foe is a keen one. 3: sparks fly to others. 6: from who falls |
| Deep Purse         | no          | no   | no   | a seventh more gold, five times | Coins come from farther. 3: they bite foes on their way. 5: a room that is won pays       |
| Nimble Wrists      | a little    | no   | no   | a seventh quicker, three times  | A swing right out of a dash. 2: cut shots fly back. 3: swings go all round                |
| Honey Thimble      | no          | no   | no   | a little health for each foe    | The next foe sticks. 2: honey is kept on top. 3: the last of it glues all near            |
| Cloud Boots        | yes         | yes  | yes  | jumps in the air                | 2: each of them kicks what is below                                                       |
| Heavy Heels        | yes         | yes  | some | a harder, wider plunge          | 3: all who are near fly up                                                                |
| Swallow Ribbon     | yes         | yes  | yes  | more dashes                     | as it was                                                                                 |
| The Spare Egg      | when needed | no   | some | a second life                   | 2: the shell flies at all near                                                            |
| Bramble Garters    | yes         | yes  | no   | a dash hurts                    | 3: whoever is dashed through is held                                                      |
| The Careless Match | yes         | yes  | some | flames after a plunge           | 3: they burn one foe after the other                                                      |
| Loose Lid          | yes         | no   | some | fireflies by themselves         | 3: each flies on to a second foe                                                          |
| Third Charm        | yes         | some | no   | the third swing flies           | 3: straight through everyone                                                              |
| Helm That Answers  | yes         | some | no   | a hit rings back                | 3: shots go back too                                                                      |
| Second Helpings    | yes         | some | no   | fireflies fly on                | 3: they sting harder each time                                                            |
| Long Look          | yes         | yes  | no   | stand still, then hit hard      | 3: no shell, shield or ward stops it                                                      |
| Else's Pocket      | yes         | yes  | no   | harder from behind, and gold    | 3: an emptied pocket gives the dash back                                                  |
| Sourdough Spine    | yes         | yes  | no   | no hit stops a swing            | 3: what hits the stone goes into its blow                                                 |

So the plain five were the weak ones, and nearly every last level was "a bit more". Their numbers and all prices are as they were.
The page now says in gold **what the next level brings**, one line for each level.

## Five new ones

| Upgrade                 | Way to play     | What it does                                                                                       | Opens after    | Price, growth |
| ----------------------- | --------------- | -------------------------------------------------------------------------------------------------- | -------------- | ------------- |
| **The Attic Key**       | before the run  | A weapon waits where the run begins. 2: two, to choose from. 3: and a spell                        | six heirs      | 180, × 2.4    |
| **Duet for Two Hands**  | the knack       | A blow that answers one of the other hand is harder: weapon, knack, weapon. 3: others near hear it | eight heirs    | 220, × 2.4    |
| **The Dog's Ear**       | found spells    | More casts are kept. 2: loose pages blow foes away. 3: the first cast in each room is free         | four heirs     | 190, × 2.4    |
| **Mother's Good China** | jars, furniture | Shards of a jar fly at foes. 2: splinters off furniture too. 3: both ways, and through everyone    | seven heirs    | 150, × 2.4    |
| **Hopscotch Chalk**     | the plunge      | Each bounce from head to head makes the next plunge harder. 3: a gust both ways when one lands     | Heavy Heels, 2 | 190, × 2.4    |

Which heir they wait for is in `src/sim/almanac.ts`, on pages that had no upgrade yet.

## Seen and heard

- **On the hero:** steam over whoever is full, honey over the head as long as some is kept, a purse at the belt that gets rounder with
  gold, a ribbon at the wrist for each level, light that runs along a whetted edge, and chalk squares under the feet for each bounce.
- **On foes:** honey at their feet for as long as it holds them.
- **At the edge:** kept honey lies over the panes of health, and the sign of the spell is lit while a cast is free.
- Each trick has an effect in `src/draw/effects/upgrades.ts` and a sound in `src/sound/upgrades.ts`. Each bounce of the chalk is a step
  higher than the last. I could not listen to any of them here.

## How it was tried

- All tricks have tests that failed first, in `test/sim/tricks/`. The unit tests pass here, and the browser tests at GitHub.
- I looked at the effects in a browser, one staged picture each, not in motion.
- The bot of `npm run balance` played 24 runs for each row, before the last three merges of `main` (the pair that can be answered, the
  acrobat, the fencer) and before the attic's things were moved apart:

| Two levels of it, nothing else | `main`: won, at the boss | here: won, at the boss |
| ------------------------------ | ------------------------ | ---------------------- |
| none                           | 21%, 54%                 | 21%, 54%               |
| Thick Porridge                 | 29%, 67%                 | 29%, 71%               |
| River Whetstone                | 21%, 63%                 | 38%, 67%               |
| Nimble Wrists                  | 29%, 54%                 | 29%, 71%               |
| Honey Thimble                  | 21%, 67%                 | 21%, 63%               |
| Deep Purse                     | 25%, 54%                 | 13%, 50%               |
| Attic Key                      | -                        | 25%, 54%               |
| Duet                           | -                        | 25%, 54%               |
| Good China                     | -                        | 17%, 50%               |
| Hopscotch Chalk                | -                        | 38%, 58%               |
| Dog's Ear                      | -                        | 21%, 54%               |

With 24 runs, one more or less is 4%, so most of these differences are chance. At two levels nothing stands out as far too strong, and
the Whetstone and the Chalk look strongest. The prices are as they were. The bot doesn't know the tricks. With the Dog's Ear its runs
are the same as without, so **that one isn't measured at all**. Levels 3 to 6, where the special things are, aren't either.

## What is weak, worst first

- **The sounds were never heard** by anybody. They are short and quiet on purpose.
- **Last levels have not been measured**, only tested one by one. They are the first thing for claude/balance to look at.
- **The new Magpie and Grandmother** came last. The tricks reckon with small stabs too, which one test checks for the egg.
  Nobody has played these two with them, and Nimble Wrists is the one to try first.
- **Attic Key:** by some doors of the scullery there is little free floor. Then a thing stands on a shelf near by, and has to be climbed to.
- **The Deep Purse** is still the least felt of all before its third level.
- **The Swallow Ribbon and the Loose Lid's first levels** I left as they were.

## Changes outside of the upgrades

- `scripts/balance.mjs` measures the five new ones too.
- Of two weapons near each other only the nearer one says what it does, or their words run together (`src/draw/stands.ts`).
- The bot that looks ahead shared the list of whom a shot has struck with the real run, so its guesses changed the game. It copies it now.
- The tester knows that a won room can pay.

## What should be changed in AGENTS.md

- **An upgrade** also has `brings`: one line for each level, that says what it brings. A test counts them. The last one should be special.
- What it does in a fight is in `src/sim/tricks/`, one file each, with what they share in `around.ts`.
- It tells of itself with `show(...)`, an "upgrade" event with a `what` of its own. How that looks is in `src/draw/effects/upgrades.ts`,
  how it sounds in `src/sound/upgrades.ts`, and what is worn all the time is in `src/draw/upgrades/worn.ts`.
- A trick that hurts takes `usualDamage(stats)`, not `stats.damage`, or it is nothing with the Magpie.
- When it opens is a line in `src/sim/almanac.ts`.
- Add its name to `UPGRADES` in `scripts/balance.mjs`, or it isn't measured.
- State that is copied for looking ahead: give a list in `hero` or in a foe a new list, don't push into the old one.
