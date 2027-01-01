# Balance

A bot plays whole runs by the rules, without a browser, and the numbers follow what it meets. `npm run balance` plays all of it;
the top of `scripts/balance.mjs` lists the parts. The newest round is on top.

## The rounds

First win is the heir who first beats a boss, in the middle of 20 families of a decent player. The aim was heir 6 to 12, and is 4 to 7 since round 5.

| round | first win    | boss fights won, in the middle | what was changed, and why                                                                                                                                           |
| ----- | ------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8     | not measured | not measured                   | Fairness only, the difficulty is as in `main`: the grandmother back with the others, shorter waits at two lords, and mashing keeps nobody from striking             |
| 7     | heir 11 to 8 | not measured                   | Guards in all parts, those who were run past follow, a hunter that is drawn less by purses. Partly by richer families in other branches                             |
| 6     | not measured | not measured                   | The way to the first lord: guards, a first castle that bites, more company, more gold                                                                               |
| 5     | heir 6 to 4  | 44 s to 47 s                   | Weak families: less rage, an easier first boss, a share of each hit for each hero. Heroes much closer together                                                      |
| 4     | heir 2 to 3  | 45 s to 42 s                   | Fewer and smaller cakes, bosses that hurt more as they break, foes that hurt more farther in, a pair that might alone can't keep down, sturdier foes by candlelight |
| 3     | heir 3 to 4  | 60 s to 54 s                   | Jars hide a cake 1 in 14 times and not 1 in 7, chests 1 in 4 and not 1 in 3. Healing gave back most of what was lost                                                |
| 2     | heir 1 to 6  | 15 s to 45 s                   | Foes dangerous instead of tough, company, cheaper first upgrades, a boss of 1500 health                                                                             |
| 1     | not kept     | not kept                       | More health for everybody. Taken back in round 2, as it only made fights longer                                                                                     |

Rounds 2 and 3 can't be compared with each other: the bot plays much better now, and two bosses, knacks, finds, traps and
quirks came in between.

## What fells early ringers, and three fair mends

**The lord of part 1 and the hunter fell 4 of 5 early ringers.** Nearly all of it could be seen coming, but for some heroes two hits are the end. The difficulty
is as in `main`: what I had made harder or easier in this round is taken back.

### What fells them, in `main` as it is now

162 runs of bots that play like a beginner, 18 with each hero, as ringers 1, 4 and 8. Nobody goes home. 147 fell, 7 beat the lord, and 8 ran out of time.

| Ringer | Sees the first lord | Felled by him | By the hunter | By others, before the lord                                       | Falls after, in the middle |
| ------ | ------------------- | ------------- | ------------- | ---------------------------------------------------------------- | -------------------------- |
| 1      | 63%                 | 34 of 54      | nobody        | 14: candleback 7, sloshpot 6, a falling flat iron 1              | 2.5 minutes                |
| 4      | 41%                 | 21            | 19            | 12: puddlewick 4, biter 3, candleback 2, sloshpot 2, crumbailiff | 2.2 minutes                |
| 8      | 57%                 | 24            | 18            | 5: puddlewick 2, biter, sloshpot, spikes                         | 2.7 minutes                |

- **The Tollcrab:** his scuttle fells most, 31 of 79, then the clapper with 11. Who fell to him lived for 19 seconds in his hall, in the middle.
- **The hunter** is why ringer 4 gets no farther than ringer 1. 61 met it, it bit 40, and 37 of those fell. One bite takes 41% of all health. Half of them still
  had over 70% at the first one, and had been in that room for 18 seconds. Its rooms are all over, most often the Jar Pantry, Scullery and Porch.
- **Rooms:** the Giant Table before the lord fells ringer 1, 11 of the 14 who don't get to him. Later no room stands out.

| Hero        | Sees the lord | One hit takes | Hits in a run | Of 18, felled by lord, hunter | Fell after two hits or fewer |
| ----------- | ------------- | ------------- | ------------- | ----------------------------- | ---------------------------- |
| Angler      | 72%           | 33%           | 3.7           | 11, 1                         | 5                            |
| Beekeeper   | 50%           | 39%           | 2.7           | 8, 6                          | 8                            |
| Bellguard   | 56%           | 19%           | 6.5           | 10, 6                         | 0                            |
| Doorward    | 61%           | 21%           | 5.3           | 9, 4                          | 0                            |
| Foxglove    | 39%           | 27%           | 3.8           | 5, 3                          | 1                            |
| Grandmother | 61%           | 36%           | 3.2           | 11, 6                         | 7                            |
| Magpie      | 44%           | 34%           | 3.1           | 7, 4                          | 8                            |
| Miller      | 61%           | 14%           | 8.6           | 11, 2                         | 0                            |
| War horse   | 39%           | 25%           | 4.2           | 7, 5                          | 0                            |

**What could hardly be seen coming:** 8 of the 147 last hits, and 71 of all 737. I counted a hit if what did it was seen for under a third of a second (14), if it came within
1.5 seconds of the one before (33), from behind while others were attacking too (27), or within a second of coming in (1). Worst are the puddlewick's puddles, the sloshpot's
blots and the Tollcrab's clapper. It is seen for only 9 steps, though he winds up for long before. Nearly all else is seen for half a second to a second before.
So a beginner isn't ambushed. It feels sudden as **115 of 737 hits took 40% or more at once**, mostly from the magpie, beekeeper, angler and grandmother.

**How sure:** each share for a ringer may be off by about 13 points, each for a hero by about 23. The hunter and the Tollcrab as the first two are sure. A bot sees all and
never panics: a person is surprised more often than these numbers say. The witch's low number is partly her bot, which gets stuck in the first castle (6 of her 18 runs).

### What was mended

![He holds his tray down just after he has served, and before him otherwise](../shots/balance/tray.jpg)

| What                | Before                                                                                          | Now                                                                                                                                    | Measured                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **The grandmother** | a blow took 0.9 of itself, a riposte was 24 steps                                               | 0.75, about what the doorward stands, and a riposte is earned for 32 steps and by a blow from a little farther                         | on five lords she wins 47%, and all heroes together 54%. It was 40%. Over all eleven it is 45%, and was 44%: so only a little |
| **The Butlerfly**   | his tray kept nearly all off for 6.2 s on end                                                   | 45% gets through just after he has served. His tray is down then, and one sees it. While dishes stand on it, only his other hand sinks | 2.9 s on end. He takes as long as before, 39 s, and is won as often, 65% and 60%                                              |
| **The Insomniarch** | felt 0.3 of a blow while he is up                                                               | 0.45                                                                                                                                   | 30 s and not 34 s; won 73%, and it was 67%. The grandmother still takes 53 s there, and it was 59 s: others take 24 to 38     |
| **Mashing**         | angler, grandmother and magpie could keep an omnibus, sloshpot or puddlewick from ever striking | after about three blows that it reels from, a foe gets its own out, with its whole wind-up                                             | costs a beginner nothing: 63, 41 and 59% see the lord, and it was 63, 41 and 57%. As many hits                                |

