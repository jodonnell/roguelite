# The grandmother's yarn

Pictures and a clip are in `docs/shots/knack-grandmother/`.

## How to play her, in three lines

1. Each lunge sews a foe onto your thread, and all on it share each blow. V throws a needle that sews from afar.
2. V again tugs: foes fly together, a single one flies to you, and you fly to walls, platforms and whatever is heavy.
3. Lunge just as a foe strikes, and you go right through it. A hit tears the thread: run over the balls to wind them up.

Her blurb is now: "She sews foes together on one long thread. Then she tugs."

## What there is

She has four balls of yarn, shown behind her and at the health bar. Each foe or needle on the thread takes one.

- **Needle** (V with nothing on the thread, or with up, or with down in the air): it helps to aim a little, pricks for less than half
  a lunge, and sticks in walls and platforms. If it meets nothing, it comes back and costs nothing.
- **Tug** (V): the thread goes tight first, which is seen for a tenth of a second.
  - Two or more foes fly together, hurt each other and lie there dazed. They meet at a needle in a wall if there is one, or at
    a heavy foe, which then takes a blow from each. The yarn is left lying there: that is the price.
  - One light foe is fetched, dazed, with its yarn.
  - With only a wall or a heavy foe on the thread, she flies there. She has her jumps and dashes back when she arrives, and may
    let go on the way with jump, attack or dash.
- **The thread by itself:** a foe that strikes further than its thread is long trips, and so does one that runs across it.
  Both tear it.
- **A second lunge** at a foe that is sewn already sews it to the wall behind it, if that is near.
- **A plunge** pulls all fliers on the thread down to what is under them.
- **Riposte:** a lunge that hits a foe in the middle of its strike goes through guards and through the foe. It hits harder, nothing hurts
  her meanwhile, and all yarn that lies about comes home.
- **Winding up:** she walks over the balls, or dashes past them. With none left, V calls them. After four and a half seconds they
  come by themselves.

- **With a weapon that she has found:** whatever it hits is sewn on, also from above (the steeple) and by one that was thrown (the
  pretzel). The needle and the tug hit as hard as with her own rapier, so a light weapon doesn't weaken them. A thrown
  weapon makes no riposte, as she isn't there.

Her swing looks different now: three thrusts, level, high and low, and no cuts. What it hits is as before. A weapon that she finds keeps its own swings. Her running, jumping and
dashing are untouched.

## What I chose

- The yarn is **orchid and cream**. It was red in her hair and on her shoes, but red means danger, so those changed too.
- "Heavy" begins where blows no longer stop a foe. So the boss is never pulled, and she flies to it instead.
- Foes with a guard can be sewn by the needle, but a tug doesn't get through the guard. A riposte does.
- The thread is drawn to her hand from whichever end is nearer. By the rules, she always flies to what was sewn last.

## Balance

The bot of `npm run balance` can't use her yarn. This was measured before there were weapons to find. 20 runs each, with 600 gold spent:

| hero                            | at the boss | rooms cleared | boss left |
| ------------------------------- | ----------- | ------------- | --------- |
| bellguard                       | 85%         | 8.2           | 60%       |
| foxglove                        | 85%         | 7.3           | 71%       |
| grandmother, without V          | 85%         | 8.0           | 73%       |
| grandmother, V pressed crudely  | 70%         | 7.5           | 76%       |
| magpie                          | 70%         | 8.3           | 79%       |
| miller                          | 100%        | 8.8           | 45%       |

So she is as strong as the others without her knack, and pressing V without thought gains nothing. In the fourth row I had the bot throw
and tug by a simple rule, which isn't in the repository. **What the yarn is worth in good hands isn't measured.** With 20 runs,
differences of ten or fifteen percent mean little.

## What is weak

- Nothing in the game tells of V yet. The hints at the top know only fireflies, which are still on the same key: with that upgrade V does
  both until `claude/spells` moves them.
- As she throws, her empty arm is hardly seen, as it is on her far side.
- When three foes meet in one place, their numbers lie over each other.
- A small pink foe (the puddlewick) with pink yarn around it is harder to read than the others.
- After a tug the foes lie on one heap, and one lunge gets them all. That is the point, but it may be too good.

## What a person should judge

- Whether the riposte is too easy or too hard to hit. It works for as long as the foe strikes, and has no window of its own.
- Whether four balls are right. It is one constant, `MOST_BALLS`, and could be an upgrade.
- Whether V as "throw" and "tug" on one key is clear, or whether one throws when one meant to tug.
- Whether flying to the boss and being safe on the way is too safe.

## Sounds

All have a plain sound now, by their force. For `claude/sound`, each `what` of her "knack" events:

| what      | how it should sound                                                           |
| --------- | ----------------------------------------------------------------------------- |
| `throw`   | a thin whistle that goes up, with yarn running off a ball                     |
| `sew`     | a small pop through cloth, a step higher for each foe on the thread           |
| `tug`     | a string that is stretched, up to a creak. It is the warning before the flight |
| `meet`    | a soft heavy thump with a crash of glass on it. Her loudest                   |
| `arrive`  | a quick zip that stops, and two shoes                                         |
| `trip`    | a low string that is plucked, then a tumble                                   |
| `snap`    | a string that breaks                                                          |
| `riposte` | one clear high ring of steel                                                  |
| `call`    | two clicks of the needles                                                     |
| `wind`    | a short purr, higher the more balls she has                                   |

## Outside my job

- `test/sim/heroes.test.ts`: the test of what hits from afar allows for the prick of her needle.
- `test/draw/heroes.test.ts`: a wind-up may also draw the tip back toward the hero, as a thrust does.
- The frame of all knacks comes from `claude/knack-bellguard`. I merged main with its weapons into it, and changed three things that the
  other knacks will meet:
  - `hitIn` tells what a blow is struck with, and there is a new kind, "throw", for a weapon on its way without the hero.
  - A hero that takes another weapon gets a new figure, but keeps its knack and what is drawn of it (`src/draw/hero.ts`).
  - The gauge stands under the health bar, which has become smaller (`GAUGE_PLACE`).
- There is an empty branch `claude/grandmother-hero-mechanics-5k50k9`, which I didn't use.
