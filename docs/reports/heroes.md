# The five heroes in glass

![All five, and their silhouettes](../shots/heroes/family.jpg)
![The page where an heir is picked](../shots/heroes/heirs.jpg)

Each is a `HeroGlass` in a file of its own in `src/draw/heroes/`, with its own body, anatomy and `moves`. What it doesn't say, it
does like the bellguard. The rules in `src/sim/` are as they were.

## The foxglove witch

![The foxglove witch](../shots/heroes/foxglove.jpg)

In order: idle, run, jump, fall, wind-up, down swing, wind-up, up swing, plunge, dash, spell, dead.

She is light. She skips more than she runs, hangs from her staff as she falls, and rides on it in a dash. For a spell she holds
the lantern up.

## The miller

![The miller](../shots/heroes/miller.jpg)

In order: as above, but hurt instead of the spell.

He is slow and heavy. He wades with the millstone on his shoulder, drags it after him in a jump, and leans far back to heave it.

## The magpie thief

![The magpie thief](../shots/heroes/magpie.jpg)

In order: idle, run, jump, fall, wind-up, first cut, second cut, the same three from below, dash, hurt.

It crouches, runs low with its arms behind it, and spreads its knives like wings in a fall. The near hand makes the first cut of a
swing and the far hand the second, each with a trail of its own.

## The grandmother

![The grandmother](../shots/heroes/grandmother.jpg)

In order: as the miller.

She keeps her back straight and a hand on it, and takes small steps. She holds on to her hair in a fall. Her lunge is long, and the
rapier gets as far as the rules say (240).

## What is tested

- `test/draw/heroes.test.ts` follows all five through three swings, standing and running, with their own times and moves. At the end
  of a wind-up every blade points back. In every step in which it can hit, the blade that cuts points ahead. For the magpie that is
  the far knife in the second cut.
- The trail gets about as far as each hero's reach: between 0.85 and 1.3 times, with the glow around it.

The first step of a wind-up still shows the blade on its way back from where it stood. The magpie winds up for 2 steps only, so
its warning is short. That comes from the rules.

## Painting ahead of time

On a page, painting may now take 9 ms of a frame instead of 4. In a run it is still 4. In the cloud, with drawing on the graphics
card left out, all five are painted 0.8 to 0.9 s after the first frame, and the longest frame of painting took 10 to 11 ms. The
first frame of the game takes about 65 ms, as it did before. I couldn't measure it on a Mac.

## What is weak

- The miller's near arm is behind his beard and apron in most moves, so the stone seems to swing by itself at times.
- When she runs or jumps, most of the grandmother's rapier is behind her hair, and only its tip shows.
- The spots on the witch's hat and the miller's apron come out greyer than in `family.jpg`, as the painter darkens pale glass.
- The magpie's second knife covers part of its trail in the first cut.
- The square bits of `effects.ts` still fly in a dash. Another session takes that over.
- I looked at the moves in still pictures, not on a real screen at full speed: how they feel is yours to judge.

## Changed outside the four files

- `figure.ts` and `moves.ts` let a hero have its own `moves`, a loose hat, and a second weapon in the far hand. `limbs.ts` and
  `faces.ts` hold what several heroes share. `pose.ts` turns two weapons instead of one.
- `glass/part.ts` and `view.ts` have the longer time for painting on a page.
- `placeholder.ts` is gone, with what only it used in `look.ts` and `hero.ts`.
- `heroes/index.ts` takes glass heroes only.
- `docs/reports/bellguard.md` no longer says what was true only before this.
