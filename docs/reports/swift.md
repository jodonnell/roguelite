# Swift: the speed of the game

Measured in the cloud, on 4 cores without a graphics card. There, the script of a frame, what it draws and what it sends mean
something; the time between two frames doesn't. **Nobody has measured any of this on a real laptop yet.**

## How to measure

`npm run speed` builds the game, and a bot plays it in a browser. `npm run speed load`, `frames`, `scenes`, `pages`, `heirs` or `hour` does one part of it:
`scenes` plays all five parts, each lord, a siege and the hunter, `pages` turns the pages between two runs, and `--why` tells what slow frames were busy with.
Put `--` before the options: `npm run speed scenes -- --why --only=siege`. In `scenes` and `pages` the drawing isn't waited for, so they count the script alone.
`--hero=warhorse` plays the scenes with another hero. `--candles` lights all ten, `--slow=4` slows the processor of the page down, and `--seen` shows the window. Two runs differ by a tenth, slowest frames by
half: measure twice. With `--slow`, threads that paint and the drawing itself stay as fast as they were.

`e2e/speed.spec.ts` keeps limits that don't depend on a computer: 2 MB loaded, 60 draws and 1 MB sent in a still frame, and
450 MB on the graphics card as a run begins.

## Round 9: a quiet frame draws little again

Before is main at 5b87813b, merged into this branch. Both were measured on the same computer.

| What                                                      | Before   | After    |
| --------------------------------------------------------- | -------- | -------- |
| Draws of a quiet frame in the porch                       | 60 to 66 | 35 to 38 |
| Limit in `e2e/limits.spec.ts`                             | 70       | 40       |
| Draws in a siege, middle                                  | 73       | 59       |
| Draws in the room with the most foes, middle              | 125      | 111      |
| Frame of the first blow after more than a minute of quiet | 21 ms    | 12 ms    |

The first blow was measured once each, and as the script alone.

**Mended**

- **Sparks and marks:** the eight layers with one unseen spark draw it in the first frame only, and then nothing until there is something. Their sheets stay on the graphics card, which would let go of them after a minute. That is now in one place, `src/draw/particles.ts`.
- **The bars of lords who aren't there** were drawn in each frame, fully clear: 9 draws, and two masks for each of the three. Their glass is still kept ready. So was the veil over the first room, which covers the whole picture.
- **Combs of ice and glints** had a draw each. They are drawn with all else now.
- **The first blow did stutter,** also before this round: the streak behind the blade needed a shader of its own, which was made right then. Now it needs none.

**The thickest fights,** middle and 1 in 100 in ms of script. New are the war horse and the magpie, and "crowd", the room with the most foes of five castles:

| Fight                 | Round 8    | Main       | Now        |
| --------------------- | ---------- | ---------- | ---------- |
| Siege, Bellguard      | 7.0 and 43 | 5.9 and 50 | 6.0 and 39 |
| Crowd, Bellguard      | 7.1 and 43 | 7.6 and 44 | 7.3 and 41 |
| Siege, war horse      |            | 6.5 and 51 | 6.1 and 40 |
| Crowd, war horse      |            | 6.7 and 56 | 7.1 and 53 |
| Siege, magpie         |            | 7.5 and 44 | 6.9 and 36 |
| Crowd, magpie         |            | 7.0 and 46 | 7.5 and 41 |
| Crowd, 4 times slower |            | 60 and 209 | 55 and 191 |

Two runs differ by as much as most of these do. So what came since costs nothing that can be measured: marks of hits, rings and arrows, the darkened picture, rooms that step back, and the horse on four legs. The gain of this round is in what the graphics card is asked for, which this computer
can't time. All are higher than in round 8's report, also for round 8's own code: the computer is slower today, and a scene that is played alone begins while much is still being painted.

**The pages** cost what they did in round 8. The hen seemed slower as she opens, 10 against 7 ms, but side by side it was 9.6 and 9.0 on average.

**Left alone, and why**

- **Pixi sorts all that is drawn anew in each frame,** 1.7 of 8.5 ms in a crowd. It has to as soon as one drawing changes, and some 30 are wiped in every frame, most of them empty. I tried not to wipe the empty ones: 0.1 to 0.5 of 3.5 ms in a quiet room. In a fight something always changes.
- **The health bar takes 6 draws** for its two masks. To cut its glass to size instead would be more code for nothing that is felt.

