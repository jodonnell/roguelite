# Tester

Tools that play the game many times over, and what they found. Pictures are in `docs/shots/tester/`.

## Sixth round: saves at doors, recordings, class weapons, the Lucky One, lords that remember, the two new lords

**In short:** one thing stopped the game with an error, and recordings didn't play back the same, for two reasons. All of that is mended, and six smaller things. Saves, pages and two windows at once hold.

### Mended, worst first, each with a test that failed first

1. **The game stopped** when somebody met the lord of a part after another lord of that castle, such as Nobody, who remembered an heir. The
   second one opened with the attack of the first, which it doesn't know. In the last part, the lodger kept the Stenotaph from remembering.
2. **A run played in Chrome went astray after some minutes when Node played it again.** Nothing is kept from one run to the next: it was the last digit of
   `Math.sin`, `cos`, `atan2` and `acos`, which each engine rounds as it likes. Chromium 159 and Node 24 differ in 3 to 20 of 100 calls. The rules
   have their own now (`src/sim/angles.ts`), made of what is exact by rule, and lint refuses the others in `src/sim/`.
   Measured with long runs by a bot, several after each other in one page of the built game: before, 3 of 13 went astray in Node and none when the same browser played them
   again. Now none of 14 does, the longest of 40,000 steps.
3. **A recording of a run that was gone on with went astray at its first step** if the Lucky One was in the room. It was written as plain JSON, which
   makes two of a thing that is in two places. Now it is written as the kept run is. Older recordings of such runs can't be read.
4. **The Tallboyar could stand there with an empty bar** and fight on, until one more blow.
5. A hero that fell right before the open way to the next part flew out of the room, and nobody lay there.
6. The sore loser didn't find the last foe of a room while the Lucky One or the hunter was about, or took one of them for it.
7. The way to the next part could heal to half a point more than all health.
8. In the belfry and on the pages, whoever beat the Tallboyar wasn't said to have seen to those whom he had felled.
9. In `test/bot/`: an angler's bot that only thought of throwing the Lucky One beat the true one, and its gold was gone.

### What the testers do now

- They have the weapons of their class, a Lucky One after them, lords that have been beaten, have ideas and remember somebody (`before.ts`).
- `session.test.ts` plays families through the pages, closes the page whenever it likes, goes on, and plays every recording again.

### What was tried and holds

- About 4.5 million steps of such families: what one goes on with is exactly what there was at the last door, a run that is over can't be gone on with,
  and each of about 1,300 recordings played back the same.
- Two windows on one save, a full disk, and the castle that is painted ahead: it is always the one that one gets, also out of memory.
- About 480 fights with the seven lords with all weapons and ideas: the expert won each of its own.
- About 7,000 runs with mishaps, and 60 whole runs by the expert of up to 14 minutes of play. Pay for cleared rooms never went missing.

### Left

- **Runs recorded before this may go astray in Node for good.** The two long foxglove runs of version 97d804e that did weren't here, so that this was
  their reason too is a conclusion, not a test. To see them as they were, play them again with that version in Chrome itself (`scripts/replay/page.ts` runs in a browser).
- `Math.hypot` and `**` may be rounded freely too. Chromium and Node gave the same in 400,000 calls each, so they stay. Firefox or Safari may differ.
- The expert stands still in the Weather House now and then, pressing against the middle wall (seed 801012). A player walks round below. It is the bot.
- It still doesn't look for the Turnkey's keys.
- A leaflet or a dandelord can sit a few pixels deep in a slope for a second. It comes out by itself.

**Not looked at:** memory and slow frames, a real gamepad, how any of it looks or sounds, and the four new heroes' changes and the upgrades beyond
twelve minutes of soaking after the merge.

### For a person to judge

- A hero thrown through an ordinary open door by its last blow still falls in the next room. Is that funny, or a pity?

### Changed outside of my job

