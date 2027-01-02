# Omnibus, as the star of a film

Strips: [before](../shots/anim-omnibus/before.jpg) and [now](../shots/anim-omnibus/now.jpg). `npm run film omnibus`.

**What it does now**

1. Left alone, it breathes like an accordion, leafs through its pages, licks its eye, and squares its books with a hop.
2. It walks from one boot to the other, and each book comes down a little after the one below it.
3. Somebody behind it: its eyes know first, then it goes round from its top to its feet. That is still slow.
4. It notices you with a jump, and its strap bursts open.
5. It leans back onto one boot, opens as wide as it can, and its pages go up behind its eyes like the frill of a lizard.
6. It holds that, straining. Its pages rattle, and the light in its throat swells.
7. The last sign is always 12 steps before the blow: all pages clap together, and it squints and crouches.
8. It lets go: two of its books fly out on a squeeze box of paper, and its jaw leaves an arc of glass where it bites.
9. It lands on its chin with its feet in the air, dizzy, tongue out, and wheezes. That is when to hit it.
10. It hauls itself in again in three pulls, and the strap is shut.

**Numbers**

- 258 by 276, was 196 by 210, and the body that can be hit grows with it. Health, damage and gold are the same.
- The wind-up takes 78 steps (1.3 s), was 60. It bites 180 px far, was 190. It lies there for 100 steps, was 84.
- The `player` bot, 200 fights each in a flat room. Against one: hit 0.47 times a fight (was 0.71), loses 5.0 health (was
  7.7), takes 10.0 s (was 9.6). Against two: hit 1.12 times (was 2.19), 17.7 s (was 22.1). **Kinder, by about a third to a half.**
- Motion sheet, on a wider one that cuts nothing off: alive 25% (was 2%), told 34% (was 9%).
- Frame time, script alone, four of them in a room: 1.70 ms a frame, was 1.63. **That is 5 to 6% more, so just over the
  limit of 5%.** Painting was not measured on a real graphics card.
- Looked at in more than ten rounds of films, from close by and as small as on a far TV, in gray: each beat can be told apart.

**Also changed**

- `pageWell` and `countingRoom`: it stands elsewhere, as the ceiling was too low for it. It is met about 8% less often in part 4.
- Its champion: the gust is harmless while nearly still, as the larger body left no place to stand. Its glass fits.
- `comeApart.ts` (what flies off it), its sound (buckle, rattle, clap, wheeze), `film/scenes.ts` (two lines).

**Not as it should be, or not checked**

- In `cuckooStair` and `tornDays` the ceiling is 300 and 360 px high, and its raised pages reach about 370, into the stone.
- Nobody has heard the sound or played it by hand. The browser tests were not run.
- Left alone: `npm run sheets motion` cuts off the last columns of large foes.