- **How sure:** 12 fights for each hero and lord, so one of these may be off by 25 points. That the waits are shorter is sure, that the grandmother wins more is not.
- **Of the sheep and clocks,** still nobody is hit. A clock among the last sheep did hit, but made him harder, so it is out again.
- **The Butlerfly is no shorter,** only without long waits. Less health would do that.

### Yours to decide

1. **The hunter.** I tried that whoever walks in on it before it is hungry is bitten once, for at most half of what is left, and can then run from it. In 162 runs it
   felled nobody instead of 37, and ringers 4 and 8 saw the lord in 48 and 83% instead of 41 and 57%. That is a great change, so it isn't in. To have it:
   revert "Take back the hunter's small first bite". A bite of at most 70% would be the middle.
2. **Magpie, beekeeper, angler and grandmother** fall after two or three hits. I would cap what one hit takes at 40% of their health in the first part. Not the witch: she
   stands 4 common hits as ringer 4, and the other frail ones 3, so I left her.
3. **Going home with 300 gold is the best there is to do,** at least before the rule of touch: it brought about 1.5 times as much gold in a minute as going on to the lord.
   Gold that grows with each room cleared in a run is written, but not measured, so it isn't in: revert "Take back the growing pay for rooms cleared".
4. **Running past everybody** got ringers 4 and 8 to the first lord in 90 and 96%, even with a second hall that shuts in every castle, and the hunter's small bite. So doors
   alone don't stop it since touch does no harm, and that second hall is taken back. I have no good answer to this one yet.

Tried for making up for the rule of touch, and not kept: less time between strikes and more company brought a beginner from 65 to 61%, which may be chance.

### Outside of my job, and not done

- **Changed:** `hurt.ts` and `foe.ts` (mashing), the files of both lords, the grandmother's `opening.ts`, `draw/tray.ts`. `woodpecker.test.ts` puts its foe back in place, as that
  can strike meanwhile now.
- **Not measured:** the lords of the last parts with all heroes, guards that break, the lucky one. Nor how much of all harm is touch: there is none left from common foes.
- `npm run balance early` and `stay` are new. What fells ringers was counted by a script of its own that isn't kept.

## Parts two to five, and the whole run

**Whoever ran past everybody was with the lords of parts two to five 9 times in 10, after 25 seconds.** For a family that has just got there it is 6 in 10
now, about as often as for those who fight, and takes about 80 seconds. Each part is about as hard to get through as the one before, and none is a wall.
**Strong families still run through:** 8 or 9 times in 10.

![Those who were passed have come along](../shots/balance/followers.jpg)

### Each part, before and after

Decent bots with what a family has spent when it first gets there, and with two to thirty times as much. Each part is begun unhurt, without finds worn, and nobody
goes home. "Now" is with the newest `main` merged, so its new lords are in it too.

| Part | Spent | Gets to the lord, before | Now | Its health there | Beats it, of those there | Who only runs gets there, before | Now | In seconds |
| ---- | ----- | ------------------------ | --- | ---------------- | ------------------------ | -------------------------------- | --- | ---------- |
| 1    | 300   | 56%                      | 61% | 72%              | 18%                      | 56%                              | 50% | 54 to 64   |
| 2    | 3000  | 61%                      | 39% | 59%              | 14%                      | 89%                              | 56% | 23 to 91   |
| 3    | 7000  | 39%                      | 67% | 77%              | 25%                      | 94%                              | 67% | 25 to 81   |
| 4    | 14000 | 56%                      | 44% | 82%              | 50%                      | 94%                              | 50% | 27 to 75   |
| 5    | 20000 | 89%                      | 72% | 76%              | 62%                      | 89%                              | 72% | 25 to 67   |

| Strong family | Spent | Gets to the lord, before | Now | Beats it, of those there | Its fight takes, in the middle | Who only runs gets there now |
| ------------- | ----- | ------------------------ | --- | ------------------------ | ------------------------------ | ---------------------------- |
| Part 1        | 10000 | 94%                      | 94% | 94%                      | 28 s                           | 94%                          |
| Part 2        | 15000 | 89%                      | 89% | 69%                      | 64 s                           | 94%                          |
| Part 3        | 25000 | 83%                      | 89% | 75%                      | 39 s                           | 94%                          |
| Part 4        | 35000 | 89%                      | 72% | 77%                      | 48 s                           | 78%                          |
| Part 5        | 45000 | 100%                     | 78% | 71%                      | 93 s                           | 89%                          |

- **Is each part a clear step up?** Not clear, no. What a family buys on its way keeps up with each part, and somewhat outruns it: the last two lords are beaten
  more often than the first two. The fifth part is still the gentlest to walk through, though less so than it was.
- **Where they fall:** all over. The most in one room is 3 of 18 for who fights, in the halls with a hoard, and 4 of 18 for who runs, in the Ink Drip and the Dry Dock.
- **How sure:** 18 runs for each number, so each may be off by about 23 points, and single rows say little: nothing in the third part explains its 39% to 67%.
  All four rows of runners behind the first part together are 92% before and 61% now, and that is sure.

**A mistake of the last round:** the bot that "only runs" still picked up gold and cleared rooms on its way. It really runs now, and both columns here are of the new one.
So don't compare them with the 97 in 100 below.

### What was changed, and why

| What                        | Now                                                                                                                                                                    | Why                                                                                                                              |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Guards in every part**    | two halls on the only way to each lord shut. With a hall that has a hoard there are never more than two. In parts two to five it may be the very first hall            | only the first part had any                                                                                                      |
| **Those you passed follow** | if three or more are left standing in the rooms behind you, up to five of them come as one more group to the next hall that shuts. "You were followed!" Not for heir 1 | guards alone stopped nobody: a runner came to them unhurt. In 60 runs each, who fought was never followed, and who ran was in 43 |
| The hunter                  | is drawn half as strongly by 900 gold, not by 600                                                                                                                      | it felled 6 and 7 of 16 heirs 4 and 5. Purses are half as large again as when its hunger was set                                 |
| The beekeeper's bot         | points up at who hangs over her                                                                                                                                        | she took 22 s for the bell ropes and could get stuck, and takes 14 s. Nothing of hers was changed                                |
| The basket home             | stops at a slanting ceiling                                                                                                                                            | the hero went up into the stone                                                                                                  |

No foe has more health or does more damage.

