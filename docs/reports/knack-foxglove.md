# The foxglove witch's knack: a garden

She plants foxgloves, and her fireflies fly from one to the next. See `docs/shots/knack-foxglove/`: `garden.mp4` is 11 seconds of
the test bot playing her, `swap.jpg`, `hold-foe.jpg` and `catch-shot.jpg` go frame by frame.

## How to play her, in three lines

1. Tap V to throw a seed: ahead, up under a ledge, or down at your feet. It grows wherever it lands, three at a time.
2. Swing, and your fireflies fly from flower to flower and home, through all that is between. Swing as they come home, and they go again.
3. Hold V to change places with a flower. One that is open catches the next foe or shot that comes by.

Her blurb is now "Plants foxgloves, and sends her fireflies from one to the next. Frail."

## What there is

- **The way is hers.** The fireflies go in the order she planted, also through walls. They sting each thing once on each part of the
  way and throw it along. With the pollen of each flower they sting harder and fly faster. Without a flower they only go a little way.
- **The cost:** while they are out, her lantern is dark and she has only a weak staff.
- **A flower is a glove:** a fist while shut, a hand while open. It opens when fireflies come to it that have stung, when a foe falls, when
  she dashes through it, or when a seed lands on it. Open, it holds a foe for a moment, or stops a shot. Not the boss, its flung bell,
  its knell or a puddle.
- **Changing places** makes her safe for a moment, and takes her fireflies along the line. Beads show their way, and petals close around the
  flower she is about to take.
- **A plunge on a flower** throws her up high and sends the fireflies. With jump held she floats on her staff.
- **It works with every found weapon.** The first flower of three hangs its head: it is the one that the next seed replaces.

## Balance

The bot of `test/bot/` knows no knacks, so I laid a simple gardener over it, which isn't in the repository. 40 runs each, "decent" player:

|                                     | upgrades for 600: gets to the boss | for 6000: beats the boss |
| ----------------------------------- | ---------------------------------- | ------------------------ |
| witch, planting                     | 52%                                | 40%                      |
| witch, planting and changing places | 45%                                | 38%                      |
| witch, never pressing V             | 50%                                | not measured             |
| bellguard, without his knack        | not measured                       | 32%                      |
| magpie, without its knack           | 57%                                | not measured             |

With 40 runs, about 15 points either way are chance. So she is in line with the others, but **the bot does no better by planting than by
only swinging**. It throws at whatever is nearest and doesn't plan a way. Whether a good garden pays for a person has to be played.
The other heroes have to be weighed again with their knacks.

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

1. Does planting feel worth it, or do you only swing?
2. Is a tap against holding V clear in the heat of a fight?
3. Is it fun to catch the fireflies with the next swing?
4. Do the open flowers do too much by themselves?

## Changed outside the job

- The frame for knacks is merged from claude/knack-bellguard, as it was in its first two commits.
- `strike.ts`, `hits.ts`, `hurt.ts`, `thrown.ts`: hits say of which kind they are, so that knacks and weapons go together. `hitProp` and `burst`
  are exported. `src/draw/hero.ts` keeps a knack as the weapon changes. knack-bellguard may merge the same places in another way.
- `figure.ts`: a weapon can have a cover, for the dark lantern. `weapons/weapon.ts` takes it off. `lights.ts`: light of swarm and flowers.
- `hud/coach.ts`: tells her key once.
- `own.test.ts` holds fast how each hero's own weapon feels. **I changed the witch's row on purpose:** the staff takes 6 where it took 7,
  and her fireflies come after it. Her health is 95, where it was 85.
- `src/sim/spell.ts` and `stats.fireflies` serve no hero any more. I left them for claude/spells.
- The browser tests pass here with the Chromium that was installed: the Playwright of the project wanted another one.
