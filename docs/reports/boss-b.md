# The Eiderdowager, a second boss

The best quilt of the castle has remembered that it was four hundred geese once, and is far too grand for a bed now. She
wears a nightcap, curlers, a lorgnette and a crown, and flies about a drying loft in front of a great window of geese.

![She wakes, and the window with her](../shots/boss-b/1-entrance.jpg)
![Hem: the way she will take](../shots/boss-b/2-hem.jpg)
![Moult](../shots/boss-b/3-moult.jpg)
![Leak](../shots/boss-b/4-leak.jpg)
![Four hundred geese go home](../shots/boss-b/5-ending.jpg)

[A clip](../shots/boss-b/fight.mp4) shows the entrance, seven of her attacks and the ending. Everything in them is played by a
bot without upgrades. They are from just before the last merge, which moved a few of her poses by some pixels.

## What there is

- **Which boss waits** is drawn from the seed with the castle, from the rooms that have a boss. A third one needs only its room.
- **The entrance:** she lies asleep, rises and honks, and the window lights up. Nothing hurts for 2.5 s, neither her nor the hero.
- **Three phases.** She glides, then flits, then hops, as so little is left in her. A seam bursts between them, which gives a moment to
  breathe. She gets thinner and loses down; her cap slips, and then her crown is off.
- **She can't be bounced on for ever:** after three bounces she slips away, and none counts until the hero has stood.

| Attack | Warning | Answer | When to hit back |
| --- | --- | --- | --- |
| Swoop | rises, her way is sewn into the air | jump over her | she lies on the floor after it |
| Quills | wings high, five quills | cut them, or stand between two | she sinks down |
| Tuck | swells above the hero, the place is marked | run out from under her | she lies flat, longest of the first phase |
| Pillows | looks down | keep going | she is nearly empty, and drifts down |
| Hem | two or three stitches are sewn through the room | stand where the thread is high | she lands at its end |
| Honk | sits down, neck far back | jump the low ones, stand under the high ones | she is out of breath on the floor |
| Moult | shivers up high | go where no down falls, or cut it | she sits cold on a platform |
| Leak | swells to the bursting, her way is shown | stay off the thread | she lies empty, longest of all |

- **The ending:** the quilt sways down empty, its geese fly out through the window into the evening, and the window lights up.

## Is it fair

`npm run balance unhurt` (20 s) lets a bot that thinks ahead fight each boss as each hero without upgrades. All five heroes beat
her without being hit, twice of two times each, in 38 to 66 s. The same script finds a clean win over the tollcrab for each hero.

A decent bot, eight fights each:

| Hero | Won with 700 gold of upgrades | Won with 1800 | A won fight took |
| --- | --- | --- | --- |
| Bellguard | 0 | 3 | 70 s |
| Foxglove | 1 | 2 | 56 to 69 s |
| Grandmother | 1 | 4 | 66 to 77 s |
| Magpie | 2 | 4 | 54 to 75 s |
| Miller | 5 | 6 | 44 to 51 s |

Eight fights are few, so only the rough picture counts. In 20 whole families (`npm run balance legacies decent`) she ended 23
runs and the tollcrab 28, and the first win came with the fourth heir. A won fight there, with either boss, took 59 s in the
middle.

## What was weak, and is better now

First round: the geese in the window looked like aeroplanes, the geese at the end were one tangle, loose eyes lay on the floor
when she fell, the phases looked alike, the tears were too small, and the room was no laundry. Second round: the pillow looked
like a box, the down like cotton buds, "honk!" covered her face, and she hit too softly.

## What is still weak

- Quills are small, and hard to know for feathers at a glance.
- The needle that sews her way is gone before most will see it.
- The "!" of a tuck comes close to the top of the screen.
- The miller beats her fastest by far, as it does the tollcrab. That is the hero, so I left it.
- The bellguard has it hardest: with few upgrades the decent bot never won with him.
- No bot has fought her with a found weapon. The steeple, which lives from bouncing, will like her least.

## For a person to judge

- Is a high honk told from a low one soon enough? Only its height says so.
- Is it fun that she is out of reach at times, above all for the bellguard?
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
- **The end:** one held honk that turns into many, going away over the fields.

## Chosen without asking

- All her ways are drawn before she takes them, and she keeps to them exactly.
- She only hurts by touch while she strikes, as a flyer is run into too easily.
- The washing in the room only looks: it can't be stood on.

## Touched outside the job

- `src/sim/hits.ts`: a blow goes through a foe that nothing can hurt now. Before, a plunge bounced on it.
- `src/sim/`: new looks of shots, a honk can't be cut, and an event for a burst seam.
- `src/draw/`: `effects.ts`, `shots.ts`, `room.ts`, `view.ts`, the windows of bosses in `glass/castle.ts`, `foes.ts`, and
  `foes/figure.ts`, where a part can be gone with the fall.
- `src/sound/play.ts`: plain sounds. The story knows any boss now, not only the tollcrab.
- `scripts/balance.mjs` and `test/bot/`: the script above. `test/draw/reach.test.ts` looks at each phase of a boss.
- `claude/boss-c` draws the boss from the seed as well, so those lines will meet in a merge.
