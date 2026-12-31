# Huffkin and Dame Treble

A fat bellows and a tall tin organ pipe, left over from the organ of the chapel. He has all the wind, she has the voice, and
each says that they are the music. They wait in a room of their own, the organ loft, before a window of an organ with its longest
pipe missing. Which boss a castle has goes by its seed: the castle could choose between boss rooms already.

Pictures are in `docs/shots/boss-c/`. `fight.mp4` has pieces of one fight: a scale sung twice, him covering her, and a chord.

## The fight

- **Entrance:** he lies flat and fills himself up, she taps her foot. Nothing hurts or can be hurt.
- **Shut or out of breath:** blows ring off both of them, with a "clang!", until an attack is over. Then that one gasps, with white
  clouds over its head, and can be hit for as long as they are seen.
- **Together:** while one gasps, the other soon begins an attack of its own, and covers it. Now and then they play as one.
- **Below 70% of all their health:** they cover each other at once, she is shot at the ceiling, and he barges twice.
- **Alone:** the one that is left grieves, puts on what is left of the other, gets back up to 40% of its health, is faster, and
  has a new attack.
- **End:** both come back as light, and for once play in tune.

| Attack | Warning | Answer | Opening |
| --- | --- | --- | --- |
| Barge (he) | scrapes the floor | jump over him, later twice | dazed at the wall. If he ran into her, they quarrel and both are open |
| Puffs (he) | swells, nozzle up | swing at the three balls of dust | out of breath |
| Topple (she) | sways, the floor is red | get behind her, or away and jump the wave from her head | lies flat |
| Scale (she) | arm up, notes hang on threads over red lines | stand between two, then step to where one was | after the second row hangs |
| Chord (both) | he pumps up beside her | jump each of three waves | he is out of breath, and she isn't |
| Skylark, dive (both) | she gets on his back, then a red shaft | leave the shaft, jump two waves | he is empty, then she is stuck |
| Pogo (he, alone) | climbs on her pipe | run under him, jump the wave of his last landing | winded |
| Yodel (she, alone) | each note swells before it goes | jump the low ones, stay down for the high ones | hoarse |

## Why it was too easy, and what changed

At first a decent player won all of 160 fights with them. It wasn't their health: they took twice as much each second as the tollcrab.

- **Somebody was always open.** They could be hit at any time, and twice as hard at rest. Now only at rest, and not harder.
- **The best opening came by itself.** Each chord ended in a quarrel. Now they only quarrel if he runs into her, and for less long.
- **Rest was safe.** The other one waited until it was over. Now it attacks after 12 steps of it, and after 2 later on.
- **Two attacks asked for nothing.** One could stand still in the scale, and the barge was a single jump.
- **Their hits were weak:** 10 to 16, against 14 to 22 of the tollcrab. Now they take 15 to 21.
- One swing that met both was only a tenth of all blows, so that was hardly it.

Their health is what it was: 760 each. Wind-ups are as long as they were, too.

**A mistake was found on the way:** if both stood on the very same spot, they waited forever to get beside each other. As they
can't be hit then, the run could not have gone on. A test holds that now.

## What was measured

`npm run balance bosses` goes to each boss unhurt, 40 fights in each row. "Before" is the pair as it first came to main, on the main
of that day. The rest is with the newest main, its large rooms and finds. 40 fights are few: 15% more or less can be chance.

| who plays | gold spent | tollcrab: won | pair before: won | pair now: won | pair now: health left | seconds of a won fight, before | now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| decent | 0 | 3% | 100% | 0% | 53% | 26 | - |
| decent | 700 | 8% | 100% | 0% | 40% | 22 | - |
| decent | 2500 | 13% | 100% | 18% | 23% | 19 | 49 |
| decent | 8000 | 75% | 100% | 45% | 9% | 15 | 50 |
| mashing | 0 | 0% | 0% | 0% | 97% | - | - |
| mashing | 700 | 0% | 5% | 0% | 96% | 47 | - |
| mashing | 2500 | 0% | 5% | 0% | 93% | 33 | - |
| mashing | 8000 | 0% | 28% | 0% | 86% | 61 | - |

