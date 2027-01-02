# The Hushpuppet says it with its whole hand

Strips: [before](../shots/anim-hushpuppet/before.jpg) and [now](../shots/anim-hushpuppet/now.jpg). To film it: `npm run film hushpuppet`.

**What it does now**
1. It drags itself along like a caterpillar: its sleeve bunches up and stretches, and its button swings on a thread.
2. While it waits it drums with its knuckles, listens with its finger up, or lays that on its lips: shh.
3. It turns with its hand first, then its sleeve, and its hem last.
4. It hears you, and starts: all of its fingers fly out, its eyes are wide.
5. It makes a fist, and sinks into its sleeve to half its height.
6. Up goes one finger, joint by joint, and it breathes in.
7. It bends back like a bow and holds its breath: fat cheeks, and the ink in its fingertip begins to shine.
8. The last sign, always 12 steps before it falls: it ducks, shuts its eyes tight, and cocks its finger.
9. It falls like a tree, with a smear of linen and ink, bounces once, and a few drops of ink fly up. They do no harm.
10. It lies there dazed and panting, and lifts its finger twice in vain. Then it gets up on its fingertip.

**Numbers**

| What                                                    | Before     | Now         |
| ------------------------------------------------------- | ---------- | ----------- |
| Its body                                                | 150 × 194  | 202 × 270   |
| Its finger, along the floor                             | 190 × 62   | 240 × 80    |
| Wind-up, and then the fall                              | 1.0, 0.1 s | 1.3, 0.15 s |
| `player` bot, one alone: health lost, hits (180 fights) | 3.1, 0.14  | 3.8, 0.16   |
| `player` bot, two at once: health lost, hits (180)      | 5.3, 0.22  | 4.3, 0.18   |
| `alive` and `told`, in a wider picture without light    | 24%, 43%   | 36%, 54%    |
| Five of them on an empty wall: script, whole frame      | 0.4, 28 ms | 0.8, 51 ms  |

- As hard as before, as far as the bot can tell (played before its rest grew by 4 steps). Health, damage and gold are the same.
- **`told` has not doubled.** It compares only the last picture of the wind-up, and the old one had its finger up too. The
  usual sheet, which counts the light on the floor and cuts the finger off, even says 16% (was 21%); `alive` 29% (was 21%).
- **Frame time is over the limit of 5%.** Painted without a graphics card, five of them take about 23 ms more a frame. Each
  covers 1.8 times the area, and that is most of it. I didn't measure a whole room, nor a real card.
- Looked at in 6 films and 4 motion sheets, also in gray and as small as on a far TV.
**Also changed**
- It stands 2 columns further on in `bookStairs`, where a beam was in the way of its finger, and in `moveAlong`, off the door.
- `comeApart.ts` (its hem and sleeve sink), `levels.ts` (its warning is as loud as the others). It has no champion.
- Its sound: a gasp, a creak of the fist, one long breath in, and a squeak with a small tone as the last sign.
- Nobody has played this by hand or heard its sound yet.
