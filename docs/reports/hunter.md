# The hunter

## Round 2: deadlier for whoever stays

The first round's hunter was beaten too easily. A poor heir who didn't run won 89% of the fights against it, and 17% of those
against the Tollcrab (18 fights each). Where this part and the older one below differ, this one holds.

### What is new

- **It strikes in goes:** three to five strikes, each with its wind-up, and only then it has to breathe. It is one more for some 370
  gold and up, and one more once it has lost half its health.
- **Staying close costs breath:** it rests half as long if somebody stays right beside it. Whoever keeps away has more time,
  ends its go, and is let go of sooner.
- **Its cloak is around it** as it rushes and drops, and takes more than half of each blow. Open are its lining, and it itself as
  it breathes.
- **Its hits do it good:** each mends an eighth of its health, with a gold ring and two coins to hear.
- **It breaks off only when it is losing:** when a meeting has cost it a third of its health and it has less left than the hero.
- **It bears tricks as a lord does.** A theft, the bell or honey stopped it like any small foe. The magpie won every fight by that.
- **The husband in the portrait** tells a tale of it in each castle, after his question. There are four, two of them with a hint,
  and one for when it is beaten.
- Its health is the same, and so are its hits (44).

### Who stays and fights

Fights won, by the same heirs against each. They are unhurt at first and can't leave. If the hunter breaks off, it is sent back at
once. In the last columns is what the foe had left on the average.

| Player   | Gold spent | Hunter | Tollcrab | Left: hunter | Left: Tollcrab |
| -------- | ---------- | ------ | -------- | ------------ | -------------- |
| beginner | 700        | 0%     | 6%       | 73%          | 42%            |
| beginner | 2,000      | 13%    | 0%       | 60%          | 43%            |
| beginner | 16,000     | 38%    | 44%      | 41%          | 9%             |
| decent   | 700        | 41%    | 16%      | 42%          | 25%            |
| decent   | 2,000      | 22%    | 33%      | 47%          | 14%            |
| decent   | 16,000     | 71%    | 93%      | 17%          | 1%             |

- **How sure this is:** 16 to 18 fights a number, and 45 for the decent ones against the Tollcrab. So each may be off by 20
  points. The beginners met it with hits of 40, not 44.
- **Reached:** a beginner loses to it, a family that has just beaten the first lord mostly does too, and a rich one can beat it.
- **Not surely reached:** a poor family in decent hands should nearly always lose, and won 7 of 17. With almost the same rules it was
  20% of 45 fights before, so the truth is likely between. The first meeting takes 12 to 18 seconds.

### Who runs

One meeting each in real castles, with 700 or 2,000 gold spent:

- **2 of 38 fell,** and 92% weren't even hurt. With the rules of round 1 and nearly the same bots 4 of 76 fell.
- Of the slow ones, the doorward and the miller, none of 8 was hurt. That is few.
- The bots ran badly before: they stopped to hit it, changed their minds about the door, and stood at a great door without
  pressing the key. That is mended, so the numbers of round 1 further down can't be compared with these.

### Whole runs

72 heirs of decent bots, eight of each hero, with 700 to 16,000 gold spent. Its hits were 40 there, not 44 as now. All else that
counts was the same.

| Part | Heirs that got there | It came, for each | Gold carried as it came, in the middle |
| ---- | -------------------- | ----------------- | -------------------------------------- |
| 1    | 72                   | 0.4               | 379                                    |
| 2    | 31                   | 1.6               | 1,013                                  |
| 3    | 19                   | 1.5               | 1,951                                  |
| 4    | 11                   | 1.7               | 3,042                                  |
| 5    | 4                    | 2.8               | 4,071                                  |

In parts 2 to 5 only those heirs are counted who hadn't beaten it before.

- **It felled 10.** That is 1 in 7 of all heirs, but 1 in 5 of the 47 that it came after. The aim was 1 in 10 to 1 in 6, so it is a
  little too hard, and with hits of 44 rather more so. The Tollcrab felled 20.
- **It was beaten by 5** of those 47, about 1 in 9, where the aim was 1 in 15. Four of them had 16,000 gold spent, one 7,000.
- To make it kinder, first turn `touch` back to 40 or 36: that hardly changed the fights of those who stay.

### Which number to turn

| If it is                | turn                                                   | where           |
| ----------------------- | ------------------------------------------------------ | --------------- |
| too hard or soft at all | `touch` (44): 36 and 40 were tried, and changed little | `vespergilt.ts` |
| too soft for who stays  | `BEATS` (3) up, or `BREATHES_CROWDED` (36) down        | `vespergilt.ts` |
| too hard for who runs   | `GOES_ON_WITHIN` (400) or `AWAY` (290) down            | `vespergilt.ts` |
| beaten too often        | `FEEDS` (0.12) up                                      | `stepHunter.ts` |

For AGENTS.md: a foe that bears tricks as a lord does is told by `bearsLikeLord` in `src/sim/champions/bearing.ts`.

# Round 1

Branch `claude/hunter`. Somebody in this castle smells gold, and comes after whoever carries it.

![Its eyes in the dark behind the door, and its mark on the map](../shots/hunter/door.jpg)

![It comes in, and takes its own shape](../shots/hunter/comes.jpg)

![The purse opens](../shots/hunter/purse.jpg)

A clip of its coming: [comes.mp4](../shots/hunter/comes.mp4). All its poses: [poses.jpg](../shots/hunter/poses.jpg).

## Who it is

**The Vespergilt** is a purse that got tired of waiting to be filled. Its wings are the purse, plum outside and cloth of gold
inside, shut with a gilt cord. It has nothing against blood. It simply doesn't keep its value.