### A whole run, and how many heirs it takes

16 families of decent bots, up to 16 heirs each. "Before" is `main` at the start of this round. "After" has the guards, a hunter that is drawn less by purses, and the
two branches that make families richer: a quarter of a fallen purse gets home, and a sure bundle of finds.

| What                                             | Before           | After                    |
| ------------------------------------------------ | ---------------- | ------------------------ |
| The first lord is beaten first by, in the middle | heir 11          | heir 8                   |
| The second lord                                  | heir 16          | heir 13                  |
| The last lord                                    | 1 of 16 families | 2 of 16, heirs 14 and 15 |
| A run that wins takes                            | 18 min           | 24 min                   |
| Any run, in the middle                           | 3.4 min          | 5 min                    |
| Heirs 4 and 5 felled by the hunter               | 13 of 32         | 5 of 32                  |

- **Most families need more than 16 heirs for the last lord,** and I can't say how many more. The bots are careful: from heir 8 on, about 8 in 10 go home with their gold
  instead of going on. A person who dares more wins sooner.
- Minutes are a bot's, which never stops to look. I guess twice as long for a person.
- **I changed no prices.** Richer families are quicker by about three heirs, and the first lord is at heir 8, where heir 6 to 12 was the aim.
- This wasn't measured again after the last small step (followers from three foes on) and the last merge. Several things changed at once, so I can't say how much each did.
- The 11% that the hunter felled in the last round was too low: in that measuring it never remembered whom it had felled.

### Rich families and the first lords

A lord alone, by what was spent, nine fights each:

| Spent | Tollcrab, in the middle | Fastest | The pair, in the middle | Fastest |
| ----- | ----------------------- | ------- | ----------------------- | ------- |
| 10000 | 27 s                    | 22 s    | 52 s                    | 38 s    |
| 35000 | 19 s                    | 11 s    | 31 s                    | 24 s    |
| 70000 | 16 s                    | 7 s     | 26 s                    | 21 s    |

**I changed nothing here,** as what would help is for you to decide, and is in the files of the lords or of the gate. In the order in which I would do it:

1. **Let the gate lead there.** For a family that has beaten the first lord three times, the page of the gate opens with the deepest part chosen, not the first. Small, and no fight gets longer.
2. **A lord shows each of its phases.** When it cracks, it can't be hurt until it has made its first new attack. That adds 3 to 5 seconds a phase, in which one dodges, and it can't be skipped by damage.
   It is mechanics and not health, but each lord needs it in its own file.
3. Not this: more health for lords by what the family has spent. That is the slog, and takes back what was bought.

### If it is too hard now, turn these three

1. `FOLLOW_MOST` in `src/sim/siege.ts`: 5. How many of those who were passed follow.
2. `MOST_SHUT` in `src/sim/siege.ts`: 2. How many halls shut in each part.
3. `HALF_FULL` in `src/sim/hunter/hunter.ts`: 900. More keeps the hunter away for longer.

### What is weak

- Strong families still run through. Five followers are nothing to them. More of them, by what was spent, would stop them, but I'd first see whether you run at all.
- `claude/small-mends` isn't in `main` yet. I measured families with it, but it isn't merged here.

### Please judge

- "You were followed!": is it understood that it is because you ran?
- Is a shut gate in the very first hall of the deeper parts too soon?

`npm run balance deep` measures all of this in about 24 minutes, `deep runners` only the runners in 6, and `legacies decent 2` the families.

### Outside of my job

Three commits of `claude/tester` are in here as they were, as more shut halls made one of their bugs matter: who stands in a shut gate, waves on ledges, and slanting ceilings. The sound of
feet behind the gate is mine. The bot still doesn't look for the Turnkey's keys: that isn't small, and only matters with that candle lit.

## The way to the first lord: no longer a walk

You said three times that the castle is too easy, and the castle more than the bosses. You were right, and the reason was plain: **whoever only ran
past everybody was with the lord in under two minutes, 97 times in 100 on the very first run, with two thirds of their health.** Guards end that.

![The guard room of the first castle](../shots/balance/way-guardroom.jpg)
![The band room, where the castle begins to bite](../shots/balance/way-bandroom.jpg)

### Before and after

How many decent players get to the hall of the first lord. "If they go on" means that nobody takes the basket home before. Nobody finds weapons or gear in
these numbers, before or after, as those are going away.

| Heir   | Before, if they go on | Now     | Aim      | Before, only running | Now |
| ------ | --------------------- | ------- | -------- | -------------------- | --- |
| 1      | 91%                   | **35%** | a third  | 97%                  | 44% |
| 2 to 3 | 72%                   | **52%** | 40 to 50 | 91%                  | 81% |
| 4 to 6 | 64%                   | **61%** | 60 to 70 | 80%                  | 75% |

- **An upgrade is felt as getting farther now:** heirs 2 to 6 get there in 50, 53, 59, 59 and 66%. Before it was 72, 72, 53, 59 and 78%, so buying changed little.
- **Hits on the way cost heir 1 as much as 95% of its health** on the average, and cakes give back 7%. It was 42%. Who gets there has a third left.
- **The hunter** fells 11% of heirs 2 to 6, and one in ten is meant.
- **As families live,** with the basket, 11% of heirs 2 and 3 and 27% of heirs 4 to 6 stand before the lord. 45 and 41% go home before.

**How sure it is.** 48 families for heir 1 now, 32 for all others. So a number of one heir may be off by about 17 points, and one of two or three heirs by about 10 to 12.
The bots are decent, and you are better, so expect to get farther than they do.

### What was changed, and why

| What                      | Before                                      | Now                                                                                                                                  | Why                                                                                                                                              |
| ------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Guards**                | none                                        | the last two halls before the first lord that nobody gets around shut until their foes and one more group have fallen, or a champion | nobody runs past everybody any more. No hoard, as it is the way and not a prize                                                                  |
| Band room                 | empty                                       | two chargers and one that spits                                                                                                      | here the lessons are over                                                                                                                        |
| Guard room                | 4 foes                                      | 6, on the floor, on two heights and in the air                                                                                       | one keeps you busy while another strikes from elsewhere                                                                                          |
| Supper for One            | at most 4 foes, and one could leave         | 7 and four more, behind gates                                                                                                        | nearly all first heirs who fall do so here                                                                                                       |
| Boldness below stairs     | none for heir 1, half for heir 2, up to 0.6 | the same for all, up to 0.65                                                                                                         | foes wait less for each other, and hit up to 39% harder in the last halls. It was 36% from heir 3 on, and nothing for heir 1. Not in the lessons |
| Company                   | 2 more foes for each heir gone              | 3                                                                                                                                    | the second castle was nearly as empty as the first                                                                                               |
| Sloshpots that come along | beside the others                           | on a ledge over them, if one jump gets there                                                                                         | a fight on two heights                                                                                                                           |
| Gold in rooms             | 0.55                                        | 0.85                                                                                                                                 | what comes home buys more. Deeper parts still pay a fifth more each                                                                              |

