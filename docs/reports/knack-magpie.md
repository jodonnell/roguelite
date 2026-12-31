# The magpie thief's knack: theft

![What is missing hangs over everyone who was robbed](../shots/knack-magpie/robbed.jpg)

A clip, played by the bot: [magpie.mp4](../shots/knack-magpie/magpie.mp4). First a hall, then the boss.

## How to play it, in three lines

1. **V next to a foe** darts through it and takes its trick: it stands baffled for a second, and can't attack for six.
2. **V again** throws the last thing that was taken, the way the arrows point. Each does something else.
3. **Hold towards a wall** to cling to it, and jump to hop off. One hit, and all of the loot is gone.

## What there is

One key does four things, and the nearest chance decides, in this order: it takes a **shot** out of the air, **robs** the nearest
foe ahead, takes what only **lies** there, or **throws**. With three things in the collar it always throws. With nothing to
take and nothing to throw it grabs at the air, and stands there for a moment.

A theft goes through the foe and out behind it, breaks its wind-up, gives back the jump and the dash in the air, and gets back
stolen gold. For six seconds the foe has no attack and no guard. As long as it reels, its touch does no harm. Its touch hurts again after that.
A boss is only robbed for a second and a half, and again after five.

![The seven throws, and the clinging](../shots/knack-magpie/loot.jpg)

| loot       | from                              | what it does                                                        | the clever use                                               |
| ---------- | --------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------ |
| **Brass**  | buttress, omnibus, Huffkin        | Hits, and comes back                                                | Stand in its way, catch it, throw it again, up to four times |
| **Flame**  | candleback, puddlewick            | Burns on the floor for a while                                      | Throw it down and plunge on it: it bounces                   |
| **Bell**   | dingle, the tollcrab, Dame Treble | Rings where it stops. All near it are dazed, wards break            | Throw it into a wind-up, a boss's too                        |
| **Ink**    | sloshpot                          | A shadow of the thief, which foes attack instead. Struck, it bursts | Put it behind a guard                                        |
| **Ribbon** | biter, leaflet                    | Hooks a foe, a wall or a platform, and pulls the thief there        | Up through a room, or out of a corner                        |
| **Moon**   | moonbob                           | Hangs there, draws foes together and swallows shots                 | Gather them, then throw the flame                            |
| **Stamp**  | overdue                           | The next eight blows each pay some gold                             | On whoever has the most health                               |

Thrown down in the air, each lifts the thief a little. Thrown things break jars. The silhouette says who it is: the loot hangs on
a string behind the thief, and swings. The last thing in the collar is ringed in gold at the health bar: it goes first.

It works with every weapon that can be found; a test plays it with each.

![The boss, hit with its own clapper](../shots/knack-magpie/boss.jpg)

## What I chose

- **80 health,** the least of all, and 115 before it had a knack. The knives are as they were.
- **It never waits.** The cost is the risk: one has to be near, a miss takes time, and a hit takes everything.
- **The stamp doesn't count by the peck.** With the woodpecker it would have been a mint.
- **Robbed foes are baffled.** At first the thief came out of a theft and was run over by the one it had just robbed.
- **The moonbob** settles down to swing when it is robbed or drawn away, instead of jumping back.

## Balance

Whole runs by the "decent" bot, with 1800 gold of upgrades and with all five knacks joined: 40 runs each for the magpie and the
foxglove, 24 for the others. It sees the thefts, but aims its throws only roughly. It ducks into the bell, and uses no other knack.

| hero        | won | reaches the boss | with health left | boss health left at the end |
| ----------- | --- | ---------------- | ---------------- | --------------------------- |
| **magpie**  | 35% | 98%              | 80%              | 38%                         |
| foxglove    | 23% | 63%              | 63%              | 46%                         |
| bellguard   | 42% | 100%             | 82%              | 32%                         |
| grandmother | 42% | 96%              | 85%              | 25%                         |
| miller      | 67% | 100%             | 86%              | 8%                          |

Before the pair of the organ loft was there, on the tollcrab alone, the magpie reached the boss in 91% of 44 runs with the knack
and in 79% of 28 without it, though its clapper hit a little harder then than it does now. So few runs only show large differences.

