# Playtest

A critic plays the newest `main` and says what would make it better. The newest round is on top.

## Round 7, at 5b87813b to 4e244856

**How it is now.** The four players' reports have done their work: of their 19 findings 15 are mended, and one more in part. Foes, shots and ground can
be told apart now, and a hit says where it came from. What is left is mostly one foe and one evening: the hunter, and heirs 2 to 6.

**Must not be lost**

- The white splinter from what hit to who was hit, with all else dark. It answers "why?" in half a second.
- The one with the hat. A fall leaves a person behind, and a reason to go again.
- The first castle: one foe, one foe, three foes. Nothing after it is that well measured.

### The user's four words of this morning

| Said                              | Gone?                                                                                                                                                                                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Geometry that deceives"          | As far as I can see, **yes**. In about 100 pictures of fights I found no ledge that looked solid and no wall that looked open.                                                                                                                                |
| Enemies and shots not distinct    | Shots **yes**. Foes **mostly**: all have an edge of light. `foes-clear` isn't in `main` yet, and its own count still has every fifth one lost in the picture.                                                                                                 |
| "I would get hit and not see why" | **Yes, for what flies and burns.** I looked at 23 hits, before, at and after: each said who it was. What is left is being run into by a foe that does nothing, see 5.                                                                                         |
| A lucky enemy that took 60 blows  | **Yes.** 76 of them were hit in the parts of castles that my bots played: 8 to 10 blows in the middle, 15 at most. Since then its chase has become shorter too. The one who takes 60 blows now is the hunter: 191 and 231 in the two longest meetings. See 1. |

![Three moments of two hits: before, as it lands, and after](../shots/critic/r7-why.jpg)

### What is still true, the most worth it first

**1. The hunter is a lord who walks in on the second heir.** _"I was at full health!"_ **For:** balancer. Small to medium.

![Two heirs of one family, felled by it: 63 of 116 health a blow, and 53 of 87](../shots/critic/r7-hunter.jpg)

- **Seen:** family of seed 23 in the browser, decent hands: heirs 3, 5, 6 and 7 all fell to it, with 360, 915, 860 and 1,072 gold. The beekeeper went from 100 health to none in two blows.
- **Counted,** at 4e244856: in 24 families of beginners it felled 47 of 148, so every third. 99 heirs faced it, and 2 beat it. Most were gone after one, two or three of its hits. Five of them were second heirs. For decent hands it was 4 of 21.
- **Why:** its touch is 44, and common foes have 12 to 20. One hit is 30% of all health. It also has 1,200 health, when the first lord has 1,450. `grind-pace.md` asks why it wins more now: this is at least a part of it.
- **Tried in a copy:** 28 instead of 44. Then it felled 32 of 138 beginners, and they brought home 260 gold each instead of 206. For decent hands nothing changed that I could tell (6 of 29).
- **What to do:** 28 (`touch` in `src/sim/foes/vespergilt.ts`). It is still not enough, as 32 is a lot. So, as a guess: until the family has felled its first lord, it lets go of whoever it has hit twice, and takes half of the purse. Dread stays, and the run goes on.

**2. The second room of the second heir.** _"I bought feathers, and got less far."_ **For:** whoever did the first castle. Small.

![The second room of heirs 4 and 6 of the same family: 10 and 11 foes wait here, seed 23](../shots/critic/r7-first-room.jpg)

- **Seen:** the first heir meets 0, 1, 1 and 3 foes, room by room. The 18 later heirs that I watched met 1, and then **5 to 11** in the very next room, 8 or 9 in the middle. Mostly with a hero whose keys they pressed for the first time.
- **Counted:** beginners see 6 rooms with heir 1, about 4 with heirs 2 to 5, and 5 with heir 6 (24 families). This is no. 4 of `play-beginner.md`, and it was left alone.
- **What to do:** in the second room at most 4 foes, for a hero that the family has never sent, or until heir 6. The others of that room wait in the third. `thinOut` in `src/sim/run.ts` does it for the first castle. That player tried 7 foes and couldn't prove that it helps, so go lower and measure rooms seen.

**3. Nimble Wrists do nothing for the beekeeper.** **For:** whoever has the beekeeper. Small.

- **Seen:** still so. They change the wind-up and the recovery of a swing, and she doesn't swing. All that she could get from three steps is that shots fly back. Seed: none needed, choose them with her.
- **What to do:** her bees rest 15% shorter with each step, as the witch's fireflies already do (`src/sim/upgrades/nimbleWrists.ts`).

**4. Nearly half of the foes still fall without having struck.** **For:** foe designer. Medium.

- **Seen:** `fight-mends.md` says it itself: 48% have become 45%. Two kinds are mended, and the Dandelord, Gavelkind, Fortywink, Skylurk and Lumbago still mostly fall first. `npm run halls` counts it. Seed 8919, ironing day: [empty after four seconds](../shots/critic/r7-hall.jpg), by the player of fights.
- **What to do:** what worked for the Puddlewick and the Crumbailiff: it falls in a way that is its attack. Only for Lumbago, Skylurk and Rubric, which that report names, and then count again. Nothing for the rest.

**5. A foe that does nothing hurts.** **For the user to decide,** then small.

- **Counted** by `why-hit.md`: 42 of 121 hits were such touches. They are explained now, with a splinter, but are they fair?
- **What I would do:** a foe that is out of breath or stunned hurts nobody. That is when one should go in, and now it is punished. Others still do. It also helps the heroes who fight from near.

**6. The tale of an heir ends on its hearts.** **For:** anybody. Small.

![Two cards on the page of the heirs: the third line sits on the bars](../shots/critic/r7-heirs-lines.jpg)

- **Seen:** seeds 11 and 23, second and third heir, on a small screen. The third line touches the bars of health and speed.
- **What to do:** two lines at most, or the bars a little lower. `src/draw/pages/heirs.ts`.

**7. In halls the beekeeper has the least to do.** **For:** balancer, after 3. Small.

- From `play-fighter.md`, and nobody has changed it: she loses 0.08 of a life in each hall, the others 0.35, and 80% of her foes never strike. I didn't count it again.
- **What to do:** a sting from afar stuns for half as long.

### What the books propose, and what I think of it

Nobody has begun any of the six (`docs/design/books.md` on `claude/design-books`). They are for the user to decide. In my order:

1. **The last blow empties the room** (jars burst by themselves). Yes, and first. In my runs 60 to 75% of the time was outside of fights: that is the dullest thing in the game now. The quicker step in won rooms helps, but it is still sweeping.
2. **The next heir's first room shows how to answer what felled the last.** Yes, for three foes, and for the hunter before all others.
3. **Who falls to a lord brings home half.** Yes, and only one line in `heaps.ts`.
4. **The last hero is always on offer again.** Yes. It also helps with 2 above.
5. **No clock.** I would keep it and watch. It is explained now, and it is small.
6. **Less toughness for sale.** Not yet. Beginners still need it, and prices have just changed.

### What is mended

| Report             | Mended, as I saw or as the code says                                                                                                                         | Not, or not yet                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `play-beginner.md` | the hen leads to a feather, the giant's stone, hints and the portrait, who took the gold, the flower                                                         | heirs 2 to 6: see 2                                   |
| `play-fighter.md`  | bouncing on lords, the Helping Hand                                                                                                                          | foes that never strike: 4. The beekeeper: 7           |
| `play-grinder.md`  | a quarter gets home from the hunter, no more paying for what one owns, far feathers after one step, the third whetstone                                      | Nimble Wrists: 3                                      |
| `play-secrets.md`  | all five                                                                                                                                                     | none                                                  |
| My round 6         | 1 falls keep a quarter, 2 the bell, 3 lines after a run, 6 the run is kept at doors, 7 the corner, 8 falls without a name, 9 coat and candle, 10 a sure card | 4 Supper for One and 5 the second heir: both now in 2 |

### Ten minutes with each hero

Four new families in the browser, seeds 11, 23, 57 and 404: 22 heirs. The first is always the bellguard, so the other eight were played from heir 2 on, each at least once early and once from heir 5 on, but for the grandmother and the magpie, who only came late. Ten minutes are about three heirs. Would I go on? After the first heir yes. After the third, only if the hunter hasn't come.

- **The best moment:** the last foe falls, the whole room gets its color, and the gold flies over. It is the reward for each fight, and it has become stronger, as the fight before it is darker.
- **The second best:** the one with the hat falls through a floor and says "Who put that floor there?" (seed 57, the angler).
- **The dullest:** won rooms with jars, above all Jars and the honey cellar, where there is nobody to fight at all.
- **The most unfair:** the hunter, see 1.

| Hero        | From heir 5 on, one run each                                                                                           |
| ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| Bellguard   | only as a first heir: fell in Supper for One twice, and at the Tollcrab twice                                          |
| Foxglove    | home with 978 gold. The safest to look at: she is never in the heap                                                    |
| Beekeeper   | home. Halls are easy for her, and the hunter isn't                                                                     |
| Doorward    | home. Hardly hit at all                                                                                                |
| Grandmother | beat the first lord, and then the hunter took 915 gold and two blueprints                                              |
| War horse   | fell to the hunter with 860 gold. 43 and 66 a blow                                                                     |
| Angler      | fell to the hunter with 1,072 gold                                                                                     |
| Miller      | came to the Tollcrab twice, and fell with it nearly beaten. Both times I had cut the bot's health, as it took too long |
| Magpie      | fell twice, in three minutes each. 66 and 116 health, and a hall of 7 or 8 right away: see 2                           |

### How sure this is

