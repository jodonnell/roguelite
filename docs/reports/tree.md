# The tail of the hen, made anew

Branch `claude/tree`. A family begins weak, buys strength in plain numbers, and saves for abilities that are large
enough to look forward to. Heroes hatch there as well. 41 things to buy, 29 old ones cut.

![The hen with a young family](../shots/tree/young.jpg)
![After some ten heirs, with a show in the arch](../shots/tree/grown.jpg)
![The beekeeper has hatched](../shots/tree/hatched.jpg)
![Nearly the whole tail](../shots/tree/whole.jpg)

The hatching as a clip: `docs/shots/tree/hatching.mp4`. The families in the pictures were put together for them.

## What you will notice

- **You start weak.** Half the health, two thirds of the damage, a third more taken by each hit. It is one line in
  `src/sim/strength.ts`. The first plain feathers nearest to the hen bring a family back to where it was before, and those
  farther out to about twice that.
- **Every feather says in one line what it does,** in at most eight plain words, with the number now and the next one:
  "Damage 7.3 ▸ 7.8". The joke is small and below.
- **Whatever has a trick shows it.** A small window plays the real game: your hero does it to real enemies, over and over.
- **Heroes are bought.** Four are at home from the start: bellguard, foxglove, magpie, miller. The other five are dark
  shapes in the grass with a price. Who is at home from the start is one line: `FIRST_HEROES` in
  `src/sim/upgrades/eggs.ts`. The almanac no longer decides who comes when.
- **She still grows.** Seven feathers for a new family. Whoever completes one sees a dark shape behind it, and is told
  what opens it.
- **A penny brings luck:** lucky blows hit twice as hard, and say so in gold.

## Would I save three runs for it?

The three questions, asked of each that stayed. "10 s": whether it is noticed within ten seconds of the next room.

| Upgrade, levels                            | Three runs for it?           | Noticed within 10 s?                 | In one breath                                    |
| ------------------------------------------ | ---------------------------- | ------------------------------------ | ------------------------------------------------ |
| River Whetstone, 5                         | no, it is bought at once     | yes: one blow less per enemy after 3 | You hit harder.                                  |
| Thick Porridge, 5                          | no, bought at once           | yes: a longer bar                    | You have more health.                            |
| The Quilted Vest, 5                        | no, bought at once           | at the first hit                     | Hits hurt you less.                              |
| The Lucky Penny, 5                         | no, but one likes each level | yes: gold ring, “double!”            | Some blows hit for double damage.                |
| Honey Thimble, 3                           | half                         | with the first enemy that falls      | Enemies that fall heal you.                      |
| A Warm Pie, 3                              | no, it is cheap              | at the first cake, not sooner        | Cakes heal you more.                             |
| The Heavier Handle, 6                      | yes                          | yes: enemies fall in 2 blows         | You hit much harder.                             |
| The Second Breakfast, 6                    | yes                          | yes                                  | You have much more health.                       |
| The Iron Petticoat, 5                      | half                         | at the first hit                     | Hits hurt you much less.                         |
| Deep Purse, 4                              | no: the only one for gold    | as coins come from farther           | You find more gold.                              |
| Swallow Ribbon, 3                          | yes                          | with the first dash                  | Nothing hurts you while you dash.                |
| Bramble Garters, 3                         | yes                          | with the first dash                  | Dash through enemies to hurt them.               |
| **A Second Wind**, 2                       | yes                          | with the first two dashes            | Dash twice in a row.                             |
| Cloud Boots, 2                             | yes                          | with the first jump                  | Jump again in the air.                           |
| Heavy Heels, 3                             | yes                          | with the first plunge                | Your plunge shakes the ground around you.        |
| The Careless Match, 3                      | yes                          | with the first plunge                | Your plunge sets the floor on fire.              |
| **Somebody’s Piano**, 3                    | yes                          | one can’t miss it                    | Plunge, and a piano comes down too.              |
| The Dog’s Ear, 3                           | for who likes spells         | once a spell is found                | Cast each found spell one more time.             |
| Jar With a Loose Lid, 3                    | yes                          | with the first swing                 | Fireflies fly out as you swing.                  |
| **The Helping Hand**, 3                    | yes                          | with the first spell of the hero     | Your hero’s spell calls a giant’s hand.          |
| Nimble Wrists, 3                           | yes                          | yes: each swing                      | Swing faster, and knock shots back.              |
| **The Parting Word**, 3                    | yes                          | yes: each swing                      | Your swings fly on as blades of light.           |
| **Moths in the Coat**, 3                   | yes                          | seen at once, felt at the first hit  | In each room, moths take hits for you.           |
| **The Spare Egg**, 2                       | yes                          | no: only on falling, but then!       | Fall, and get up again once.                     |
| **The Helm That Answers**, 3 (bellguard)   | yes                          | at the first hit                     | Hits on you hurt all enemies near.               |
| **Second Helpings**, 3 (foxglove)          | yes                          | with the first light                 | Your lights fly on to more enemies.              |
| **Somebody Else’s Pocket**, 3 (magpie)     | yes                          | with the first theft                 | Stabs from behind hit much harder.               |
| **Sourdough Spine**, 3 (miller)            | yes                          | at the first hit in a swing          | No hit stops your swinging stone.                |
| **The Sixth Bee**, 2 (beekeeper)           | yes                          | yes: it flies along                  | One more bee fights for you.                     |
| **The Long Look**, 3 (grandmother)         | yes                          | with the first thrust                | Stand still, and your next thrust hits harder.   |
| **The Second Knock**, 3 (doorward)         | yes                          | with the first slam                  | Your door slams once more behind you.            |
| **Thunder Under the Hooves**, 3 (warhorse) | yes                          | with the first gallop                | Your gallop leaves fire behind you.              |
| **The Second Wave**, 3 (angler)            | yes                          | with the first dive                  | Leave the moat, and a wave follows.              |
| **The Youngest**, 1                        | yes                          | yes: it runs along                   | A chick fights for you, and keeps growing.       |
| **A Pair of Wings**, 1                     | yes                          | with the first long jump             | Hold jump, and fly.                              |
| **The Long Second**, 1                     | yes                          | with the first dash through a blow   | Dash through an attack, and enemies almost stop. |
| **The Long Goodbye**, 1                    | yes                          | with the first that falls            | Beaten enemies fly on, and hit the others.       |
| **The Firm Handshake**, 1                  | yes, for who likes to dare   | with the first swing in time         | Swing just as they strike: they reel back.       |
| **The Packed Trunk**, 2                    | yes                          | in the first room                    | Begin each run with a find you choose.           |
| Five heroes, 1 each                        | yes, the most of all         | a whole new way to play              | Play as the beekeeper.                           |

