# Forty VMs in two bursts

From Friday, January 1, 2027, 10:00, when the budget resets, to Sunday, January 3, 10:00. Jacob approved bursts instead of 48 hours at 40, and plays
on Friday evening.

**The aim:** what is there becomes great. Hands feel it, every hero is a different game, and each part of the castle threatens in its own way. It is not
more of everything: no new finds, spells, quirks or candles, as a family of ten heirs sees only a fraction of those there are.

## The budget

About 270 VM-hours took the week's use from 51% to 92%, so a week is roughly 650. That is estimated from the times of commits, and other projects used
some of it too. The plan needs nearly all of it.

| When                   | VMs | VM-hours | What                                             |
| ---------------------- | --- | -------- | ------------------------------------------------ |
| Before Fri 10:00       | -   | -        | Get ready, see below                             |
| Fri 10:00 to 16:00     | 40  | 240      | Burst 1                                          |
| Fri 16:00 to Sat 10:00 | 8   | 144      | The crew: join, test, balance, mend. Jacob plays |
| Sat 10:00 to 15:00     | 40  | 200      | Burst 2, aimed by what Jacob said                |
| Sat 15:00 to Sun 10:00 | 3-4 | 66       | Only faults and polish. Nothing new              |

**Look at the real use on Friday at 12:00.** By then 80 VM-hours are gone, which should be about 12%.

- Up to 15%: go on.
- 15 to 25%: no second jobs in burst 1, and 20 VMs in burst 2.
- More than 25%: let running jobs finish, start no others, and ask Jacob.

Keep the last 10% for Sunday, so that a broken game can be mended.

## Before 10:00

1. Ship the batches in flight, so that `main` passes and is live. All forty begin from that commit.
2. Land the change in `parts.ts` that lets a part have more than one lord. `runaway-lord` and `climb-lord` both carry it, and the new lords need it.
3. Write a brief for each job below: the row, "Rules for each VM", and the reports that it names.
4. Keep the Mac awake until Sunday. `o-start` runs on it, and is the only session that starts, wakes and merges.
5. Stop or wake VMs that stand still at an approval.

## The forty of burst 1

"Done when" is what the brief asks for. Each job ends with a report, pictures or a clip, and what a person has to judge.

### One for each hero (9)

Each hero was deepened once. Now one VM owns each. It changes `src/sim/heroes/<hero>.ts`, its knack, its style, and its files in `src/draw/` and `src/sound/`,
and teaches the bot to play it.

**Done when** the hero can be told from the others by ten seconds of play without seeing who it is, holds up beside the bellguard in looks and animation, and can
answer each attack of each lord.

| Job               | Begin with                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `own-bellguard`   | The anchor: his movement and hits stay. A poor one needs 112 s for the Eiderdowager                       |
| `own-miller`      | A poor one needs 96 s for the Eiderdowager                                                                |
| `own-foxglove`    | She is lost to the eye in a heap of bubbles and flowers                                                   |
| `own-magpie`      | Won none of 9 against Nobody. The bots don't know its finds or its throw                                  |
| `own-beekeeper`   | Her bot can't hit who hangs over her, so all numbers on her are too low. Waits of 18 s against Nobody     |
| `own-doorward`    | Never beat the Eiderdowager, won all 9 against Nobody. The hatch does little against a boss               |
| `own-grandmother` | A riposte works after any step back, so stepping back is never wrong. Nothing tells of swinging on thread |
| `own-angler`      | The bots choose no load. The bites of the crew are soft, and its emblems plain                            |
| `own-warhorse`    | Was very hard to play against the pair in the organ loft. See whether it still is                         |

### The crew (8)

`ci`, `tester`, `critic`, `tidy`, `swift`, `balance`, `art` and `boss-design`, as their skills say. Wishes for this time:

- `ci`: forty branches push at once. Fewer and shorter runs at GitHub, without loosening a check.
- `tester`: the eighteen weapons and the gold for cleared rooms, which nobody has soaked yet.
- `balance`: owns all numbers that parts and heroes share. Others propose, and it decides.
- `tidy`: waits until 14:00, when the first wave is in, so that it clashes with nobody.

### One for each part of the castle (5)

Each owns the foes, rooms, traps and secrets that are at home only in its part. Foes that several parts share belong to the part that comes first.

**Done when** foes work together instead of side by side, one can't run past everybody, each room has something one would tell a friend about, and there are small
secrets in many rooms. Not by more health. Measure with `npm run balance deep part=<n>`, before and after
(it is on `claude/balance`, so that has to be in `main` first).

| Job      | Part                | Begin with                                                                                        |
| -------- | ------------------- | ------------------------------------------------------------------------------------------------- |
| `part-1` | Below Stairs        | About a third of first heirs reach the lord: keep that. Is Supper for One a good fight or a wall? |
| `part-2` | The Quiet Floor     | Guards on the way to the lord, as only part 1 has them                                            |
| `part-3` | Under the Roof      | The same, with fights on several heights                                                          |
| `part-4` | Over the Roofs      | The same, with falling and wind as the danger                                                     |
| `part-5` | Where It Is Written | The same, and the hardest: whoever gets here knows everything                                     |