`src/sim/`: one word in each of 62 files for the sines, `.oxlintrc.json`, `revenge/revenge.ts`, `way.ts`, `carry.ts`, `remembered.ts`, `candles/soreLoser.ts`, `foes/tallboyar.ts`. `src/session/replay/`: how a kept run is written.
`test/bot/mind.ts`.

## Fifth round: ways home, the hunter, blueprints, shut halls, runs through five parts, the secret lord

**In short:** four things could end or spoil a run, and all four are mended. No run stopped with an error, and the same buttons always gave
the same run. What the expert still doesn't finish is the bot's fault, as far as I traced it.

### Mended in the game, worst first, each with a test that failed first

1. **Gates that never open again.** In a siege, foes could come to a ledge that nobody gets to (toadstools), and companions could
   stand in a gap too low for the hero (the flue). Behind shut gates that was the end of the run.
2. **With the hen's wings there was no way down through a floor.** Jump is held as one drops, so the wings opened and lifted the hero back. Seven
   of nine runs that stood still ended at a door in the floor. Main had mended this too by the time I merged, and its version stands.
3. **The bed of Nobody was missing** in 11 of 400 last parts, for somebody who had all three of his things. The map had no free place beside a
   fitting room. His hall now goes to the nearest free place, and the map shows a short way that ends.
4. **Whoever stood in a gate as it came down** stayed in it. Now they are put back into the room.
5. Foes that began in a wall, in a slope or outside their room, and halves of a split foe that did.
6. Presents, hats and flowers of a foe that fell as the hero left were put into the next room, some of them in its walls. Applause was paid there.
7. Whoever walks under a slanting ceiling on moving furniture or the carpet no longer ends up in it, and what is flung faster than a cell in a
   step no longer gets through a wall.

### What the testers do now

- Runs go on through the parts of the castle, as in the game.
- `mishaps.ts` and `twoAtOnce.test.ts` make rare things happen soon and together: the hunter strikes, the basket carries the hero off, a bell
  rings in a siege, a lord falls as the hero does. For more of it: `SOAK=600 FROM=1000 npx vitest run test/tester/twoAt`.

### What was tried and holds

- About 3,600 runs with mishaps, and 900 seeds of every siege.
- 1,141 fights with the five lords, all nine heroes, with 100,000 health: no fault, and the expert won each of its own.
- About 140 fights with Nobody, for six minutes each: no fault, but few were won in that time. The bot is no measure of how hard he is.
- 65 or so whole runs by the expert, of 20 minutes of play.
- 180 families of each of three kinds through all pages by the rules, 7,560 runs. In the browser, six games of two and a half minutes by keys or a
  made-up pad: no error and no dead end.
- The hero and the lord falling at once: whoever falls first decides, never both.

### Left

- **The beekeeper's bot can't get at who hangs right over her.** She has to hold up to point there, and the bot never does. So it stood behind shut
  gates for thirteen minutes (seed 32005, bell ropes), and the numbers on her are too low wherever bots measured her. The fix is in
  `test/bot/`; it would move everybody's measurements, so I left it to whoever balances.
- **The bot doesn't look for the Turnkey's keys.** It leaves a room with one in it and then stands at the locked door (seeds 9001, 33002).
- **Some traps pay the same everywhere**: the rug, the wagon, the choir, the oven and the Last Word. All else pays more, the deeper it is, and
  by the hero's share. To see it: `scatterGold` in `src/sim/traps/`, where the others have `spillGold`.
- The hero can jump out over the open sky of the star roof and comes back. Dingles that are shoved can hang a little outside an open door.

**Not looked at:** slow frames and memory in this round, a real gamepad, how any of this looks, and what came with the last merges beyond the
usual checks and a short soak: the eighteen new weapons above all, and the gold for a cleared room.

### For a person to judge

- A Turnkey's key that was left behind: does one understand, at the locked door, that the map shows where to go?
- Whether traps should pay more further in.

### Changed outside of my job