The six from The Youngest to The Packed Trunk came later, behind the ends: see `feathers-far.md`.

The three with no last level (One More Stroke, Button, Spoonful) come when the whole tail is lit. They would fail the first
question, and are only there so that gold never becomes worthless.

## What was cut

29 went: each needed counting, luck, or a page of explanation, or gave gold. Their ideas, in case one is wanted:

- **Would do as finds,** where a run can be built around them: Hopscotch (bounce from head to
  head for harder plunges), Held Breath (the first hit in a room is swallowed), Butter Knife (much harder on
  the unhurt), Old Grudges (harder on whoever hit you last), Drip Drip (sparks fly from the fallen), Boiling Over (healing at
  full health becomes a shell), Good China (jars burst into shards), Ink Fingers and Loose Stitch (spells push and pin),
  Barnacles, The Juggler, Overripe, Interruption (a hit during a wind-up stuns).
- **Gone for good:** all that paid gold (Butterfly Net, Lost Property, Gossip, Baker's Dozen, Nest Egg, Welcome Mat, Attic
  Key), and what only few would have noticed (Slipstream, Loose Shoe, Duet, Evensong, Spilt Milk, Rude Flowers, Read Aloud,
  Whole Family). One of them lived on: the Third Charm is now The Parting Word, where every swing flies on, not each third.

## The numbers

**Prices.** Each level costs more than the last (a third for the plain ones, half for the others). Each upgrade that the
family owns makes all others 3% dearer, and the page says so: "6% dearer for 2 that you own". The least costs 50, the great
ones 500 to 1000, the five heroes 450, 900, 1500, 2300 and 3300. The whole tail comes to about 80,000 bare, and to some
130,000 with what grows dearer.

**Pay** (`src/sim/company.ts`). A room pays 0.55 of what falls in it at first, and 0.04 more with each room farther in. An
heir of a young family is always found to have had enough in its boots for one small feather, however soon it fell.

What families of bots did, four of each kind, before the last merge of main. They buy whatever they can at random, so
somebody who chooses does better. They hurry, so take about twice their minutes for a person.