Foes have no more health, and warn for as long as before. They still never strike in the same moment. The three lessons and the spare room are as gentle as they were.
Cakes are as they were. All healing gives back less than half of what was lost (7% to heir 1, 45% to heirs 4 to 6), and not most of it.

### What is weak

- **Running still works too well for heirs 2 to 6.** The gates hold a runner, but three in four get through them with about 60% of their health. A third guard
  would mend that, and make castles longer, so I left it.
- **The next upgrades come later.** The boots of the first heir always buy two or three. The next one is there for heir 3 in 14 of 32 families, and for heir 4 in 22. It
  was 25 and 28. Four never got one in six heirs. Gold doesn't help there: whoever falls brings nothing. If that is too harsh, let who falls keep a small part.
- **Only the first part** has guards. Its boldness lifts the last halls of the deeper parts by a little too, and the gold is more everywhere. I didn't measure those parts.
- Supper for One is large, and behind shut gates the last foe may have to be looked for.

### If it is too hard now, turn these three

1. `MOST_SHUT` in `src/sim/siege.ts`: 2. With 1, only the hall right before the lord shuts.
2. `LAST_IN_FIRST` in `src/sim/climb.ts`: 0.65. How bold foes are in the last halls of the first part. Try 0.5.
3. `MOST_AT_FIRST` in `src/sim/firstCastle.ts`: 7. How many foes a room of the first two castles has. Try 5.

### Please judge

- Is Supper for One a good fight on the first evening, or a wall?
- Do gates in the last two halls feel like guards, or like being held up?

`npm run balance way` measures this: 16 families in about 9 minutes, and `way 3 heirs=1` the first castle alone in 2 to 3.

### Outside of my job

`carry`, `hurt` and the lords are untouched. Tests of the almanac and of sieges tell guards from halls with waves now.

## Round 5: weak families, and nine heroes close together

A family begins with half its health and two thirds of its damage now (`claude/tree`), four heroes fight in new ways (`claude/play-9`), and castles hold
less (`claude/pacing`). All of that is in these numbers. "Before" is round 4 with the weak start on top.

### How it stands, for a decent player

- **The first win** comes at heir 4 in the middle of 16 families, at the earliest at heir 2 and at the latest at heir 8. The aim is 4 to 7. Six of the 16
  won before heir 4, so it is at the easy end.
- **A won boss fight** takes 47 s in the middle for those families. The aim is 35 to 60.
- **The first heirs** fall after 2.4 to 4 minutes of the bot, which hurries. A person takes about twice as long, by the guess of `claude/tree`.
- **The first boss** was beaten in 4% of fights with 2000 gold spent, and is in 43% now.
- **All nine heroes** win 28 to 63% of their fights with bosses with 2000 gold spent. It was 3 to 43%.

### Each hero against each boss

Won, of 8 fights each. 2000 gold is about what a family has spent by heir 5 or 6. The last columns are of all 40 fights of a hero, and may be off by 15 in a hundred.

| hero        | Tollcrab | the pair | Eiderdowager | Hundredwight | Stenotaph | all, 2000 gold | before | all, 10,000 gold | before |
| ----------- | -------- | -------- | ------------ | ------------ | --------- | -------------- | ------ | ---------------- | ------ |
| warhorse    | 63%      | 50%      | 88%          | 63%          | 50%       | **63%**        | 35%    | 85%              | 48%    |
| angler      | 50%      | 75%      | 25%          | 63%          | 88%       | **60%**        | 43%    | 85%              | 57%    |
| magpie      | 38%      | 100%     | 50%          | 63%          | 25%       | **55%**        | 25%    | 70%              | 40%    |
| grandmother | 25%      | 75%      | 38%          | 75%          | 38%       | **50%**        | 23%    | 80%              | 40%    |
| beekeeper   | 25%      | 50%      | 25%          | 75%          | 50%       | **45%**        | 43%    | 80%              | 55%    |
| doorward    | 88%      | 50%      | 50%          | 13%          | 25%       | **45%**        | 20%    | 78%              | 13%    |
| miller      | 38%      | 50%      | 38%          | 38%          | 38%       | **40%**        | 5%     | 98%              | 25%    |
| foxglove    | 25%      | 25%      | 50%          | 25%          | 38%       | **33%**        | 15%    | 73%              | 23%    |
| bellguard   | 38%      | 0%       | 0%           | 38%          | 63%       | **28%**        | 3%     | 85%              | 15%    |

The beekeeper and the horse, whom you felt so differently at the organ pair, win as often there now, in 39 and 44 s.

### What was changed

| What                              | Before                                | Now                                                                           |
| --------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------- |
| Rage: Tollcrab                    | 1.05, 1.3, 1.6                        | none at first, then 1.1 and 1.25                                              |
| Rage: Eiderdowager                | 1.2, 1.5, 1.9                         | none at first, then 1.2 and 1.5                                               |
| Rage: Hundredwight                | 1.2, 1.4, 1.7                         | none at first, then 1.2 and 1.5                                               |
| Rage: the pair                    | 1.3, and 1.9 for the one that is left | none, and 1.5 for the one that is left                                        |
| Tollcrab, as it is the first boss | 1700 health, hits of 18 to 22         | 1450 health, hits of 15 to 18, and a twelfth of a second more between attacks |
| One hit on an unhurt hero         | could fell the slight ones            | never takes more than 80%, whoever deals it. Only candles add to that         |

**Each hero takes a share of its own of every hit:** bellguard 0.6, foxglove 0.72, miller 0.75, doorward 0.88, grandmother 0.9, warhorse 1.25, the others all of it. It is
`tender` in the stats, and works beside what a family buys. The angler has 72 health instead of 78. I chose this as it changes nothing of how a hero moves
or strikes, so the bellguard's sword is as you approved it.

**Kept from round 4:** the pair can't be kept lying down, the grandmother and the doorward are mended, cakes are rare and small, and foes hurt up to 1.6 times as much deep in the castle.
Cakes didn't have to be taken back: a cake of 16 is a quarter of the health of a new hero. The numbers of the tree are untouched.

### What I looked at and left alone

- **The first siege** isn't too hard: 14 of the 15 heirs with one in their castle came to the boss, and one fell while its gates were shut. Of all others 56% came to the boss.
- **Heir 2 has the hardest time:** 44% come to the boss, after 94% of the first heirs, who have a small castle of their own. It is the first full castle with only three upgrades.
- **The beekeeper's stings:** she isn't ahead any more.