In `src/sim/`: `body.ts`, `siege.ts`, `company.ts`, `newcomers.ts`, `lordDoors.ts`, `stepFurniture.ts`, `hidden/lay.ts`, `finds/flightyCarpet.ts`, the quirks
`hatLover`, `birthday`, `greenFingers` and `onStage`, and in `hurt.ts` only where the halves of a split foe go. Nothing about how the hero moves
or how hits feel.

## Fourth round: the new tail, the two new lords, weapons with tricks, two spells, hidden rooms, pages by keys and pad

**In short:** two things stopped the game with an error, and one weapon was lost at every wall. All that I found in the game is mended.
Nobody got stuck on a page, and every hero can beat both new lords.

### Mended in the game, worst first, each with a test that failed first

1. **The game stopped when a new lord got up again** by the Last Word. Felled between two attacks, the Hundredwight and the Stenotaph rested
   from an attack that there isn't. The Hundredwight could also jump the whole way to his pan in one step.
2. **The game stopped on the way out of the small house** for whoever had come in by the great door, if nobody had used the mouse hole before.
3. **The pancake was gone after a swing at a wall.** It began inside the wall and stayed there until the next room, for every hero.
4. **The war horse got faster for good** with each feather of the Late Post won at a gallop, until it crossed a hall in two steps and stood in the wall.
5. **A foe thrown by the angler while a spell held it** gained speed all the while, went into the floor and left its coins there.
6. **The witch sank into a slope** that she blinked to by a hair too low.
7. **A boot of "Left and Right" hung in a ledge** for good under a low ceiling, or put its head into the stone.
8. **A Moonbob swung into the rock and jumped through the wall.** In the place of another foe it could hang on far too long a rod. Now it only
   hangs where its whole swing is free.
9. **A crowned foe came in with its head in a slanting ceiling** (the Desk of Last Reminders).

### What the testers do now

- They have two spells, begin in hidden rooms, play with slower foes, in a family's first castles, and with what the last heir left.
- `lords.test.ts`: each of the five lords against all heroes, with another weapon every three seconds, finds, spells and candles.
- `pages.test.ts`: presses whatever there is on every page for three kinds of families, and counts the gold, the save and the presses.
- Two faults were in the bot, which changed the real run in its thoughts: the tapes of a champion, and the door of the doorward.

### What was tried and holds

- Some 2,000 long runs and thousands of fights with the lords. The last 290 runs and several hundred fights, on nearly the newest main,
  found only the ladle (see below).
- The expert with every hero, at 3,000 health: the Hundredwight falls in 21 to 73 seconds, the Stenotaph in 84 to 142. This was before the last merge.
- Falling and winning in the same step, with each find, quirk and upgrade and every hero: a run is one or the other, never both.
- 180 families through all pages by the rules, and 14 in the real browser, by keys or by a made-up gamepad: no error of the game's own, and no dead
  end. The browser itself complains about closing its window and filling the screen, which it only lets a real key do.

### Left

- **The Soup Ladle isn't light in a blow that a hero strikes in its own way.** The guard's third blow with an empty ladle takes 42 steps, where the
  ladle's own times say 28; the sound goes by the short ones. `blowStats` in `hero.ts` is laid twice, and the second time the hero's blow undoes
  what the ladle made of it. I left it, as mending it changes how long the heroes' blows last, and that isn't mine to change. To see it: the
  bellguard with a ladle, three blows in a row.
- **What pictures take grew from 680 MB to 1,140 MB over 372 rooms** and 28 runs, ever slower: 20 MB in the last 35 rooms. It was 790 last time, with fewer
  rooms and foes to draw. It levels off, but a small computer may not have that much. To see it: `Runtime.getHeapUsage`, `backingStorageSize`.
- **Two texts of danger at once:** the first keeps the turn, so the line about the gates may never be read while a champion greets
  (`src/draw/turns.ts`). I read this in the code and haven't seen it happen. The gates are seen and heard anyway.
- From last time, not looked at again: `fineDesk` and `pendulumLoft` can take minutes, and the hole in the Last Dance.

