# The foxglove witch's knack: a garden

She plants foxgloves, and her fireflies fly from one to the next. See `docs/shots/knack-foxglove/`: `garden.mp4` is 10 seconds of
the test bot playing her, `swap.jpg`, `hold-foe.jpg` and `catch-shot.jpg` go frame by frame.

## How to play her, in three lines

1. Tap V to throw a seed: ahead, up under a ledge, or down at your feet. It grows wherever it lands, three at a time.
2. Swing, and your fireflies fly from flower to flower and home. They sting twice as hard between two flowers: plant around your foes.
3. Hold V to change places with a flower. One that is open catches the next foe or shot that comes by.

Her blurb is now "Plants foxgloves, and sends her fireflies from one to the next. Frail."

## What there is

- **The way is hers.** The fireflies go in the order she planted, also through walls. They sting each thing once on each part of the
  way and throw it along. **Between two flowers they sting twice as hard**, and both they and the beads are larger there. They fly
  faster with the pollen of each flower, so that a long way is no long wait.
- **Without a flower they stay in the lantern**, and a swing is just the swing that was approved.
- **The cost:** while they are out, her lantern is dark and she has only a weak staff.
- **A flower is a glove:** a fist while shut, a hand while open. It opens when fireflies come to it that have stung, when a foe falls, when
  she dashes through it, or when a seed lands on it. Open, it holds a foe for a moment, or stops a shot. Not the boss, its flung bell,
  its knell or a puddle.
- **Changing places** makes her safe for a moment, and takes her fireflies along the line. Beads show their way, and petals close around the
  flower she is about to take.
- **A plunge on a flower** throws her up high and sends the fireflies. With jump held she floats on her staff.
- **It works with every found weapon.** The first flower of three hangs its head: it is the one that the next seed replaces.

## Balance

**Without V she is the witch that was approved.** `own.test.ts` is as on main. One script fought nine common foes with this branch and
with main: each falls in the same step. (With V, the old witch threw fireflies that found their foe by themselves. Those are gone.)

The bot of `test/bot/` knows no knacks, so I laid simple gardeners over it, which aren't in the repository. 40 runs each, "decent"
player, on the newest main:

|                                   | upgrades for 600: gets to the boss | for 6000: beats the boss |
| --------------------------------- | ---------------------------------- | ------------------------ |
| witch, never pressing V           | 28%                                | 60%                      |
| witch, planting near foes         | 62%                                | 80%                      |
| witch, also changing places       | 50%                                | 78%                      |
| witch, only planting around a foe | not measured                       | 80%                      |
| bellguard, without his knack      | not measured                       | 78%                      |

With 40 runs, about 15 points either way are chance. Planting now pays clearly, most of all early on. Her health stays at 95, as she is
still the weakest without a garden. The other heroes have to be weighed again with their knacks.

## What each should sound like (plain sounds for now)

| `what`                | sound                                                                         |
| --------------------- | ----------------------------------------------------------------------------- |
| `throw`, `root`       | a light flick; a small wet pop, and leaves unfolding                          |
| `open`                | a soft glass chord upward, like a hand spreading                              |
| `catch`, `snap`       | leather glove shutting on something heavy; the same, short and dry, on a shot |
| `let go`, `wither`    | a tired creak; dry petals                                                     |
| `send`, `home`, `met` | a hum that leaves; one that settles; a bright chime when a swing catches them |
| `leave`, `swap`       | breath drawn in; petals bursting open                                         |
| `spring`              | a stalk like a plucked string                                                 |

## What is weak

- Three flowers and two ways of beads are much to read in a room full of platforms.
- With a found weapon there is no lantern to go dark: only the gauge tells whether the fireflies are home.
- V held means changing places, so a seed only leaves her hand when the key is let go. With no flower yet it leaves at once.
- A foe that is let go may attack at once, though with its usual warning.

## For a person to judge

1. Do you see that it pays to have a foe between two flowers, and is it fun to get it there?
2. Is a tap against holding V clear in the heat of a fight?
3. Is it fun to catch the fireflies with the next swing?
4. Do the open flowers do too much by themselves?

## Changed outside the job

- The frame for knacks is merged from claude/knack-bellguard, as it was in its first two commits.
- `strike.ts`, `hits.ts`, `hurt.ts`, `thrown.ts`: hits say of which kind they are, so that knacks and weapons go together. `hitProp` and `burst`
  are exported. `src/draw/hero.ts` keeps a knack as the weapon changes. knack-bellguard may merge the same places in another way.
- `figure.ts`: a weapon can have a cover, for the dark lantern. `weapons/weapon.ts` takes it off. `lights.ts`: light of swarm and flowers.
- `hud/coach.ts`: tells her key once.
- Her health is 95, where it was 85. Her staff is unchanged.
- `src/sim/spell.ts` and `stats.fireflies` serve no hero any more. I left them for claude/spells.
- The browser tests pass here with the Chromium that was installed: the Playwright of the project wanted another one.