**What is weak:** with the processor 4 times slower, the thickest fight runs at less than 20 frames a second. No single cause stands out. In the other fights 1 frame in 15 to 20 takes more than 17 ms on this computer.

**For a person to judge:** stand still for over a minute, and then strike. Nothing should stumble.

**Changed outside the job:** `src/draw/marks/view.ts`, `src/draw/sparks/pieces.ts`, `hud.ts`, `view.ts`, `furniture/combs.ts`, `furniture/glints.ts` and `glass/streaks.ts` in `src/draw/`. In `test/bot/scenes.ts` the bot now takes one of three cards. It threw them away in each step, so the game laid
them out each time, and the numbers for the hunter in round 8 may be too high.

## Round 8: pages between runs, and the castle that is built for each

Before is main at 4567aa0a. After is this branch, on the same computer. All are milliseconds of script.

| What                                                | Before    | After     |
| --------------------------------------------------- | --------- | --------- |
| Hall of the Weigh House, middle                     | 5.8       | 2.8       |
| The same, processor 4 times slower                  | 40.1      | 22.5      |
| To look ahead at the next castle, middle            | 11.0      | 4.5       |
| The same, 1 in 10, and the slowest                  | 25 and 50 | 10 and 28 |
| The same in a young family, 1 in 10 and the slowest | 66 and 79 | 26 and 56 |
| To build the next part of the castle, middle        | 10 to 11  | 7 to 7.5  |
| Slowest frame: summary                              | 88        | 36        |
| Slowest frame: three heirs                          | 71        | 42        |
| Slowest frame: hen and her feathers                 | 118       | 72        |
| Slowest frame: wardrobe                             | 42        | 12        |
| Slowest frame: gate, which goes into the run        | 54        | 43        |

The slowest frame is one of each page, and differs by half from one run to the next. With the processor 4 times slower the gain is less clear: the slowest went from 450 to 276 at the gate and from 371 to 350 at the hen, and some other pages were slower the second time.
The ordinary frame of a page stayed as it was, 3 to 5, or about 20 at a quarter of the speed.

| The start                   | Round 7, measured again | Now            |
| --------------------------- | ----------------------- | -------------- |
| Download, packed            | 1.32 MB                 | 1.65 MB        |
| A page is seen              | 0.73 to 0.81 s          | 0.87 to 0.94 s |
| Title in glass              | 2.1 to 2.2 s            | 2.3 to 2.4 s   |
| First room, for who hurries | 7.1 s                   | 7.1 s          |

So 0.33 MB more have to come down the line, a quarter more than in round 7, and the title comes 0.2 s later. That is what is new in the game. Nothing in it stands out.

**Smoothness in play,** middle and 1 in 100 of each, without drawing: the five parts 2.5 to 6.0 and 11 to 22, the halls of the lords 2.6 to 3.6 and 8 to 11, a siege 4.8 and 26, the hunter 4.8 and 13, a door 8.1 and 30, a room as it is cleared
5.6 and 14. At 60 frames a second, which has 17, that is smooth but for 3 frames in 100 at most, and 4 in a siege. At 120, which has 8, 2 or 3 in 100 are late with the lords, but one in five or so in the first two parts and one in seven in a siege. With the processor 4 times slower, most frames take 12 to 18, the hunter 21, a siege 26, and a door or a cleared room 35 to 38:
such a laptop doesn't hold 60. On a TV with 3840 by 2160, as much is drawn and sent as in a small window. What its graphics card does with it can't be measured here.

**Memory** still grows after ten runs, but not for ever: pictures take 250 to 290 MB after the first heir, 480 after ten, and 750 from the 23rd on, where it stays until the 30th. That is no leak: bit by bit, all that there is gets painted once. The
graphics card stays at 360 to 420 MB. The heirs of this test live for 5 seconds, so pages are never away for long enough to be packed: 130 MB of it are theirs, and who plays has less.

**Mended**

