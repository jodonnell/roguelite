# Balance

A bot plays whole runs by the rules, without a browser, and the numbers follow what it meets. `npm run balance` plays all of it;
the top of `scripts/balance.mjs` lists the parts. The newest round is on top.

## Where it stands: main with the harder castle, gear, folk and ten more foes

Measured after round 3, with nothing changed since. **This is where round 4 begins.**

- **Too easy: a decent player first wins at heir 3** in the middle of 20 families (1 to 5), and the aim is 6 to 12. One in five first heirs wins.
  These families play as the game opens to them, heir by heir, with the teaching castle first. Older numbers had everything open from
  heir 1, so they can't be compared exactly.
- **There is a climb now**, over the first four fights. After those only the runs that went well are left.
- **Boss fights take as long as they should:** 42 to 46 seconds with all open, 51 in the families. The aim is 35 to 55.
- **A skilled player** loses 4 to 11% in a fight, and still wins 93% with nothing bought.

Health lost in each fight, 40 runs a row, all open:

| player  | gold spent | 1st | 2nd | 3rd | 4th | 5th | 6th | health at the boss | won | boss fight, won |
| ------- | ---------- | --- | --- | --- | --- | --- | --- | ------------------ | --- | --------------- |
| decent  | 0          | 11% | 21% | 21% | 25% | 21% | 17% | 91%                | 50% | 46 s            |
| decent  | 2000       | 5%  | 16% | 14% | 15% | 14% | 14% | 97%                | 68% | 42 s            |
| skilled | 0          | 4%  | 8%  | 9%  | 9%  | 11% | 8%  | 96%                | 93% | 43 s            |

What I would try first: less healing before the boss, since nearly everybody still comes to it with about 90% of their health, and a bit more harm in
the last phases of the bosses. Not more health, which would make the fights longer. The bot takes nothing from the folk, so with their gifts it
is easier still.

## The rounds

First win is the heir who first beats a boss, in the middle of 20 families of a decent player. The aim is heir 6 to 12.

| round | first win     | boss fights won, in the middle | what was changed, and why                                                                                        |
| ----- | ------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| 3     | heir 3 to 4   | 60 s to 54 s                   | Jars hide a cake 1 in 14 times and not 1 in 7, chests 1 in 4 and not 1 in 3. Healing gave back most of what was lost |
| 2     | heir 1 to 6   | 15 s to 45 s                   | Foes dangerous instead of tough, company, cheaper first upgrades, a boss of 1500 health                          |
| 1     | not kept      | not kept                       | More health for everybody. Taken back in round 2, as it only made fights longer                                  |

Rounds 2 and 3 can't be compared with each other: the bot plays much better now, and two bosses, knacks, finds, traps and
quirks came in between.

## Round 3

**The aim isn't reached.** A decent player first wins at heir 4, and the change of this round is a small step. I took no
bigger one because the climb of the castle and all three bosses are being changed on other branches (see below). Since then the harder castle has come in: see above.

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

| boss         | decent             | skilled   |
| ------------ | ------------------ | --------- |
| tollcrab     | 13, 17, 30, 83%    | 57, 93%   |
| the pair     | 11, 27, 55, 85%    | 89, 99%   |
| eiderdowager | 53, 53, 87, 83%    | 83, 90%   |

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