**Not looked at:** whether the pages look right, a real gamepad, how it plays at 60 frames (this machine has no graphics card), the browser on
what came with the last merge beyond its own tests, and music.

### For a person to judge

- The guard's third blow with the Bell Clapper takes more than a second. It is as the rules say, but it may feel stuck.
- Whoever leaves the small house comes out at the mouse hole, also if they came by the great door, in a room they may never have seen.

### Changed outside of my job

`src/sim/`: `foes/hundredwight.ts`, `foes/stenotaph.ts`, `foes/moonbob.ts`, `hidden/goIn.ts`, `weapons/ways/pancake.ts`, `heroes/knacks/warhorse.ts`, `heroes/knacks/angler.ts`,
`heroes/knacks/garden/flower.ts`, `champions/lonesole.ts` and `champions/court.ts`, a few lines each, `test/bot/`, and `test/sim/quirks/castle/castle.ts`, which
plays other castles now: the beekeeper's took too long at GitHub, on main as well. One commit ("Give no crown
to who would have the head in a slanting ceiling") fails its own test by a pixel; the next one puts that right. Nothing new is to be seen or heard, so there are no new pictures.

## Third round: champions, spells, finds, gates, furniture, knacks, quirks, traps, and what came while I was at it

**In short:** two runs could end up where nobody could win them, both are mended. No gate stays shut for good any more, and nothing
throws an error in the browser. The bot that stood still for minutes was at fault itself, so **what was measured with it before is skewed**.

### Mended in the game, worst first, each with a test that failed first

1. **A run that couldn't be won.** On a short ledge a pewter can't tumble, and with three cells of air over it nobody can come down on it
   either, so nothing hurt it. Behind shut gates that was the end. There were 43 such places in 21 halls. A foe can now say where it
   `fits`, and company, newcomers and waves ask. It doesn't tumble in under a low ceiling either.
2. **A book lift pulled the hero into the wall** beside its shaft, if it stood at the edge. It is left behind now.
3. **The sand of the Egg Timer lifted a hero into the ceiling** of two alcoves, where walking got it nowhere. They are a row higher.
4. **An eavesdropper did nothing more** once it had shouted up through an open hatch: its hoot flew on for ever, and it waits for that.
5. **An inkpot was pulled into a wall** by the book that carries it ("Air Mail").
6. **The witch came out with her head in a slanting ceiling**, by up to three pixels.
7. **Cousin Grabbeth came in inside slanting stone**, in the Split Pantry and the Drying Loft.
8. **A bathtub that got out at a door or a hatch** went on out there.

### Why the bot stood still, which the critic had seen

It was never the room. Its map had furniture as floor but its look-ahead fell through it (the Porch: 50 seconds there are 6 now); it
took holes for floor; it took furniture for where it was at first; it gave up behind shut gates; it didn't dash over the hole that
broken boards leave; and it went to and fro between two long rooms. Its thoughts also changed the real run: flour was breathed in, and
foes ticked off, that it had only imagined.

### What was tried and holds

- About 3,000 runs with all kinds of hands, and some 2,700 short fights with the three bosses. The last 420 of them turned up the
  cousin and the honey below, and nothing else that is at fault; each that was played again with the same buttons was the same.
- 250 castles' worth of gates and second groups, by every door: each opened again, and nobody came where no hero gets. A small part is in
  the tests (`gates.test.ts`).
- Every spot of every piece of furniture there was before the last merges that holds a hero, 926 of them, while it does what it does.
- In the browser, with random buttons at six times the speed: 234 rooms and 12 runs without an
  error, on what there was before the last two merges. The memory of the script stays at 48 to 60 MB.

### Left, worst first

- **Honey heals who has the Clock That Runs Late or casts Take It Back.** "heroHurt" tells how hard the blow was before the honey took its part, and both
  give that much back: a hero with 119 of 126 health was hurt, and had 126. The event in `hurtHero` should tell what `spendHoney` leaves, and
  the clock should let a wound of 0 be. I left it, as `hurt.ts` isn't mine to change. To see it: the expert with seed 12020031, step 12203.