Families that play decently, heir after heir, and only meet one boss: `npm run balance legacies decent organLoft`, or `bellChamber`.
There were 40 of each on the old main, and 20 on the newest, where castles are larger.

| first win | tollcrab, old main | pair before, old main | pair now, old main | tollcrab, newest main | pair now, newest main |
| --- | --- | --- | --- | --- | --- |
| with heir, in the middle | 7 | 2 | 7 | 8 | 8 to 9 |
| with heir, from and to | 2 to 9 | 1 to 4 | 3 to 11 | 2 to 12 | 4 to 15 |
| by the first heir | 0% | 50% | 0% | 0% | 0% |

On the newest main, the bot lost its way in a large castle for 25 minutes in some runs of 27 of these 40 families. Such an heir didn't win, so
the last two columns may be a little too high, for both bosses.

**The Eiderdowager is easier than both:** a decent player won 18%, 33%, 55% and 98% against her. That isn't my job, so I left her alone.

**Without upgrades and unhit:** the careful bot (`test/sim/foes/duetBot.ts`) does it with each hero, which is in the tests. It won all of ten
fights, and was never hit, in 136 to 197 seconds. It looks 46 steps ahead, and is patient: a person who dares more is quicker, and is hit.

## Chosen

- One rule for both, as two are to be watched at once: whoever gasps can be hit, and nobody else.
- The room has no platforms: jumping up under one put heroes on it by accident.
- Only the last hop of the pogo makes a wave. If each did, it came together with the next hop, and there was no answer to both.

## Weak

- No person has played it. All of the above comes from bots and from pictures.
- The bots know every attack from the start. Somebody who sees them for the first time will need more heirs.
- Eight of the 20 families still won by heir 5. It is as wide with the tollcrab, where six did.
- Without upgrades the fight is long: more than two minutes if one is never hit.
- That the one who is left gets health back is only seen in its bar.
- Near a wall, both can stand in the same place. Then a blow at the one that gasps clangs on the other as well.
- The storyteller says of the last one that nobody wept, and may be wrong.

## For a person to judge

- Is it clear at once that blows only count while one gasps?
- Is "clang!" too much, when a swing meets both?
- Is the second row of the scale fair the first time it is seen?
- Does the 40% of health feel like a second wind, or like a cheat?

## Changed outside of this job

- `hurt.ts`: a run is won when the last boss of the room falls, and a boss that is left is safe for
  a moment. Nothing changes for the tollcrab.
- `shots.ts`, `stepShots.ts`: a shot can wait before it flies, and there are four new looks.
- `foe.ts`, `stepFoes.ts`, `events.ts`: `turns`, `solo`, `isAlone`, and the events `quarrel` and `pump`.
- `hud.ts`: two bars side by side if there are two bosses. `effects/`, `story.ts`, `castle.ts` and `score.ts` go by who is a boss,
  and no longer by the name of the tollcrab.
- `foes.ts`: whoever is about to strike is drawn in front.
- `test/bot/` and `scripts/balance.mjs`: each boss by itself, families that meet only one, and what is left of both of a pair.
- `src/sim/finds/`: a blow at a worn-out boss no longer counts double, so what finds did about that is gone. `finds.md` still tells of it.
- `src/sound/foes/plain.ts`: a plain clang, for all who can be shut and have no voice of their own.
- `reach.test.ts`, `company.test.ts`, and the tests of the tollcrab and of sounds: they no longer take the tollcrab for the only boss.

## Sounds to make

They have the plain voice now, and `quarrel` and `pump` a plain sound.

- **Huffkin:** leather, creaking boards and wind. Barge: short snorts. Puffs: a long breath in, then three coughs. Skylark: a squeeze
  that gets higher, then a cork. Pogo: tin on stone at each hop. Rest: a wheeze.
- **Dame Treble:** one clear pipe. Topple: a note that slides down, then a clang. Scale: a scale up as the notes appear, and each one
  rings as it falls. Dive: a whistle that falls. Yodel: low and warm for what is to be jumped, thin and cracked for what isn't.
- **Chord:** three pumps, each more out of tune. **Quarrel:** a low grumble and a high one, by turns, never words.
- **One falls:** the note of the other stops short. **End:** the same chord, in tune at last.