- **The chains of the great scales** were cut anew in each frame, also as they hung still. Now only when they move.
- **The next castle** is looked for with fewer lists, and each room's picture is read once. All 1,248 castles that I built both ways are the same, to the last number, and again with the newest main in both.
- **The last four castles are kept.** Each page looked ahead at the same one again, and then the run built it once more.
- **The little stages:** the chosen heir made all three of its scenes at once, and a feather began its room twice.
- **Lines of words** were measured up to forty times to make them as long as each other. Six times do.
- **To look ahead waits until a page has turned.** For a few commits that cost whoever hurries through all pages 0.4 s. They don't wait now.
- **Each little stage had all foes painted,** also those that rest since claude/memory: 15 MB, and work for nothing.

**To write down runs as they are played** (claude/replay and claude/go-on, both in main by now) costs next to nothing. I measured their code outside of a browser, for half an hour of random keys:

| What                                         | Middle | Most   |
| -------------------------------------------- | ------ | ------ |
| The keys of a step                           | 0      | 0.7 ms |
| The checksum, every 5 seconds                | 0.1 ms | 0.8 ms |
| To hand it over, every 20 seconds            | 0.4 ms | 0.7 ms |
| To keep the run at a door, 40 to 70 kB of it | 0.7 ms | 1.3 ms |

**At most** it may take 2 ms at a door and 1 ms in any other frame, or it is felt at 120 frames a second. So nothing should ever write down a whole run more often than at doors. How long the browser takes to put it on the disk isn't in these numbers.

**Left alone, and why**

- **A door, 8 and 30 ms:** new foes, light, sound and glass. It is a sum, and no part of it stands out.
- **A siege, and a room as it is cleared:** the same. The gold that bursts out is no cause of its own.
- **Painters that are in the download twice,** for their threads: a quarter of it. To load them apart would make the script smaller, but the title needs them, so nobody would see it sooner.
- **Less memory for pictures:** to let go of what wasn't seen for long would mean plain glass now and then. 750 MB after 23 runs in one sitting didn't seem worth that.
- **The hen asks for each feather what it grows out of,** in each frame. That is 0.2 of 4.4 ms.

**What is weak:** a castle for a young family may still take 56 ms, as few rooms are open to it and hundreds of castles are tried. To try fewer would give other castles. And still nobody has measured any of this on a real laptop.

**For a person to judge:** on a weak laptop, go from a fall through the heirs, the hen, the wardrobe and the gate into the next run. Nothing should stumble but the moment of going in.

**Changed outside the job:** `src/sim/castle.ts`, a new `src/sim/rooms/plans.ts` (`planOf` was in `secrets/open.ts`), `run.ts`, `doors.ts`, `way.ts`, `hidden/` and `secrets/` by an import each; `greatScales.ts`, `foes.ts`, `view.ts`, `screens.ts`, `pages/heirs.ts`,
`pages/text.ts` and `upgrades/demos/stage.ts` in `src/draw/`.

## Round 7: the memory that pictures take

Before is main at d69042d. After is this branch, with main at f4a0496a in it for the numbers of `npm run speed`. A script walks through eight castles, door by door, with 1.5 seconds in each room, which is
faster than anybody plays.

**What held it,** on main after 46 rooms and 10 runs:

| What                                                | MB  | Now                                                               |
| --------------------------------------------------- | --- | ----------------------------------------------------------------- |
| Glass of 15 pages, 17 MB each                       | 249 | packed once out of sight for 10 seconds: about 40 of 83           |
| Furniture and traps of all rooms ever seen, growing | 210 | 100 at most, the rest packed to a quarter                         |
| Foes, heroes, weapons and shots, painted ahead      | 155 | kept. It grows to 201 once all five parts of the castle were seen |
| What pages show, 38 of it for the opening           | 133 | the opening isn't made for a family that heard it                 |
| The worlds outside, and small things                | 100 | kept                                                              |

| Pictures in memory, MB             | Before | After |
| ---------------------------------- | ------ | ----- |
| After 1 castle                     | 436    | 378   |
| After 3 castles                    | 656    | 599   |
| After 6 castles                    | 843    | 657   |
| After 8 castles                    | 882    | 678   |
| Most on the graphics card          | 565    | 498   |
| Ten heirs, both with main f4a0496a | 667    | 584   |

