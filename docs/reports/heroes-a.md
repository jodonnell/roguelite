# Heroes A: the war horse and the moat angler

Two new heirs, each with a main attack, a dash and a defence of its own. In `docs/shots/heroes-a/`: `heirs.jpg` (their cards),
`ride.jpg`, `throw.jpg`, `dive.jpg` and a clip, `moves.mp4`. The pictures are from just before the last merge of main; since then
only the damage of the horse has changed.

## War Horse: all run-up

Its knight ran away, so it took up the lance. 125 health, the slowest walk of all (7.2), heavy in the air.

- **Run:** it gets faster for as long as it runs one way, and the lance comes down as it does. At a gallop it goes twice as fast and
  rides down all that is ahead, without a button. A hit only grazes it then. It slides on when it should stop.
- **Attack:** a shove at a stand, which makes room for a run-up. Out of a gallop, one blow with all of the gallop in it.
- **Dash:** wheels round at full speed. At a stand it hops back and kicks.
- **V, for a horseshoe:** rears, and is off at a gallop at once. While it gallops: full tilt, which no guard stops. Two foes in a row
  do that too. Foes on the lance and blows at a stand win horseshoes back.
- **Weak:** at a stand, in small rooms, and against guards, which throw it back.

## Moat Angler: fights with what is on its boat

Somebody small under an upturned boat. 78 health, the least of all, speed 9.8, and the boat catches the air as it falls.

- **Attack:** the oar flips a light foe onto the boat. The next press throws it at the nearest one ahead (up: a lob; down: all at
  once).
- **V:** scoops up who is near, or, held, fishes in the moat: a pike that pierces, a boot that hops, a helmet that breaks guards.
- **Dash:** dives into the floor, goes under foes and attacks, and comes up under a foe, which is on the boat then.
- **Defence:** whatever is on the boat takes a hit each in place of the angler. So: throw it, or keep it?
- **Weak:** with an empty boat, and against heavy foes, which can't be carried.

## What was measured

- Hands that press at random and can't fall, against the pair of bosses, 8 runs each, in steps: grandmother 8900, magpie 10000,
  foxglove 10200, **war horse 12400**, bellguard 12700, **angler 13100**, miller 13500.
- A bot that thinks little got both through 6 castles of 6, before the harder castle was merged. It can't fall and hits hard there:
  that only shows that no room stops them. How strong they are in good hands, nobody has measured.
- `npm run check` and the 16 browser tests pass on the merged branch.

## What is weak

- Nobody but bots has played them. I looked at their moves in single frames, and could not listen to the sounds.
- The horse should have far more health (about 160), but a test says that the miller has the most. The miller gets 200 on
  `claude/style-miller`: raise the horse after that. It can't walk any slower, as the room `cellarBend` needs 7.2.
- In towers the horse has little but its blows and its kick.
- On the boat, the boot hides much of the pike under it.
- The bots know neither the wheel, the shy nor the dive (`OWN_DASHES` in `test/bot/bot.ts`), so they play both badly.

## To judge

- Is the slide of the horse fun, or in the way? Is the run-up (22 steps of walk, then 22 to the gallop) short enough?
- Is it plain that the boat is a shield? Is three seconds or so of holding a foe right?
- Does the throw go where you expect?

## What each thing should sound like

All have a plain first sound in `src/sound/knacks/`, and a cry in `src/sound/heroes/`.

| `what`                    | It should sound like                                  |
| ------------------------- | ----------------------------------------------------- |
| `gallop`                  | hooves on stone, in threes                            |
| `ride`, `fullTilt`        | a lance that rings; the second with a proud neigh     |
| `rear`, `wheel`, `skid`   | a neigh; hooves that turn; hooves that scrape         |
| `shy`, `stumble`          | a snort and a kick; a startled neigh and clatter      |
| `shoe`, `noShoe`          | a small clink of iron; one dull hoof                  |
| `scoop`, `cast`, `bite`   | a wooden plop; a line that runs out; a tug and a drip |
| `throw`, `hop`, `crash`   | a heave; a rubber boot; a splash and a thud           |
| `shield`, `slip`, `full`  | a knock on a hull; a squeak; a full, dull knock       |
| `drop`, `dive`, `surface` | a whistle; a gulp of water; a burst of it             |

## Outside the job

- **Merged in:** `claude/styles`, which wasn't in main yet, and main. They clashed in `testRooms.ts`, `test/bot/ways.ts`, `bot.ts`,
  `hurt.ts` and `coach.ts`: `test/sim/rooms/tries.ts` takes the stats of a hero now. Look at that merge (`e99b4766`) with care.
- `src/draw/heroes/knacks/look.ts`, `src/draw/hero.ts`: a knack can hide the figure of its hero, for the dive.
- `src/draw/effects.ts`: no streaks behind the angler while it is under.
- `src/sim/heroes/styles/`: a dash that a knack steers, so that upgrades for dashes work for both.
- `src/sim/tales.ts`: five lines for each on the cards.
- `test/tester/watch.ts`: it knows that copies of a page have no gold in them.
- `src/sim/loot.ts`: a cake no longer sticks in the shelf over its jar.
- `test/sim/weapons/own.test.ts` and `heroes.test.ts` hold the five approved heroes, and not these two.
