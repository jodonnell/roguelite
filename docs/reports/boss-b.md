# The Eiderdowager, a second boss

The best quilt of the castle has remembered that it was four hundred geese once, and is far too grand for a bed now. She
wears a nightcap, curlers, a lorgnette and a crown, and flies about a drying loft in front of a great window of geese.

![She wakes, and the window with her](../shots/boss-b/1-entrance.jpg)
![She flew into a sheet that a blow had pulled loose](../shots/boss-b/6-washing.jpg)
![Hem: the way she takes, with the first button on its thread](../shots/boss-b/2-hem.jpg)
![Moult, and she is low enough to be hit](../shots/boss-b/3-moult.jpg)
![Leak](../shots/boss-b/4-leak.jpg)
![Four hundred geese go home](../shots/boss-b/5-ending.jpg)

[A film](../shots/boss-b/fight.mp4) shows a whole fight. A bot that thinks ahead plays the grandmother, without upgrades. The
picture of the ending is from the first version.

## The second version: she is fought while she attacks

She was called a slog, and too easy: each attack was dodged first and answered after, so the hero mostly waited. Now most
attacks have an answer that is a blow. Who only dodges still wins, but later.

| Attack  | Warning                            | Who only dodges                        | Who dares                                              |
| ------- | ---------------------------------- | -------------------------------------- | ------------------------------------------------------ |
| Swoop   | her way is sewn into the air       | jumps over her                         | meets her head on: she is knocked down                 |
| Pillows | looks down from just over the hero | keeps going                            | hits one back up: she is stuffed, and falls            |
| Quills  | wings high, near the hero          | stands between two                     | hits them back into her                                |
| Tuck    | swells, the place is marked        | runs out                               | drags a loose sheet under her, or hits her as she lies |
| Hem     | stitches through the room          | stands where they are high             | cuts a button off: the thread snaps, and she falls     |
| Honk    | sits down near the hero            | jumps low ones, stands under high ones | goes in between two and hits her                       |
| Moult   | shivers                            | goes where none falls                  | jumps at her through it, as she hangs low              |
| Leak    | swells, her way is shown           | stays off it                           | meets her head on                                      |

- **The washing:** two sheets hang on a line. They keep off what she throws until they tear. A blow sends one along the line and
  leaves it on one peg, and if she flies through it then she is wrapped up. One as it was hung lets her by. New ones come.
- **She is met alone first.** Each phase begins with what is new in it. From the second phase on, two things then come at once: a
  second fan of quills, quills that fly out as she drops, down that a honk shakes loose or blows along, down in the wake of
  the leak. Her buttons fly to her along the thread once she has sewn, if nobody has cut it.
- **In the last phase she is so light** that a blow sends her off, so the hero decides where she is.
- **Knacks:** the bell sends quills and pillows back, flour makes her ways slow enough to meet, yarn holds her fast, and theft
  breaks off a wind-up. None skips the fight. There is nothing special in it for the foxglove yet.

### Measured

A bot fights her, and in each step it is asked whether the hero could reach her within a third of a second and a swing. "Before"
is the last version in `main`. The seam between two phases counts as a wait. Before: 8 fights for each hero, after: 12.

| A decent bot                                 |        | Before | After |
| -------------------------------------------- | ------ | ------ | ----- |
| Part of the fight in which she can be harmed | 0 gold | 65%    | 75%   |
|                                              | 700    | 63%    | 74%   |
|                                              | 2500   | 59%    | 71%   |
| Longest wait in a fight, on average          | 0 gold | 2.4 s  | 1.3 s |
|                                              | 700    | 2.9 s  | 1.3 s |
|                                              | 2500   | 3.1 s  | 1.4 s |
| Waits over 1.5 s in a fight                  | 700    | 2.3    | 0.1   |
| A won fight                                  | 700    | 64 s   | 41 s  |
|                                              | 2500   | 58 s   | 39 s  |

**It isn't always under a second and a half.** The longest single wait of all was 4.2 s, and with 2500 gold every other fight has
one of over 1.5 s: mostly while she winds up for a hem or a leak at the far wall.

The bot that thinks ahead wins with every hero without upgrades, 15 of 15 and nearly always unhurt, in 41 s on average (28 to 60
by hero). If all the answers above are taken out of the game, it needs 54 s. So daring saves a quarter of the time.

Won by the decent bot, of 40 fights each (`npm run balance bosses`), beside the other two bosses:

| Gold spent | Eiderdowager before | now | Bell chamber | Organ loft |
| ---------- | ------------------- | --- | ------------ | ---------- |
| 0          | 15%                 | 10% | 3%           | 0%         |
| 700        | 38%                 | 28% | 3%           | 18%        |
| 2500       | 53%                 | 48% | 23%          | 38%        |
| 8000       | 90%                 | 83% | 53%          | 70%        |