It hardly grows after the fourth castle. Another walk, of ten castles, stayed at 620 to 645 MB from the sixth on. So the gain is a quarter after a long time, and little in the first minutes.

| Not slower                                            | Before           | After            |
| ----------------------------------------------------- | ---------------- | ---------------- |
| Title in glass, first and second visit                | 1.8 to 2.2 s     | 1.8 and 1.9 s    |
| First room, for who hurries                           | 6.2 to 7.2 s     | 6.1 and 6.6 s    |
| Frames at doors, middle and slowest                   | 14.2 and 27.5 ms | 11.1 and 15.2 ms |
| Fights, middle and slowest                            | 11.4 and 105 ms  | 6.8 and 87 ms    |
| New rooms with anything plain, 1.5 s in each          | 26 of 68         | 26 of 68         |
| Rooms come back to with anything plain, 1.5 s in each | 5 of 68          | 7 of 68          |
| The same two with 4 s in each                         | 11 and 2 of 42   | 12 and 3 of 42   |

This VM has no graphics card, and the same build differs by a sixth from one run to the next. So the smaller times are no gain that I would claim, and 5 against 7 rooms may be chance. Rooms with something
plain were there before too: mostly the first of a run, while the glass is still being painted.

**Mended**

- **Pictures of rooms left long ago are packed** (`near.ts`, `pack.ts`). 100 MB of what was near stay. A room with all that is behind its doors has 22 MB, or 59 at most, over 1,310 rooms of 150 castles. At
  first I let go of them and had them painted again: then more rooms had something plain (32 and 34 of 68), so they are packed instead.
- **Pages are packed** once they were away for ten seconds (`packed.ts`), on a thread of their own. To unpack one takes 75 ms, to paint it again about a second.
- **The opening isn't made** for a family that was there before. That saves 55 MB.
- **Three pictures were painted anew each time, and all kept:** the floor under a demo of an upgrade, 2 MB each time it began again, the gates of waves, and ounces.
- **`npm run speed`** didn't run on main any more, as its bot asked for a variable of the computer.

**Looked at, and not worth doing**

- **The fullest fights:** with nine foes, a frame takes 6 ms without finds, and 9 to 14 with all of them: up to nine bees, two ghosts, six guests, jars and fire. 1 in 100 takes 18 to 31 ms, against 10 to 23. It is
  the sum of many small things, and none has more than a twentieth. Only with foes that fell and came back at once, up to 237 jars at a time, were frames slow (40 to 85 ms). No room has that many foes.
- **The first load:** 3.7 MB, or 1.3 packed, as before. No part of it was slow enough to mend.
- **Packing foes and shots too:** they are 200 MB in the end. But they may come at any moment, and would be plain until unpacked.
- **Another limit for each machine:** only some browsers tell how much memory there is, and only roughly. One limit that is far above what a room needs is simpler, and it is the same everywhere.

**What is weak:** 600 to 700 MB is still much. Memory is highest for the first ten seconds, before pages are packed. Who hurries to the upgrades may see one frame of that page before its glass, as it fades in.

**For a person to judge:** on a weak laptop with a real graphics card, go back through many doors late in a run, and open a page after a long fight. Nothing should be plain, and nothing should stumble.

**Changed outside the job:** `ounces.ts`, `siege.ts`, `upgrades/demos/stage.ts`, `screens.ts`, `pages/surface.ts`, and `e2e/limits.spec.ts`, which no longer expects the opening for a known family.

**A test that may fail by chance, not of this job:** "a castle can be won by a beekeeper with holeInPocket and wellMannered" took 70.9 seconds of a processor once at GitHub, where 60 are allowed. It passed here.
I left it as it is: it plays the rules, which this branch doesn't touch.

## Round 6: all glass is painted

Measured on main at b91dbe7, before and after. There was no graphics card, so frames are far fewer than on a real
computer, and all that waits for frames takes longer. The bot plays, and two runs differ by a fifth.