- Bots played, and I looked at their pictures. **Nobody has felt any of it.** Of sound I can say nothing.
- In the browser `main` at 5b87813b. The pictures of hits are from `why-hit`, just before it came in. Numbers of 1 and 2 are from 4e244856, 192 heirs of beginners each way.
- 24 families are enough to say that 47 is many, but hardly to say that 32 is better than 47.
- I haven't seen the wild ideas behind a flag, nor the newest music, nor parts three to five this time.
- The bot took very long in five of the 22 runs, and I ended those by taking its health: two of the miller, one of the war horse, the angler and the doorward each.
- **For the tester:** when a bot tries something out in thought, it opens secret ways in the real castle too (`copyOf` in `test/bot/tricks.ts` shares `castle`). The map then can't be drawn, and the bot's own castle has ways without doors (decent family 10 × 104729, heir 2, step 5225). Players are safe from it, but numbers of bots may suffer a little.
- Nothing in the game was changed.

## Round 6, at 10fd3c02 and 3728c8e4

**How it is now.** The castle has become a place: each of its five parts has a world of its own, and the gate and the wardrobe explain themselves at a glance.
The way home is a good question to ask of a player, and the purse with its two numbers asks it well.
But whoever gets the answer wrong a few times in a row stands still, just when the castle around them keeps growing.

**Must not be lost**

- The gate as a house with five floors. One sees where one is, and what is above.
- The wardrobe, with dark empty places that tell where to look.
- The first castle with its windows. It still teaches almost without a word.

### What was asked

- **Is losing all gold stingy for somebody who falls five times in a row?** Yes. It is the first finding. I tried a mend in a copy of the measuring tool, and it works.
- **Does each thing explain itself?** In the castle yes. Not so the coat and the candle on the page of the hen (9), and the page after a run is hard to read just where it matters (3).
- **What is too much at once?** The second heir (5).
- **What is unfair?** A stray blow that calls the hunter (2), and a closed page that loses a run (6).
- **What is a slog?** The page of the hen when there is nothing to buy, four heirs in a row (1).
- **What is dull?** Nothing that I saw in a room. For a rich family the first lords are over in 4 to 21 seconds, but then it can begin further in.
- **What would nobody miss?** See "What should go or be joined".

### The ten findings, the most worth it first

**1. Whoever falls stands still, heir after heir.** _"I have played for an hour, and I still have 16 gold."_

![Heirs 3, 4, 5 and 7 of one family before the hen, each with 16 gold](../shots/critic/r6-same-gold.jpg)

- **How to see it:** bots, up to ten heirs for each family.

| Who plays                                    | Families | Longest row of heirs who brought nothing (middle) | Feathers of heir 10 |
| -------------------------------------------- | -------- | ------------------------------------------------- | ------------------- |
| beginners who look for the basket            | 15       | 7                                                 | 4.9                 |
| the same, if who falls brings home a quarter | 15       | 1                                                 | 12.2                |
| decent, who never take the basket            | 8        | 9, and that is all of them                        | 2.5                 |
| the same, if who falls brings home a quarter | 7        | 1                                                 | 15.0 (5 families)   |
| decent, who look for the basket              | 17       | 3                                                 | 18.4                |

- In the browser a first heir beat the first lord, carried 976 gold into the second part, and fell there. All of it was gone. The best evening so far, and its page says so in the smallest line.
- **Why it matters:** the grind is what is loved second most, and it stops for whoever needs it most. New foes, halls that shut and champions come by the number of heirs gone, so the castle grows while the family doesn't. At the other end, one whole run brought 1,000 to 14,800 gold, and 10,000 spent is about what wins the castle (7 of 12 decent bots).
- **What to do:** who falls brings home a quarter. The hunter still takes all, so it stays the one to fear, and the basket still pays four times as much. The page says it: "976 lost. 244 found its way home."
- **How large:** small. `broughtBy` in `src/sim/legacy.ts`, `src/draw/pages/summary.ts`, the line in `src/draw/hud/purse.ts` and the one at the basket, then prices with `npm run balance`. It takes back a part of what was decided for the ways home, so it is for the user to say.

**2. A stray blow calls the hunter.** _"You rang? No, I didn't!"_

![The bell in the middle of a fight, and what comes of it](../shots/critic/r6-stray-bell.jpg)

- **How to see it:** its bell hangs in a room with foes, here right beside the basket, and any blow rings it. Then the hunter stays until one of the two is done for. Of 154 heirs of bots, 12 had a bell in their castle. Seven rang it while they fought, and five of those fell to the hunter. Of the five who didn't ring, nobody did. That is few, but all one way.
- **Why it matters:** it is the strongest foe of the first part, it has become stronger since, and it is called by fighting well.
- **What to do:** it rings only in a room without foes, and with the key for "up", as the basket does. A blow makes it clink. And it never hangs in a room with a way home, even if the other place is smaller.
- **How large:** small. `src/sim/furniture/purseBell.ts`, and `canCall` and `placeBell` in `src/sim/hunter/bell.ts`, where wide rooms now come before quiet ones.

**3. Lines lie on top of each other after a run.** _"What does it say?"_

![The page after a run, twice](../shots/critic/r6-lines.jpg)

- **How to see it:** a fall that is told in three lines lies on "Fell below stairs": 5 of the 7 that I looked at, and again in the newest build. A tall foe covers the name of the hero's kind. The loss of the first purse is the smallest line on the page. The page of the heirs had the same fault, and it is mended.
- **What to do:** let each text begin where the one above ends. Two lines for the gold instead of one that shrinks.
- **How large:** small. `createEnd` and the lines at 206, 238 and 312 in `src/draw/pages/summary.ts`.

**4. Supper for One is a wall on the first evening.** _"The door shut, and then more came."_

- **How to see it:** the first castle, the hall before the lord. 14 of 26 first heirs of decent bots fell there, and 15 of 25 of beginners. One of those 25 saw the first lord. It is the largest hall, the longest fight (75 to 105 seconds), and it comes right after the Guard Room, which shuts too.
- **Why it matters:** the Tollcrab is the best that the first evening has to show, and beginners don't meet it. For decent hands it is as meant, a third get there.
- **What to do:** for the first heir alone, no second group in Supper for One. The gates stay, and so do the seven foes. Then measure with `npm run balance way 3 heirs=1`: decent hands should stay near a third to a half.
- **How large:** small. `src/sim/siege.ts` and `src/sim/firstCastle.ts`.

**5. The second heir meets too much.** In one castle: blueprints, the hunter, the basket as a choice, a new foe, often a new hero, and before it the page of the hen for the first time. The first feathers and the basket need the room.

- **What to do:** the hunter waits until the fourth heir. By then there is a purse worth hunting, and somebody knows what a way home is. Blueprints stay.
- **How large:** small. Move "hunter" and "vespergilt" in `PAGES` of `src/sim/almanac.ts`, and look at what the hunter's own tests expect.

**6. Closing the page still loses the run.** _"My battery died in the fourth part."_

- **How to see it:** close the page in the middle of a run. All that was carried is gone, and the heir isn't even in the family's window. Whole runs took my bots 6 to 19 minutes, so people will need more.
- **What to do:** keep the run at each door, and offer "Go on with Barnaby" on the title. Whoever goes on begins at that door, as hurt as before, so it is no way around a fall.
- **How large:** medium. `src/session/save.ts`, `game.ts`, the title. The state is plain data, so it may be less than it seems.

**7. The corner with the purse is too full.** _"How much do I have at home?"_

![From 10,000 gold on the amount runs under the gauge, and the spell covers the house](../shots/critic/r6-corner.jpg)

- **How to see it:** the foxglove witch with a spell. The spell covers the small house and what is safe at home, so the purse loses the half that explains it. From five digits on, the last one is under her gauge. Seven blueprints make a second row.
- **What to do:** the gauge goes as far right as the amount is wide, as the blueprints do already, and the spell one row down. Blueprints overlap like cards from the fourth on.
- **How large:** small. `src/draw/hud/purse.ts`, `spell.ts`, `carriedPrints.ts`, and the gauge in `src/draw/heroes/knacks/`.

**8. Three things fell a hero without a name.** The page then says "Nobody saw what became of Ursula". It was a stone that her own quirk shook loose.

- **What to do:** tell it, and it is a good joke: she walked like a giant, and the roof agreed.
- **How large:** small. `src/sim/quirks/giantSteps.ts`, `birthday.ts` and `src/sim/finds/tickingParcel.ts` call `hurtHero` without saying who it was. A feller for each, and a line in `src/draw/pages/felledLines.ts`.

**9. The coat and the candle on the page of the hen do nothing at first.** I pointed at them and clicked, and nothing happened, and nothing said why.

- **What to do:** leave each out until the day it opens. It comes with a star then, and is noticed.
- **How large:** small. `src/draw/pages/hen/`.

**10. Half of the early heirs never see a card.** There are about 60 finds, and they are what makes one run unlike the last. They open with the third heir, but only 12 of 24 heirs (the third, fourth and sixth) got one: it lies in a chest of a treasure room or behind a lord.

- **What to do:** one bundle that is sure in each first part, from the heir on for whom finds are open, in the first hall that shuts. No new finds.
- **How large:** small. `findBundles` in `src/sim/finds/offers.ts`, and then the numbers again, as it helps.

### What should go or be joined

- **No more finds, spells, quirks or candles for now.** There are about 60, 11, 27 and 13. A family of ten heirs sees a fraction. Nobody would miss the next ten, and everybody would notice finding 10 mended.
- **Join found spells to the cards.** A spell on a lectern is one more kind of thing to pick up, with a place and a page of its own, besides cards, blueprints and the hero's own key. As one of three cards it needs no explaining. The lectern can stay as furniture. Medium: `src/sim/lecterns.ts`, `src/sim/finds/`.
- **Nothing more for the hunter.** It has a bell, hats, a hoard, taunts, traps and tales by now. Let it be rare and dreaded.