### What is weak

- **The bellguard** won none of 16 fights against the pair and the Eiderdowager with 2000 gold. He is slow, and his wins against the Stenotaph took 120 s, where the aim is 80. Only more damage would
  mend that, and his sword is approved: that is yours to decide.
- **Some pairs are still far apart:** the doorward wins 88% against the Tollcrab and 13% against the Hundredwight. With 8 fights each, one alone says little.
- **The fast ones are quick against some bosses:** the war horse beats the Eiderdowager in 24 s, the beekeeper the Hundredwight in 25 s.
- **Not measured again:** the climb through the castle fight by fight, families of beginners and experts, and candles with the new tree.
- **Families were measured before** the last small change to the war horse, the bellguard and the foxglove.

### What a person should judge

1. Is the Tollcrab a fair first boss: feared by the first heirs, and beaten by the fourth or fifth?
2. Does the bellguard feel sturdy, or do hits on him feel like nothing?
3. The organ pair, once as the beekeeper and once as the horse: are they about as hard now?

### Outside of my job

- `test/bot/`: families buy no other heroes when only their strength is measured, killers are named by the rules, and ways through rooms are kept between measurings.
- `npm run balance` plays fewer families. With 4 cores 8 of them take about 3 minutes, and all heroes against all bosses about 13. That is more than the
  minute that was asked for. For one boss it is 2 to 3 minutes, for one hero 1 to 2.
- Two tests took longer than they may at GitHub: a castle for the beekeeper with good manners is given up sooner if the bot is lost in it, and
  the hidden rooms are tested door by door.
- Tests of `help`, `hurt`, `knack`, `tricks`, `candles` and `takeItBack` know now that a hero may take only a part of a hit.

## Round 4: nine heroes, and a pair that could be kept lying down

**This is a stop on the way.** Runs that go on after a boss, weaker heroes with many more upgrades, and new styles for the four newest heroes are
being built on other branches. So I didn't chase the first win of a family. What is here should hold whatever becomes of those.

### What I found

- **You were right about the organ pair**, and the bot shows it too, if it plays like a beginner: the beekeeper won 6 of 8 fights, the horse none.
  The cause was one rule. A "mighty" blow knocks one of the pair flat, whatever it does, and each bee that landed was mighty. So the
  pair lay on the floor for more than half of her fight. The grandmother's answers did the same, about 60 times in a fight.
- **Ten candles changed nothing** for a late family, as nothing lived long enough to strike.
- **Cakes gave back two thirds of what the castle took.**

### What I changed

| What                              | Before                                                | Now                                                                                                                                                                                                            |
| --------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The pair, hit by might alone      | falls flat every time                                 | only if it is in the middle of an attack, and not twice in a row. Real answers always work                                                                                                                     |
| Bosses, each time that they break | hurt the same                                         | hurt more: Tollcrab 1.05, 1.3, 1.6 times, Eiderdowager 1.2, 1.5, 1.9, the pair 1.3, and 1.9 for the one that is left, Hundredwight 1.2, 1.4, 1.7. But rage never takes more than 60% of all health in one blow |
| Foes deeper in the castle         | bolder                                                | bolder, and in the last rooms before the boss they hurt 1.6 times as much                                                                                                                                      |
| Cakes                             | heal 25                                               | heal 16. In 1 of 30 jars (14 before), 1 of 10 chests (4). Every other champion still has one, as it is shown before the fight now                                                                              |
| Each candle                       | foes hit harder                                       | foes also stand 12% more, and hit less hard for it: 1.8 times with all ten, not 2.9                                                                                                                            |
| The grandmother's found spells    | filled 1.5 times too fast, and hit a third too weakly | both as for others                                                                                                                                                                                             |

**No foe has more health without a candle.** With candles they do, in effect: a blow takes less from them. The user wanted no fight to be made hard by health, so
judge whether that is fine there. It is one number, `STURDIER` in `src/sim/candles/candles.ts`.

What hurts more goes by how far a room is from the start, not by how many heirs there were. For runs with several parts, `boldnessAt` in `climb.ts` and `harmOf` and
`lossOf` in `help.ts` are the places to count the depth.

### Before and after

A decent player, all open, 40 runs a row. A share of runs won may be off by 15 in a hundred. This was measured before the last merge, so without the fourth boss, hidden rooms and new weapons, and with a cake from 1 of 4 champions, not of 2.

| gold spent | health at the boss | fell before the boss | won        | boss fight, won |
| ---------- | ------------------ | -------------------- | ---------- | --------------- |
| 0          | 89% to 75%         | 13% to 27%           | 60% to 43% | 41 s to 37 s    |
| 2000       | 96% to 83%         | 3% to 15%            | 85% to 50% | 37 s to 34 s    |

Healing gave back 64% of what was lost with nothing bought, and 50% when I last measured that, halfway through the round.

![Health that a fight costs](../shots/balance/climb-4.png)

The climb isn't smooth yet: it rises over the first three or four fights, and after those only the runs that went well are left.
Families first win at heir 3 in the middle of 20 (2 to 5), after heir 2 before. A won fight takes 42 s there, by the numbers before the last small change to the Tollcrab.

Candles, for families that have bought a great deal, 15 runs a row:

| upgrades | candles | won      | a won fight |
| -------- | ------- | -------- | ----------- |
| about 47 | 0       | 15 of 15 | 20 s        |
| about 47 | 5       | 14 of 15 | 29 s        |
| about 47 | 10      | 5 of 15  | 39 s        |

### Each hero against each boss

Won by a decent player, from the door on and unhurt, 12 fights each, with 0 and with 1800 gold spent. In brackets the health that was left after the fights that were won
with 1800 gold, and how long those took.