| What                                           | Before                  | After                                              |
| ---------------------------------------------- | ----------------------- | -------------------------------------------------- |
| Title in glass after                           | 2.0 to 2.3 s            | 2.0 to 2.1 s                                       |
| Heirs' page in glass, after the title          | 1.9 s                   | 1.3 s                                              |
| First room, for who hurries through all pages  | 6.5 to 7 s              | 6.1 to 7 s                                         |
| Parts in plain colors in the first room        | up to 15, for 2 to 11 s | up to 10, for a few frames of its first 2 s        |
| The same in the second room, which has a fight | up to 60, for 7 to 23 s | 1, for a frame or two                              |
| From an heir's last page to its run            | 0.2 to 0.3 s            | 0.2 to 0.6 s                                       |
| Fights of a minute, middle and 1 in 100        | 10.1 and 32.9 ms        | 9.2 and 30.1 ms                                    |
| The same with all ten candles                  | 7.1 and 26.7 ms         | 8.0 and 24.9 ms                                    |
| With candles, first 12 seconds of play, draws  | 190                     | 82                                                 |
| Graphics card, ten heirs in a row, most        | 782 MB, and growing     | 450 to 472 MB, and flat from the eighth on         |
| Graphics card, after 20 minutes on seed 7      | 738 MB, 840 at most     | 402 MB, 566 at most (before the pages were mended) |

The first room in glass is the only wait that a player may still notice. It is 2.8 seconds of painting on two threads, and no part of it stands out.

Fights, the title and the hurried first room are as fast as they were: those differences are noise. What a player sees is the glass: `docs/shots/swift/` has the second room half a second
after it was entered, before and after. Look at the two fish and at the large hanging.

**Mended**

- **What is painted first.** 1,500 pictures are wanted as the game starts, and those of pages that nobody saw went before the foes behind the next door.
  Now goes first what is really on the screen, then foes, furniture and traps behind the next doors, then the rest (`preloader.ts`, `shown.ts`).
- **What waited for what.** A run sent one picture in a frame, however small, so that the thread that paints stood idle. Now it is up to 0.5 MB.
  In return, what isn't seen yet has 1 ms of a frame of a run, not 3.
- **Pictures on the graphics card, as the tester found.** It would have ended, but only once every picture there is had been painted: nothing was ever let
  go of. Now the 70 MB that are near stay (`near.ts`), and Pixi forgets others a minute after they were last drawn. The pixels stay in memory.
- **Pages** go to the graphics card only if they can come next (`NEXT` in `screens.ts`). All 13 did, at 17 MB each.
- **The opening** is painted last for a family that won't see it.

**Looked at, and left alone**

- **Fights with all ten candles:** no part of a frame stands out. The longest frames are the bot thinking, and collecting garbage (24 to 45 ms, about once in 20 s).
- **Pages turn with one long frame** of about 0.1 s, as the next castle is laid out. It is once for each page.
- **Holding back pages while a run waits** gave 0.3 s, and only to who hurries.
- **Glows drawn without the graphics card** (`willReadFrequently`): the same pixels, and no faster here. On a real card it may differ.

**What is weak**

- **Memory of the computer** (mended in round 7): painted pixels are kept, 0.6 to 0.7 GB after ten heirs, about as much as before. It was flat by then
  in one run, and still grew by 15 MB for each heir in another. To paint again what is far
  away would halve it, and show plain glass now and then.
- **`NEXT` in `screens.ts` has to know of a new page.** If it doesn't, the page still works, and takes one longer frame as it is first drawn.
- Nobody has measured this on a real laptop.

**The light of windows** (claude/art) came to main while this was measured. The fights "after" have it, and are no slower. It wasn't measured by itself.

**What a person should judge**

- On a real laptop: whether the first room still shows plain colors, and for how long.
- Whether a weak graphics card is content with 400 MB. `MOST_NEAR` in `part.ts` is the number to turn down.
- Whether anything flashes plain after coming back to a room or a page that was left more than a minute ago. It shouldn't: its pixels are still there.

**Changed outside of the job,** each by a few lines: `view.ts`, `screens.ts`, `foes.ts`, `furniture.ts`, `traps.ts`, `hero.ts` and `hud/bar.ts` in `src/draw/` say
what is needed next, `main.ts` says whether there is a family, and three tools in `scripts/sheets/` follow. No rule of the game was touched.

## Before and after, in the first round

"Before" is `main` at the last merge, "after" is the same with this branch.