### The findings of round 5

| Finding                                    | Now                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| 1 Parts aren't places                      | mended, and very well: each has rooms, colors and foes of its own                                             |
| 2 Closing the page loses the run           | still so, see 6                                                                                               |
| 3 A click strikes where a resting mouse is | mended: I walked right with the mouse at rest on the left, and the blow went right                            |
| 4 The second and third evening are worse   | in the builders' numbers mended, in mine the gold stands still instead, see 1                                 |
| 5 From one foe to four at once             | mended by meeting each alone first. The jump is now at Supper for One, see 4                                  |
| 6 The hero vanishes in a heap              | better: the double of the Stenotaph is plainly blue. In a heap of bubbles and flowers the witch is still lost |
| 7 The first whetstone isn't felt           | changed by the builders (one blow less on a common foe). I didn't measure it                                  |
| 8 Beginners rarely pass the first lord     | now they rarely reach it, see 4                                                                               |
| 9 The gate doesn't show the order          | mended                                                                                                        |
| 10 A still mouse turns no page             | mended                                                                                                        |

**Mended while I played:** whoever had the Pair of Wings couldn't get down through a board or a door in the floor.

### How I played

- In the browser: two families of beginners in the first part, 13 heirs, by bots in decent hands, looked at picture by picture. The pages, the hen, the wardrobe and the gate by hand, with the mouse. Nine runs of rich families, eight of them through all five parts.
- Without pictures: some 770 heirs in 78 families, and 60 whole runs, for the numbers above. They were played at 10fd3c02, before the eighteen weapons and the stronger hunter. Findings 2, 3 and 5 to 9 I checked again at 3728c8e4, in the game or in the code.
- Bots aren't people. They go home by a rule and never get curious. A win more or less in ten is chance.
- **I changed nothing in the game.** I was asked to mend small things myself, but the first rule of this job says otherwise. So the small ones are written down as jobs.

### For the user to judge

- Is a quarter right, or does it take the sting out of a fall?
- Does the hunter feel dreadful or a nuisance? I only saw it beat bots.
- All sounds, the slow music, and the feel of the new weapons, which I haven't played.
- The small secrets: my bots found none, so I can't say who would miss them.

## Round 5, at 095fc37e

**How it is now.** This is the best it has been: the way deeper gives a run a shape, every room is worth looking at, and the first castle teaches almost without a word.
But the four new parts are new in name, lord and first room only: their halls and foes are those of all the others.
And for a beginner the second and third evening are a step back from the first, just when they decide whether to go on.

**Must not be lost**

- The page between two parts, with the castle that is lit storey by storey, and the arch behind a fallen lord.
- The scales of the Hundredwight and the Stenotaph that reads your own moves back to you. No foe before them made one think like that.
- The windows that show a move with the keys of the hand that plays, and the page of the pause with the hero's own three.

### What was asked

- **Does a whole run drag? Is 20 to 30 minutes too long?** My bots took 13 and 14 minutes for four and five parts, the builders' about 19 for five, so a person may take 25 or more. Each part has its lord after 2 to 5 minutes, which is a good beat. I saw no part that drags. What tires is that nothing says where one is (finding 1), and that one can't stop halfway (finding 2).
- **Is the second part a fair step up?** It is no step for whoever gets there. In the builders' table decent bots beat the first lord in 55% of fights, the second in 72%, the third in 85%. The wall is the first lord, and only the strong get past. I would leave the second as it is.
- **Is half of the missing health right?** Yes. Families come into the later parts with 79% to 91% of their health, beginners too, and still feel a bad fight. More would make the lord before it not matter.
- **Does each evening get stronger?** For a decent player, yes: of eight families, 0, 1, 3, 4, 2 and 6 got past the first lord with heirs one to six. For a beginner, evenings two and three are worse than the first (finding 4). Feathers are clear now, but the first whetstones aren't felt by the bellguard (finding 7).
- **Do the parts look and play like places?** The rooms do, the parts don't (finding 1). Nothing new looked unfinished to me.

### Ten findings, the most worth it first

**1. "Over the roofs, and I'm in the nursery again."** (large)

- **What happens:** by `src/sim/parts.ts`, of the 21, 19, 24 and 26 halls of parts two to five not one is their own, and not one of their foes. Only Below Stairs has seven halls of its own. A run that I filmed came through the toy train, a heap of gold and the egg timer Over the Roofs. In Where It Is Written it came to Supper for One, the same hall in the same glass as in the very first castle:
  ![Supper for One, in part one and in part five](../shots/critic/r5-same-hall.jpg)
  And whoever goes through a deeper door with a hero that is new to the family starts in the Fitting Room again, not on the Landing or the Ridge.
- **How to see it:** `/?debug`, a family with all parts open, the door "Over the Roofs" at the gate.
- **Why it matters:** the way deeper is the big promise of this version. A new part has to be known by its first hall, without its name.
- **What to do:** share out what is there before anything new is built. Give each part six to eight halls that are in no other: the roofs have the slopes, the wheel, the bells and the dry dock, the Quiet Floor the shelves and the ink, the last part the paper and the clocks. Leave no more than a third shared. Give each part two foes that live nowhere else. Then one color of night and one thing outside the windows for each part. New halls only after that.
- **Touches:** `src/sim/parts.ts` first, then `src/draw/glass/`.

**2. "I have to go. Is it all gone?"** (middling)

- **What happens:** I closed the page in the middle of a run and came back to the title. The hero, the castle and all finds are gone, without a word, and the family doesn't remember them either. The gold is kept, but only up to the last door.
- **Why it matters:** it didn't, as long as a run took five minutes. Now it can take half an hour, and that is exactly the run one doesn't want to lose.
- **What to do:** keep the whole run at each door, where the gold is kept already, as the state is plain data. The title then says "Go on with Briony, under the roof". It is taken away as it is opened, so that nobody can undo a death.
- **Touches:** `src/session/save.ts`, `src/session/game.ts`, the title.

**3. "I walk at him, I click, and I hit the air behind me."** (small)

- **What happens:** a click strikes to the side where the mouse lies, also if it has lain there for a minute and I am walking the other way. In the film I hold D and click three times at the boxes on the right. The mouse, the red dot, rests on the left. All three blows go left.
  [r5-resting-mouse.mp4](../shots/critic/r5-resting-mouse.mp4)
- **How to see it:** seed 5, the Cloakroom, mouse at the left, walk to the boxes, click.
- **Why it matters:** the room scrolls and the hero walks past the mouse all the time, so this comes up again and again. It is the last thing that still fights a person with a mouse.
- **What to do:** a way that is held wins. The mouse decides only while no way is held, or if it was moved in the last half second.
- **Touches:** `src/session/buttons.ts` (`aim`).

**4. "Last evening I got to the boss. Tonight I'm dead in the first room."** (small)

- **What happens:** the first heir has a gentle castle and 63 health. The three heirs on offer after that are always other heroes. Two of the first four, the witch and the thief, begin with 45 health, and their first room has two Candlebacks. Mine had 55. My helper, which dodges like a beginner, lost each of them there within nine seconds, to three hits. The three windows with their moves were on the wall behind, and nobody could have read them.
  Bots say the same, but only of beginners. How many heirs reached the first lord:

  | Player   | Families | Heir 1 | Heir 2 | Heir 3 | Heir 4 |
  | -------- | -------- | ------ | ------ | ------ | ------ |
  | Beginner | 16       | 12     | 3      | 3      | 7      |
  | Decent   | 8        | 8      | 6      | 7      | 7      |

  ![The third evening, nine seconds long](../shots/critic/r5-second-evening.jpg)

- **Why it matters:** the second evening is when one finds out what the feathers were for.
- **What to do:** in the fitting room, one Candleback instead of two, and it wakes only when the first window is done. Until the family has met a lord twice, offer the hero that one just learned among the three.
- **Touches:** the fitting room in `src/sim/rooms/`, `drawHeirs` in `src/sim/heirs.ts`.

**5. "One, and then four at once?"** (small)

- **What happens:** the first castle has one Candleback, then three rooms without a foe, then the Guard Room with four at once. Two kinds of them, the Biter in the air and the Sloshpot that throws, one has never seen. Playing by hand I went from 63 health to 0 in there, and lost half of it in the first two seconds.
- **How to see it:** seed 5, first heir, the sixth room.
- **Why it matters:** everything up to there teaches so well. This is the one step that is missing.
- **What to do:** a Sloshpot alone on the shelf in the Pantry Drop, where the plunge that one just learned is the answer, and a Biter alone in the Spare Room, for the new weapon. The Guard Room can stay.
- **Touches:** `src/sim/firstCastle.ts`, `src/sim/rooms/pantryDrop.ts`, `src/sim/rooms/spareRoom.ts`.

**6. "Where am I?"** (middling)

- **What happens:** better, as each foe has one number now. But later heroes still can't be seen. At the left the miller is inside the clouds, the arc and the lord. At the right a whale of a piano is drawn over him, and his double beside him looks nearly the same.
  ![The miller before the last lord, twice](../shots/critic/r5-heap.jpg)
- **Why it matters:** the Stenotaph is about knowing which of the two is you.
- **What to do:** the hero is drawn over all of their own effects, with a thin light edge while anything overlaps them. Clouds and finds go to half their strength where they cover the hero or a foe that winds up. The double is of one color.
- **Touches:** the order of the layers in `src/draw/`, `src/draw/effects/`, the double in `src/draw/foes/`.

**7. "I bought a whetstone. What did it do?"** (small)