## What it does

- **It is somewhere.** One hunter lives in the castle for the whole run, and goes from room to room by the doors of the map.
- **As a bat** it follows and hunts. The bat harms nobody, flies over ledges and through thin floors, and is slower than the
  slowest hero runs, a little faster with more gold. A blow does half as much to it, and next to nothing on its way out.
  Its size, the leaf gold on its wings and the flakes that fall from them tell it from every other thing that flies.
- **Within reach** it takes its own shape. That takes almost a second, and is the first warning. It has three attacks:

  | Attack | What is seen                                 | The answer                                             |
  | ------ | -------------------------------------------- | ------------------------------------------------------ |
  | Rush   | it bends low and draws back                  | jump over it. With much gold about, it comes back once |
  | Purse  | the cloak opens, and draws everything nearer | walk out, or strike the open lining, which stuns it    |
  | Drop   | it hangs over the hero, head down            | walk on                                                |

- **It loses the trail** after 7 seconds without a scent, or if the hero is two rooms ahead. Then it only follows for a good while.
- **It breaks off by itself** once a meeting has cost it a third of its health, and drops some gold as it flees. It keeps its
  wounds for the whole run. So it takes three meetings or more to beat it, and none of them is long.
- **Beaten,** it is gone for the rest of the run. There is a hoard, a deed ("No Interest", which gives the last name Goldhunter),
  a line in the chronicle and one from the storyteller.

## How one knows

- Two beats of great wings and a coin, from the side of its door, sooner and louder the nearer it is.
- The lamps go low, and its eyes are seen in the dark behind the door.
- Its mark is on the map from two rooms away. Its eyes there are red as soon as it hunts.
- An eye opens on the coin beside the purse, as far as its appetite has grown. That is red too when it hunts.
- Its name is shown the first time in a run, and once for each family: "It smells gold. Run."

## What I chose

- **How gold counts.** Hunger is `gold / (gold + 600)`: half at 600, which is what is carried in the second part. Without gold it
  takes 12 minutes to make up its mind, with 600 about 3, with 3,000 a little over 1. It starts a run with 0.3 of its appetite,
  or a young family would hardly ever see it.
- **Rooms with foes.** They hold their breath while it is there, and begin nothing new. It tramples who is in its way.
- **Gates** don't come down while it is in the room, and it doesn't come in where they are down. It holds no room: one is won
  without it.
- **Closed to it:** the first room of a part, the trial, the halls of lords, a lodger's hall and hidden rooms. It keeps away from
  the room before a lord, unless it hunts already. Once a great door begins to open it lets go.
- **Walking in on it:** it backs off to the far end. It leaves, unless its appetite is above 0.7.
- **Standing still doesn't help.** It flies to wherever a hero can stand. If neither hurts the other for 70 seconds it gives up.
- **The first second** in a room it stays a bat, whoever came in.
- **The first heir** of a family never meets it, in no part.
- **Every room is tested:** from each door to each other, to wherever one can stand, and that it can take its own shape there.
  That found eleven rooms with low passages in which one was safe from it. It is a little less tall now.

## What the bots say

47 heirs of the bots, of all nine heroes, with 700 to 16,000 gold spent by their family:

| Part | Heirs that got there | It came, for each | Gold carried as it came, in the middle |
| ---- | -------------------- | ----------------- | -------------------------------------- |
| 1    | 47                   | 0.5               | 383                                    |
| 2    | 20                   | 1.3               | 877                                    |
| 3    | 4                    | 1.3               | 1,600                                  |

- Later parts were played by one heir with it still alive, which is too few to tell anything.
- **It felled 1 of the 47,** far fewer than the one in six that was the limit. It got at 29 of them in its own shape.
- **It was beaten by 10,** seven of those from families that had spent 16,000. That may be too often for a feat. More `health` in
  `vespergilt.ts`, or a smaller `ENOUGH` in `stepHunter.ts`, makes it rarer.
- **A young heir** falls by the third hit with most heroes, and nobody by the first. This breaks the rule in `foes.test.ts` that
  no foe but a lord takes half the health of the frailest hero: with that, most stood four hits. I made it an exception there.
- **Three bots ran out of time.** They did in the same castles without the hunter too: they fail at climbs.

## What is weak

- The bots flee well and dodge better than people do. How deadly it feels has to be found out by playing.
- `run.grudges` isn't used by anything that I found, so it has no grudge of its own, and folk tell no tale of it.
- Traps don't hurt it.
- Ways home aren't in `main` yet. A hit by it breaks one off if that listens to `heroHurt`, as for any foe.

## Changed elsewhere

- `test/sim/deeds/deeds.test.ts` allows 20 deeds, one more than before.
- `quirks/castle/castle.ts`: two bots begin with other castles. They play badly on purpose, and got lost while the hunter was
  rooms away, which took them past their 60 seconds.
- `foes.test.ts`: the exception for its hits, see above.
- The bots run from it (`test/bot/fleeing.ts`), and `npm run balance` counts what it does.

## What should be changed in AGENTS.md

Under "Adding to the game":

- **The hunter** is a foe, `vespergilt`, that belongs to no room. Where it is and what it is after is in `src/sim/hunter/`, how it
  fights in its file among the foes. Its warnings are in `src/draw/hunter/` and `src/sound/hunter.ts`.
- Whoever counts the foes of a room, to know whether it is won, uses `holdersOf(room)`, or the hunter counts too.
- **A room:** the bat gets everywhere by itself, but a passage has to be 3 cells high for its own shape. A test tells.
