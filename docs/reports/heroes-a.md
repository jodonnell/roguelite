# Heroes A: the war horse and the moat angler

Two new heirs, each with a knack on the spell key. Pictures and a clip (`moves.mp4`) are in `docs/shots/heroes-a/`.

## War Horse

Its knight ran away, so it took up the lance. It still wears his helmet, which is far too small, and an empty saddle.

- **Knack, the gallop:** after a short run-up the lance comes down, and rides down whatever is ahead without a button. Two foes in
  a row are full tilt: golden light, faster still, and no guard or ward stops it. Each foe on the lance gives a horseshoe back.
- **V costs a horseshoe,** of which there are three. From standing it rears and is off at once. At a gallop it wheels round at full
  speed. A blow with the lance out of a gallop has all of the gallop in it.
- **Strength:** foes in a row, and much health. **Weakness:** slow blows, and small rooms. Walls and guards throw it back.
- **Idle:** it scrapes the floor with a hoof and looks round for its rider.

## Moat Angler

Somebody small under an upturned boat, with an oar.

- **Knack, the hook (V):** it flies farther than any blow, slanting up with up held, and down with down held in the air. What it
  catches sits on the boat. Attack or V throws it, and it bowls over whatever is there and leaves all of them dazed. With down held
  it is slammed down close by.
- **What is too heavy or on its guard** stays, and the angler goes over it on the line, out of reach, and lands behind it. A plunge
  from up there works. So the hook is of use against a buttress, a moonbob and the boss too.
- **Risk:** a foe on the boat gets loose after three seconds, and falls off when the angler is hurt. Then the hook rests, and blows
  that land make that shorter.
- **Strength:** picks who is out of a fight. **Weakness:** little health, and no blows while a foe is on the boat.
- **Idle:** rows in the air, and shows how big the one was that got away.

## With the weapons that are found

Both take all six, and keep their knacks with them: the horse rides foes down with a ladle just as well. The horse is strong and
slow with them (1.1, 1.2, arm 1.1), the angler light and quick (0.9, 0.9, arm 1). Nobody has yet played these pairs for long.

## What was measured

Before the found weapons were merged in: bots that also press V, 14 runs each, in an unsaved copy of `test/bot`. At the boss with 0, 600 and 1800 gold spent:

| hero      | 0   | 600 | 1800 |
| --------- | --- | --- | ---- |
| bellguard | 29% | 93% | 100% |
| magpie    | 36% | 79% | 100% |
| war horse | 57% | 86% | 100% |
| angler    | 36% | 50% | 93%  |

The angler was much weaker at first (7%), so it got more health and damage. The bot uses the hook badly: without V, it gets to
43%, 71% and 100%. A person has to say how strong the hook really is.

## What is weak

- Nothing in the game tells a player to press V. The hints at the start (`src/draw/hud/coach.ts`) belong to another job.
- The gauge is where the frame of the knacks puts it. Since the health bar got smaller, that is over a lamp in some rooms.
- The rope over a foe on the boat looks a little like the handle of a basket.
- In low halls a tall foe on the boat gets stuck at ceilings, and is lost if the angler walks on.
- The horse shows its worth in long halls. In towers it has little but its blows.
- Both are drawn in the old style, and will be redrawn.

## To judge

- Does the gallop feel like the player's doing, though it needs no button? Is a wall too hard on it?
- Is three seconds on the boat the right time? Does a throw go where you expect?
- Is it clear that the angler, and not the foe, flies if a foe is too heavy?

## What each thing sounds like now, and should

All have a first sound in `src/sound/knacks/`, which I could not listen to. When hurt, both have the plain cry.

| `what`                    | It should sound like                              |
| ------------------------- | ------------------------------------------------- |
| `gallop`                  | hooves on stone, in threes                        |
| `ride`, `fullTilt`        | a lance that rings; the second with a proud neigh |
| `rear`, `wheel`           | a neigh; hooves that skid                         |
| `stumble`, `noShoe`       | a startled neigh and clatter; one dull hoof       |
| `cast`, `catch`           | a line that runs out and clicks; a plucked rope   |
| `throw`, `crash`          | a heave; a splash and a thud                      |
| `vault`, `slip`, `notYet` | a rope drawn tight; a snap; a small wooden knock  |
| hurt: horse, angler       | a snort; a hollow knock on a boat                 |

## Outside the job

- `src/sim/loot.ts`: **a cake no longer sticks in the shelf over its jar.** Main has this bug. Its soak test met it once the new
  heroes had changed who plays which seed.
- `src/sim/hits.ts`: a blow says of what kind it is, for the knacks. This came with merging the knacks and the found weapons, which
  both had changed `hero.ts`, `hurt.ts`, `strike.ts`, `run.ts` and `src/draw/hero.ts`. Look at that merge if both land apart.
- `test/sim/weapons/own.test.ts` goes over the five approved heroes only, and not over all there are.
- `src/sim/hits.ts`: `hitProp` is exported, as the lance and the hook break jars.
- `test/sim/heroes.test.ts`: a new test holds the blows of the first five heroes fast. The one that says who reaches far with the
  spell key leaves these two out, as their knacks do.
- The frame of the knacks from `claude/knack-bellguard` is merged in, up to "Put the knacks together only when one is needed".
- `scripts/balance.mjs` still names the first five heroes only.