- **What happens:** it depends on who comes next. The miller needs two blows for a Candleback instead of three after the first one, which is great. The bellguard hits for about 7, 13 and 9, and needs three blows before, and after one, two and three whetstones. By my reckoning only the fourth or fifth saves one. The vest is told as "Damage taken 113% ▸ 107%", which reads as if one were still being punished.
- **Why it matters:** "felt at once" is the promise of every feather, and these are the first that one can pay for.
- **What to do:** let the first whetstone be worth more and the later ones less, so that it saves the bellguard a blow. Tell the vest in hits: "A Candleback hits you for 16 ▸ 15", or count from 100%.
- **Touches:** `src/sim/upgrades/whetstone.ts`, `src/sim/upgrades/numbers.ts`, the page of the hen.

**8. "The same lord for the tenth time."** (middling)

- **What happens:** the four families of beginner bots that I followed for up to 16 heirs first beat the Tollcrab with heir 13, in the middle. Until then they never saw anything but Below Stairs. For decent ones it is heir 4. Of twelve more, 3 of 72 heirs got past him in the first six evenings. Bots don't learn as people do.
- **Why it matters:** four fifths of the game are behind that one fight. Whoever isn't good may never see them.
- **What to do:** let a lost fight with a lord count. What was taken off him is paid in gold, and the page after the fall says how close it was. From the third fall to the same lord on, somebody in the castle tells what he fears, for nothing.
- **Touches:** `src/sim/legacy.ts` (`endRun`), `src/draw/pages/summary.ts`, `src/sim/folk/`.

**9. "Which door is the next one?"** (small)

- **What happens:** at the gate the doors to the parts stand around the first one: the second at the bottom left, the third at the bottom right, the fourth at the top left, the fifth at the top right. Nothing says which is deeper. By the builders' own measuring, 19% got through the second part from its door with 6000 gold spent, and nobody through a later one.
- **Why it matters:** a door that opens is a reward. This one mostly costs an evening.
- **What to do:** put them one above the other, like the castle on the page between two parts, which is there already. Whoever goes straight in chooses one of three finds at the door for each part that was left out.
- **Touches:** `src/draw/pages/gate.ts`, `src/session/doors.ts`, `src/sim/parts.ts`.

**10. "I click, and nothing happens."** (small)

- **What happens:** on every page a click counts only after the mouse has moved by 10 pixels. After a fall my hand lay still, and I clicked twice, a second apart, at a page that was long there. The line below says "Enter" and shows arrow keys, though I had played with the mouse.
- **Why it matters:** this is the way from "dead" to "once more".
- **What to do:** keep the rule for what lies under the mouse, but let any click after half a second turn a page that has nothing to choose. Show the sign of the mouse there, as in the castle.
- **Touches:** `src/session/mouse.ts`, `src/draw/screens.ts`, `src/draw/pages/keys.ts`.

### What became of the twenty from round 4

| Finding                             | Now                                                                                                |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1. Can't lose any more              | **Mended.** Five parts, a weak start, and a decent bot can still fall to the last lord             |
| 2. This room again                  | **Mended within a part**, not between them: finding 1                                              |
| 3. A found weapon takes the class   | **Mended.** It adds its trick to the hero's own blow. I saw it with the miller only                |
| 4. Every castle has everything      | **Mended**, by the builders' count: three special things in each                                   |
| 5. Eight pages after a win          | **Mended.** Summary, heirs and hen                                                                 |
| 6. Where am I?                      | **Half.** One number for each foe now, but still a heap: finding 6                                 |
| 7. Too many words                   | **Mended.** 45 to 59 words a minute in two long runs, from 100 to 148                              |
| 8. The dim candle                   | **Mended by the code:** foes and warnings glow, and a lit window clears the dark. I didn't play it |
| 9. The wrong hero in the opening    | **Mended**                                                                                         |
| 10. Supper for One is black         | **Mended.** It is one of the most beautiful now                                                    |
| 11. Bought five, don't know which   | **Mended.** Each feather shows itself in a window, with before and after                           |
| 12. Won already?                    | **Mended**                                                                                         |
| 13. Five kinds of scrap             | **Mended.** One kind                                                                               |
| 14. Plain rooms for the bosses      | **Mended.** The scales and the great book are among the best                                       |
| 18. Keep this one?                  | **Mended**, by the code: it goes on to the next piece by itself                                    |
| 16. The lasting hint                | **Mended**, as far as I saw: it was gone after the first rooms                                     |
| 17. The same hat                    | **Mended.** Each hero I saw keeps a head of their own                                              |
| 20. What are these little pictures? | **Better.** They go away in a fight. Those at the bottom left still say nothing                    |
| 15 and 19                           | **Not looked at closely enough to say**: the moth, and the deeds                                   |

### For the user to judge

- How a blow, the dash on Q and E and the plunge on Shift feel in the hand, and all sound.
- Whether 25 minutes are too long on a weekday evening. I can count them, but not feel them.

### For the tester

- "Take it" is shown from 200 pixels away, dimmed, but W only works within 60 (`src/draw/stands.ts`, `src/sim/atHand.ts`). I pressed it beside the pretzel and nothing happened.
- The page after a fall says "1 rooms seen".
- After Tab, the page of the pause says "Esc: Go on". Tab works too.

### How I played

All of it at 095fc37e. While I wrote, 1097a4eb came in, a round of tidying up. I played a little of that too, in the second part, and the findings still stand there.

- By hand, keys and mouse, looking at pictures: four heirs of one family from seed 5, all of them fallen Below Stairs. For the later fights I let a simple helper walk, jump and click, which sees everything a quarter of a second late and dodges no better than a beginner.
- Bots in the real browser: seven heirs of one family, and a miller with two of each feather through all parts, from the second and the fourth on, and in the fifth alone. My own bot got lost in a few rooms, and I left those runs out.
- Bots without a browser: `npm run balance legacies` for four families of beginners, up to 16 heirs each, and twenty more families, eight of them decent, for six heirs each. The numbers about parts are from `descent.md`.

## Round 4, at b91dbe79

Nearly everything is new since round 3. I played b91dbe79. While I wrote, d6ed41e9 came in and mended three of my findings, so I looked again there and wrote others in their place.
The bot I measured with was mended in it too, so **all numbers about who wins are from d6ed41e9**, unless it says otherwise.

**How it is now.** The rooms have become places: the pop-up book, the sleeping dog, the dry dock. The first castle teaches without a word.
But each good thing was put on top of all the others, and nothing was taken away. From the fifth heir on, nearly every castle holds everything there is,
and from the tenth on hardly anybody loses to a boss any more. The game now needs less more than it needs more.

**Must not be lost**

- Doorstop the dog on the porch, the pop-up book, the guard who isn't in, and the dovecote with its folded letters. These are rooms that one tells others about.
- The windows in the first castle that show a move instead of naming it.
- A won room fills with light. It is the best reward of the game, and costs no word.
- The duchess's red line that shows where she will sweep. Every blow in the halls could be as clear.
- The jokes. There are too many at once, but they are good.

### What the user said last

| What was said                                                      | Now                                                   | What I saw                                                                                                                                               |
| ------------------------------------------------------------------ | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The castle is too easy beside the boss                             | **Mended early, turned round late**                   | 7 of 12 early heirs (2 to 4) fell before the boss. But from heir 10 on, a decent player beat the boss in 32 of the 34 runs that got there (finding 1).   |
| Bosses must not be a slog                                          | **Mended, nearly too well**                           | A won boss fight takes 39 s for heirs 2 to 4, 25 s for 5 to 9, and 18 to 20 s later.                                                                     |
| Some powerups were uninspired                                      | **Mended**                                            | The finds now do things: the light of a room in a bottle, a wound that comes later. With six of them one sees nothing any more (finding 6).              |
| The classes felt samey                                             | **Half mended**                                       | What V does is different for all nine. An attack of their own have only the first five, and only until they pick up a weapon (finding 3).                |
| Exits, floors to drop through and the foreground were hard to read | **Exits and floors mended, the foreground not quite** | Arrows and light at each way out, and a notched edge on what one falls through. Some figures of the scenery are still louder than the foes (finding 15). |

The castle and the boss: ![The duchess and her red line](../shots/critic/duchess.jpg)
The powerups, six at once: ![Where is the miller?](../shots/critic/where-is-the-miller.jpg)
The classes, with the same found weapon: ![Bellguard and witch with one pretzel](../shots/critic/same-pretzel.jpg)
And with their own, bellguard, witch, beekeeper and doorward: [own-attacks.mp4](../shots/critic/own-attacks.mp4)
The exits and floors: ![Ways out and floors](../shots/critic/ways-out.jpg)
The foreground: ![A moth before the foes](../shots/critic/moth-before-foes.jpg)

### Twenty findings, the most important first

The pictures are from b91dbe79, except where it says otherwise.

**1. "I can't lose any more, not even with all ten candles."** (large)

- **What happens:** the family outgrows the castle. All players here are bots. "Won" counts all runs, also those that ended before the boss.

  | Decent player   | Runs | Won | Reached the boss | A won boss fight | Gold in a run |
  | --------------- | ---- | --- | ---------------- | ---------------- | ------------- |
  | Heir 1          | 4    | 0   | 4                |                  | 170           |
  | Heirs 2 to 4    | 12   | 5   | 5                | 39 s             | 810           |
  | Heirs 5 to 9    | 20   | 17  | 17               | 25 s             | 2100          |
  | Heirs 10 to 14  | 16   | 13  | 14               | 20 s             | 4100          |
  | From heir 15 on | 21   | 19  | 20               | 18 s             | 7630          |

  With all ten candles lit, 20 of 22 runs were won, those of a player like a beginner among them.

- **Why it hurts:** the candles are the promise that it goes on after the first win. The gate says that the castle hits harder with them, and it does: about three times as hard with all ten.
  It just doesn't matter, as nothing lives long enough to hit. A fight that ends before the foe's first blow isn't a fight.
