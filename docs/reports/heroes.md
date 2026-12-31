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

It has its big collar of white-tipped feathers again, which ruffle in the air. It holds its head at a tilt and jerks it like a
bird, hops as it runs, and spreads its knives like wings in a fall. The near hand makes the first cut of a
swing and the far hand the second, each with a trail of its own.

## The grandmother

![The grandmother](../shots/heroes/grandmother.jpg)

In order: as the miller.

Her needles go crossed through her bun, with a bit of yarn. She keeps her back straight and a hand on it, and takes small steps.
She holds on to her hair in a fall. Her lunge is long, and the rapier gets as far as the rules say (240).

## Small life

![Bored, proud, tired, and a glance at a foe](../shots/heroes/life.jpg)

- **Bored**, after 5 s of standing still and then every 8 s: the bellguard pushes his bell up to get some air, and it drops back
  and rings. The witch waves at her fireflies. The miller leans on his stone and taps a foot. The magpie hops twice and looks at
  itself in its knife. The grandmother tries her rapier in the air.
- **Proud**, for a moment after the last foe of a room, if they stand still. Each has a pose of its own.
- **Tired**, with 30 % of their health or less: heavy lids, a hanging head, and hard breathing.
- **A glance**, with eyes and head, at the nearest foe that winds up.
- **Gold**: the magpie looks at a coin that is near, and its eye shines.

The poses are shown only while a hero stands with nothing to do, and any action takes over in the step it starts.

## Weapons and the ground

- A weapon never bends or squashes with the body. What a plunge drives into the ground is hidden there.
- The weapons of the fallen lie on the ground.
- Without WebGL there are no capes, as Pixi can't draw them then. A cape used to blank the whole picture.

## The ten weakest moves

I went through every move step by step, and through a clip of all five at full speed: `docs/shots/heroes/moves.mp4`. The jumps
between two steps I also measured. These were the worst, and all are changed:

1. The miller's arms were never seen, so his stone swung by itself. The near arm is now in front of the beard.
2. His walk hardly moved. He now wades from side to side.
3. The grandmother's rapier was hidden behind her hair as she ran. She now holds it up in front.
4. The bellguard's sword was hidden behind the bell in a jump. It now trails behind him.
5. The dead fell like planks, and their hats dipped into the floor. They now bounce once and lie on it.
6. Wind-ups came to a stop halfway. They now go on creeping back until the blow.
7. Swings ended dead. They now follow through.
8. Landing, starting and stopping had no weight. Knees bend, and bodies lean.
9. Arms flipped over when a hand went past the shoulder. They now hang down as it passes.
10. The change into a run or back to standing did nearly half its way in one step. It now gets going first. A dash was one stiff
    pose, and now goes on for as long as it lasts.

## What is tested

- `test/draw/heroes.test.ts` follows all five through three swings, standing and running, with their own times and moves. At the
  end of a wind-up every blade points back. In every step in which it can hit, the blade that cuts points ahead. For the magpie
  that is the far knife in the second cut.
- In the first step of every cut, the one that freezes, the tip is at 0.9 to 1.2 times the reach.
- The trail gets about as far as each hero's reach: between 0.85 and 1.3 times, with the glow around it.
- A bored, proud or tired hero strikes as it always does: the same move in the same step, and the weapon in nearly the same place.
- The weapons of the fallen are on the ground.

The first step of a wind-up still shows the blade on its way back from where it stood. The magpie winds up for 2 steps only, so
its warning is short. That comes from the rules.

## Painting ahead of time

On a page, painting may now take 9 ms of a frame instead of 4. In a run it is still 4. In the cloud, with drawing on the graphics
card left out, everything is painted 1.2 to 1.3 s after the first frame, and the longest frame of painting took 12 ms. Before the
polish it was 0.8 to 0.9 s and 10 to 11 ms. I couldn't measure it on a Mac.

## What is weak

- Some arms still turn far in one step at the start of a plunge, and at the first step of a fall or a landing. I saw it in the
  numbers, and hardly in the clip.
- In the magpie's first wind-up, most of the near knife is behind its hood.
- The spots on the witch's hat and the miller's apron come out greyer than in `family.jpg`, as the painter darkens pale glass.
- The magpie's second knife covers part of its trail in the first cut.
- The square bits of `effects.ts` still fly in a dash. Another session takes that over.
- The clip was made step by step, and I looked at its frames. I haven't seen it run on a real screen: how it feels is yours to
  judge.

## Changed outside the four files

- `figure.ts` and `moves.ts` let a hero have its own `moves`, a loose hat, and a second weapon in the far hand. `limbs.ts` and
  `faces.ts` hold what several heroes share. `pose.ts` turns two weapons instead of one.
- `glass/part.ts` and `view.ts` have the longer time for painting on a page.
- `placeholder.ts` is gone, with what only it used in `look.ts` and `hero.ts`.
- `heroes/index.ts` takes glass heroes only.
- `docs/reports/bellguard.md` no longer says what was true only before this.
