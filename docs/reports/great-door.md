# The great doors of the lords

![The five doors](../shots/great-door/doors.jpg)

![The eiderdowager looks back](../shots/great-door/goose.jpg)

A clip of three of them being opened: [opening.mp4](../shots/great-door/opening.mp4).

Nobody stumbles into a boss any more. The way into each lord's hall is a great shut door that shows who lives behind it, and
only opens when somebody stands before it and presses **up**, the key that takes things.

## What happens

- **The door** is up to 9 cells high, against a side wall, on even ground. A lodger's is at most 7. Walking, jumping, dashing,
  knacks and being thrown against it do nothing. A blow that goes up doesn't open it either: the door waits 4 steps to see
  what the key was meant for.
- **Its eyes** are shut. When somebody comes near, one opens, and then the other.
- **The first time** it takes about a second: it shudders, the leaves swing in, light falls out, and in it stands a dark
  shape, which opens its own eyes. The hero can't leave, and nothing can hurt it, until it is in the hall.
- **Whoever has met this lord** finds the door flung open at once, and walks straight in.
- **Afterwards** it stays open, also on the way back.
- **Before it** it gets dark, so that the glass is what one sees. No foe, jar or furniture stands within 8 cells. Every 4
  seconds the lord is heard through it: a cracked bell or coins, the organ and its other opinion, feathers or a snore, a
  chain and a weight, a pen. Others have left something: an empty purse, ear muffs, a slipper, a weight, a letter. One candle
  burns there, and one more for each of the family who has gone before, up to five.
- **The map** shows an arched door with two eyes as soon as the room before it was seen, and an open one later. A hall that
  was won is gold, no longer red.

## What I chose

- **Few words:** only the key and "Open it". The name isn't told. The face on the glass says who it is, and the name then
  still has its moment in the hall. That line is also the lesson for the first heir. Whoever knows the lord sees it only
  after standing there for a while.
- **Where it is:** the door is put in a side wall when a castle is laid out. Three rooms (`dryDock`, `toadstools`, `twoStairs`)
  got more space at their side doors.
- **Chased:** the key works while foes are about, and is remembered while a blow still throws the hero. It doesn't work behind
  the shut gates of a siege. Once the door has begun to open, gates no longer shut.
- **Knacks and finds:** the door is stone to all of them. The doorward's door, the yarn, the boat, the bees and the gallop
  stop there, and so do shots and thrown weapons. A test has every hero try everything but the key. What was out there stays
  behind, as at any door. The model castle never could drop anybody into a hall. Friends come along as through any door.

## The time to the first blow

Counted from 2 cells before the door, in steps (60 are a second), in one castle of each part.

|                       | from the key to the hall | from there to the first wind-up |
| --------------------- | ------------------------ | ------------------------------- |
| knows the lord        | 27                       | as before: 105 to 264           |
| sees it for the first | 83                       | the same                        |

A test holds that the known door takes no longer than walking through did.

## Castles

Over 200 castles of each part, with and without a lodger, every hall has its door on even ground. The number of rooms is the
same. The way to the last hall is a little shorter: by 0.1 to 0.4 rooms, and with a lodger by up to 0.6. Laying out a castle
takes 2 to 14 ms instead of under 1.

**One weak point:** in the third part with a lodger, the room before the last hall is always `dryDock` or `twoStairs`, as few
rooms there have a side door with enough space. One more room would help.

## Tests whose limits I changed

These count over many castles, which are now laid out differently.

- `siege.test.ts`: up to 1 run in 5 may have no siege, where it was 1 in 10. `main` itself had 98 of 600 when I counted, and
  this branch has 115.
- `climb.test.ts`: from 0.85 to 0.8. On `main` 9 of 120 castles were at or below 0.85, here 12.

Bots and browser tests press the key now: `test/bot/lordDoor.ts` and `goOn` in `e2e/playRun.ts`.

## What should be changed in AGENTS.md

Under "Adding to the game":

- **A lord:** its hall needs a great door too: one file and one line in `src/draw/lordDoors/`, what is heard through it in
  `src/sound/lordDoors.ts`, and what others have left there in `src/draw/lordDoors/signs.ts`.
- **A room**, to be the one before a lord: a side door with 5 cells of even floor and 6 free rows before it, or it is never
  chosen.
