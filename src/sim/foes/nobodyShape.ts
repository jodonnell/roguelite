import type { Foe } from "./foe"
import { AT_EASE, hollowOf, setHollow, type Shape } from "./nobodyMind"

/*
 * How he stretches, crouches and opens as he acts: what can be struck of him goes along
 * with that. `src/draw/foes/nobody.ts` shows it, and a test holds the two together.
 */

type Key = Readonly<{ after: number }> & Partial<Shape>

/** So much of the way to how he wants to be he goes in each step. */
const GOES = 0.5
const STARTLED: Key = { after: 0, ahead: 234, behind: 234, top: 527 }

/** For each thing that he does: from so many steps of its mood on. */
const SHAPES: Readonly<Record<string, readonly Key[]>> = {
  "windup slap": [
    STARTLED,
    { after: 11, ahead: 235, behind: 255, top: 360 },
    { after: 20, ahead: 190, behind: 180, top: 605, grown: 1.55 },
  ],
  "strike slap": [{ after: 0, ahead: 245, behind: 260, top: 330 }],
  "rest slap": [
    { after: 0, ahead: 262, behind: 282, top: 380 },
    { after: 14, ahead: 240, behind: 260, top: 320 },
  ],
  "windup sweep": [
    STARTLED,
    { after: 11, ahead: 210, behind: 220, top: 450 },
    { after: 30, ahead: 245, behind: 250, top: 442 },
    { after: 54, ahead: 248, behind: 262, top: 366 },
  ],
  "strike sweep": [
    { after: 0, ahead: 275, behind: 275, top: 426 },
    { after: 10, ahead: 232, behind: 242, top: 405 },
  ],
  "rest sweep": [
    { after: 0, ahead: 240, behind: 300, top: 480 },
    { after: 11, ahead: 240, behind: 298, top: 385 },
    { after: 19, ahead: 240, behind: 298, top: 335 },
  ],
  "windup clap": [
    STARTLED,
    { after: 12, ahead: 190, behind: 190, top: 410, grown: 0.95 },
    { after: 18, ahead: 385, behind: 390, top: 510, grown: 1.35 },
    { after: 50, ahead: 390, behind: 390, top: 472, grown: 1.45 },
  ],
  "strike clap": [
    { after: 0, ahead: 230, behind: 230, top: 430 },
    { after: 4, ahead: 160, behind: 160, top: 370 },
  ],
  "rest clap": [
    { after: 0, ahead: 184, behind: 196, top: 450 },
    { after: 7, ahead: 262, behind: 250, top: 425 },
    { after: 15, ahead: 262, behind: 250, top: 350 },
  ],
  "windup shove": [
    STARTLED,
    { after: 9, ahead: 230, behind: 265, top: 320 },
    { after: 33, ahead: 230, behind: 300, top: 265, grown: 1.15 },
  ],
  "strike shove": [{ after: 0, ahead: 250, behind: 200, top: 440 }],
  "rest shove": [{ after: 0, ahead: 230, behind: 220, top: 485 }],
  "windup fetch": [STARTLED, { after: 9, ahead: 255, top: 455 }],
  "strike fetch": [{ after: 0, ahead: 255, top: 455 }],
  "rest caught": [
    { after: 0, ahead: 150, behind: 150, top: 520 },
    { after: 7, ahead: 150, behind: 150, top: 350 },
    { after: 34, ahead: 130, behind: 130, top: 470 },
    { after: 56, ahead: 130, behind: 130, top: 330 },
  ],
  "idle wake": [{ after: 0, ahead: 245, behind: 245, top: 242 }],
  "idle crack": [{ after: 0, ahead: 235, behind: 235, top: 518 }],
  "idle swallow": [
    { after: 0, ahead: 235, behind: 235, top: 490 },
    { after: 34, ahead: 235, behind: 235, top: 575 },
    { after: 70, ahead: 285, behind: 285, top: 345 },
    { after: 84, ahead: 250, behind: 250, top: 500 },
  ],
}

const wantedOf = ({ mood, attack, moodSteps, cracks }: Foe): Shape => {
  const does = attack === "crack" && cracks === 2 ? "swallow" : attack
  const key = SHAPES[`${mood} ${does}`]?.findLast(
    ({ after }) => moodSteps >= after,
  )
  return { ...AT_EASE, ...key }
}

export const reshape = (foe: Foe) => {
  const { shape } = hollowOf(foe)
  const wanted = wantedOf(foe)
  const nearer = (name: keyof Shape) =>
    shape[name] + (wanted[name] - shape[name]) * GOES
  setHollow(foe, {
    shape: {
      ahead: nearer("ahead"),
      behind: nearer("behind"),
      top: nearer("top"),
      // A blow is as large as it always is, from its first step on.
      grown: foe.mood === "strike" ? 1 : nearer("grown"),
    },
  })
}