| What                                   | Before                                    | After         |
| -------------------------------------- | ----------------------------------------- | ------------- |
| Title in glass after                   | 2.4 s                                     | 1.7 s         |
| The same, 4 times slower               | 3.7 s                                     | 2.6 s         |
| A new run shows its room plain         | for 1.5 to 2 s if hurried (claude/joined) | never         |
| Script of a frame in a fight, middle   | 8.3 ms                                    | 3.9 ms        |
| Frames in fights over 8 ms             | 356 of 654                                | 25 of 787     |
| 1 in 100 in a fight                    | 19.7 ms                                   | 11.6 ms       |
| At doors, middle and slowest           | 10 and 37 ms                              | 4.5 and 21 ms |
| Still room, frames over 8 ms           | 248 of 1100                               | 162 of 1314   |
| After the graphics card was taken away | room gone, figures black                  | as before it  |
| Most on the graphics card              | 353 MB                                    | 448 MB        |
| Loaded at the start, packed            | 499 kB                                    | 501 kB        |

- **How long was the first room plain on a slow computer?** Who hurried to it saw it plain for 1.6 to 2.1 seconds. Now it is
  painted while the title and the pages after it are shown. Who presses on at once waits on the last page instead.
- **More is on the graphics card,** as the next castle is there before the pages are gone, and as fast frames let the bot see
  more rooms. It doesn't grow: over an hour and 12 runs it was between 310 and 345 MB, and the script's own memory went from
  24 to 28 MB. That was before rooms were larger than a screen.
- **4 times slower,** a fight takes as long as before (28 ms). With 12 frames in a second, figures aren't all painted in the
  90 seconds that are measured. At 60 frames that takes a few seconds.

## What was mended

- **Figures and things are painted on another thread.** Only cutting them is left to the game's own, a ninth of the work.
- **The next castle is foreseen** (`game.foresee`): it doesn't depend on who is chosen or what is bought. Its first room, and
  what stands in it, is painted while pages are shown. A run waits for its room, 6 seconds at most.
- **What is painted is sent to the graphics card one map in a frame,** pages too. A page was 17 MB at once.
- **The title is painted from the start,** before there is a stage. Asked for later, its thread began after the first slow
  frames. That is one second for eight lines.
- **A lost graphics card:** the game stands still until it is back. It went on drawing, which left shaders broken, and Pixi
  forgets only 16 of the 32 pictures that it takes for bound.
- **Screens of 20 to 240 frames in a second** play the same game. This was so already, and has a test now.

## Tried, and thrown away

- **A store in the browser** for the painted title, with a version. It worked, and a second visit showed the title after 0.95
  seconds instead of 1.6. It took a module, a version made by the build, and 17 MB on the disk, to save 0.7 seconds of a page
  that can be read and left before. Rooms differ from castle to castle, so for them it would do nothing.
- **Faster sums in the painter** (no `Math.hypot`): the same pictures to the byte, and no gain beyond the noise.
- **Slow single frames as a page or a run is first shown** (50 to 90 ms, once in a visit) have a dozen small causes. Leaving out
  the drawing that Pixi brings along and never uses would save 30 kB that aren't loaded anyway. Neither was touched.
- **The simple light** was looked through and left alone: it is picked by late frames, not by a guess, and that needs a real card.

## What painted characters cost

`window.ts` is painted on the same thread as all other figures (`partPainter.ts`). All 348 pictures of heroes and foes were the
same to the byte in `main` and in the merge.

|                       | Painting, on its thread | Cutting, in the game | On the graphics card            |
| --------------------- | ----------------------- | -------------------- | ------------------------------- |
| A plain character     | 45 to 75 ms             | 3 to 8 ms            | 2 to 4.5 MB                     |
| A painted one         | 215 to 300 ms           | 6 to 21 ms           | 3.5 to 4 MB, no more than plain |
| The tollcrab, painted | 1.2 s                   | 71 ms                | 19 MB                           |

- **25 painted characters** are about 6.5 seconds of work for that thread, once in a visit, besides the bosses. Frames get no
  slower by it, and neither does the title. Each new character is some 4 MB more on the graphics card, painted or not: ten more
  foes and heroes are 40 MB.