- **What I'd do:** two things, in this order. Slow the growth (finding 11). Then let each candle also give foes and bosses more health, about 12%, so that a boss with ten candles
  takes 40 to 50 s: that is about as long as an early heir takes now. Not less healing: on b91dbe79 I let cakes heal 10 instead of 25, and late families won as often as before, while none of 6 early runs was won.
- **Touches:** `harmBy` in `src/sim/candles/candles.ts` and where foes get their health. Then `claude/balancer`.

**2. "This room again."** (small)

- **What happens:** in 200 castles of heirs 13 and later, Egg Timer was in 66%, Split Pantry in 63% and Ribbon Shelves in 62%. The Great Spine was in 10%, Supper for One and the dance floor in 5%.
- **Why it hurts:** the most beautiful rooms are the rarest. Who plays ten runs thinks that there are eight rooms, while there are 29 halls.
- **What I'd do:** `addRoom` in `castle.ts` first picks a gap and then a room that fits. Small rooms with a door on each side fit nearly everywhere, so they win. Pick the room first, then a gap for
  it, and hold back the rooms of the last castle. More small halls with four doors would help too.
- **Touches:** `src/sim/castle.ts`, and a test that no hall is in more than about a third of the castles.

**3. "I found a weapon, and now I'm nobody."** (large)

- **What happens:** `ownAttack` belongs to the weapon that a hero sets out with. The first find replaces it with what that weapon does, which is the same for everybody. As each heir finds the last one's weapon near the start, that can happen in the first minute.
- **Why it hurts:** the user's wish was that classes differ, and five attacks were made for it. One key press puts them away, and the other four heroes never had one. It isn't even stronger: with their own weapon the bots won 20 of 29 runs,
  with what they found 16 of 30 (b91dbe79, the bot before it was mended). That is too few runs to say that finds are worse, but they are no clear gain.
- **What I'd do:** a hero keeps their attack, and a found weapon adds its own trick to it: the pretzel comes back, the steeple springs. As a first step, don't put the last heir's weapon by the start. The beekeeper, doorward, warhorse and angler get their own attack after that.
- **Touches:** `src/sim/weapons/`, `src/sim/heroes/styles/`, `src/sim/leftBehind.ts`.

**4. "Every castle has everything."** (middling)

- **What happens:** from heir 5 on, a siege is in 96% of castles, a trap room and a weapon stand in all, somebody to talk to in 97%, a champion in 96% or more, a lectern in 89%, a piece of gear in all, a seller in 68% or more.
- **Why it hurts:** what is always there is no event. No two castles are told apart by what happened in them, and somebody new meets eight systems in one evening.
- **What I'd do:** each castle draws three of these, and no more. Bring them in one at a time: one new system for each heir, from the second on.
- **Touches:** `src/sim/castle.ts`, `src/sim/firstCastle.ts`.

**5. "I won. When can I play again?"** (small)

- **What happens:** after a fall this is mended now: `docs/reports/pages.md` tells of 3 seconds for who is in a hurry. After a later win there are still 8 pages: the ending, summary, chronicle, keep, heirs, hen, wardrobe and gate. They hold 260 to 310 words.
  ![What comes between two runs](../shots/critic/eight-pages.jpg)
- **Why it hurts:** "one more run" lives from how short this is. The hen is the page one wants, and it comes sixth.
- **What I'd do:** three pages: what happened, who goes next, the hen. The chronicle opens from the title only. The wardrobe and the gate are doors on the page of the hen, which glow when there is something new.
- **Touches:** `src/draw/`, the order of the pages.

**6. "Where am I?"** (middling)

- **What happens:** the picture above, of the miller with six finds, or this one, of a single exchange: a heart, two rings, two words, a star, three numbers, a tower and a deed. One can't see the hero in either.
  ![One exchange](../shots/critic/one-exchange.jpg)
- **Why it hurts:** a fight feels great when one sees why one was hit. Here one dies in a heap of one's own effects.
- **What I'd do:** three rules. The hero and any foe that winds up are always drawn on top. A foe shows one number, which adds up. Of rings, stars and words, two are on screen at most, and the newest wins.
- **Touches:** `src/draw/effects/`, the order of the layers.

**7. "Who is talking now?"** (middling)

- **What happens:** the family with a storyteller put 1026 words on the screen in a run of 6.9 minutes, 148 a minute. Without one it is still about 100 a minute for later heirs.
  ![Four texts at once](../shots/critic/four-texts.jpg)
- **Why it hurts:** people read about 200 words a minute when they do nothing else. So the texts go unread, and the good jokes go with them.
- **What I'd do:** one text at a time, with an order: danger, then what one can pick up, then jokes. The tale under a room's name already waits until the room is won now. The storyteller speaks three times in a run.
- **Touches:** `src/draw/story.ts`, `src/draw/hud/`, `src/draw/stands.ts`.

**8. "I paid for the light, and now it's off."** (small)

- **What happens:** the candle "The Dim Relation" turns the whole castle dark, but for the hero and whoever has fallen. Who lights all they may has it from the fifth candle on, in every run.
  ![The Dim Relation](../shots/critic/dim-relation.jpg)
- **Why it hurts:** the glass is what this game has and others don't. The reward for winning five times is not to see it, and not to see a warning either.
- **What I'd do:** a room starts dark and each foe that falls lights a part of its window, until all of it shines. Foes and their red warnings always glow by themselves.
- **Touches:** `src/draw/candles/dark.ts`.

**9. "What a nice angler. Why am I a bell?"** (small)

- **What happens:** the opening sends the moat angler to the castle, and then one plays Barnaby the bellguard. The opening takes the first five heroes of the list, which is in the order of the alphabet now.
  It also shows the beekeeper and the doorward, whom a family only gets later.
  ![The wrong heir](../shots/critic/wrong-heir.jpg)
- **Why it hurts:** it is the first half minute of the game, and it breaks its own story.
- **What I'd do:** name the five who are there from the start, with the bellguard as the one who goes.
- **Touches:** `src/draw/opening/family.ts`.

**10. "The first big room is a black one."** (middling)

- **What happens:** Supper for One is in every first castle. Its floor is flat and nearly black, and the supper is a screen further up. It was finding 3 of the last round.
  The brighter moon and candle that came in with 9d1fdc79 are for the won room: while one fights, it is as black as before.
  ![Dark under the table](../shots/critic/dark-table.jpg)
- **Why it hurts:** the first room of real size is what one judges the game by.
- **What I'd do:** light through the tablecloth, a fallen spoon and the giant's slippers to climb on. Or put the pop-up book in the first castle.
- **Touches:** `src/sim/rooms/giantTable.ts` and its drawing, `src/sim/firstCastle.ts`.

**11. "I bought five things and don't know which."** (small)

- **What happens:** a run pays 170 gold at first, 2100 by heirs 5 to 9, and 7630 from heir 15 on. So five or more feathers are bought in one visit. One family had all 74 levels at heir 21, another at heir 23.
- **Why it hurts:** the grind that one loves is "only 40 more". With five at once nothing is wished for, and nothing is felt in the next run.
- **What I'd do:** pay less for the depth of a castle, so that a run buys one or two. All 74 levels cost about 67,000 gold together, so with 1500 in a late run they would last for more than 40 runs. The same goes for what candles add to the gold.
- **Touches:** `src/sim/loot.ts`, what a boss pays. Together with finding 1, as it slows the same growth.

**12. "I won already?"** (small)

- **What happens:** the four families of the decent bot first won with heir 2, 3, 3 and 5, and the two of the beginner both with heir 5. The aim was 6 to 12.
- **Why it hurts:** the first win is the best moment there is, and it comes before one has longed for it.
- **What I'd do:** finding 11 first, then measure again. Don't make bosses longer for it.
- **Touches:** numbers only. For `claude/balancer`.

**13. "Five kinds of scrap?"** (large)

- **What happens:** gear has 5 materials, 5 tiers, 6 sets, 24 pieces and pegs, beside gold, 23 upgrades, 24 finds and 10 candles.
- **Why it hurts:** the user asked for tiers and sets, and they are good. The materials only add five small numbers to compare, and nothing on the pages says why one would want more thread than wax.
- **What I'd do:** one kind of scrap. Keep the tiers and the sets. Let the pegs come later, once a set is whole.
- **Touches:** `src/sim/` gear, the keep page, the wardrobe.

**14. "The boss lives in the plainest room."** (middling)

- **What happens:** all three bosses stand on a flat floor in the dark, while the halls have dogs and pop-up books. The backs are well drawn, but one hardly sees them.
- **Why it hurts:** the top of the castle should be the picture one remembers.
- **What I'd do:** light first: the bell behind Tollcrab glows more with each third of health it loses. Then one thing for each that changes the floor in the last third.
- **Touches:** `src/sim/rooms/bellChamber.ts`, `organLoft.ts`, `dryingLoft.ts` and their drawings.

**15. "I hit the moth for a while."** (small)

- **What happens:** the giant moth among the hanging lamps is bigger and brighter than any foe, and stands before them. In the picture above it looks like the boss.
- **Why it hurts:** what is big, light and has eyes is read as a foe.
- **What I'd do:** a rule for all scenery: with eyes, it is darker than the foes and behind them. Dim the moth while there are foes, and let it glow when the room is won.
- **Touches:** the drawing of `hangingLamps`.

**16. "The hint has been there for five minutes."** (small)

- **What happens:** the hint for V stays until V is pressed once, through all fights and in every run of a later hero.
- **Why it hurts:** what never leaves isn't read, and it stands where the names of champions come.
- **What I'd do:** show it for 6 seconds when the first foe is near, three times at most, and then only on the pause page.
- **Touches:** `src/draw/hud/coach.ts`.

**17. "Everybody wears the same hat."** (middling)