| hero        | Tollcrab            | the pair, before | the pair, now         | Eiderdowager        | Hundredwight        |
| ----------- | ------------------- | ---------------- | --------------------- | ------------------- | ------------------- |
| bellguard   | 8, 42% (28%, 50 s)  | 8, 33%           | 17, 33% (21%, 59 s)   | 17, 75% (39%, 41 s) | 17, 33% (46%, 78 s) |
| miller      | 8, 33% (20%, 39 s)  | 8, 67%           | 25, 58% (27%, 53 s)   | 42, 67% (40%, 36 s) | 42, 92% (68%, 40 s) |
| magpie      | 0, 17% (35%, 30 s)  | 50, 75%          | 50, 83% (79%, 34 s)   | 33, 58% (55%, 24 s) | 75, 83% (90%, 30 s) |
| grandmother | 0, 17% (74%, 30 s)  | 100, 100%        | 100, 100% (75%, 33 s) | 42, 75% (40%, 25 s) | 83, 92% (79%, 22 s) |
| foxglove    | 0, 0%               | 8, 8%            | 8, 8% (57%, 31 s)     | 17, 50% (66%, 26 s) | 8, 8% (42%, 79 s)   |
| beekeeper   | 0, 8% (28%, 42 s)   | 100, 100%        | 8, 42% (55%, 44 s)    | 8, 50% (66%, 43 s)  | 33, 83% (70%, 40 s) |
| warhorse    | 58, 92% (28%, 25 s) | 75, 92%          | 75, 83% (66%, 29 s)   | 67, 83% (66%, 21 s) | 17, 50% (56%, 26 s) |
| doorward    | 92, 92% (59%, 29 s) | 67, 83%          | 67, 83% (57%, 36 s)   | 25, 50% (55%, 34 s) | 33, 58% (62%, 61 s) |
| angler      | 0, 0%               | 0, 8%            | 0, 0%                 | 8, 0%               | 0, 17% (76%, 44 s)  |

The Hundredwight and the Eiderdowager were measured last, after the newest merge and the limit on one blow. The Tollcrab and the pair were measured shortly before.

"Before" is with the harm of bosses as it is now.

### What is weak

- **The foxglove never beat the Tollcrab** in these fights, nor in 8 played by the skilled bot. It runs her over: she has 65 health. With 20 upgrades and more she did, in both runs that I have of that.
  Her health belongs to `claude/tree` now. If it is halved, look at her first.
- **The grandmother still beats the pair every time**, though no longer unhurt. The rest of it is her style, which I left alone.
- **The angler loses nearly everything, and the doorward and the horse win too much** with the bot. `claude/play-9` has them, so I only report it.
  The bot doesn't feel that the horse is hard on the pair: it never tires, and turns in time. Trust the user there, not the table.
- **The Tollcrab is still the hardest boss** for most: with some upgrades a third of its fights are won, and about half of the others'. And fights won by the quicker heroes take 20 to 35 s, less than the aim of 35 to 55.
- **The Stenotaph isn't in this round.** He came in at the very end. Measured on another branch with the new upgrades, heroes differ far too much against him: with 16000 gold the doorward won 8 of 8, and four heroes 1 or none. That is where the next round begins.
- **Late families without candles come to the boss unhurt.** That hangs on what upgrades do, so it waits for the next round.
- I didn't touch how long the foes warn, though I may: warnings are the heart of the fights.

**Prices of upgrades** are for `claude/tree`, and I changed none. I would have made them dearer: a family wins with four or five upgrades, and has those at heir 3.

### What a person should judge

1. The pair, with the beekeeper: is it a fight now? And do her bees still feel strong?
2. The Hundredwight was made at the same time as this round, and I made him hit harder: is he fair?
3. Are cakes still a joy, now that they are rare and small?
4. The last phase of each boss: a threat, or unfair?
5. Ten candles: exciting, or a slog?

### Outside of my job

- `src/sim/heroes/knacks/doorward.ts` and `door/door.ts`: he grew stronger for good by putting gear on while his door was away. A bug, with a test.
- `src/sim/hurt.ts`, only to pass on what kind of blow it was, and to count the candles.
- The bot has what both branches had taught it: tricks with knacks and spells from here, each hero's style, lost ways and late dashes from main. It counts on two found spells.
- `test/sim/quirks/castle/castle.ts`: its bot plays without tricks, as it took over a minute for one castle. The soaks do so too.
- `npm run balance matches` is from `claude/play-9`. It also tells the health left and the time now, and can be about one boss.

## Round 3

**The aim isn't reached.** A decent player first wins at heir 4, and the change of this round is a small step. I took no
bigger one because the climb of the castle and all three bosses are being changed on other branches (see below).

### The climb

![Health that a fight costs, by how far it is](../shots/balance/climb-1.png)

| player  | gold spent | 1 to 2 screens | 3 to 4     | 5 to 6     | boss       | healed, of what was lost | health at the boss | won        |
| ------- | ---------- | -------------- | ---------- | ---------- | ---------- | ------------------------ | ------------------ | ---------- |
| decent  | 0          | 20% to 20%     | 19% to 22% | 21% to 26% | 87% to 79% | 64% to 58%               | 83% to 80%         | 13% to 20% |
| decent  | 2000       | 12% to 11%     | 10% to 14% | 16% to 9%  | 77% to 71% | 57% to 41%               | 97% to 93%         | 50% to 57% |
| skilled | 0          | 7% to 7%       | 6% to 5%   | 8% to 5%   | 51% to 55% | 23% to 17%               | 97% to 96%         | 85% to 78% |
| skilled | 2000       | 5% to 6%       | 3% to 4%   | 3% to 4%   | 34% to 34% | 13% to 19%               | 98% to 97%         | 98% to 95% |

40 runs a row, before and after the cakes. Rooms 7 to 8 screens away are left out, as there are too few.

- **There is no climb.** A room far from the start costs about as much as the first, and the boss three to eleven times as much.
- **The castle costs a skilled player next to nothing**: they come to the boss with 96% of their health.
- **Healing is part of why.** Before the change a run ate nearly 7 cakes: 4 from jars, 1.3 from chests, 1 from foes and half a one from hoards.
  I cut only the first two. Hoards and troves are dared for, so they give as much as before.

### Bosses

From the door on and unhurt. Won by a decent player with 0, 700, 2500 and 8000 gold spent, and
by a skilled one with 0 and 2500:

| boss         | decent          | skilled |
| ------------ | --------------- | ------- |
| tollcrab     | 13, 17, 30, 83% | 57, 93% |
| the pair     | 11, 27, 55, 85% | 89, 99% |
| eiderdowager | 53, 53, 87, 83% | 83, 90% |

The pair is from 150 fights for each number, with traps and quirks in the game. The other two are from 30, and from before those. The eiderdowager is
the easiest for a decent player, the tollcrab the hardest. Mere mashing never wins.

**Do the bellguard and the grandmother break the pair by going through guards? No.** Won by hero, 30 fights each:

| gold spent, decent | bellguard | foxglove | grandmother | magpie | miller |
| ------------------ | --------- | -------- | ----------- | ------ | ------ |
| 0                  | 20%       | 0%       | 7%          | 23%    | 7%     |
| 700                | 57%       | 0%       | 17%         | 43%    | 20%    |
| 2500               | 73%       | 10%      | 53%         | 77%    | 63%    |
| 8000               | 87%       | 80%      | 77%         | 90%    | 93%    |

The bellguard does well, but the magpie does as well without such a blow, and the grandmother is in the middle. So I changed nothing.
**The foxglove is far behind** until much is bought. A skilled one wins 77% with nothing, so it can be done. It should be looked at again
once its own attack and dash are in.

