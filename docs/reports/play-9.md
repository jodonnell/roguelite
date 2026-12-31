# Nine heroes that play differently

The beekeeper, the doorward, the war horse and the moat angler still swung something like a sword when it mattered. None of them does now. The page
of the heirs shows how each one fights, and a new room lets one try it. Pictures and a clip are in `docs/shots/play-9/`.

## The nine, side by side

| Hero        | Health | Speed | Weight | Reach | Attack (X)                                       | Dash (C)                             | Defence and way out                            |
| ----------- | ------ | ----- | ------ | ----- | ------------------------------------------------ | ------------------------------------ | ---------------------------------------------- |
| Miller      | 200    | 6.8   | 2.4    | 178   | Hold and let go: shove, heave or quake           | Rolls on his stone, through foes     | Small hits don't stop him                      |
| War horse   | 160    | 7.2   | 2.4    | 150   | Kicks backwards, and tramples whom it leaps over | Wheels round and gallops             | A near miss puts a horseshoe on                |
| Doorward    | 108    | 7     | 1.7    | door  | Slams the door he set down, wherever he is       | Rides the door like a sledge         | Stands behind the door                         |
| Bellguard   | 125    | 9.5   | 1      | 165   | A plain sword                                    | Rams with the bell                   | Ducks into the bell, and tolls the blow back   |
| Grandmother | 85     | 7.5   | 0.9    | 240   | Thrusts, best with the very tip                  | Lunges, and steps away               | Keeps them at the length of her needle         |
| Angler      | 78     | 9.8   | 0.6    | 180   | Flips a foe onto the boat, then throws it        | Lies down under the boat, and slides | What is on the boat takes the hit              |
| Foxglove    | 70     | 9     | 0.8    | far   | Throws light, stronger through her own flowers   | Swaps places with her lights         | Is never where the light was                   |
| Beekeeper   | 64     | 8.6   | 0.8    | far   | Dabs honey on them, and the bees go for it       | Her bees lift her off                | Bees whirl round her, and her stick bats shots |
| Magpie      | 56     | 12.5  | 0.7    | 128   | Many small cuts, from behind                     | Darts through a foe, and marks it    | Speed, and nothing else                        |

What a fight looks like, second by second:

- **Miller:** 1 waits with the stone held back. 2 is hit, and goes on. 3 lets go: one blow ends it.
- **War horse:** 1 kicks who is behind it, and flies off. 2 comes through at a gallop, lance first. 3 leaps over the answer, and tramples who gave it.
- **Doorward:** 1 sets the door down and walks off. 2 they come up to it. 3 it slams on them. 4 calls it back.
- **Bellguard:** 1 strikes. 2 ducks. 3 the blow rings back. 4 strikes who is stunned.
- **Grandmother:** 1 one thrust. 2 a step back. 3 one thrust.
- **Angler:** 1 flips the first foe up. 2 looks for the second. 3 throws one at the other.
- **Foxglove:** 1 plants. 2 throws light through it. 3 swaps places when they are near.
- **Beekeeper:** 1 goes near and dabs honey on. 2 steps back, not too far, and the bees sting twice as hard. 3 goes in again before it has run off.
- **Magpie:** 1 through it. 2 four cuts in its back. 3 gone.

## Who was too near to whom

- **Before:** the war horse and the angler both had a slow plain swing, once they stood still. The doorward had a key that was a sword. The beekeeper hit with her
  stick, which was the safest thing to do.
- **Now the nearest two are the foxglove and the beekeeper:** both are frail, and most of what they do isn't done by hand. One
  stays far away, the other has to go in and out. After them come the bellguard and the doorward, who both wait for a blow.
- **What the four still share with a swordsman:** all plunge with down and attack. The angler's oar hits like a weak sword on what is too heavy for the boat: there it splashes, and the moat gives
  something else to throw. The bellguard stays the plain one on purpose, to measure the others by.

## What each of the four has got