### New lords (3)

Once a part's first lord is beaten, another may wait there. The Tallboyar (Under the Roof) and the Bridegone (who runs over the roofs) are being built. `lord-1` is for Below Stairs, `lord-2` for the Quiet
Floor and `lord-5` for Where It Is Written.

First a design on one page that answers `docs/design/bosses.md`. The three must differ from each other and from all there are in the verb that they ask of the hero.
**Done when** `npm run judge` meets the aims, each hero can win, and `boss-design` has reviewed it.

### The upgrade grind (3)

- `grind-tree`: each upgrade is felt in the next room and said in at most eight plain words. Cut or rebuild what isn't.
- `grind-pace`: something to buy after nearly every run, and always something nearly within reach, over thirty heirs. It proposes prices to `balance`.
- `grind-prints`: blueprints may be too rare since the castle got harder. Make finding, carrying home and buying one a small event.

### Impact (3)

- `impact-hits`: blows, falls and breaking glass, for each kind of weapon. The timing that Jacob approved stays. Only what is seen around it changes.
- `impact-sound`: nobody has listened to most newer sounds. Measure loudness and crowding, and give Jacob one page where he can hear them side by side.
- `impact-music`: slow and sad strings, no drums. Smooth ways between rooms, lords and the way home.

### Wild experiments (3)

Each makes two rough, playable ideas behind `?fun=<name>`, with a clip. Nothing is merged until Jacob has picked. Not again: teapot and bait, which he passed over.

- `wild-fight`: something new to do in a fight that every hero can do in its own way.
- `wild-run`: something that makes one run unlike the last, and is a choice.
- `wild-family`: something that makes one care about the heirs, beginning with "Send out who came home" in the report on `claude/fun`.

### Players (4)

They change nothing, and write at most five findings each, the most worth it first, with seed and picture. `critic` joins the lists into one.

- `play-beginner`: the first hour of somebody who has never seen it.
- `play-fighter`: lives for fights. What is dull, unfair or always the best answer?
- `play-grinder`: twenty heirs in a row. When would one stop, and why?
- `play-secrets`: looks behind everything. Which secrets does nobody find?

### Joiners (2)

`join-a` takes heroes, impact and grind, `join-b` parts, lords and the crew. Each merges finished branches into `claude/joined-a` or `claude/joined-b`, mends what
clashes and runs all checks. `o-start` joins the two, looks at the game, merges into `main` and deploys.

## Rules for each VM

- Follow `AGENTS.md` and `.claude/skills/crew/brief.md`. Work on `claude/<job>` only, and push after each commit.
- **Stay in your own files.** A change to what others share is a small commit of its own, named in the report. `src/sim/hurt.ts`, `src/sim/foes/foe.ts`,
  `src/sound/play.ts` and `src/draw/glass/` are where most branches clash.
- **Land something after two hours.** One job is at most two hours, then "Done: ...". What is left is a second job.
- While working, run `CI=1 npm run test:changed` on the VM. Before "Done", merge `main`, run `CI=1 npm run check` and the browser tests there, and see GitHub pass.
- Say "nobody has felt this" of whatever only bots have played.
- Ask nothing and write to nobody.

## Merging

- Every two hours: at 12:00, 14:00, 16:00, and the same on Saturday. Whatever isn't done waits for the next one.
- The order: mends, shared rules, heroes and parts, lords, looks and sound.
- **If more than ten finished branches wait, start no new job** until they are in.
- A branch that fails twice in a joined build goes back to its VM with the failure.
- Deploy after each merge that passes. Note the last good commit, to go back to.
- When a VM is done, its next job comes from the lists of the players and the critic, and not from a wish for more.

## Friday evening: Jacob plays

Thirty minutes on the live game, from about 19:00. Before it, `o-start` sends one short page with what is new, the wild ideas with their links, and the sounds.

1. Ten minutes as a new family.
2. Ten minutes with two heroes, one of them never played before.
3. Ten minutes with the wild ideas.

Then four questions: What was the best moment? Where were you bored? What felt unfair? Which hero would you not pick again?
Saying it in any words is enough. Recorded runs, once they are in, tell the rest.

## Burst 2, Saturday

Jacob's answers come first, then the joined list of the players. As a start, to be changed by both:

| VMs | What                                                                    |
| --- | ----------------------------------------------------------------------- |
| 12  | What Jacob said, each thing by a VM of its own                          |
| 9   | The heroes again, one VM each                                           |
| 8   | The crew                                                                |
| 5   | The parts, for what the bots and players found                          |
| 3   | The wild idea that he picked, built properly. If none, polish of fights |
| 3   | Two joiners, and one player with fresh eyes                             |

Nothing new begins after Saturday 13:00. At 15:00 whatever isn't finished stays on its branch.

## It worked if

- Jacob wants to play another run on Sunday without being asked.
- He can say of each hero in one sentence how it plays.
- Around a third of decent first heirs reach the first lord, and later parts can't be run through.
- `main` passes, is live, and no finished branch is left behind.