### Gold

Everybody could buy something after every run. A run brings about 700 gold at first and 1000 to 1600 later. Of 716 gold, 437 came from
foes, 189 from chests, 105 from jars, 51 from hoards and 18 from troves. Champions weren't counted by themselves. Prices are unchanged.

### The bot

It uses knacks, spells, held attacks and what it finds, buys from the seller, stands on ledges and furniture, and sees traps. It tries a
few of these by the real rules in a copy of the run before it does one. It no longer stands still for minutes, which had made the older
numbers too low.

### How sure this is

- A row of 40 runs may be off by 15 wins in a hundred, so **no change in the wins above is more than chance**. Neither is heir 3 to 4 by
  itself. That less is healed is what was changed directly, and three of the four rows show it.
- Families and climbs are from main with traps and quirks, before the painted things, which change no rules.
- The bot plays with 6 of the more than 20 quirks, and picks finds and upgrades at random. It knows every attack from the first run, which a
  person doesn't, so a person should need more heirs.

### What is weak, and next

- Not measured this round: single foes, rooms, upgrades and beginners.
- I left the climb and the health of the bosses to the branches that were changing them. They are in main now, and it didn't get to heir 6 by itself.
- Heroes are untouched, also the miller, until their own attacks, dashes and defences are in.

### For a person to judge

1. Is a cake now a joy, or missed? A jar in 14 has one.
2. Is it right that a skilled player beats a boss with the first heir about four times in five?

### What I touched outside my job

- `src/sim/props.ts`: two odds.
- `src/sim/heroes/knacks/bellguard.ts`: three constants that only it uses are no longer exported.
- `test/sim/quirks/castle/castle.ts`: its sleepy bot tries four tricks at once and hits ten times as hard instead of six, or the pair
  took it over two and a half minutes. The limits that find a run that is stuck are the same.

## Round 2

This is the second round. The first made the game harder by giving everybody more health, which made every fight longer and took
from what was liked most. Now **common foes fall in as many blows as they did in the build that was played**, and are dangerous
instead.

### The bot

It is in `test/bot/`. It sees the game late, now and then overlooks a wind-up or presses the wrong thing, and buys upgrades
at random between runs. It has three levels: a beginner sees everything 350 ms late, a decent player 250 ms and an expert 200 ms.

### Before and after

"Before" is the build that was played.

|                                       | before    | after                | aim              |
| ------------------------------------- | --------- | -------------------- | ---------------- |
| decent: first win, in the middle      | heir 1    | heir 6               | heir 6 to 12     |
| decent: first wins, all 20 families   | heir 1, 2 | heir 2 to 9          |                  |
| decent: families that win by heir 5   | 20 of 20  | 5 of 20              |                  |
| decent: heir 1 wins                   | 80%       | 0%                   | hardly any       |
| decent: boss fights won, in seconds   | 15        | 23 to 65, middle 45  | 45 to 75         |
| decent: bought something after a run  |           | 100%, also the first | nearly every run |
| expert: first win, in the middle      | heir 1    | heir 3               |                  |
| expert: heir 1 wins                   | 100%      | 25% (3 of 12)        |                  |
| expert: boss fights won, in seconds   | 14        | 36 to 85, middle 53  | 45 to 75         |
| beginner: first win, in the middle    | heir 3    | heir 18              |                  |
| beginner: boss fights won, in seconds | 7 to 18   | 27 to 46, middle 35  | 45 to 75         |

A decent family, heir after heir, now:

| heir | upgrades | won | at the boss | rooms cleared | minutes | gold | health at boss | boss left |
| ---- | -------- | --- | ----------- | ------------- | ------- | ---- | -------------- | --------- |
| 1    | 0        | 0%  | 55%         | 7.0           | 2.7     | 439  | 53%            | 79%       |
| 2    | 2.9      | 5%  | 90%         | 8.9           | 3.4     | 687  | 58%            | 69%       |
| 3    | 6.3      | 5%  | 84%         | 8.1           | 3.0     | 670  | 66%            | 52%       |
| 4    | 9.1      | 11% | 100%        | 8.6           | 3.2     | 730  | 77%            | 40%       |
| 5    | 10.9     | 6%  | 100%        | 8.8           | 3.2     | 800  | 88%            | 44%       |
| 6    | 13.1     | 47% | 100%        | 8.1           | 2.8     | 882  | 94%            | 22%       |
| 8    | 16.3     | 50% | 100%        | 9.3           | 3.2     | 1173 | 93%            | 13%       |

After the first round, the third heir came to the boss with 87% health. Now it is 66%, and over 80% only from the fifth on.

#### Heroes

Played decently, 14 runs each, so a win more or less is chance. "Boss left" says more than the wins.

| hero        | won with no gold spent, before | after | at the boss, after | won with 1800 spent, before | after | boss left, after |
| ----------- | ------------------------------ | ----- | ------------------ | --------------------------- | ----- | ---------------- |
| bellguard   | 86%                            | 0%    | 29%                | 100%                        | 0%    | 49%              |
| foxglove    | 50%                            | 0%    | 57%                | 100%                        | 0%    | 51%              |
| grandmother | 57%                            | 0%    | 36%                | 100%                        | 0%    | 45%              |
| magpie      | 29%                            | 0%    | 36%                | 100%                        | 0%    | 52%              |
| miller      | 100%                           | 0%    | 57%                | 100%                        | 36%   | 16%              |

#### Foes

Health that a decent player loses to each one met, with 700 gold spent.

| foe        | before | after |
| ---------- | ------ | ----- |
| tollcrab   | 19.2   | 70.3  |
| omnibus    | 4.0    | 8.1   |
| buttress   | 4.2    | 6.0   |
| puddlewick | 1.5    | 4.6   |
| moonbob    | 7.3    | 4.5   |
| biter      | 1.5    | 3.0   |
| candleback | 1.1    | 2.9   |
| sloshpot   | 1.0    | 2.1   |
| leaflet    | 1.6    | 2.1   |
| overdue    | 0.5    | 1.6   |
| dingle     | 0.6    | 0.5   |

The hardest rooms are `sunkenKitchen` 28.9, `twinTowers` 26.8 and `giantTable` 26.0; before, the hardest hall took 15.3. No room
stands out, and a room takes about 24 seconds, three or four more than before.

#### Upgrades

Two levels of one upgrade and nothing else, 24 runs each. "None" is the same without any.

