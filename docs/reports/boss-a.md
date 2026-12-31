# The Tollcrab, fought anew

An old crab in a cracked bell, as before. It was hard by its numbers and dull by what it did. Now each attack has an answer, and
the answer is what opens it.

A film of one fight, without a hit taken, is `docs/shots/boss-a/fight.mp4`. A bot plays it that looks ahead, so it is better than a person.

## What was wrong

Measured with a decent bot before anything was changed:

- **It won 1 of 60 fights without upgrades, 4 of 60 with 700 gold, 8 of 60 with 2500.**
- **Most hits came from merely touching its body,** also while it lay open and did nothing. Next came the rings of its shrug, and those were the
  answer to bouncing on it: the very thing that worked against it.
- **Openings came by themselves,** after each attack, whatever the hero had done. There was nothing to learn.
- **The later phases, with the better attacks, were hardly ever seen.**

## The fight now

Its bell is shut: blows clang. It peeps out in each wind-up, and a blow does half its harm then, but not from right above. It lies
open only when it has come to grief, and shuts again once it has lost a tenth of its health. Its body hurts only in a strike.

| phase                | what is new                                                                                                                               | attacks                                     |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| 1, all of its health | each attack once, in a fixed order, and then as it likes                                                                                  | clapper, scuttle, toll, peal                |
| 2, from 68%          | what goes out comes back: waves turn at the walls, the crab runs twice, and throws its clapper twice                                      | hang and drop, toll, clapper, scuttle, peal |
| 3, from 34%          | it is out of its house, bare and quick, with its claws before it: blows do 60% until it lies open. The bell hangs in the room by its rope | nip, pull, pounce                           |

Between phases it cracks: its shots vanish, and nobody can hurt anybody for over a second.

| Attack     | Warning                     | Answer                                                                         | What that brings                                                                                              |
| ---------- | --------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Clapper    | whirls it over its head     | hit it back, or jump it twice                                                  | "BONG!": hurts it and leaves it open. From phase 2 it catches the first, takes aim again and throws once more |
| Scuttle    | leans back, one claw raised | stand near a wall, and jump late                                               | its claw is stuck. In phase 2 it runs back, and is dizzy after that                                           |
| Toll       | heaves its bell up          | go under it, and land 3 blows (4 in phase 2) before it falls. Or jump the wave | "clonk!": the bell falls on its own head                                                                      |
| Peal       | claws low                   | walk out from under the chips                                                  | they stay in the floor for 9 seconds. Clear them with a blow, or have it trip over them: "whoops!"            |
| Hang, drop | climbs its rope             | the same as with the toll, from below. Or step aside                           | the same                                                                                                      |
| Nip        | taps its claws              | jump, twice                                                                    | it can be hit all the time, and lies open for a moment after                                                  |
| Pull       | claws up at the rope        | jump its bell, or hit that as it swings                                        | "home again!": it flies into the crab                                                                         |
| Pounce     | crouches                    | get out from under it, twice                                                   | as with nip. Shards trip it here too                                                                          |

- **Changes the room:** shards in the floor, and the bell that swings through it in the last phase.
- **Turned against it:** the clapper, its own shards, the walls, its own house.
- **Rewards daring:** going under the lifted bell instead of away from it.

**Knacks.** The bellguard rings the clapper back, the magpie plucks it out of the air and the foxglove's flower takes it: then the crab
stands there with an empty claw and is open. The grandmother's thread holds on to it as it runs and hangs. The miller bounces on it when it is
open. He could also bounce on it through every wind-up, which was most of the fight for nothing, so its bell is shut from above then.

## What was measured

`npm run balance bosses 2`, a decent bot that goes to each boss unhurt, 80 fights in each row. "Before" is of 40 fights.