- **What happens:** late heroes wear the helm, coat, garters and wings of all upgrades and gear at once. In the films the horse and the angler can still be told by their shape, but bellguard, beekeeper and doorward nearly only by what they hold.
- **Why it hurts:** the painted heroes are the pride of this game, and they get covered.
- **What I'd do:** show at most two worn things, those with the highest tier. The head stays the hero's own.
- **Touches:** `src/draw/upgrades/worn.ts`, the drawing of the gear.

**18. "Keep this one? I did."** (small)

- **What happens:** Enter on a piece keeps it, and Enter again gives it back, as the cursor stays there. With two pieces and room for two there is nothing to choose, but the page still comes.
- **Why it hurts:** who hurries through the pages loses what they found.
- **What I'd do:** after a pick, the cursor goes to the next piece. With no choice to make, skip the page.
- **Touches:** the keep page.

**19. "A deed: ?"** (small)

- **What happens:** there are 49 deeds. New ones slide in over boss fights, 4 s each, in a queue. On the page "New in the chronicle" a secret one is shown as "?", with "You will know it when it happens", though it just happened.
- **Why it hurts:** the praise comes at the wrong time, and then doesn't say for what.
- **What I'd do:** hold them back until the room is won, and show a new one openly. Cut them to about 25.
- **Touches:** `src/draw/hud/deeds.ts`, the chronicle.

**20. "What are all these little pictures?"** (small)

- **What happens:** at the top left stand health, gold, the gauge of the knack, jars, sets with dots, candles, the spell with its key, and the finds at the bottom. None has a word, and all have the same size.
- **Why it hurts:** what somebody new needs in a fight, health and knack, is lost among what nobody needs there.
- **What I'd do:** in a fight only health, knack and spell. Gold, jars, sets, candles and finds come back when the room is won, and the pause page says what each is.
- **Touches:** `src/draw/hud/`.

### What to cut, and what to bring later

- **Cut:** four of the five materials, half of the deeds, the chronicle between runs, the last heir's weapon by the start.
- **Later:** sieges from heir 3, gear from heir 4, champions from heir 5, folk from heir 6, candles after the first win. Pegs once a set is whole.
- **Leave as they are:** the finds, the bosses, the hen, the rooms. They carry the game.

### The older findings

| Round | Finding                                                  | Now                                                                                                                                                                            |
| ----- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 3     | The miller wins too often                                | Still so, and the beekeeper with him: from heir 4 on they won 12 of 12 and 15 of 15. The grandmother won 4 of 11, and mostly fell in the halls. This is for `claude/balancer`. |
| 3     | Bosses that a hero can never beat                        | Mended for the grandmother and the magpie at Tollcrab. The witch won 4 of 5 late runs.                                                                                         |
| 3     | Supper for One is dark and bare                          | Still there (10)                                                                                                                                                               |
| 3     | Painted next to flat                                     | Mended                                                                                                                                                                         |
| 3     | The dash hint hides behind V                             | Mended                                                                                                                                                                         |
| 2     | Take It Back is too strong                               | Better. It has half its strength.                                                                                                                                              |
| 2     | Halls without danger                                     | Mended early, open late (1)                                                                                                                                                    |
| 2     | Words in the fight, cakes on spikes, the gate on the map | The words of stands wait now, and the other two are mended                                                                                                                     |
| 1     | Same first room, spikes in a won room, won but dark      | Mended                                                                                                                                                                         |
| 1     | Nothing new after a win                                  | Mended by the candles, if they come to matter (1)                                                                                                                              |
| 1     | The name of the room over the fight, the unknown killer  | Mended in d6ed41e9, and well: "bitten by a Biter", with its picture, and what the next feather still costs                                                                     |

### How I played

- **In the browser, with keys only:** two new families and what became of them, 11 heirs in all, through each page, at the speed of a decent player. Not one family of ten in a row, as was asked: the long one got
  to its seventh heir, and at the sixth my player got stuck in a room and had to begin that castle again. Families of ten and more I had only in the rules alone.
- **As film:** all nine heroes in a hall, with a find or with their own weapon. Of the bosses I filmed Tollcrab and the duchess,
  and saw the organ pair in runs only.
- **In the rules alone:** about 145 runs of families of bots on b91dbe79, 59 more to compare weapons, and about 110 on d6ed41e9 with the mended bot, up to heir 24. They always take the first weapon, and stop after 12 minutes, which counts as not won. That happened mostly to the warhorse and the
  doorward. The groups are small, so take a difference of 20% between heroes as nothing.
- **Not seen:** the eight foes that were made anew, which came into `main` when I was done. Look at findings 1 and 6 again with them.
- **For the user to judge:** how the attacks feel in the hand, all sound, and whether the jokes are funny the fifth time.

**For `claude/tester`**

- **The rules throw an error** if the Eiderdowager is dazed while her seam bursts. `stepFoes.ts:215` then puts her to "rest", with the attack "seam", which has none (`eiderdowager.ts:254`, `attack.rest`).
  Seen in what a bot thought ahead, with the rules of the game: a magpie with all ten candles, `dryingLoft`, 2 cracks, step 25911. Her "wake" has none either. I haven't seen it in the browser.
- `main` is red at GitHub: `test/tester/gates.test.ts` takes 5.0 to 8.7 seconds of a processor and may take 5. Once `duetBot.test.ts` was too slow as well, 60.3 of 60.
- The opening sends in the wrong heir (9). A secret deed that was just done is shown as "?" (19).
- In `soupWell` bots lose half of their health to 2 foes, in 16 runs. Is it the soup, or the bot?

## Round 3, at 39ac8ccf

A short round, for the knacks of the heroes and the painted characters. The quirks came in while I wrote, and wait for the next one.

**How it is now.** Every hero now asks for something else, and one sees it within three seconds. That is the greatest step since I started.
But the miller wins far more often than any other, so for who wants to win there is one hero.

**Must not be lost**
- The witch's garden: the line of beads says where the fireflies will fly, and the lights go off between two flowers.
- The thread of the grandmother, bright even in the darkest room, and the thief who runs off with a foe's brow.
- The painted witch, magpie and candleback. They look like the window that the rooms were always painted as.

**Is every hero really played differently?** Yes. The witch prepares a place, the miller plays around his clouds, the grandmother ties foes together, the magpie
goes through them, and the bellguard waits for the blow. A clip of four: [knacks.mp4](../shots/critic/knacks.mp4).
**Which button is never needed?** V, for the miller. He won 26 of 37 boss fights without it, and 31 of 37 with it. The witch won 3 of 38 without
and 10 of 38 with it.

Boss fights won by a decent player who comes in unhurt:

| Hero | 700 gold spent | 2500 gold spent | Never won, in both together |
| --- | --- | --- | --- |
| Miller | 27 of 48 | 31 of 37 | |
| Bellguard | 11 of 52 | 20 of 38 | |
| Magpie | 13 of 49 | 12 of 37 | Tollcrab, 0 of 28 |
| Grandmother | 8 of 50 | 10 of 37 | Tollcrab, 0 of 30 |
| Foxglove witch | 3 of 51 | 10 of 38 | Organ pair, 0 of 30 |

### Findings, the most worth it first

**1. "I take the miller, he just wins."** (small)
- **See it:** the table. In the browser, seed 41, the first heir of the family was a miller. He won with nothing bought, and with that the game's goal was reached in five minutes.
- **Why:** who is offered a miller has no reason to look at the others, and all their new knacks go unplayed. The first win should be the family's, not the card's.
- **What I'd do:** his plunge does 1.4 times his damage, the bellguard's 1.2, and he has the hardest blow as well. I tried out three things, 80 fights each, with 700 gold:

  | As it is | Health 100 instead of 130 | Plunge 1 instead of 1.4 | Both |
  | --- | --- | --- | --- |
  | 56 won | 40 won | 26 won | 11 won |

  So the plunge at 1, and nothing else: that puts him next to the magpie and still first. His swing, which the user approved, stays as it is. **For the user to judge**, as the plunge is part of how he feels.
- **Touches:** `src/sim/heroes/miller.ts`, one number.

**2. "With her I needn't even try this boss."** (middling)
- **See it:** the last column of the table. My bot uses the needle and the seeds in a plain way, so a person will do better. But 0 of 30 is a wall.
- **Why:** which boss is up there is luck, and so are the three heirs. Together they can make a run that is lost at the door.
- **What I'd do:** first look at why, with one fight each: the grandmother and the magpie at the Tollcrab (it is open to blows only for moments, and my guess is that both do too little in one), the
  witch at the pair (my guess: they come from both sides, and her garden is for one place). Then give the knack a way in: a needle that holds in the shell, a theft that opens it, a flower that catches a note.
- **Touches:** `src/sim/heroes/knacks/`, `src/sim/foes/tollcrab.ts`, `src/sim/foes/treble.ts`.

**3. "What is there to see in here?"** (middling)
- **See it:** Supper for One (`giantTable`), seed 82, the grandmother. One comes in at the bottom, fights for half a minute on a bare floor in front of dark boards, and sees legs of a table.
  It is the darkest picture of all my rounds (20 of 255 in the middle). The supper, with its jelly, cake and candles, is two screens further up.
  ![Under the table](../shots/critic/under-the-table.jpg)
- **Why:** the lower doors lead here, and nothing on that floor is worth a fight: no furniture, and one color. It is the "box" that the user doesn't want.
- **What I'd do:** let the supper reach the floor: a dropped spoon to stand on, crumbs, the giant's slippers and the hem of a cloth to climb. And let light fall through
  the cloth, so that one sees that there is a feast above. Look at it after `claude/depth`, which brings light into rooms.
- **Touches:** `src/sim/rooms/giantTable.ts`, its drawing, and a piece of furniture.