| upgrade       | at the boss | boss left |
| ------------- | ----------- | --------- |
| none          | 33%         | 72%       |
| deepPurse     | 58%         | 85%       |
| nimbleWrists  | 63%         | 71%       |
| cloudBoots    | 67%         | 67%       |
| honeyThimble  | 67%         | 74%       |
| porridge      | 67%         | 73%       |
| swallowRibbon | 67%         | 76%       |
| heavyHeels    | 71%         | 73%       |
| whetstone     | 71%         | 71%       |

### What I changed

All of it is compared with the build that was played.

- **Common foes** have their old health. They do more harm: biter 12 to 18, candleback 16 to 20, sloshpot 8 to 12 and its blot 14
  to 20, puddlewick and its puddle 12 to 16, omnibus 15 to 17, overdue 6 to 10, dingle 6 to 8. The buttress has 13 instead of 14. No
  wind-up is shorter. A test keeps every attack of a common foe at about a quarter of the frailest hero's health or less.
- **Company:** the further a room is from the start, the more foes come along: one more with each room after the first, five at
  most. Each foe says who goes with it (a dingle with who it can ring for, a puddlewick with what comes from above), and they
  stand near each other, never near a door. Gold rises by 6% with each room. This is `src/sim/company.ts`.
- **Heroes** have their old damage. Health: bellguard 100 to 110, foxglove 70 to 85, grandmother 85 to 95, magpie 75 to 115, miller 150
  to 130. Foxglove's fireflies come a little more often.
- **Prices** begin low and grow by more: porridge 80, deepPurse 90, whetstone and swallowRibbon 140, heavyHeels 160, honeyThimble 170,
  nimbleWrists 190, cloudBoots 260. Each level costs 2 to 3.2 times the last. Heavy Heels add 0.2 to a plunge for each level, not 0.3,
  and the Honey Thimble heals 1 for each level, not 1 and 2 more for each level.
- **The boss** has 1500 health instead of 340, three phases, five new attacks and claws that count. See below.
- **A jar:** the first round took a jar out of `fineDesk` and called it a foe. It is back.

### The tollcrab, also for who draws it

**This is the old fight.** It has another now, which `boss-a.md` tells of.

`foe.cracks` is 0, 1 or 2. It cracks at 68% and at 34% of its health: mood "rest", attack "crack", for 60 steps in which nothing hurts
it. Its times get shorter with each phase, to 72% in the last, which is what they were in its old second half.

| phase | between attacks                     | attacks                               |
| ----- | ----------------------------------- | ------------------------------------- |
| 1     | creeps nearer                       | toll, scuttle, peal                   |
| 2     | sidles off, to where no weapon gets | toll, scuttle, peal, echo, hang, drop |
| 3     | hops at the hero, bell and all      | scuttle, echo, hang, drop, fling      |
| any   | after three bounces on it in a row  | shrug                                 |

While it is idle, and as it scuttles, its bell is pulled down and blows do nothing.

| attack  | wind-up                                            | strike                                                     | answer                              | opening                          |
| ------- | -------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------- | -------------------------------- |
| toll    | heaves its bell up, claws beside it                | slams it down, a wave runs each way                        | jump                                | claws flat on the floor          |
| scuttle | leans back, one claw raised ahead                  | runs claw first into the wall                              | jump over it                        | the claw is stuck in the wall    |
| peal    | claws low                                          | tosses chips up, which fall around the hero                | walk out from under them            | claws flat on the floor          |
| echo    | hums, claws held up as if to listen                | listens; a wave comes from each wall                       | jump one by one, or where they meet | long: it listens on, claws up    |
| hang    | takes hold of its rope with both claws             | hauls itself up and swings along over the hero             | keep walking                        | none, goes on to drop            |
| drop    | hangs quite still, the rope creaks, claws spread   | falls                                                      | step aside                          | the longest: its bell is stuck   |
| fling   | one claw takes hold of the bell, far back and high | the bell slides past the hero and back; the crab sits bare | jump it, twice                      | while the bell is out, and after |
| shrug   | tucks its claws in and hums                        | rings go out from the bell and throw off who is on it      | get down and aside                  | dizzy, but guarded from above    |

**Claws.** A foe can have `parts` now: boxes beside its body, given by its mood, attack and steps. `clawsOf` in
`src/sim/foes/tollcrabClaws.ts` gives the two claws, the one ahead first, with `box` and `hurts`. **Draw each claw in its box**, 100 wide and
74 high. They reach 200 to each side while it is calm, 235 in a slam, and 265 ahead in a scuttle; the body is 115.

- They hurt only in a strike, and only when `hurts` says so. A claw that hangs there while the boss is calm does no harm.
- A blow at a claw takes what a blow at the body does, and one that meets both counts once. When the bell is shut, so are they.
- After a scuttle the claw is stuck, and can be hit from where the body is out of reach.

**Until it is redrawn, the claws are hit where none is seen:** the glass still has them tucked in. New attacks show its plain wind-up,
strike and rest. The flung bell is a big chip for now, and the knell plain rings.

### What I touched outside my job

- `src/draw/effects.ts` and `src/draw/shots.ts` know the crack, the bell and the knell. In the drawing of the tollcrab, only when its two other
  cracks open: that went by its old 340 health, and goes by `foe.cracks` now.
- `src/sound/` has the crack and a warning for each new attack, each tested to last as long as its wind-up.
- `strike.ts`, `hurt.ts` and `stepShots.ts` look at parts too, and count bounces. How the hero moves and how a hit feels are untouched.
- Shots can slow down and turn (`drift`), and go on after they hit (`goesOn`).

### What is weak

- **Fights with the boss are at the short end.** Half of the won ones of a decent player are under 45 seconds, and the shortest is 23. Those
  are the miller's, whose plunges are the strongest. More health would make the others' fights a chore.
- **The miller is the best at the boss, by far**, and the other four are close together. Giving him less damage would change his feel,
  so I took health from him and no more.
- **A beginner needs 18 heirs**, and one family of eight didn't win in 25. The bot never learns, and a person does, so it should be fewer.
- **Rooms far from the start are crowded**, with up to five foes more than were drawn.
- **From the fifth heir on, nearly everybody reaches the boss**, with over 80% health. It is later than it was, but it still happens.
- **The bot isn't a person.** It knows every attack from the first run, so it can't say whether the new ones are clear to somebody who sees them for
  the first time.
- Twenty families are few: the middle may be off by an heir.

### For a person to judge

1. Is each new attack of the boss understood the second time it comes? Echo and fling are the ones I am least sure of.
2. Is the last phase wild, or only messy?
3. Does the shrug feel like an answer to bouncing, or like a punishment? Three bounces are free.
4. Are five more foes fun, or too much? `MOST_COMPANY` in `company.ts` is the number.
5. Is it fair that the boss can't be hurt between its attacks?
6. Is the miller too good?
