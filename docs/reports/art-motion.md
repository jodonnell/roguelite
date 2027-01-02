# How common foes move
The job was to give the twenty stiffest common foes a body that moves. It was stopped early, as each area's foes are now
redesigned by a job of their own (`cast-1` to `cast-5`). What is here is whole. The shared part serves new foes too.

`node scripts/sheets.mjs motion` films each of the 33 common foes in a fight: standing or walking, wind-up, strike, rest, being
hit, falling. It also measures two things: **alive**, how much of the picture changes while it stands or walks, and **told**, how
far its outline at the end of a wind-up is from how it stood.

## What every common foe does now (`figure.ts`)

- Its eyes jump to the hero now and then, and never leave the hero during a wind-up. `gazes` and `nods` do that for other parts.
- It blinks, sometimes twice, and squints when it is hit. Eyes close where they are, and no longer slide away.
- It breathes, moves its weight from foot to foot, and its body stays behind as it starts to walk.
- A wind-up leans on a little further for as long as it lasts, so it has no dead end, however long that is.

## What 21 of them got of their own

| alive, before → now | | |
| --- | --- | --- |
| circumspect 2 → 21% | tapewyrm 9 → 27% | rodomontade 22 → 34% |
| yolkel 2 → 18% | lumbago 9 → 23% | skylurk 27 → 36% |
| rubric 2 → 13% | moonbob 9 → 18% | buttress 21 → 27% |
| pewter 2 → 9% | fortywink 7 → 21% | hushpuppet 14 → 22% |
| inglecrook 4 → 12% | eavesdropper 22 → 53% | omnibus 17 → 21% |
| hatboa 5 → 12% | crumbailiff 22 → 35% | gavelkind 14 → 18% |
| slipsmith 5 → 9% | candleback 18 → 21% | sockdolager 26 → 26% |

Left is before, right is now: standing or walking, winding up, being hit and falling.
![](../shots/art-motion/stand.jpg)
![](../shots/art-motion/windup.jpg)
![](../shots/art-motion/hit.jpg)

## What to know

- **Wind-ups gained little:** "told" rose most for Fortywink, 13 → 18%, by 3 at most for the rest, and fell by 1 or 2 for a few,
  as the Biter. A drawing may reach only 24 pixels past where a foe is hit, and most were near that. **Falls** weren't redone.
- **Cost:** as many things are drawn as before (4164 for all). Moving them takes about a tenth longer: 51 instead of 46
  millionths of a second for each foe and step, in three runs each. With ten foes that is 0.05 of the 16.7 ms of a frame.
- No rule, mark, light or particle was added or changed. Bosses move as before, but their eyes close in place too.
