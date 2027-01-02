# The Dingle, as the star of a film

Strips: [before](../shots/anim-dingle/before.jpg) and [now](../shots/anim-dingle/now.jpg), at the same scale: hovers,
winds up, drops, lies there. To film it: `npm run film dingle`.

**What it does now**

1. It hovers on wings that are far too small for it. The end of its bitten-off rope hangs over like a nightcap.
2. Now and then it forgets to flap, falls a bit and is frightened. Or it rings itself, eyes shut, because it likes that.
3. It turns round with its whole body, and its rope and its tongue come after.
4. It notices you: wide eyes, and all that is loose on it goes up.
5. It swings back, and then right over, until it stands on its head with its mouth to the sky.
6. There it teeters, fills up and hums, with its wings spread and a light in its throat.
7. The last sign is always 11 steps before the drop: wings and tongue in, a click, a scowl, and it pulls itself up high.
8. It tips over and drops straight down, mouth first, with a smear of its own gold glass.
9. It claps flat onto the floor, rings, and lies there dazed.
10. It is stuck like a cup. It tugs three times, each longer than the last, and comes off with a pop.

**Numbers**

- Its body is 62 by 68, was 38 by 42. Health, damage, gold and the speed of the drop are the same.
- The wind-up takes 68 steps (1.1 s), was 46. It lies there for 130 steps, was 120.
- Only one of a swarm winds up at a time, and the others keep out of its way. Before, they hid the one that mattered.
- What it spreads beside its body can be struck, and harms nobody.
- Motion sheet: told 67%, was 32%. Alive 64%, was 74%: it jitters less, and its habits are rarer than the sheet looks.
- The `player` bot in the 8 rooms with Dingles, 192 runs each: loses 43.7 health, was 43.5; clears 97, was 99. Equally hard.
  Alone against four, 48 fights each: loses 0.9 health, was 2.3. Kinder, also because they are easier to hit.
- **Frame time is just over the limit of 5%.** Four in a room, painted without a graphics card: 107 ms, was 101 (+5.5%, with
  about 2% of noise). Fewer glows and a smaller bell gained nothing measurable. Not measured on a real card.
- Looked at in about ten rounds: close up, in films of its room next to the hero, and small and in gray.

**Also changed:** its champion's size and `fits`, so that she stays about as large as she was, its loudness in `levels.ts`,
and its clips in `film/scenes.ts`.

**Seen outside of this job, and left**

- Its champion, Madam Carillon, still turns red when she winds up: her own glass doesn't say `tells`.
- The dashed gold ring when it lands is the shared "chime" effect.
- The motion sheet lays out strips of 8 pictures, but its page cuts off the last two.