| gold spent | Tollcrab before: won | now: won | organ pair now: won | Eiderdowager now: won | seconds of a won fight now |
| ---------- | -------------------- | -------- | ------------------- | --------------------- | -------------------------- |
| 0          | 3%                   | 15%      | 3%                  | 25%                   | 45                         |
| 700        | 3%                   | 43%      | 13%                 | 46%                   | 44                         |
| 2500       | 23%                  | 75%      | 30%                 | 56%                   | 37                         |
| 8000       | 53%                  | 98%      | 66%                 | 88%                   | 33                         |

Mere mashing wins nothing up to 2500 gold, and 5% with 8000.

**The first heir** of a family is always the bellguard, has no upgrades, and always meets this boss. A decent bot won 11 of 60 such fights, and
fell mostly in the last phase: so it does get to see all of it.

**The longest wait.** Another count, of 60 fights each, with 0, 700 and 2500 gold, taken shortly before the last changes to its last phase:

| mean over all fights of the longest time in each | before          | now             |
| ------------------------------------------------ | --------------- | --------------- |
| in which nothing could hurt it                   | 1.4, 1.5, 1.5 s | 1.6, 1.6, 1.7 s |
| between two blows that did harm                  | 2.5, 2.8, 2.9 s | 2.1, 2.0, 1.9 s |

So its bell isn't shut for less long than before. What got shorter is the time without doing it harm. The longest of all is 2.7 s, before and now;
now that is while it cracks, which is the moment to breathe.

`npm run balance unhurt`: with no upgrade, a bot that looks ahead won 10 of 10, two with each hero, and 9 of them without a hit. That took
21 to 55 seconds.

## A mistake found on the way

From phase 2, the crab first batted the clapper back at once. It was there again in 15 steps, and a swing takes 13 to 33: **the answer
that the game asks for could not be given.** The test passed all the same, as the crab tripped later for another reason. Now
it warns first, and each of the five heroes plays that rally in a test.

## What is weak

- **The foxglove** wins far less than the others with a decent bot: 1 of 12 with 700 gold. It is the same with the other two bosses, 0 of 12
  with each, so it is she, or how the bot plays her. The bot that looks ahead wins with her, unhurt.
- **The miller** is the fastest by far.
- **With 2500 gold it is easier than the other two bosses** for the bot. Letting it lose less in one opening, and take less when bare, was
  tried: that took as many wins from who has no upgrades as from who has many. So it stayed as it is.
- **The bot knows every attack from the start.** It says nothing about whether they are understood.
- `docs/reports/balance.md` still tells of the old fight. It has a line about that now.

## For a person to judge

1. Is it understood without a word that the clapper can be hit back, and that the bell can be brought down on the crab?
2. Is the blow that does half in a wind-up felt as half, or does it look like a mistake?
3. Is the second throw of the clapper a good surprise, or a mean one?

## Outside the job

- `test/bot/measure.ts`: `npm run balance bosses` and `heroes` had stopped buying anything for the gold, as upgrades wait for a larger family
  now. All rows were the same. They buy again, and a test holds that.
- The bots reckon with the `softness` of every foe now, as they look ahead.
- `shots.ts`, `shotWays.ts`: the looks "clapper" and "shard". A wave can turn at a wall, a chip can lie down as a shard.
- `events.ts`: "bonk", with `what`. It is seen in `effects/foes.ts` and heard in `play.ts`.
- `furniture/ownHouse.ts`, in the rules and in the drawing: its bell on the rope.
- `foresee.ts` and the bots copy what the crab has in mind, or looking ahead would change the real fight. The bots know its tricks.
- `bellguard.test.ts`: a rolling bellguard goes through a crab that does nothing, as its touch does no harm then.

## Seen on the way, and not mended

`test/sim/knacks/copies.test.ts`, "is what Page One makes of itself, and stays one", failed at GitHub on this branch and twice on `main`
("It never happened"), and passed later with nothing about it changed. Between the last green `main` and the first red one there were only reports. It never failed
here, also not with the Node of GitHub. So it goes by chance, perhaps by which tests ran before it in the same worker.