| Heir | Decent: minutes | gold | health | feathers bought | Beginner: minutes | gold | health |
| ---- | --------------- | ---- | ------ | --------------- | ----------------- | ---- | ------ |
| 1    | 2.1             | 154  | 63     |                 | 1.3               | 111  | 63     |
| 2    | 3.0             | 228  | 70     | 2.5             | 1.4               | 87   | 66     |
| 3    | 2.6             | 332  | 72     | 1.8             | 2.1               | 217  | 65     |
| 4    | 2.5             | 405  | 93     | 1.5             | 1.4               | 108  | 83     |
| 5    | 3.4             | 648  | 101    | 2.0             | 3.3               | 584  | 84     |
| 6    | 4.1             | 755  | 113    | 2.0             | 3.2               | 624  | 106    |
| 7    | 3.5             | 518  | 112    | 1.5             | 3.3               | 478  | 108    |
| 8    | 5.0             | 758  | 133    | 1.5             | 3.2               | 418  | 112    |
| 9    | 7.6             | 1206 | 123    | 1.5             | 3.2               | 481  | 115    |

- **First win over the first boss:** four new decent families, after the merge, at heir 5, 6, 6 and 7. The four in the table
  at heir 5, 6 and 6, and one not within 9. Of the beginners one at heir 5, the others not within 9.
- **An ordinary enemy** falls to 3 to 5 blows of a new family, so no enemy was changed by me. The slightest heroes begin with
  45 health, so that two ordinary hits don't fell them.
- **The first hero to hatch** is within reach after about three runs, if one saves.

How long the whole tail takes, reckoned with that pay and a mix of cheap and dear buys (not played):

| Heirs | Feathers bought by each run | Levels owned | The cheapest next one |
| ----- | --------------------------- | ------------ | --------------------- |
| 1–3   | 1 to 3                      | 7            | 90                    |
| 4–6   | 3                           | 17           | 185                   |
| 7–10  | 2                           | 26           | 260                   |
| 11–20 | 2                           | 46           | 620                   |
| 21–40 | 1 to 2                      | 77           | 1350                  |
| 41–60 | 1                           | 96           | 2400                  |
| 61–90 | every second run            | all          |                       |

That is some 90 heirs. At 10 to 25 minutes each, **the whole hen takes 20 to 35 hours.** Once the castle has five parts, runs
are longer and pay more: then look at `RICHES` and `RICHER` again.

## For the others

- **claude/descent:** what opens by depth asks one function, `depthOf` in `src/sim/legacy.ts`. It counts bosses now.
- **claude/balance:** mine are the prices, the pay, and how weak a family begins. I changed no enemy and no healing.
- **A crash was mended:** the two of a pair of bosses could call for each other's blow after one had fallen
  (`src/sim/foes/duet.ts`).
- **The bot can stand still:** about one miller in forty keeps swinging in an empty room until its time is up. It is the bot
  that is lost there, not the rules.
- "Dash twice in a row" did nothing on main, as the second dash had to wait as long as ever. It does now, for all heroes.

## Ten weakest things, twice

First round, all mended: enemies in the shows woke up and hit back; the hero ran out of the picture; the witch's show had no
lights in it; prices lay under the ring; the show stuck out of its arch; "Sooner again." said nothing by itself; the magpie
fell to two hits; the first steps of strength were too small to feel; lucky blows looked like all others; the last show's
sparks flew on into the next.

Second round, mended:

1. Second Helpings spoke of fireflies, which stay at home unless she found another weapon. It speaks of her lights now, and
   they too hit harder with each enemy.
2. The Warm Pie healed more than the number that rose over the hero.
3. A price that was too high turned red. Red means danger and nothing else.
4. "111% dearer" late on. It says "2.1 times the price" now.
5. A beginner's heir could come home with 16 gold, which bought nothing.
6. The word for the branch lay across the show.
7. Cloud Boots jumped out of the top of their picture.

And three that I left:

8. The last great feathers stand at the edge of the window until one goes there. The page moves along, but one sees half a
   piano at first.
9. The Warm Pie and the Iron Petticoat are bought by reason, not by longing.
10. Seven feathers have only a picture and a number. That is right for plain strength, but the page is stiller there.

## What should change in AGENTS.md

I changed nothing there. The lines about an upgrade should say:

> **An upgrade:** `src/sim/upgrades/`, one file and one line. It says its `branch` and `place` in the tail, `does` in at most
> eight plain words, a `joke`, and either `shows` (a number of `numbers.ts`) or `brings`, a line for each level. `change`
> changes the stats; what stats can't do goes to `src/sim/tricks/bought/`. If it has a trick, it needs a show in
> `src/draw/upgrades/demos/plays.ts`: a floor and some keys. Until it gets a picture in `src/draw/upgrades/`, a plain stone
> stands in for it. Ask of each: would I save three runs for it, do I notice it within ten seconds, can I say it in one breath?
>
> **A hero** hatches in the tail: give it a name and a joke in `src/sim/upgrades/eggs.ts`, and a great upgrade of its own.
>
> Tests that need a hero at full strength take `statsOf` from `test/sim/grown.ts`.

An empty file `/reg.py` was left in the root of my VM by mistake. It isn't in the repo.