## The weakest things

- **The tollcrab** is still hard for it: many small hits, and a bot that doesn't use the opening after a theft well.
- **The candleback** hurts it nearly twice as much as it hurt the foxglove, before the join. The bot runs into it; I don't know whether a person does.
- **One key for four things** can go wrong: one wants to throw, and robs whoever is near instead.
- **The moon is the strongest** in a full room, and rare. The stamp is the dullest.
- **The magpie's red scarf** was there before. Red should mean danger only, so whoever does its looks may want another color.

## For a person to judge

1. Is it clear which of the four things V will do? If not, robbing and throwing need two keys.
2. Does the dart feel quick, with its three steps of ducking first?
3. Is 80 health exciting or annoying, when one hit also takes the loot?
4. Is clinging of use in the rooms as they are?
5. Is it fun to catch the brass, and can one tell that one should?

## Sounds

All of it is told by "knack" events, and has only plain sounds. What each should sound like, by its `what`:

| what            | sound                                                                                |
| --------------- | ------------------------------------------------------------------------------------ |
| `flit`          | A short rustle of feathers, drawn in. It is the wind-up                              |
| `stole`         | A pluck and a bright "ting", in the voice of what was taken. The best of all of them |
| `grab`          | An empty swish, and a beak that snaps shut                                           |
| `plucked`       | The same "ting", shorter and higher                                                  |
| `threw`         | A light flick                                                                        |
| `caught`        | A clap of metal in the hand, higher with each catch                                  |
| `broke`, `lost` | Small panes that shatter; for `lost` three, falling                                  |
| `fine`          | One coin, and a thump of the stamp                                                   |
| `brass`         | A clear ring off metal                                                               |
| `flame`         | A soft whoosh that crackles                                                          |
| `bell`          | One toll of a small bell, with a long end                                            |
| `ink`, `splash` | A gulp as the shadow rises; a wet slap as it bursts                                  |
| `ribbon`        | A ribbon that snaps taut                                                             |
| `moon`          | A low hum that swells                                                                |
| `stamp`         | A thud on a desk                                                                     |

## Changed outside the job

- `src/sim/hero.ts`: clinging and hopping off, behind the new stat `clings`. Nothing changes for the others.
- `src/sim/state.ts`, `run.ts`, `stepFoes.ts`: `run.lure`, where foes take the hero to be.
- `src/sim/foes/moonbob.ts`: it settles where it was drawn to.
- `src/draw/foes/figure.ts` and each foe: `trick` names the parts that are gone when it is robbed. **A new foe needs a `trick` there and a
  line in `POCKETS`** in `src/sim/trinkets/index.ts`. Without them it has brass, or a bell if it is a boss.
- `test/bot/`: the bot steals and throws, in `magpie.ts`. `test/tester/watch.ts` knows of the stamp's gold.
- `src/sim/loot.ts`: gold that falls out of a door in the floor hops back up. It was lost before, in `main` too.
- `test/sim/finds/`: the hero there is the foxglove now. A stunned foe can't hurt the bellguard, and those foes are stunned.

## Joined with the other knacks

`claude/knack-miller`, up to 353b91b, is merged into this branch, so **all five knacks are here**, with the finds, the sparks and the
weapons of `main`. Their frame is kept: my layer `under` is their `far`, and all tests pass, the duo's with each hero too.

- `src/draw/glass/rings.ts` stays, as three knacks use it. `main` had dropped it for its sparks. The knacks could move to those.
- `test/sim/knack.test.ts` puts its probe in the place of the bellguard's knack, as test files share a process now.
- Whoever stops Huffkin in the middle of what he does together with Dame Treble can leave her waiting. `interrupt` in
  `src/sim/trinkets/startle.ts` stops both. The bellguard's stun sets only the mood of the one; I didn't try whether that goes wrong.

## Tests

`npm run check` and all 10 browser tests pass here. The browser tests need the path of Chromium in a cloud VM, which I gave in a file
that isn't committed. At GitHub, "a long fight doesn't fill the memory" ran out of its 30 seconds once, after the join. Here it takes
as long as in `main`, 11 to 16 seconds with four at once, so I take it for a slow machine.