**4. "Which of them is from this game?"** (large)
- **See it:** any fight with a candleback and a sloshpot. One is painted, with eyes that glow, the other is flat, with white cartoon eyes.
  ![Painted and flat](../shots/critic/painted-and-flat.jpg)
- **Why:** each looks good by itself. Together the flat ones look unfinished, and there are more of them.
- **What I'd do:** first those that are met most: sloshpot, biter, puddlewick, omnibus. The other two heroes before that, as one of the three on the page of heirs is nearly always flat now.
- **Touches:** `src/draw/foes/`, `src/draw/heroes/`, after `docs/art/standard.md`. If a session is on it already, take this as the order.

**5. "How do I dash?"** (small)
- **See it:** in the first run, the hint at the top shows V until V was used, and only then the dash. In a bellguard's run it still said "Duck into the bell, just before a blow" after two and a half minutes.
- **Why:** the dash is worth twice the wins (round 2), and whoever doesn't dare to try the bell never hears of it. V is the harder one to understand.
- **What I'd do:** the dash first, then V, and V when the first foe is near, as most knacks do nothing without one.
- **Touches:** `src/draw/hud/coach.ts`. `claude/first-run` teaches moves in windows. The order in its hints is the same, so check it there.

### The findings of round 2

All six are still there, as nothing for them has come in yet: Take It Back (1), what a spell does (2), halls without danger (3), words in the fight (4), cakes on spikes (5) and the
gate on the map (6). In 24 more runs of a bot, 2 heirs fell before the boss.

**How I played.** Films of all five heroes in the browser, 3 runs of a family there, and 30 runs and about 940 boss fights of a bot in the rules alone. It plays the bell and the theft as well as a decent
player might. For the seeds, the flour and the needle I gave it plain habits, and it never uses the turning stone: so the miller is rather better than the table says.
**For the user to judge:** how each knack feels in the hand.

## Round 2, at e69e01c

**How it is now.** The fights have got the peaks that they lacked: a locked room with its waves is the best minute of a run, and champions are
met with joy. Between those peaks the halls are still no danger, and nearly every heir falls at the boss. The words on the screen have not kept
up with all that is new.

**Must not be lost**
- The locked room: gates with a light for each wave, rings that show who comes and where, and the window that lights up more with each wave.
- Champions, their names, and "is no more" when one falls.
- The dash. It is used about 100 times a run, and is worth as much as an upgrade.

**What was asked most**

| Question | Answer |
| --- | --- |
| Do foes that take turns feel alive, or as if they queued? | Alive. With three or more in sight, three attack at once in 2% of the time instead of 11%, and nobody attacks in 39% instead of 38%. So nothing is lost but the pile-ups. A foe waits 0.2 seconds in the middle, and hurts are as many as before. |
| Is a locked room a thrill or a trap? | A thrill. 5 of 54 fell in one. Of those who came in with less than 70% of their health, 2 of 9 did, too few to be sure. One comes out with about 70% in the middle, after half a minute. |
| Does one find spells, understand and use them? | Found: in about half of the runs. Understood: not all (2). Used: yes, but one of the seven is far better than the others (1). |
| Do the bosses ask about as much now? | Nearly. The pair is no gift any more. The Eiderdowager is the easiest now. See below. |
| What does the dash change in a first run? | Little in the halls, much at the boss: with 700 gold spent, 31 of 162 fights won with it and 16 of 162 without, and most of that at the Eiderdowager (23 instead of 12 of 53). No first heir won in either case. |

Bosses won by a decent player who comes in unhurt (`npm run balance bosses`, 40 fights each):

| Gold spent | Tollcrab | Organ pair | Eiderdowager |
| --- | --- | --- | --- |
| 0 | 3% | 0% | 18% |
| 700 | 3% | 8% | 30% |
| 2500 | 28% | 25% | 57% |
| 8000 | 75% | 55% | 95% |

Mashing wins nothing. A family wins for the first time after about five heirs or more: the one I watched did with its fifth.

### Findings, the most worth it first

**1. "Take It Back, and I can't lose."** (small)
- **See it:** seed 41, heir 5, a miller, won so. Four times the boss hit, four times all of it came back, and the boss was hurt for it.
  ![Take It Back](../shots/critic/take-it-back.jpg)
- **Why:** with 2500 gold spent, 54 of 71 boss fights were won with it, 27 of 71 with no spell, and 28 to 38 with each of the others. It is ready
  about every ten seconds, and pays for being hit. Whoever has it need not learn the boss, and whoever hasn't got it had bad luck.
  A bot casts it in time each time, a person won't: so it is less for a person, but it asks for one key and no aim.
- **What I'd do:** mend half of the hurt at once, and let the splinter that hits the foe bring the other half. Or let it take twice as long to be ready.
- **Touches:** `src/sim/spells/takeItBack.ts`.

**2. "I pressed F and nothing happened."** (small)
- **See it:** take Take It Back or Encore from a lectern. What it does stands there, and nowhere else. Afterwards there is a key and a name, at
  the top and on the pause page. In seed 41, heir 2, the sentence was covered by the last foe bursting on the lectern.
- **Why:** Take It Back does nothing unless one was just hurt, and Encore nothing until one strikes. Whoever forgot the sentence thinks it is broken.
- **What I'd do:** write the sentence on the pause page, under the name. Let the hint at the top say when to press it, for these two: "F, right after a hurt".
- **Touches:** `src/draw/pages/pause.ts`, `src/draw/hud/coach.ts`. Neither `claude/pages` nor `claude/gear` does this yet.

**3. "Nothing before the boss can hurt me."** (middling)
- **See it:** of 55 runs of a decent player with 700 gold spent, 5 ended before the boss, and 3 of those in a locked room.
- **Why:** the way there is a walk for gold, and all the fear is in one room. Then a won hall is no moment to be proud of. The locked rooms show
  that halls can do better.
- **What I'd do:** let halls get harder the nearer they are to the boss: the last one before it always has a champion or a pair, and one foe more.
  Not more health for foes. First look at it with the five halls of `claude/champions` and the rooms of `claude/traps`, which may do much of it.
- **Touches:** `src/sim/castle.ts`, `src/sim/champions/`.

**4. "Get that sentence out of my fight."** (small)
- **See it:** seed 44, heir 1, the locked room. A weapon stands in the middle, its name hangs there through all waves, and whenever the hero runs
  past, two more lines open over the foes: "Throw it, and it comes home, hungrier..."
  ![Words over the second wave](../shots/critic/words-in-a-locked-room.jpg)
- **Why:** `claude/pages` takes the names of rooms out of the fight. This is the same thing once more, and it lasts for the whole fight.
- **What I'd do:** while there are foes, show only the weapon. Name and lines come when the room is won, or if one stands still there for a second.
  The last word of that sentence also falls into a line of its own.
- **Touches:** `src/draw/stands.ts`, `src/draw/lecterns.ts`.

**5. "The cake fell on the spikes."** (small)
- **See it:** seed 41, heir 2, the Toadstools, now a locked room: 44 of 115 health, and the cake lies at the left end of the spikes, with coins all along them.
  ![The cake is on the spikes at the left](../shots/critic/second-wave.jpg)
- **Why:** it is finding 3 of round 1, and worse in a locked room, where the cake is what one needs and there is no way out.
- **What I'd do:** nothing that falls stays on spikes: it bounces off to the nearest floor.
- **Touches:** `src/sim/loot.ts`. I found it on no branch yet.

**6. "Had I known, I'd have eaten first."** (small)
- **See it:** any locked room. The gates come down one step inside, while the room's name and "The gates are shut!" are both still up.
- **Why:** it is a thrill if one chose it. With a third of one's health it is a trap, as nothing on the map told of it.
- **What I'd do:** show a small gate on the map as soon as a door to that room has been seen. The shut gate itself is right as it is.
- **Touches:** `src/draw/hud/map.ts`.

### The findings of round 1

| Finding | Now |
| --- | --- |
| 1. Too little fighting | Better: 25 to 92 seconds before the boss in ten runs in the browser, about 55 in the middle, and 38 before. Over a third of castles still have three halls or fewer. `claude/champions` builds five. |
| 2. Bosses unequal | Mended for the pair. The Eiderdowager could ask for a little more. |
| 3. Spikes in a won room | Still there, see 5. |
| 4. Furniture hardly matters | Not measured again, as it is being made. |
| 5. The room's name over the fight | Still there (seed 41, heir 5, The Two Who Don't Speak). Mended on `claude/pages`. |
| 6. The hive is all gold | Still there, but its great window is clearly a window now. More is coming on `claude/quirks`. |
| 7. The same first room | Still there. |
| 8. Won rooms stay dark | Better in the Long Shelves. Still dark: the great fireplace (`flueClimb`), and the paper stage (`greatSpine`), which stays at night once it is won. Look again after `claude/depth`. |
| 9. Nothing new after a win | Not in `main` yet. |
| 10. Who felled the heir | Still not told. Mended on `claude/pages`. |

**For the user to judge:** whether F is in reach in a fight, whether the dash feels right in the hand, and whether Take It Back is as easy to
time as I think. Sound was left out, as asked.

**For `claude/tester`:** seed 71, heir 2, a grandmother: my bot stood in the won paper stage (`greatSpine`) for minutes and never got out. It may only be the bot.

**How I played.** 10 runs of three families in the browser, through keys only, with a delay of 200 to 350 ms, looked at in pictures. A clip of a locked
room: [locked-room.mp4](../shots/critic/locked-room.mp4). For the numbers, a bot played about 120 runs and 890 boss fights in the rules alone, with 250 ms.
It isn't a person: it gets stuck at times, and its aim is steadier. So compare its numbers with each other, and don't take them as a player's.

