# Huffkin and Dame Treble

A fat bellows and a tall tin organ pipe, left over from the organ of the chapel. He has all the wind, she has the voice, and
each says that they are the music. They wait in a room of their own, the organ loft, before a window of an organ with its longest
pipe missing. Which boss a castle has goes by its seed: the castle could choose between boss rooms already.

Pictures are in `docs/shots/boss-c/`: a quarrel, a note hit back, her dive caught, "not again!", and the one left alone.
`fight.mp4` is half a minute of one fight, played by the careful bot with the bellguard and no upgrades.

## The third round

The user found bosses hard by their numbers, easy by what they do, and slow because dodging was waiting. So the pair is now
about **turning what they do against them**. Nothing is shut any more, and nothing goes "clang!".

- **Every blow counts, but only 12% while they are ready for it.** It lands with a small puff and a small number. Once one is out of
  breath, a blow counts in full, with all its light.
- **Get one to hit the other, and they quarrel:** both are open for 48 steps. They don't fall for the same twice in a row: then the
  other one hops over it, "not again!".
- **Stop one at the right moment, and it goes flat:** it is open for 52 steps, and what it still had in the air is gone.
- **Weakened (below 80%), they play over each other:** he comes while her notes fall, and she sings over his dust.

| Attack               | Safe answer                       | Daring answer, that opens them                               |
| -------------------- | --------------------------------- | ------------------------------------------------------------ |
| Barge (he)           | jump over him, later twice        | have her behind you: he runs into her. Or come down on him   |
| Puffs (he)           | cut them                          | have her behind you: she chokes on them. Or come down on him |
| Topple (she)         | get behind her                    | have him where she falls                                     |
| Scale (she)          | stand between the notes           | hit a note back at her, or come down on her                  |
| Chord (both)         | jump three waves                  | come down on him: they quarrel                               |
| Skylark, dive (both) | leave the shaft, jump the waves   | hit her in the air, or have him under her                    |
| Pogo (he, alone)     | run under him                     | hit him while he stands on the pipe                          |
| Yodel (she, alone)   | jump the low, stay under the high | hit a high note back, or come down on her                    |

Around that, all is as it was: an entrance that hurts nobody, the one that is left grieves, gets back up to 40% and learns a new
attack, and at the end both play in tune.

**A moment for each knack.** Bellguard: his ring sends dust and notes back, and his mighty blow stops whoever it meets. Grandmother:
with both sewn, a tug flings them at each other, but not twice in a row. Miller: Huffkin breathes in the flour and sneezes. Foxglove:
an open flower sings a note back. Magpie: a theft puts them out. The riposte no longer works on one that only stands and
sings, as it was free there.

## What was measured

`npm run balance bosses`, 40 fights in each row, so 15% more or less can be chance. "Before" is the pair of the second round,
on the main of that day. The other bosses are as they are after their own third rounds.

| who plays | gold spent | tollcrab: won | Eiderdowager: won | pair before: won | pair now: won | seconds of a won fight, before | now |
| --------- | ---------- | ------------- | ----------------- | ---------------- | ------------- | ------------------------------ | --- |
| decent    | 0          | 25%           | 10%               | 0%               | 23%           | -                              | 42  |
| decent    | 700        | 55%           | 28%               | 18%              | 48%           | 69                             | 45  |
| decent    | 2500       | 75%           | 35%               | 38%              | 55%           | 48                             | 42  |
| decent    | 8000       | 98%           | 80%               | 70%              | 85%           | 45                             | 32  |
| mashing   | 0          | 0%            | 0%                | 0%               | 0%            | -                              | -   |
| mashing   | 700        | 0%            | 0%                | 0%               | 0%            | -                              | -   |
| mashing   | 2500       | 0%            | 0%                | 0%               | 0%            | -                              | -   |
| mashing   | 8000       | 3%            | 25%               | 5%               | 8%            | 197                            | 90  |

How long a decent player goes without a chance for a full blow, in the longest such wait of each fight:

|        | in the middle | at worst |
| ------ | ------------- | -------- |
| before | 3.8 to 4.6 s  | 6.6 s    |
| now    | 1.6 s         | 2.4 s    |

Before, nothing at all could be done in that time. Now a muffled blow still can. What is left of the wait are the wind-ups of
the chord and the skylark, and the start of her topple.

**Without upgrades and unhit:** the careful bot does it with each hero, in 86 to 182 seconds. The tests hold that, on the hardest part for four of them.

## Weak

- No person has played this round. The bots know every answer from the start, and a person has to find them.
- The foxglove seldom wins before the most expensive upgrades, and the miller often wins without any. It is alike with the Eiderdowager.
- With 8000 gold a won fight takes 32 seconds, less than was asked for. It is alike with the other two.
- Four tests of champions failed once, in one of about ten full runs, just after main was merged: `slopes.test.ts` and
  `knacks/champions.test.ts`, all with the leaflet. They passed ever after, alone and shuffled, and I didn't find out why. Files in
  `test/sim` share a process, so one may leave something behind for another.
- The storyteller says of the last one that nobody wept, and may be wrong.

## For a person to judge

- Does one find out alone that they can be made to hit each other? The first barge usually shows it.
- Is a muffled blow clearly less than a full one?
- Is "not again!" understood?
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

In the third round:

- `foe.ts` and `hurt.ts`: a foe can have a `counter`: what stops it, and what then happens. `yields`, which the tollcrab has too, is told
  the kind of a blow. A blow that is held off so now looks small, **with the tollcrab as well**.
- `test/bot/measure.ts`: on the newest main nothing was bought in `npm run balance`, as upgrades only open to a family with some
  heirs. So all its rows were without upgrades. It shops for an old family now. Numbers from between the two are wrong.
- `shotWays.ts`, `stepShots.ts`: her notes can be sent back, as the balls could.
- `flour.ts`, `tug.ts`, `grandmother.ts`, `foxglove.ts`, `startle.ts`: the moments of the knacks.
- `effects/hits.ts`, `foes.ts`, `play.ts`: muffled blows, and the events `flat` and `wary`.
- `test/bot/bot.ts`: the bots know of answers. `trinkets/duet.test.ts` puts the magpie on the side where there is room.

## Sounds to make

They have the plain voice now, and `quarrel` and `pump` a plain sound.

- **Huffkin:** leather, creaking boards and wind. Barge: short snorts. Puffs: a long breath in, then three coughs. Skylark: a squeeze
  that gets higher, then a cork. Pogo: tin on stone at each hop. Rest: a wheeze.
- **Dame Treble:** one clear pipe. Topple: a note that slides down, then a clang. Scale: a scale up as the notes appear, and each one
  rings as it falls. Dive: a whistle that falls. Yodel: low and warm for what is to be jumped, thin and cracked for what isn't.
- **Chord:** three pumps, each more out of tune. **Quarrel:** a low grumble and a high one, by turns, never words.
- **One falls:** the note of the other stops short. **End:** the same chord, in tune at last.
- **Flat:** the tune sags and stops. **Wary:** a short, smug squeak. They have plain sounds now. A muffled blow is only softer.
