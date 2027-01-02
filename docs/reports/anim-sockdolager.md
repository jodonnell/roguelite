# The Sockdolager gulps itself into a balloon, and blows
![Before](../shots/anim-sockdolager/before.jpg)
![Now](../shots/anim-sockdolager/now.jpg)
From above: it floats, winds up, blows, and is worn out. To film it: `npm run film sock-`.

## What it does now
1. **It swims** in the air like an eel. Its body is a chain of cloth rings that follow each other.
2. **Three habits:** it sniffs where the wind is from, it puffs up one cheek and swallows that, and it sags and shakes itself full again.
3. **It notices** (0.15 s): it jumps back, all stiff, with round eyes.
4. **It gulps** (0.6 s): it rears up and holds its mouth into the sky. Three lumps run down its neck, and it fills from its end on.
5. **It holds its breath:** a striped balloon with its mouth pulled shut like a purse, its eyes pressed shut and a huge cheek.
6. **The last sign**, always 0.2 s before: it is pressed together, and its eyes fly open, with a squeak.
7. **It blows:** its head shoots out of the ball with a smear of its own cloth, and a stream of air comes out of its mouth.
   It goes thin as the gale goes on, from its end to its head, so one sees how much is left.
8. **It is worn out:** it hangs from its own hoop like an empty sock, tongue out, panting, down where one can hit it.
9. **Hit while it is full**, it is thrown about head over heels by its own air, and then hangs there with dizzy eyes.
10. It is heard as it is seen: a start, three gulps, tight seams, the squeak, and a pop as it lets go.

## In numbers
Health, damage, the gale and its slates are as before.

| What                                                       | Before    | Now       |
| ---------------------------------------------------------- | --------- | --------- |
| Its body                                                   | 272 × 110 | 352 × 156 |
| Wind-up                                                    | 1.0 s     | 1.3 s     |
| `told`                                                     | 11%       | 66%       |
| `alive`                                                    | 24%       | 52%       |
| `player` bot against one: health lost, hits (160 fights)   | 3.9, 0.19 | 2.8, 0.14 |
| The same: seconds, in the middle (all were won)            | 4.4       | 3.6       |
| A frame with three in a room, without a graphics card      | 136 ms    | 141 ms    |

## To know
- What swells or hangs over its body can be hit too, and hurts nobody who touches it.
- `figure.ts` has one new word: a part with `isInside` has no edge of light, as it never leaves the outline. Its wide orange light
  is gone too. Without these two a frame took 11% longer.
- Its glass takes about twice as long to paint as before (1.1 s and not 0.5 s on this VM), as each ring has a full and an empty one.
  In the films, where it is put in by hand, a ring is flat for a moment the first time. I haven't seen whether that happens in the game.
- It has no champion, so no crown had to fit. The place of a hat on it is moved (`lucky/pose.ts`).
- Seen outside of this job, and left: in the films `roofs-sock-…` it stands behind a slope, sees nobody and never attacks.
- Nobody has played this by hand or heard its sounds, and the browser tests weren't run.
