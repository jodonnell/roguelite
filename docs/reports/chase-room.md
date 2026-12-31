# The Run-On Sentence: a room that one has to run through

![The ink, close behind](../shots/chase-room/chased.jpg)
![Before the chest](../shots/chase-room/high-way.jpg)
![Outrun](../shots/chase-room/outrun.jpg)

A clip of it: [chase.mp4](../shots/chase-room/chase.mp4). It is staged: a small script runs the high way.

## What there is now

- **A trap room of three screens** in the last part, Where It Is Written (`runOn`). Whoever comes in, by either door, steps over the
  ruled margin of a huge page. The inkwell over the line tips, gulps itself empty, and the ink comes after them.
- **The ink** (the trap `blot`) goes as fast as the hero who runs from it, so the slowest has it as close as the quickest. It
  hurries after who is far ahead and slows down behind who is near.
- **Caught:** it costs some health and throws one on, and the ink draws back and blinks. **Fallen in a pit:** it costs the
  same, and one is spat out towards the last firm ground. Neither ever takes the last of the health.
- **The low way** is quick: a script that knows it takes 7 to 13 seconds, by hero. **The high way** has jars and a chest. What the ink
  gets to first is gone for good.
- **Over the far line** the ink gives up, pays some gold and sinks away, and the page lights up. It doesn't come again in that run.

The tests of the trap rooms find a way for each of the nine heroes, both ways and also with the chest, without being hurt.

## How to see it

- `npm run film chase` has four scenes: the low way, the high way, from the right, and somebody who dawdles.
- `npm run sheets rooms runOn` shows it dark (brightness 35) and won (58).
- It is one of several trap rooms of the last part, so not every castle has it.

## What I changed outside of my files

- `hurt.ts`: a trap may be `isMerciful`, and then leaves the last bit of health. `stepTraps.ts`: `onCatch` tells a trap whom it has caught.
- `color.ts`: a room with this trap stays dark until the ink is outrun.
- `getThrough.ts`, which finds the ways in the tests: it shared the leaves of a room between its copies of a run, so ways over paper
  were wrong. And a chest that is blotted out no longer counts as taken.

## What is weak

- No person has played it yet, only scripts. How near the ink stays is `PACE`, `NEAR` and `FAR` in `src/sim/traps/blot.ts`.
- On this slow VM, the farthest screen was sometimes not painted yet when the magpie got there. Look at that on a real computer.
- The ground is stone as elsewhere. Stacks of books would suit the page better.
- Striking the ink does nothing.

## For AGENTS.md

- Under "Adding to the game" there is no line for **a trap**: `src/sim/traps/`, `src/draw/traps/`, a voice in `src/sound/traps.ts`, a plan
  in `test/sim/traps/plans.ts`, and a test. A room of the kind "trap" is tested for a way through, unhurt, for each hero.