## Round 1, at 643f60f

**How it is now.** It looks like nothing else, and single blows and most warnings can be read at a glance. But a run has far too little
fighting in it: about 40 seconds before the boss, in a run of three minutes. How hard it is hangs mostly on which boss the castle drew,
and the great things in the rooms are lovely to look at and hardly matter to a fight.

**Must not be lost**
- The burst of glass and the light that comes back where a foe falls. Cellar Bend and the Toadstools, once won, are the best sight in the game.
- The red rim and the "!" of a wind-up: seen at once, also in crowded pictures.
- The humor and shapes of the great things: the dog on the porch, the aunt whose eyes follow, the barrow with the moon.

**What was asked most**

| Question | Answer |
| --- | --- |
| Do the great things help a fight or get in its way? | Neither. See finding 4. |
| Is anything unreadable? | The hive (6), and the first three seconds of a new room (5). |
| What is boring the third time? | The start of a run (7), and walking through won rooms (1). |
| How hard is it for a decent player? | It goes by the boss: the organ pair fell in 9 of 9 fights, the Tollcrab in 1 of 9 (2). |

### Findings, the most worth it first

**1. "I came to fight, and mostly I walk."** (middling)
- **See it:** any seed. In 12 runs in the browser there were 10 to 128 seconds of fighting before the boss, 38 in the middle, in runs of 147 to
  501 seconds. A hall is won in about 15 seconds. Nearly half of the castles have only three halls, and 2 is the least.
- **Why:** the fights are what the user loves most. `HALL_SCREENS = 8` counts screens, so since rooms grew, a castle has fewer fights and
  longer ways.
- **Do:** count fights as well as screens, with at least five halls in each castle. In halls of three screens or more, let a second group come in
  once the first has fallen, where the hero is and with a warning.
- **Touches:** `src/sim/castle.ts`, `company.ts`. `claude/champions` (locked rooms) and `claude/traps` add some of this: count again after they are in.

**2. "I won because I got the easy boss."** (middling)
- **See it:** decent player, mostly with 700 gold spent. Organ pair: 9 of 9 won, about 30 seconds. Eiderdowager: 4 of 14. Tollcrab: 1 of 9. In one
  family (seed 11), heirs 3 to 7 all won, four of them against the pair. An expert's first heir did lose to the pair (seed 32).
- **Why:** the first win should come with heir 6 to 12 and feel earned. Now it is a draw of lots, and says nothing of the upgrades.
- **Do:** bring the three together: the pair up in health and harm, the Tollcrab a little down in its first phase. Aim at the same share of wins
  for the same gold, and have `npm run balance` show a row for each boss. Or show on the map which boss waits, so that it can be planned for.
- **Touches:** `foes/huffkin.ts`, `treble.ts`, `duet.ts`, `tollcrab*.ts`, `scripts/balance.mjs`.

**3. "The room was already won, and the floor killed me."** (small)
- **See it:** `spikes-in-a-won-room.jpg`: Toadstools, seed 21, heir 1, grandmother, a beginner. From 77 health to 0 by six touches of the
  spikes in nine seconds, with no foe left. Coins lie between the spikes, and the throw back lands on spikes again. In the first 12 runs in the
  browser spikes took more health than any single attack (153).
- **Why:** it is the one death that teaches nothing, and the gold is the bait.
- **Do:** when a room is won its spikes fold away, as part of the light coming back. Until then, coins hop out of spikes, and the throw back goes
  to the last firm ground.
- **Touches:** `hurt.ts` (`touchSpikes`; ask first, as `hurtHero` is approved), `loot.ts`, the drawing of spikes.

**4. "I forgot that I could hit it."** (large)
- **See it:** the same seeds were played with and without all furniture, about 27 runs each: the same share of health lost, and rooms won about as fast.
  With a player who strikes everything within reach, it did about 1 in 200 of all harm to foes. That count misses what lands during the hero's own
  swing, and the bot never lures foes, so a person will get more out of it.
- **Why:** 27 rooms were rebuilt for these things. What pays in a fight will be remembered, what doesn't is scenery by the third run.
- **Do:** in each fighting room one thing that is worth luring foes to: they stand near it when one comes in, it fells common foes or stuns all,
  and it is ready again after some 10 seconds. The mouse trap (60 harm) and the clock that stuns are the models. Let foes set some of them off.
- **Touches:** `src/sim/furniture/`, the places of foes in `src/sim/rooms/`.

**5. "Move the title, I'm fighting."** (small)
- **See it:** `name-over-fight.jpg` and `.mp4`: Rose Court (seed 11, heir 1) and Overdue Fleet (seed 32, heir 1). For over three seconds the name and its
  line lie across the upper middle, behind foes that wind up and are hit. The letters are larger and paler than the foes. In Three Minutes, Soft
  the line under the name is partly hidden by the sand.
- **Why:** while there are foes, they are to be the brightest things. The first seconds are when one looks for them.
- **Do:** with foes in the room, show the name small at the lower edge, and let it go at the first blow. Keep the great one for rooms without
  foes, or show it once the room is won, as its reward.
- **Touches:** `src/draw/roomName.ts`, which `claude/traps` also changes.

**6. "Where is the wall?"** (middling)
- **See it:** `hive.jpg`: The Abdicated Hive, seed 31, heir 2. Walls, far wall, shelves, honey and coins are all the same gold combs. One finds
  out what is open by walking into it.
- **Why:** the lip of bright gold means "stand here" everywhere else, and here it is lost. It is also the room with the most to find.
- **Do:** walls in a dark, cold wax (plum or umber), and combs only on the far wall, darker and larger. Leave gold to lips and coins.
- **Touches:** the character of `honeyCellar` in `src/draw/glass/characters/`. `claude/depth` has a new mood for cellars: look there first.

**7. "This porch again."** (small)
- **See it:** every run begins in the Porch or the Scullery, without a foe. The fastest left it after 14 seconds, half of them within about 36.
- **Why:** in a game of many short runs, this is the part that is seen most, and nothing in it changes.
- **Do:** from the second heir on, let the hero come in next to the way out, with the first foes in sight or one room on. Four more starts of one
  screen, or something new on the porch after each death, such as what the last heir dropped.
- **Touches:** `rooms/porch.ts`, `scullery.ts`, `castle.ts`.

**8. "I won it, and it is still dark."** (middling)
- **See it:** `won-but-dark.jpg`: Long Shelves and The Moth Who Waits, both won, beside the Toadstools. Of 255, their brightest pictures have a mean of 38,
  those of the Toadstools 65 and of the Aunt 72. Both have small windows or none.
- **Why:** the light is the reward for a fight. Here it is nearly missing.
- **Do:** each room gets one great source of light that wakes when it is won: all lamps in the stairwell at once, a great window behind the shelves. A
  test could ask that a won room reaches a least brightness, near that of the Toadstools.
- **Touches:** `src/draw/glass/characters/`, `alight.ts`. `claude/depth` and `claude/backgrounds` are changing this light: judge it again there.

**9. "I won. And now?"** (large)
- **See it:** seed 11: after heir 3 had won, heirs 4 to 7 all won as well, in castles that were no harder. In the rules, a boss beaten opens
  two upgrades (after one and three wins) and gives a castle a little more color.
- **Why:** the grind needs something to grow towards. Without it, the first win is where one stops.
- **Do:** after a win, the family can choose to wake one more storey of the castle: more foes that attack together, a second boss before the last, and
  more gold for it. The window of the family shows how high each heir got.
- **Touches:** `legacy.ts`, `castle.ts`, the pages. Nobody seems to be making it.

**10. "What got me?"** (small)
- **See it:** the page after a death, any run. It tells rooms and gold, but not who felled the heir.
- **Why:** a beginner learns from it, and it is a joke that the storybook leaves out.
- **Do:** one line under the name, with the foe's picture: "Hob Inkthumb was felled by a hedge of spikes". Keep it in the family's window.
- **Touches:** `run.ts`, `legacy.ts`, `src/draw/pages/summary.ts`, which `claude/quirks` also changes.

### On its way, so not reported

Champions came into `main` just after this round was played, and are for the next one. Knacks of the heroes, new heroes, spells, quirks (the storyteller has few lines and says one of them all the time), traps, depth.
"Is every hero played in another way?" is worth asking only once the knacks are in.

### For the user to judge

- How the hits feel in the hand, and all that is heard. Neither can be told from here.
- Whether the rings of the Tollcrab's shrug are understood. They were its most frequent hit in the browser, but the bot doesn't learn, and a person does.
- Whether spending on finds or taking the gold home is a real choice: too few cards came up in this round.

### For claude/tester

- The bot of `test/bot/` can stand still for minutes in a room without foes: in the Porch (seed 32, heir 2; it wants gold on a shelf) and in the
  hive (seed 31, heir 2). A third or more of my runs without a browser stalled like that, so `npm run balance` may be skewed too. I didn't look for the cause.

### How it was played, and what that is worth

- Browser: the built game in Chromium, by its keys only, by the bot of `test/bot/` with 250 ms (beginner 350, expert 200), which I had also take
  weapons, cards and purchases. 12 whole runs of five families, and some 500 pictures, of which I looked at about 150. Two fights were filmed.
- **Not reached:** ten runs in a row (seven at most), every hero as often, and most of the rooms. All five families were cut short: two stalled, the others I stopped for lack of time.
- Without a browser: about 80 runs by the same rules, for findings 2 and 4. They share seeds. 34 of them stalled
  and were broken off, and count for no boss.
- So the numbers show the direction, not the size. The shares of wins are of 9 to 14 fights each, and mix runs with and without furniture.
- Rooms turn from flat shapes into glass late here, as there is no graphics card. I didn't count that.
- I changed nothing in the game. The driver isn't in the repository.
