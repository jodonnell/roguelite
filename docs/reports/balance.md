# Balance

A bot plays whole runs against the rules, without a browser, and the numbers of the game were set by what it met.
`npm run balance` plays them all in three to four minutes. `npm run balance legacies` plays only families, heir after heir;
`heroes`, `foes` and `upgrades` are the other parts, and each takes about a minute.

## The bot

It is in `test/bot/`. It sees the game late, now and then overlooks a wind-up or presses the wrong thing, and buys upgrades
at random between runs. It has three levels: a beginner sees everything 350 ms late, a decent player 250 ms and an expert 200 ms.

## Before and after

|                                     | before      | after        | aim             |
| ----------------------------------- | ----------- | ------------ | --------------- |
| decent: first win, in the middle    | heir 1      | heir 8       | heir 8 to 12    |
| decent: first wins, all 20 families | heir 1 to 2 | heir 5 to 12 |                 |
| decent: heir 1 wins                 | 80%         | 0%           | dies            |
| expert: first win, in the middle    | heir 1      | heir 4       | early, not easy |
| expert: heir 1 wins                 | 100%        | 8% (1 of 12) |                 |
| beginner: first win, in the middle  | heir 3      | heir 16      |                 |
| decent: boss fights that were won   | 14 to 15 s  | about 60 s   | 60 to 90 s      |
| decent: gold in the first run       | 610         | 279          |                 |

The expert's fights with the boss are longer, 80 to 140 s, as it gets there with fewer upgrades.

A decent family, heir after heir, now:

| heir | upgrades | won | at the boss | rooms cleared | minutes | gold | health at boss | boss left |
| ---- | -------- | --- | ----------- | ------------- | ------- | ---- | -------------- | --------- |
| 1    | 0        | 0%  | 55%         | 6.3           | 2.4     | 279  | 60%            | 86%       |
| 2    | 1.8      | 0%  | 80%         | 8.1           | 3.2     | 409  | 81%            | 69%       |
| 3    | 4.2      | 0%  | 100%        | 8.1           | 3.0     | 435  | 87%            | 65%       |
| 4    | 6.7      | 0%  | 100%        | 8.6           | 3.1     | 491  | 89%            | 62%       |
| 5    | 9.3      | 10% | 100%        | 9.3           | 3.2     | 600  | 85%            | 47%       |
| 6    | 11.4     | 22% | 100%        | 9.1           | 3.3     | 556  | 95%            | 40%       |
| 8    | 15.2     | 33% | 100%        | 8.2           | 2.9     | 603  | 93%            | 23%       |
| 10   | 19.0     | 75% | 100%        | 8.0           | 3.8     | 859  | 100%           | 4%        |

### Heroes

Played decently, 14 runs each, so a win more or less is chance. "Boss left" says more than the wins.

| hero        | won with no gold spent, before | after | at the boss, after | won with 1800 spent, before | after | boss left, after |
| ----------- | ------------------------------ | ----- | ------------------ | --------------------------- | ----- | ---------------- |
| bellguard   | 86%                            | 0%    | 57%                | 100%                        | 14%   | 44%              |
| foxglove    | 50%                            | 0%    | 86%                | 100%                        | 7%    | 53%              |
| grandmother | 57%                            | 0%    | 79%                | 100%                        | 7%    | 38%              |
| magpie      | 29%                            | 0%    | 50%                | 100%                        | 7%    | 51%              |
| miller      | 100%                           | 0%    | 86%                | 100%                        | 14%   | 34%              |

### Foes

Health that a decent player loses to each one met, with 700 gold spent.

| foe        | before | after | heroes felled, after |
| ---------- | ------ | ----- | -------------------- |
| tollcrab   | 19.2   | 88.0  | 108 of 108           |
| buttress   | 4.2    | 5.6   | 0                    |
| omnibus    | 4.0    | 5.5   | 0                    |
| puddlewick | 1.5    | 5.2   | 2                    |
| moonbob    | 7.3    | 5.0   | 0                    |
| candleback | 1.1    | 3.4   | 4                    |
| biter      | 1.5    | 3.2   | 1                    |
| sloshpot   | 1.0    | 2.3   | 3                    |
| leaflet    | 1.6    | 2.0   | 0                    |
| overdue    | 0.5    | 1.6   | 0                    |
| dingle     | 0.6    | 0.6   | 0                    |