- **War horse:** at a stand it turns its back and kicks. That throws it off the other way, with most of a run-up. 160 health.
- **Doorward:** no key-sword. While the door stands, X slams it, however far away he is.
- **Angler:** the oar only puts something on the boat, and the next press throws it.
- **Beekeeper:** her dipper hardly hurts. It leaves honey, opens chests and bats shots away. The same five bees are sting, shield and wings, so whoever sends them all off can't fly. 64 health.
- **Miller** has 200 health instead of 180, as you asked for.

## After you played the organ pair

- **The beekeeper was easy from the left end of the hall.** Now her bees hear her only from up to six cells to the side. Farther off they look about, and come home
  without a sting. A sting is less than half as strong as before, but twice that where her dipper has left honey, which runs down the foe for four seconds. A test
  has her stand at the far wall and only send bees: she wins against no boss.
- **The horse dodged all the time, and never came to hit.** Now its dodging is its attack. Whoever it leaps over gets its hooves, and is thrown
  behind it, so being caught between the two is where it does most. A blow that just misses it puts a horseshoe on, and those pay for the next gallop. With 8000
  gold the bot ends that fight in 50 seconds, and the bellguard in 76.
- **The other seven:** I had each stand at the far end, unable to be hurt, and strike for 90 seconds. Only the angler, in one hall, and the beekeeper, in two, won so,
  because those bosses come to them. That is with no harm done to them. The beekeeper falls without that. I didn't try the angler without it.
- **The foxglove** never beat the bell chamber. An expert does with her now. A flower now makes her large light burn, and then no guard stops it. She has 70 health instead of 65, her light is
  about a fifth stronger, and she comes out of a blink with time to get clear.
- **The doorward** won nearly every fight with nothing bought, before families began weak. He has 108 health instead of 128, and his door hits a little less hard.

## A found weapon adds, and takes nothing away

Each hero keeps their own attack with any weapon, and the weapon adds its trick: the pretzel comes back, the steeple springs, the ladle has soup.

How a new weapon plugs in:

- It says its trick in its own stats, or hooks into `startBlow` and `startPlunge` in `src/sim/hero.ts`. Every hero's blow begins there. It never asks who holds it.
- `tryAttack` in the same file is the one place where a press meets the hero's own attack. It also calls back a weapon that has flown off.
- `src/sim/weapons/wield.ts` puts the two together.
- `test/sim/weapons/tricks.test.ts` plays every hero with every weapon. A new one needs one line in `TRICKS` there, or it doesn't compile.
- One that does what no stat says has a way of its own in `src/sim/weapons/ways/`, as the four of `claude/weapons-2` have. Those are joined with this: all nine
  heroes fight in their own way with the chandelier, the dachshund, the fiddle and the pancake too, and get their tricks.
- One that isn't in the hand while it hits, thrown or loose, still lets the horse kick (`isByBody`).

## Telling it

- **The page of the heirs** plays attack, dash and knack of the chosen one with the real rules, with the keys. Three rows of panes show health, speed and
  strength. Each blurb is one short line.
- **The Fitting Room** is the first room when a hero is new to the family. Three mirrors show the same three things, with their keys, and turn
  to gold when they are done. Two easy foes wait farther on. The coach says nothing there.

## Twice the ten weakest things

First round, all mended:

1. The kick was two tiny hooves under a skirt. They get out much farther.
2. The foes in the scenes had a red "!" before anything happened. They rest now.
3. The floor of a scene ended in the open.
4. The angler's scene of the knack never showed the fishing.
5. Foxglove's foe was out of the picture.
6. The scenes had long pauses at the end.
7. In the porch a sleeping dog hid the mirrors, and foes came too soon: so it got a room of its own.
8. The coach wrote over the mirrors, in words, what they show.
9. The beekeeper couldn't hit back what the tollcrab throws.
10. Without bees she still had a full dash.

Second round:

1. The first foe stood too far off, and once it was nearer it came over and hurt whoever still looked. Now it rests until one goes to it, by the last mirror.
2. The magpie landed on the foe that it had robbed, and was hurt in its own scene. Mended.
3. The doorward's dash was too short to be read as a ride. Mended.
4. The angler threw before one saw what lay on the boat. Mended.
5. The shelves of the Fitting Room were too far apart for the miller. Mended.
6. The test that counts what a frame draws met the mirrors. It is measured with a hero that is known.
7. Bots thought that the war horse gets faster with each thing that they imagine. Mended, see below.
8. The bot for "without a scratch" said that the war horse beats no boss. It was the same mistake: it beats all that were tried.
9. **The beekeeper could open no chest and break no jar,** couldn't plunge, and got nothing from upgrades and spells that wait for a swing. The tests found it. Mended.
10. In a mirror, the bees are small. Left: larger ones would lie about what hits.

## The Stenotaph

He came with `claude/tree-in`, and only a blow that his echo reads out hurts him. The numbers are of an expert bot with 32,000 gold spent:

- **Great blows were worth no more than small ones.** A word took the same from him whether it was a quick cut or the whole wind-up of the miller. Now a great blow is read
  out up to half as hard again. That was the fault of the war horse, the miller and the grandmother: 3, 2 and 2 of 8 before, and 15, 13 and 8 of 16 after it.
- **More than half of what the bees took from him they did with nobody telling them to.** Bees go home after four stings now, not eight, if she doesn't send them again.
  She still wins, as she has to stay close for it.
- **The angler** was mended by the merge itself: 6 of 8 before I changed anything, 16 of 16 now.
- **The grandmother is still the weakest there,** and wins about half. She has few hits to spare.

## The great upgrades

I looked at those of all nine in the rules, and at six of them in the window of the hen. All still do something in how their hero fights now, so none was changed. Two things in the windows were wrong:

- The miller was hit after his swing, so Sourdough Spine showed nothing. Now he holds the stone back meanwhile.
- The eggs showed how heroes fought before. They play the attack from the page of the heirs now.

## How strong they are

From the door of the boss on, 8 fights each, won and in how many seconds. A family begins weak now, so with nothing bought hardly anybody wins.

A decent player with 8000 gold spent:

| Hero        | Bell chamber  | Organ loft   | Drying loft  | Weigh house  | Stenotaph     |
| ----------- | ------------- | ------------ | ------------ | ------------ | ------------- |
| Angler      | 0 of 8, never | 8 of 8, 32 s | 3 of 8, 35 s | 2 of 8, 63 s | 3 of 8, 62 s  |
| Beekeeper   | 3 of 8, 32 s  | 7 of 8, 32 s | 4 of 8, 37 s | 8 of 8, 20 s | 1 of 8, 45 s  |
| Bellguard   | 0 of 8, never | 1 of 8, 76 s | 1 of 8, 49 s | 5 of 8, 40 s | 0 of 8, never |
| Doorward    | 4 of 8, 40 s  | 2 of 8, 44 s | 1 of 8, 39 s | 4 of 8, 41 s | 1 of 8, 82 s  |
| Foxglove    | 0 of 8, never | 1 of 8, 46 s | 6 of 8, 22 s | 2 of 8, 37 s | 0 of 8, never |
| Grandmother | 0 of 8, never | 8 of 8, 35 s | 2 of 8, 38 s | 3 of 8, 21 s | 0 of 8, never |
| Magpie      | 3 of 8, 42 s  | 3 of 8, 49 s | 3 of 8, 31 s | 5 of 8, 28 s | 1 of 8, 80 s  |
| Miller      | 0 of 8, never | 1 of 8, 61 s | 1 of 8, 63 s | 5 of 8, 28 s | 0 of 8, never |
| War horse   | 1 of 8, 40 s  | 2 of 8, 50 s | 6 of 8, 26 s | 5 of 8, 26 s | 4 of 8, 61 s  |

An expert with 32,000 gold spent:

| Hero        | Bell chamber | Organ loft   | Drying loft  | Weigh house  | Stenotaph    |
| ----------- | ------------ | ------------ | ------------ | ------------ | ------------ |
| Angler      | 7 of 8, 27 s | 8 of 8, 21 s | 8 of 8, 21 s | 8 of 8, 42 s | 8 of 8, 54 s |
| Beekeeper   | 8 of 8, 24 s | 8 of 8, 21 s | 8 of 8, 27 s | 8 of 8, 15 s | 7 of 8, 37 s |
| Bellguard   | 8 of 8, 38 s | 8 of 8, 42 s | 7 of 8, 34 s | 8 of 8, 27 s | 7 of 8, 92 s |
| Doorward    | 8 of 8, 27 s | 8 of 8, 33 s | 6 of 8, 35 s | 8 of 8, 23 s | 8 of 8, 71 s |
| Foxglove    | 6 of 8, 38 s | 7 of 8, 44 s | 8 of 8, 20 s | 4 of 8, 45 s | 7 of 8, 62 s |
| Grandmother | 6 of 8, 31 s | 8 of 8, 23 s | 5 of 8, 20 s | 7 of 8, 15 s | 5 of 8, 53 s |
| Magpie      | 8 of 8, 31 s | 8 of 8, 35 s | 7 of 8, 21 s | 8 of 8, 26 s | 6 of 8, 67 s |
| Miller      | 8 of 8, 33 s | 8 of 8, 34 s | 7 of 8, 33 s | 8 of 8, 20 s | 5 of 8, 60 s |
| War horse   | 7 of 8, 31 s | 8 of 8, 35 s | 8 of 8, 22 s | 7 of 8, 29 s | 8 of 8, 53 s |

Eight fights are few: a number may be off by two or three. A bot also plays the horse better than a person does at first.

For `claude/balance`:

- **Nobody is hopeless:** each beats all five bosses with enough bought. With 8000 gold the most fights are won by the beekeeper (23 of 40) and the war horse (18), the fewest by
  the bellguard and the miller (7 each) and the foxglove (9).
- **The beekeeper is still the fastest** in the weigh house and against the Stenotaph. Her stings (`beeDamage`) are the number to turn down first.
- **The foxglove** wins only half in the weigh house even as an expert.
- **The bellguard is slow** everywhere. His sword is approved, so I left it.
- **The angler and the grandmother** win every fight with the organ pair, with 8000 gold already.
- In a run of its own, turning down the horse's leap by a quarter changed nothing. If it is too strong, try its health or its gallop.

## What was approved, and what of it changed

`feel.test.ts` holds fast how heroes run, jump, dash and strike. Runs and jumps of all nine are as they were. For the angler, the beekeeper and the war horse I
changed what it says of the strike, and for the beekeeper of the dash, as those are new. Her strike changed once more with the honey. The numbers in
`own.test.ts` and `evenGround.test.ts` are untouched.

## What should be changed in AGENTS.md

- **`hitIn`** may ask for the damage to a foe more than once, so what tells it must change nothing.
- **A weapon:** it keeps the hero's own attack and adds a trick. It needs a line in `TRICKS` in `test/sim/weapons/tricks.test.ts`.
- **A hero** also needs: three scenes in `src/draw/shows/index.ts` (a test plays them and sees whether they do what they say), its strength in
  `src/draw/pages/gauges.ts`, and a blurb that fits on one line.
- **A style**, which isn't there at all: `src/sim/heroes/styles/`, with `ownAttack` and `ownDash` in the stats. It says what X and C do when they aren't a swing
  and a dash.
- **Bots** foresee a hero whose knack moves it in `test/bot/mind.ts`, and get what only it does in `OWN_PLANS` in `test/bot/plan.ts`. A copy of a run needs
  a copy of its `stats` too, as the gallop changes them.
- **A room** can be of the kind "trial": the first room of a hero that is new.
- On a cloud VM, `npm run test:e2e` doesn't find the browser, as Playwright there is another version. It needs `executablePath: "/opt/pw-browsers/chromium"`.

## For you to judge

- Whether the kick that throws the horse away feels good, or takes it too far from the fight.
- Whether going in to dab honey on, and out again, makes the beekeeper brave enough.
- Whether the horse's leap over a foe feels like an attack when you do it, and not only when a bot does.
- Whether the Fitting Room is wanted each time a hero is new, so up to eight times.
