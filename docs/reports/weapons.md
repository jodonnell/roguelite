# Weapons that are found

![A ladle in a treasure room](../shots/weapons/found.jpg)

A clip of all six, each fought with by a bot: [weapons.mp4](../shots/weapons/weapons.mp4).

Each hero sets out with its own weapon, which feels as it did: `test/sim/weapons/own.test.ts` holds times, reach, damage and
freezes fast. Six others stand in the castle: one in a treasure room of every castle, a second one in every other castle, one in
the room before the boss, and now and then (1 in 5) one after a room is won. **Up takes it**, and the old one stays there, so one
can change one's mind. It lasts for the run, and none is offered twice. Up is on the page of a pause with the other keys.

## The six

![Each of them in six pictures](../shots/weapons/fights.jpg)

| weapon                                    | how it fights                                                                      | its weakness                                     | why take it                          |
| ----------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------ |
| **Weathercock**, a rooster on a long pole | The beak hits hard, and is ready again at once. The pole only shoves. Up: overhead | Weak from near, and thin: it goes straight       | Nothing gets near                    |
| **Bell Clapper**                          | Hold it back, up to 50 steps. A full blow is worth three, and tolls on both sides  | Slow, and one waits next to what is about to hit | Fells most things in one blow        |
| **Angry Woodpecker**                      | Hold, and it pecks. It gets angrier with each peck that hits                       | Very short. One hit taken, and it is calm again  | Much damage for whoever dares        |
| **Springy Steeple**                       | Attack springs up, attack in the air comes down. Each bounce hits harder           | Weak on the ground, bad at what flies            | One is hardly ever down              |
| **Homesick Pretzel**                      | Flies out and comes home, harder. Attack again calls it. Up throws high            | Empty hands while it is gone                     | Two hits from afar                   |
| **Soup Ladle**                            | Catches a shot, or fills with four hits. Then it serves soup that splashes         | Weak until it is full. Can't catch waves, bells  | Turns those who throw against others |

The odd ones are the woodpecker, the pretzel and the ladle.

## Whose stats are whose

- **The hero** has the body: health, weight, speed, jumps, dashes, fireflies, gold. And a `hand` of three factors: how strongly,
  how fast and how far it swings whatever it finds.
- **The weapon** says all about the blow: damage, push, cuts, plunge, bounce, reach, wind-up, recovery and its special ways.
- Then come upgrades and the quirk, as always, on top of whatever is held.

| hand     | bellguard | foxglove | grandmother | magpie | miller |
| -------- | --------- | -------- | ----------- | ------ | ------ |
| strength | 1         | 0.8      | 0.95        | 0.65   | 1.65   |
| time     | 1         | 0.85     | 1           | 0.6    | 1.45   |
| arm      | 1         | 1        | 1.2         | 1      | 1.05   |

## The least fun one

It was the **weathercock**: stand off, poke, wait, and be helpless when something flies. Now a hit with the beak makes it ready
at once, the pole shoves foes out to where the beak gets them, and Up pecks overhead. Among the common foes the bot is now about as
fast with it as with the others. It is still the calmest of the six. Next in line is the ladle, which is only a weak sword until it is full.

## What a bot met

Seconds and health lost over the ten common foes, one after the other, five times each, without upgrades. It plays plainly and
never learns, so only large differences mean something.

| bellguard with | seconds | health lost | worst against    |
| -------------- | ------- | ----------- | ---------------- |
| his sword      | 42      | 141         | buttress         |
| weathercock    | 53      | 108         | moonbob, 29 s    |
| clapper        | 54      | 321         | puddlewick, 21 s |
| woodpecker     | 62      | 123         | buttress, 30 s   |
| steeple        | 64      | 206         | moonbob, 39 s    |
| pretzel        | 31      | 22          |                  |
| ladle          | 52      | 151         | buttress, 20 s   |

- **The pretzel may be too good** against common foes: hardly anything gets to the hero.
- With the other heroes it is much the same, with two failures: the grandmother was cornered by the biter with the pretzel, and
  the magpie never got the moonbob with it.
- **The boss** is new since the merge, and this bot can't read it: it swings into the shut bell. In a minute it won only with the
  steeple. With five minutes and endless health, the clapper and the woodpecker won too, and the sword and the weathercock now and
  then. It never won with the pretzel or the ladle, though they do hurt the boss. **So nobody knows yet how fair that fight is with
  them.** A person must try it.
- The steeple had been far too good there: it bounced over the ring that shakes heroes off, and lost 22 health in 30 s. It now bounces
  as high as others do, which made it 38 s and 86. It is still the quickest way to win.

## Where a hero's own mechanic can take part

For the five sessions that give each hero its knack. No weapon uses V.

- **A swing:** `strike` in `src/sim/strike.ts`. `isFirstCut` is the one step in which a swing begins to hit; soup and throws start there.
  `swingBox` is where it hits. How long it was held back is `hero.charge`, how angry it is `hero.streak`.
- **What a hit takes:** `swingDamage`, in the same file, multiplies all that counts. A factor of the hero goes there. It is for
  swings only: `plunge` and `stepThrown` have their own sum, and `angerOf` is in swings and plunges.
- **Any hit** with the weapon, swung, plunged or thrown, goes through `hitIn` in `src/sim/hits.ts`, which knows what was met. This is the best
  place for "with every hit". Fireflies and soup don't come by there: they go straight to `hurtFoe` in `hurt.ts`, as all harm does.
- **A plunge:** `plunge` for the hit, `bounce` in `hero.ts` for the way up, `slam` for the landing. With the steeple nearly every hit is a
  plunge, so what counts plunges counts much more there.
- **A throw:** `throwWeapon`, `callBack` and `stepThrown` in `src/sim/thrown.ts`. While `hero.thrown` is set the hands are empty: there is no swing. It
  can hit each foe twice, once on each way.
- **Mind the woodpecker:** it hits many times a second. Count its hits by damage or with a rest, not one by one. `stats.repeats` tells.
- A hero's number that a found weapon must not change belongs to the body, not to the weapon: see `statsOf` in `heirs.ts`. And
  `takeWeapon` in `stands.ts` clears what belongs to the old weapon.

## Changed outside the job

- `strike.ts`: hitting a box moved to `hits.ts`. `hurtFoe` takes how hard it pushes.
- `src/draw/foes.ts` and `foes/figure.ts`: many small hits light a foe up only briefly. It stayed white under the woodpecker.
- `src/draw/shots.ts`, `effects.ts`, `view.ts`: the soup, what weapons do, and the weapons that stand in a room.
- `src/draw/pages/keys.ts` and `pause.ts`: the key that takes a weapon.
- `src/sound/play.ts`: plain sounds for the new events, for claude/sound to replace.
- `AGENTS.md`: how to add a weapon.

## For a person to judge

1. Is each of them a new way to fight, or does one feel like a sword with a trick?
2. Does the wait with the clapper feel strong, or only slow? And with the miller, who takes longest?
3. Is the pretzel too safe, and the steeple too good against the boss?
4. The boss with the pretzel and with the ladle: can it be done, and is it fun?
5. Does the miller feel heavy and the magpie quick with whatever they hold?
6. Is one weapon or two in a castle, besides the one before the boss, often enough?
