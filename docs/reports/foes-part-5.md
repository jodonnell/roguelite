# Two foes for Where It Is Written

![The Circumspect: in or out?](../shots/foes-part-5/circumspect.jpg)
![The Rubric: where the ledge was](../shots/foes-part-5/rubric.jpg)

Clips: [circumspect.mp4](../shots/foes-part-5/circumspect.mp4) and [rubric.mp4](../shots/foes-part-5/rubric.mp4).

- **The Circumspect** (mark `A`) is a pair of compasses with a cork on its needle, as somebody might get hurt. It acts on
  what the hero does: it takes how far off the hero is, and draws a circle just as wide.
  - Warning: dashes follow the hero's distance, then stand still for half a second. A screw clicks higher and higher.
  - Answer: get in, or get out. In there it is giddy and easy to hurt, and the line keeps others away. A blow ends the circle.
  - With others: the line hurts and tosses any foe on it. A Gavelkind makes one move inside of it.
  - Its fall: the point breaks, the head bounces off, and the legs fall over one after the other.
- **The Rubric** (mark `e`) is an eraser that acts on the room. It hops up to the ledge that the hero is on, and rubs it out.
  - Warning: it rears up and rubs on the spot, faster and faster. A red strip shows how far it will go.
  - Answer: jump over it, drop, or hit it. At the end nothing is under it: it says "oh.", falls, and lies on its back.
  - With others: foes on that ledge drop too, and see stars.
  - What it rubbed out is written in again after 5 seconds, or in under a second when the last Rubric falls. It leaves ledges at
    doors, and those with something on them. On stone it only charges.

## How to see them

Both are in part 5 only: in `tornDays`, and in `countingRoom` and `paperBridge` one each, and they come along with others.
`npm run film circumspect rubric` plays them, with the bellguard. `npm run sheets foes rubric` draws one of them.

## What is still weak

- No person has fought them yet, only staged heroes in films, and `npm run balance` wasn't run.
- I only checked by tests that the sounds are there and last as long as the wind-ups. Nobody has listened to them.
- Many foes are violet, and so is the head of the Circumspect. Its shape tells it apart, not its color.
- On a floor of stone the Rubric is only one more that charges. Neither has a champion.
- Changed outside of my files: `tramples` in `foe.ts` may have `pieces`, for what is a line and
  no box. `state.ts` has `rubbed` in a room. `foresee.ts` and the bot's `forecast.ts` look ahead in a copy of the floor.

## What should be changed in AGENTS.md

- **A foe:** name it in its part in `src/sim/parts.ts`, or it is in all of them. What it does to the floor is drawn in
  `src/draw/grounds/`. It also needs a line in `comeApart.ts`, `story/foes.ts` and `hatLover.ts`: `tsc` asks for these.
- A foe can't import `hurt.ts`: that goes round in a circle. It says what it does to others with `tramples`.
- What looks ahead must copy all that a foe can change: a Rubric once rubbed out real ledges in the bot's thoughts.