- **`fineDesk` and `pendulumLoft` can take minutes.** In the first a pewter on the top ledge has to be plunged onto, in the second the moonbob hangs
  high. With the pretzel, the steeple or the weathercock it can't be hit from the floor there. It can be done, but nothing tells how. To see it:
  the expert took 285 seconds in the first (seed 8060051 in `tryRun.ts`) and 377 in the second (6040051), mostly from its own clumsiness.
- **The unit tests take 150 to 290 seconds on four cores.** The castles of the quirks (`test/sim/quirks/castle/`) were over a third of it when I looked.
- **Pictures on the graphics card grew from 2,900 to 4,400 over 234 rooms**, and what they take from 590 to 790 MB. It was ever slower, and went along with
  how many kinds of rooms had been seen, so I take them for things that are kept to be drawn again. I haven't proved that it ends. To see it:
  count `createTexture` and `deleteTexture` with `/?debug&seed=7`.
- **In the Last Dance, only a dash leads from the right to the left once the boards are broken.** Every hero has one, but nothing tells so.
- **`npm run balance` leaves spells, finds and weapons alone.** Only the expert of the tester takes them (`greedy.ts`).
- The bot can't use the dash keys of the angler and the war horse, and the angler was slow to get out of the Egg Timer (219 seconds).

**Not looked at:** candles, the chronicle and the castle of the day beyond some 160 runs and their own tests, how it plays at a real 60 frames, keys of one's own beyond their browser test, and the finds that came in with the last merge beyond
the unit tests.

### For a person to judge

- Whether a pewter on a ledge should show that it wants to be plunged onto.
- Whether the hole in the Last Dance should have a step on its right side.

### Changed outside of my job

`src/sim/`: `foes/pewter.ts`, `foes/foe.ts`, `siege.ts`, `company.ts`, `newcomers.ts`, `stepFoes.ts`, `stepFurniture.ts`, `stepShots.ts`, `pairs/airMail.ts`,
`rooms/eggTimer.ts`, `heroes/knacks/garden/flower.ts`, `candles/cousinsCandle.ts` and `spells/somebodysBathtub.ts`, a few lines each. `test/bot/` more than that. The browser test of a whole run
also refuses pictures that are thrown away while they are still held. Nothing new is to be heard or seen, so there are no new pictures.

# Rounds one and two

## What there is

- **`test/tester/`** plays runs by the rules alone, from different seeds, with every hero, quirk and upgrade. Four pairs of
  hands play: random buttons, buttons mashed, one that wanders through all rooms, and the expert from `test/bot/`. One in four,
  the expert apart, begins at the boss. Most have a found weapon from the start, each with every hero in turn, and all but the
  expert come upon another in every room, which they take and leave again.
- After each step it checks that nobody is in a wall or outside, that gold and health add up, that shots end, that all numbers
  are numbers, that no weapon is lost or there twice, that the pretzel comes home, and that nothing stands still for too long. Each run is played again with the same buttons, and has to be the same.
- A few of these runs are part of `npm run check`. For more: `SOAK=300 FROM=1000 npx vitest run test/tester`.

## What was mended, worst first

1. **Every number over a foe took a megabyte that was never given back**, and was made just as the blow landed. An hour of
   fights would have filled gigabytes. Numbers share their letters now (`src/draw/effects.ts`).
2. **The game didn't start where the browser forbids storage.** Now it does, and keeps the save until the page is closed. A
   save with a missing number or list begins anew: before, some of them stopped the game.
3. **A run went on without its player**, when another window was used or a gamepad was pulled out. It pauses now.
4. **A hero ran on by itself on a Mac**, if an arrow was let go while Cmd was held.
5. **Coins rolled out of open doors**, and were lost.
6. **Blots that fell through a hatch flew on** for as long as the hero stayed in the room.
7. **A hero that had fallen could still win**, by a firefly in the air.
8. **A foe could vanish for good**, if it took aim from exactly where the hero was. Then its room couldn't be cleared.
9. **A leaf never tore under the steeple** while attack was held: the hero was in the air again before the leaf looked. It
   tears now, as under any other plunge.