- **Who is seen in plain colors?** Counted frame by frame on seed 5, for a new family that looks at the title and at the opening
  for 3 to 4 seconds: the hero and the health bar are there from the first step on. Before, the hero was plain for the first
  second and the health bar for 7. A few hangings and lookers-on follow within 2.5 seconds.
- **Why it was so:** pictures were painted in the order in which they were asked for, so the hero waited for the title's five
  heroes, and the health bar for the castle of the opening. Now what came to be seen last is painted first (`preloader.ts`),
  which is less code than before, and the pages have the next hero, its quirk and the health bar painted.
- **Who hurries** through all pages had 13 plain parts for more than 6 seconds, and now has 3 after one second.
- **The title's heroes** are plain for about half a second at 60 frames in a second. Here, without a graphics card, it is two.
- **If more bosses are painted as the crab is,** a second thread for figures is the next step. It isn't needed yet.

## For claude/depth

It has taken in this branch up to ea658a8, and its limit for a castle on the graphics card is the right answer to large rooms:
here, all screens of a room are kept at once. What could be better there:

- **Take the rest of this branch:** the title's early thread, and what stands in a room painted before it. The first is a few
  lines in `main.ts` and `pages/painter.ts`.
- **Up to 4 threads for rooms** compete with those for pages and figures. On 4 cores the title was half a second later when a
  single room was painted next to it. Here rooms wait until the title is there (`screens.isPainted`).
- **`AWAITED_MAPS`** sends 8 maps in a frame while a run waits. That is one long frame. Under the veil it hardly matters.
- **Fights take 18 to 22 ms at 1 in 100** by its own report, and 47 draws. Look there first.
- **Pages keep 141 MB of pixels** after they were sent. Pixi needs them if the card is lost, but the title never comes back.

## What is weak

- Who hurries through all pages within seconds may still see large furniture plain for a second, as the foam in the scullery.
- The tool brings the save of an old family, as a new one begins in a castle that teaches, where the bot stays in one room.
- The bot of the tool plays seed 5 alone, so a slow room elsewhere isn't found.
- Whether 450 MB is too much for a weak laptop, a person has to try.

## Rounds

| Round | Main     | Title        | First room, hurried | Fight, middle and 1 in 100             | Most on the card     | Mended                                                                                                                                  |
| ----- | -------- | ------------ | ------------------- | -------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | 068f7d5  | 1.7 s        | 4.1 to 5.6 s        | 3.9 and 11.6 ms                        | 448 MB               | all of the above                                                                                                                        |
| 2     | aa0208e  | 1.7 s        | 4.2 s               | 4.3 and 11.5 ms                        | not looked at        | nothing: no slower                                                                                                                      |
| 3     | 4120999  | 1.8 s        | 4.5 to 5.7 s        | 4.8 to 6.7 and 8.8 to 14.6 ms          | not looked at        | nothing: more to draw, and no part of it stands out                                                                                     |
| 4     | 39ac8cc  | 1.6 s        | 4.2 s               | 4.4 and 10.9 ms                        | 470 MB               | figures on pages have 9 ms of a frame again, not 4: heirs were plain twice as long                                                      |
| 5     | 67ce424  | 1.9 s        | 5.9 to 6.2 s        | 7.6 and 15.7 ms                        | 377 MB               | order of painting, see above. A fight draws 70 times, not 37, and is slower. What of all that is new costs that was not looked into yet |
| 6     | b91dbe7  | 2.0 s        | 6.1 to 7 s          | 9.2 and 30.1 ms                        | 472 MB, ten heirs    | what is seen is painted first, and the graphics card forgets what is far away: see above                                                |
| 7     | d69042d  | 1.8 to 1.9 s | 6.1 to 6.6 s        | 6.8 and 44.2 ms                        | 434 MB, ten heirs    | memory of pictures: see above                                                                                                           |
| 8     | 4567aa0a | 2.3 to 2.4 s | 7.1 s               | 4.8 and 26 ms in a siege, script alone | 420 MB, thirty heirs | castles, pages and a hall: see above                                                                                                    |
| 9     | 5b87813b | not measured | not measured        | 6.0 and 39 ms in a siege, script alone | not measured         | draws of a quiet frame, first blow                                                                                                      |
