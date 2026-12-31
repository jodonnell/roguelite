# Huffkin and Dame Treble

A fat bellows and a tall tin organ pipe, left over from the organ of the chapel. He has all the wind, she has the voice, and
each says that they are the music. They wait in a room of their own, the organ loft, before a window of an organ with its longest
pipe missing. Which boss a castle has goes by its seed: the castle could choose between boss rooms already.

Pictures are in `docs/shots/boss-c/`. `fight.mp4` has four pieces of one fight: the entrance, the dive, him alone, and the end.

## The fight

- **Entrance:** he lies flat and fills himself up, she taps her foot. Nothing hurts or can be hurt.
- **Together:** they take turns, and now and then play a chord together. While one rests, a hit counts double.
- **Below 70% of all their health:** they wait less, one may begin while the other still rests, and she is shot at the ceiling.
- **Alone:** the one that is left grieves, puts on what is left of the other, gets back up to 40% of its health, is faster, and
  has a new attack.
- **End:** both come back as light, and for once play in tune.

| Attack | Warning | Answer | Opening |
| --- | --- | --- | --- |
| Barge (he) | scrapes the floor | jump over him | dazed at the wall. If he ran into her, they quarrel and both are open |
| Puffs (he) | swells, nozzle up | swing at the three balls of dust | out of breath |
| Topple (she) | sways, the floor is red | get behind her, or away | lies flat |
| Scale (she) | arm up, notes hang on threads over red lines | stand between two | sings on, open |
| Chord (both) | he pumps up beside her | jump each of three waves | they quarrel, both open |
| Skylark, dive (both) | she gets on his back, then a red shaft | leave the shaft, jump two waves | he is empty, she is stuck |
| Pogo (he, alone) | climbs on her pipe | run under him | winded |
| Yodel (she, alone) | each note swells before it goes | jump the low ones, stay down for the high ones | hoarse |

## What was measured

A bot (`test/sim/foes/duetBot.ts`) plays without upgrades. It looks 46 steps ahead, which is less than any attack takes.

- Playing as well as it can, it won 25 of 25 fights, five with each hero, and was never hit: 33 to 49 seconds. Ten more on the last main took 32 to 45. One fight for each
  hero is in the tests.
- Doing 35% of its moves without thinking, it took 43 to 69 seconds, but was hit 4 to 10 times in each. **It couldn't die in that
  measurement**, so it tells how long a fight takes, and not that such a player would win. Many would fall without upgrades.

## Chosen

- They have 760 health each. The swing that fells one can't fell the other too.
- The room has no platforms: jumping up under one put heroes on it by accident.

## Weak

- No person has played it. All of the above comes from a bot and from pictures.
- That the one who is left gets health back is only seen in its bar.
- Her raised glove hides a bit of her face.
- Near a wall, both can stand in the same place. The one that is about to strike is drawn in front.
- In the end they are hardly brighter than the window behind them, and the view draws back to the castle soon after they appear.
- The storyteller says of the last one that nobody wept, and may be wrong.

## For a person to judge

- Whether hitting both at once in a quarrel is as good as it should be, or too good.
- Whether the 40% of health feels like a second wind, or like a cheat.
- Whether nine falling notes are too many to read while the other one rests.

## Changed outside of this job

- `hurt.ts`: a run is won when the last boss of the room falls, a foe can be softer in some moods, and a boss that is left is safe for
  a moment. Nothing changes for the tollcrab.
- `shots.ts`, `stepShots.ts`: a shot can wait before it flies, and there are four new looks.
- `foe.ts`, `stepFoes.ts`, `events.ts`: `turns`, `solo`, `isAlone`, `softness`, and the events `quarrel` and `pump`.
- `hud.ts`: two bars side by side if there are two bosses. `effects.ts`, `story.ts`, `castle.ts` and `score.ts` go by who is a boss,
  and no longer by the name of the tollcrab.
- `foes.ts`: whoever is about to strike is drawn in front.
- `reach.test.ts`, `company.test.ts`, and the tests of the tollcrab and of sounds: they no longer take the tollcrab for the only boss.

## Sounds to make

They have the plain voice now, and `quarrel` and `pump` a plain sound.

- **Huffkin:** leather, creaking boards and wind. Barge: short snorts. Puffs: a long breath in, then three coughs. Skylark: a squeeze
  that gets higher, then a cork. Pogo: tin on stone at each hop. Rest: a wheeze.
- **Dame Treble:** one clear pipe. Topple: a note that slides down, then a clang. Scale: a scale up as the notes appear, and each one
  rings as it falls. Dive: a whistle that falls. Yodel: low and warm for what is to be jumped, thin and cracked for what isn't.
- **Chord:** three pumps, each more out of tune. **Quarrel:** a low grumble and a high one, by turns, never words.
- **One falls:** the note of the other stops short. **End:** the same chord, in tune at last.