**She is still the easiest of the three for a bot,** but no longer by waiting. She has 950 health instead of 1100. Her hits are
about as strong as they were: 23 instead of 24 for most, 16 instead of 20 for down, and 35 instead of 32 for a touch. Who only
presses keys at random never wins below 8000 gold, and there 20%.

## What there is

- **Which boss waits** is drawn from the seed with the castle, from the rooms that have a boss.
- **The entrance:** she lies asleep, rises and honks, and the window lights up. Nothing hurts for 2.5 s, neither her nor the hero.
- **Three phases.** She glides, then flits, then hops, as so little is left in her. A seam bursts between them, which gives a moment to
  breathe. She gets thinner and loses down; her cap slips, and then her crown is off.
- **She can't be bounced on for ever:** after three bounces she slips away, and none counts until the hero has stood.
- **The ending:** the quilt sways down empty, its geese fly out through the window into the evening, and the window lights up.

## What was weak, and is better now

First round: the geese in the window looked like aeroplanes, the geese at the end were one tangle, loose eyes lay on the floor
when she fell, the phases looked alike, the tears were too small, and the room was no laundry. Second round: the pillow looked
like a box, the down like cotton buds, "honk!" covered her face, and she hit too softly.

## What is still weak

- Quills are small, and hard to know for feathers at a glance.
- The needle that sews her way is gone before most will see it.
- The "!" of a tuck comes close to the top of the screen.
- The miller beats her fastest by far, as it does the tollcrab. That is the hero, so I left it.
- The foxglove has it hardest: the decent bot won 1 of 36 fights with up to 2500 gold. It was as bad before.
- No bot has fought her with a found weapon. The steeple, which lives from bouncing, will like her least.

## For a person to judge

- Is a high honk told from a low one soon enough? Only its height says so.
- Is it found out without a word that pillows can be hit back, and that a sheet that was hit catches her?
- Are 9 to 14 steps to meet her head on daring, or luck? In a hem it is only 3 to 6, but there is the thread to cut.
- Is the last phase still read at a glance, with slow down, honks and buttons at once?
- Is 2.5 s of entrance still good the tenth time?
- Does the leak look wild, or only confusing?

## What each should sound like

All of these have a plain sound now, or the plain voice that every foe starts with.

- **Waking:** a rustle of linen, a yawn of a goose, wing beats, then the first honk.
- **Honk:** a car horn in a feather bed, very offended. A high one a fifth above a low one, so that it can be heard.
- **Seam:** a long rip and a soft "poof". The second is lower and longer.
- **Swoop, hem and leak, winding up:** a thread pulled through cloth, a stitch at a time. Leak ends in a squeak of a balloon.
- **Swoop:** a sheet snapped in the wind. **Hem:** the same, once per stitch. **Leak:** a rude, wobbling balloon.
- **Quills:** a deck of cards riffled, then five quick darts. **Tuck:** a deep breath in, then a mattress dropped flat.
- **Pillows:** a soft "whump" each. **Moult:** a shiver of pearls, then almost nothing: the down falls in silence.
- **Washing:** a wet flap when it is hit, a rip when it tears, and a muffled, furious honk from under it.
- **Her falls:** a twang for the thread, a gulp for the pillow, then one soft and very large "flump".
- **The end:** one held honk that turns into many, going away over the fields.

## Chosen without asking

- All her ways are drawn before she takes them, and she keeps to them exactly.
- She only hurts by touch while she strikes, as a flyer is run into too easily.
- The small washing high up only looks. The two sheets can be hit, but not stood on.
- A blow pulls a sheet loose for a little over 3 s. Were every sheet a trap, she would run into them by herself.

## Touched outside the job

- `src/sim/foes/foe.ts` and `hurt.ts`: a foe may say what a blow does to it besides (`feels`). `shotWays.ts`: pillows and quills go
  back when they are hit. `stepShots.ts`: a cut button cuts the thread.
- `src/sim/furniture/bedsheet.ts`, its picture, and plain sounds for the sheet, the buttons and her falls.
- `test/bot/unhurt.ts` copies the furniture, so that thinking ahead changes nothing in the room.
- `src/sim/hits.ts`: a blow goes through a foe that nothing can hurt now. Before, a plunge bounced on it.
- `src/sim/`: new looks of shots, a honk can't be cut, and an event for a burst seam.
- `src/draw/`: `effects.ts`, `shots.ts`, `room.ts`, `view.ts`, the windows of bosses in `glass/castle.ts`, `foes.ts`, and
  `foes/figure.ts`, where a part can be gone with the fall.
- `src/sound/play.ts`: plain sounds. The story knows any boss now, not only the tollcrab.
- `scripts/balance.mjs` and `test/bot/`: the script above. `test/draw/reach.test.ts` looks at each phase of a boss.
