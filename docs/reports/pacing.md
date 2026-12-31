# What a castle holds, and when a family first meets it

![Two castles in a row](../shots/pacing/two-in-a-row.jpg)
![A weapon that an heir left](../shots/pacing/left-weapon.jpg)
![The wardrobe, before a set is whole](../shots/pacing/wardrobe.jpg)
![A set is whole, and there is a peg to be had](../shots/pacing/pegs.jpg)

A clip of an heir who finds the weapon of one before it: [left-weapon.mp4](../shots/pacing/left-weapon.mp4). The pictures are staged:
a bot played the two castles, and the hero in the clip was put near the weapon.

This mends findings 2, 4 and 13 of the critic's fourth round.

## What was done

- **Each castle holds three things.** They are drawn out of eight: siege, champion, trap room, weapons, gear, lecterns, folk, seller.
  First comes what is new to the family, then a danger and a gift, then anything. What the last castle had waits.
  Boss, secrets, finds and hidden rooms are outside of this.
- **Halls are drawn first, and get a place then.** Those of the last castle wait. A test holds fast that none is in more than about a
  third of 200 castles, and the tests that walk through castles still reach every door.
- **At most one new thing for each heir**, in this order: weapons, gear, finds, siege, champions, folk, pairs, lecterns, trap rooms, seller.
  A family begins weak since the tail of the hen was made anew, so what helps it comes first, and what stays in the family before all else.
  Then dangers and gifts take turns, and the seller comes last, when there is gold to spare.
- **One kind of scrap** instead of five materials. Tiers and sets stay. No peg is offered before a set is whole.
- **The weapon that an heir fell with** lies about where it fell, but no further than halfway to the boss, and says whose it was: "Wilhelmina's Soup Ladle". If the next
  castle has no weapons, it waits for one that does.
- **The Full House candle** has three champions, whatever else its castle holds.
- **Foes that are only called** (by the bell with a foe on it) leave no scraps and nothing to wear. One could have rung for them for ever.

## Measured

What is in the castles of 40 families. "Before" is `main` as it was when I began, "after" is this branch with the `main` of that hour in it, before the nine new ways to fight.

| From heir 11 on, in how many castles | before     | after      |
| ------------------------------------ | ---------- | ---------- |
| weapons                              | 100%       | 39%        |
| siege                                | 95%        | 40%        |
| gear                                 | 100%       | 42%        |
| champion                             | 99%        | 42%        |
| folk                                 | 99%        | 26%        |
| lectern                              | 89%        | 43%        |
| trap room                            | 100%       | 44%        |
| seller                               | 65%        | 24%        |
| of these eight in one castle         | 7.3 to 7.8 | 3.0        |
| of them also in the last castle      | about 7    | 0.0        |
| the hall that comes most             | 62%        | 28%        |
| the hall that comes least            | 5%         | 8%         |
| halls that the last castle had too   | 1.6 of 5.1 | 0.0 of 5.0 |
| rooms                                | 12.8       | 10.8       |

**Do early heirs fall for lack of what they used to find?** A decent bot played 28 families, with the weak start of the new tree. "Tree alone" is
`claude/tree-in` without this branch.

| Heir | at the boss, tree alone | with this branch | won, tree alone | with this branch |
| ---- | ----------------------- | ---------------- | --------------- | ---------------- |
| 1    | 22 of 28                | 24               | 0               | 0                |
| 2    | 13                      | 9                | 1               | 0                |
| 3    | 14                      | 14               | 1               | 2                |

My first version failed this: only 1 of 28 second heirs came to the boss. Two things were wrong. Gear, which is health that stays, came with
heir 4 only. And I had made the halls one screen longer. Both are mended. Heir 2 may still be a little worse off: 9 and 13 of 28 can be
chance, or not.

Heirs 4 and 5 were played with the new order, but before the halls were short again: 8 and 17 of 28 at the boss (tree alone: 18 and
14), and 3 and 4 wins (4 and 3). So heir 4, who meets the siege, is the one to look at next.

Not measured again since the last merges of `main`, which changed powerups and how each hero fights: how often anybody wins. On the old, strong start, heirs from 6
on won 92% to 100% with and without this branch.

Before the new tree, a family had 15 of the 24 pieces of gear by heir 12 instead of 21, and more than two pegs from heir 8 or 9 instead of heir 3.

## The two rounds of ten

**First round.** Mended: a lost weapon was gone for good if the next castle had none. Nobody was told whose it was. Its old sentence ran
into the text of the weapon. It stood like any other weapon, and has its tip in the ground now. The scraps had no word beside them.
"Every foe leaves scraps" wasn't true. Five sounds for scraps became one. A peg was offered too early. The Full House candle had lost its
champions in castles without any. The bot couldn't turn the weather house, and stood before it.

**Second round.** I looked at a castle with champions, traps and the seller, and at the wardrobe again. By eye I found only the two small
things in the list below (2 and 3). The numbers found more, all mended: the second heir fell too early, castles were too long, a lost weapon lay
at the boss, and called foes left scraps.

## What is weak

1. **No person has played this.** Whether two castles are told apart is what I believe from the pictures and the counts.
2. Three of the five places for pegs stay dark until a set is whole, and nothing says why.
3. The title of a weapon that stands high up runs under the map for a moment, as one comes near.
4. Heir 4 is where a weak family now meets the siege, and got to the boss less often than before (8 of 28 against 18).
5. A late heir can lose a weapon and find it two castles later. That may be a nice surprise, or too late to matter.
6. Castles have two rooms fewer, so there are fewer places for hidden rooms: 54 of 60 castles have one, and 59 had. The Star Roof, if it is the last
   one that a family hasn't seen, was in 15 of 60 castles instead of 34. I made two tests in `hidden/lay.test.ts` ask for less because of that.

## What should change in AGENTS.md

- **A new bullet:** "**A thing that only some castles hold** (like the siege or the folk): a name in `src/sim/attractions.ts`, and a page of
  its own in `src/sim/almanac.ts`, on which nothing else is new. Ask `holds(run, name)` before you put it anywhere."
- **To "A room":** "Halls are drawn by themselves, and those of the last castle wait. Don't count on a hall in a certain castle."
- **To "Tests":** "A seed gives another castle whenever a room is added. A test that needs something in a castle asks for it, with
  `newRun({ holds: ["siege"] })`, and one that needs a certain spot looks for it."
- **To the commands:** "`npm run balance pacing` counts what the castles of a family hold."

## For the other branches

- **claude/descent:** `chooseAttractions` and `buildCastle` are asked once for each part of a run. Give them what the parts before had as
  `seen`, and what the last run had as `lately`. What was seen only comes again when nothing else is left.
- **claude/happenings** puts its happenings on a page that has something else new on it, in the old almanac. They need a page of their own.
- **Bots:** the new castles led them to two mistakes in the tools, not in the game, both mended: a bot that had found a weapon slammed the doorward's
  real door while it only thought about it, and the tester called the bellguard's slow third blow endless.
- Whoever still names a material of gear (`gear.materials`, `made`) now has `gear.scraps`, one number.
