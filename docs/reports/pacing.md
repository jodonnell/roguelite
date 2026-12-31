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
- **At most one new thing for each heir**, in this order: weapons, finds, siege, gear, champions, folk, pairs, lecterns, trap rooms, seller.
  Gifts and dangers take turns. Gear comes before the champions who drop it, and the seller last, when there is gold to spare.
- **One kind of scrap** instead of five materials. Tiers and sets stay. No peg is offered before a set is whole.
- **The weapon that an heir fell with** lies about where it fell, and says whose it was: "Wilhelmina's Soup Ladle". If the next
  castle has no weapons, it waits for one that does.
- **The Full House candle** has three champions, whatever else its castle holds.

## Measured

Bots, before and after. `npm run balance pacing` does it again, in about 15 minutes.

| In how many castles, from heir 11 on | before      | after       |
| ------------------------------------ | ----------- | ----------- |
| weapons                              | 100%        | 41%         |
| siege                                | 95%         | 41%         |
| gear                                 | 100%        | 43%         |
| champion                             | 99%         | 42%         |
| folk                                 | 99%         | 24%         |
| lectern                              | 89%         | 41%         |
| trap room                            | 100%        | 43%         |
| seller                               | 65%         | 25%         |
| of these eight in one castle         | 7.3 to 7.8  | 3.0         |
| of them also in the last castle      | about 7     | 0.0         |
| the hall that comes most             | 62%         | 26%         |
| the hall that comes least            | 5%          | 8%          |
| halls that the last castle had too   | 1.6 of 5.1  | 0.0 of 5.1  |
| rooms                                | 12.8        | 10.6        |

A decent bot, 12 families of 14 heirs:

| Heir     | won, before | after | at the boss, before | after | minutes, before | after |
| -------- | ----------- | ----- | ------------------- | ----- | --------------- | ----- |
| 1        | 17%         | 25%   | 100%                | 100%  | 2.3             | 2.3   |
| 2        | 17%         | 8%    | 83%                 | 83%   | 3.9             | 4.4   |
| 3        | 42%         | 42%   | 92%                 | 83%   | 3.4             | 3.9   |
| 4        | 100%        | 83%   | 100%                | 83%   | 3.1             | 3.9   |
| 5        | 83%         | 92%   | 100%                | 100%  | 3.7             | 3.3   |
| 6        | 100%        | 100%  | 100%                | 100%  | 3.9             | 3.7   |
| 7 to 9   | 100%        | 92%   | 100%                | 100%  | 4.1             | 3.6   |
| 10 to 14 | 98%         | 97%   | 100%                | 97%   | 3.6             | 4.3   |

With 12 families, one heir is 8%. So heirs 2 to 4 differ by one or two heirs: I see no sign that they fall for lack of something, but a
small loss would not show here. The first win still comes with heir 1 to 5.

By heir 12, a family has 15 of the 24 pieces of gear instead of 21. More pegs than two come around heir 8 or 9 instead of heir 3.

These numbers are from before the last merge of `main`, and before a lost weapon could wait. New rooms, traps and a boss have come in since.
I began to measure again and stopped: the tables of what is in castles were done, and nearly the same. How the bots fare wasn't played again.

## The two rounds of ten

**First round.** Mended: a lost weapon was gone for good if the next castle had none. Nobody was told whose it was. Its old sentence ran
into the text of the weapon. It stood like any other weapon, and has its tip in the ground now. The scraps had no word beside them.
"Every foe leaves scraps" wasn't true. Five sounds for scraps became one. A peg was offered too early. The Full House candle had lost its
champions in castles without any. The bot couldn't turn the weather house, and stood before it.

**Second round.** After the merge I looked at a castle with champions, traps and the seller, and at the wardrobe again. I found less than
ten, and changed nothing more in the game. What I saw is in the list below.

## What is weak

1. **No person has played this.** Whether two castles are told apart is what I believe from the pictures and the counts.
2. Three of the five places for pegs stay dark until a set is whole, and nothing says why.
3. The title of a weapon that stands high up runs under the map for a moment, as one comes near.
4. Heir 5 always meets a champion next to a siege or gear, both of which it had just met. Only from heir 11 on is nothing ever as in the last castle.
5. A late heir can lose a weapon and find it two castles later. That may be a nice surprise, or too late to matter.
6. The bots win nearly always from heir 6 on, as before. That is the critic's finding 1, and not mended here.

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
- Whoever still names a material of gear (`gear.materials`, `made`) now has `gear.scraps`, one number.