### Rooms

A hall took 1 to 15 health before and takes 4 to 22 now. The hardest are `ribbonShelves` 21.7, `bookStairs` 21.2, `lowGallery`
20.6 and `fineDesk` 19.4. A room takes about 20 seconds. Treasure rooms take at most 18, and the easy ones nothing.

### Upgrades

Two levels of one upgrade and nothing else, 24 runs each now.

| upgrade       | at the boss, before | after | boss left, after |
| ------------- | ------------------- | ----- | ---------------- |
| none          | 80%                 | 50%   | 86%              |
| honeyThimble  | 98%                 | 96%   | 80%              |
| porridge      | 95%                 | 83%   | 82%              |
| nimbleWrists  | 90%                 | 79%   | 82%              |
| cloudBoots    | 93%                 | 75%   | 75%              |
| heavyHeels    | 90%                 | 67%   | 81%              |
| whetstone     | 93%                 | 63%   | 76%              |
| deepPurse     | 83%                 | 58%   | 89%              |
| swallowRibbon | 95%                 | 50%   | 79%              |

## What I changed

- **The boss:** health 340 to 3600, wave and touch 18 to 24, chips 14 to 20.
- **Foes**, health and then touch: biter 18 to 26, 12 to 18. Candleback 28 to 44, 16 to 22. Sloshpot 20 to 32, 8 to 12, and its
  blot 14 to 20. Puddlewick 30 to 44, 12 to 16, and its puddle 12 to 16. Buttress 40 to 48, 14 to 13. Omnibus 38 to 55, 15 to 17.
  Overdue 26 to 38, 6 to 10. Dingle 14 to 16, 6 to 8. Leaflet 9 to 12 and moonbob 40 to 56, which touch as before.
- **Heroes:** miller damage 20 to 16, plunge 1.4 to 1.1, health 150 to 140. Magpie damage 5 to 6, health 75 to 100. Grandmother
  damage 9 to 11. Foxglove health 70 to 80, fireflies 11 to 13. The bellguard is as he was.
- **Prices** of the first level, with the same growth: porridge 30 to 100, whetstone 35 to 120, deepPurse 40 to 110, nimbleWrists
  45 to 150, heavyHeels 50 to 130, honeyThimble 55 to 170, swallowRibbon 60 to 140, cloudBoots 90 to 260.
- **Rooms:** fourteen of my twenty have new foes in them (the commit says thirteen, which is a miscount). `danceFloor`, `fineDesk`
  and `ribbonShelves` lost one foe each, as they hurt far more than the rest.
- **Outside the numbers:** `src/sim/strike.ts` now gives away the boxes of a swing and a plunge, so that the bot knows what it can
  hit. `package.json` has the script, and the settings of knip know it. A test of the save gives the hero more gold, as nothing
  costs less than 100 now. How the hero moves and how a hit feels are untouched.

## What is weak

- **The bot isn't a person.** It knows each room and each foe's habits from the first run, and it never gets better. A person
  starts worse and learns. So a person may need more runs at first, and fewer later.
- **From the third heir on, almost everybody reaches the boss** with more than 80% health, and nearly all deaths are there.
  The castle before it is a warm-up by then. Harder rooms would make the first runs too short; deeper castles might be the answer.
- **The boss does what he did, only for four times as long.** Whether that is a fight or a chore, the bot can't tell.
- About half of what the boss loses is lost to plunges, bouncing on him again and again. It is safe and strong.
- Swallow Ribbon alone brought no one further than no upgrade did. The bot dashes, but may not be good at it, so I only made it cheaper.
- Eight beginner families and twelve expert ones are few. Their numbers may be off by two heirs or so.

## For a person to judge

1. Is the boss still fun after a minute? If not, lower `HEALTH` in `tollcrab.ts` and raise his damage. That is the first number to try.
2. Does bouncing on the boss feel clever, or like cheating?
3. Do common foes take too many hits? A candleback takes over half as many again as before. The combat was liked as it was, so this matters most.
4. Is an upgrade or two after a run enough to want another run?
5. Is the first death, after two or three minutes, fair? Do you know what felled you?
6. Do the magpie and the witch feel weak at the boss? They get him down to half where the miller gets him to a third.