10. **Soup and fireflies that left by a side door flew on**, and burst out there where nobody could see it.

Each has a test that failed first. The woodpecker's growing numbers have one in the browser too (`e2e/fight.spec.ts`).

## What was tried and holds

- On the `main` with the new menus and the boss's three phases: 862 runs, all 36 rooms seen, nothing wrong.
- The expert, with some upgrades and four times the health, won 49 of 49 castles, so none of them was a dead end.
- Memory and pictures on the card stay level over 116 rooms and 6 runs, one after the other.
- All keys at once, and windows from 200 by 120 to 1600 by 500 (the windows before the new menus came in).
- With nine foes in a room the game's own code takes about 3 ms a frame, 2 of them for glass that is still being painted.

- With the six found weapons: over 1,300 runs without trouble but the soup above, and more than 1,000 times a weapon was
  taken. Heroes fell and changed rooms with the pretzel out, and fell with the clapper held back. Five faults put into the rules
  on purpose were all noticed.
- On the `main` with Huffkin and Dame Treble: some 1,500 fights with the bosses, half of them with the pair, and 340 other
  runs. Nothing wrong, and both kinds of bosses were won and lost.
- In the browser, all five heroes took and used all six weapons twice over, without an error.
- In every room, wherever its last foe falls, the weapon it leaves can be reached with a basic jump.
- The expert, not taught how any of them is best used, won 46 of 71 castles with found weapons, and 10 of 14 with its own. It won
  least with the pretzel (5 of 13) and most with the woodpecker (10 of 12). That is too few to call one weak or strong.

## What is left, worst first

- **Huffkin and Dame Treble fall to mere mashing.** Hands that press at random, right at the start of the fight, won 333 of
  1,163, in about a minute. Without upgrades they never did (0 of 240), but with 25 levels or more 192 of 244. The tollcrab
  never fell to them (0 of 557). It isn't a mistake in the rules, so I left it. To see it: seeds that divide by 4 with the
  mashing hands in `test/tester/tryRun.ts`, where the castle's boss room is `organLoft`.
- **Doors look like walls.** Open doors are filled with the same kind of bricks as the walls around them, only teal. To see it:
  the first room with `/?debug&seed=5`, at the left and in the floor.
- **Zooming the page, or moving the window to a sharper screen, should leave the picture blurred** until the page is loaded
  again: `stage.ts` reads the sharpness only once. Read in the code, not tried.
- **Keys go by their place, but are shown by their American names.** On a German keyboard Z and Y are swapped, on a French one
  W and Z. The arrows and the space bar are right everywhere.
- **The left Shift dashes.** Pressed five times, it brings up a question from Windows.
- **With the pretzel out, a plunge still hits** as hard as with it in hand. Left so, as it reads like a choice.

## What a person should judge

- Whether a leaf should tear at once under the steeple: with it, one can't bounce on the leaves.
- Whether it is right to pause as soon as the window loses its focus, also for somebody with two screens.
- How fast it is on a real card. Here everything is drawn by software, at 20 to 40 frames a second in a tiny window.
- A real gamepad that is pulled out, and a real Mac. Both were only made up.

## Changed outside of my job

- `main.ts`: the pause, and the storage. `src/session/game.ts` has `goAway`, and `storage.ts` is new.
- `src/draw/room.ts` and `src/draw/pages/surface.ts` ask for the storage in the new way.
- `test/bot/bot.ts`: its plans called back the real pretzel, so that a run couldn't be played again.
- Rules: `loot.ts`, `stepShots.ts`, `leaves.ts`, `hurt.ts` and `foe.ts`, a few lines each. How the hero moves and hits is as it was.
- Nothing new is to be heard.
