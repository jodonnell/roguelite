import { DON_STEPS, RINGS_BEFORE, SHED_STEPS } from "@/src/sim/foes/vespergilt"
import { creep, easeIn, easeOut, overshoot } from "../pose"
import type { Act, Face, Key, Stance } from "./vespergiltRig"

/*
 * How the hunter acts. Each attack is played like a scene: it notices, it gathers itself
 * against the way of the blow, it holds its breath, its ears clap flat and its eyes flash,
 * always the same time before the blow, and it lets go, goes too far, and is worn out.
 */

/** Its purse gives way at this step of the change, and at that one the bat flies out. */
export const BURSTS_AT = 36
export const FLIES_AT = SHED_STEPS - 14

/** Something has rung like gold: a start that goes through all of it. */
const notices = (to: Partial<Stance> = {}): Key => ({
  at: 0,
  steps: 5,
  isAtOnce: true,
  ease: overshoot,
  to: {
    ears: 1, headY: -10, hipY: -9, near: -0.95, nearFar: 0.8, far: 0.95, farFar: 0.8,
    nearHand: -0.5, farHand: 0.5, nearLift: 0.34, farLift: 0.34, lookX: 1, ...to,
  }, // prettier-ignore
  face: { eyes: "wide", mouth: "oh", nearHand: "open", farHand: "open" },
})
/** And the last sign, whatever it is that comes. */
const rings = (to: Partial<Stance> = {}, face: Partial<Face> = {}): Key => ({
  at: -RINGS_BEFORE,
  steps: 5,
  isAtOnce: true,
  ease: overshoot,
  to: { ears: -1, glint: 1, ...to },
  face: { eyes: "angry", ...face },
})

/** On all fours like a cat, its wings up behind it like the sails of a ship. */
const MANTLES: Partial<Stance> = {
  hipX: -62, hipY: 36, lean: 1.02, nearX: -116, nearToe: 0.5, farX: -40, farToe: 0.2,
  head: 0.08, headX: 2, headY: 2, near: 1.25, nearFar: 0.98, nearHand: 0.3, far: 1.75,
  farFar: 0.98, farHand: 0.3, nearUp: -0.12, farUp: 1.15, nearFold: -0.1, farFold: 0.1,
  size: 1.5, nearLift: 0.2, farLift: -0.1,
} // prettier-ignore
/** From there it sinks back onto its heels, and its wings go up as far as they can. */
const LEANS: Partial<Stance> = {
  hipX: -84, hipY: 46, lean: 1.1, nearX: -136, headY: 10, nearUp: 0.02, farUp: 1.0,
  size: 1.68,
} // prettier-ignore
/** All of that snaps back, as the string of a bow does. */
const COILS: Partial<Stance> = {
  hipX: -92, hipY: 58, lean: 1.22, headX: -6, headY: 16, nearUp: -0.02, farUp: 1.92,
  nearFold: 0.1, farFold: -0.1, size: 1.4, near: 1.5, far: 1.9, nearFar: 0.7, farFar: 0.8,
} // prettier-ignore
const HISSES = { eyes: "angry", mouth: "hiss", nearHand: "open", farHand: "open" } // prettier-ignore

/** Its cloak stands open over the hero like a mouth, and what it has in it shines. */
const OPENS: Partial<Stance> = {
  hipX: -14, hipY: -16, lean: -0.2, head: 0.04, headY: -6, ears: 1, near: -2.05,
  nearFar: 1, nearHand: -0.2, far: 2.05, farFar: 1, farHand: 0.2, nearLift: 1.7,
  farLift: 1.7, lining: 0.98, swell: 0.3, nearUp: 0.3, farUp: 0.3, nearFold: -0.1,
  farFold: -0.1, size: 1.4, wide: 0, tall: 0,
} // prettier-ignore
const LOOMS: Partial<Stance> = {
  hipX: -24, lean: -0.27, lining: 1.1, swell: 0.42, wide: 0.07, tall: 0.1, nearUp: 0.42,
  farUp: 0.42, size: 1.56, headY: -2,
} // prettier-ignore
/** And then it bends over whoever is there. */
const JAWS = rings(
  {
    hipX: 2, lean: 0.16, head: 0.14, headX: 6, headY: 2, lining: 1.16, near: -2.5,
    far: 2.5, nearLift: 2.2, farLift: 2.2, nearUp: 0.62, farUp: 0.62, size: 1.7,
  }, // prettier-ignore
  { mouth: "maw", eyes: "greedy" },
)

/** Head down and wrapped up, as somebody who has slept like that all day. */
const COCOON: Partial<Stance> = {
  free: 1, spin: Math.PI, hipX: 0, hipY: 0, lean: 0, tall: 0.06, wide: -0.1, nearX: -6,
  farX: 6, nearY: -6, farY: -6, nearToe: 1.3, farToe: 1.3, near: 1.1, nearFar: 0.5,
  far: -1.1, farFar: 0.5, nearHand: 0.3, farHand: -0.3, nearLift: -0.08, farLift: -0.08,
  long: 0.1, ears: 0.3, head: 0, headY: 2, nearUp: -1.25, farUp: -1.25, nearFold: 2.4,
  farFold: 2.4, size: 0.66,
} // prettier-ignore

export const WINDUPS: Readonly<Record<string, Act>> = {
  /** The bat shuts up like a purse. That gets fuller, and then its cord gives way. */
  dons: [
    {
      at: 0,
      steps: 7,
      isAtOnce: true,
      isBat: true,
      ease: overshoot,
      to: { nearUp: 0.7, farUp: 0.7, nearFold: -0.2, farFold: -0.2, size: 1.5, ears: 1 },
      face: { eyes: "wide", mouth: "oh" },
    }, // prettier-ignore
    {
      at: 7,
      steps: 5,
      isAtOnce: true,
      isBat: true,
      ease: easeIn,
      to: { nearUp: -1.2, farUp: -1.2, nearFold: 2.5, farFold: 2.5, size: 0.9, ears: -1, spin: 0.5 },
    }, // prettier-ignore
    {
      at: 12,
      steps: 6,
      isAtOnce: true,
      isBat: true,
      ease: overshoot,
      to: { shut: 1, spin: 0, free: 1 },
    },
    {
      at: 20,
      steps: 12,
      isAtOnce: true,
      ease: overshoot,
      to: { shut: 1.3, peeps: 1 },
    },
    {
      at: 30,
      steps: 6,
      isAtOnce: true,
      to: { shut: 1.75, peeps: 1, y: -10 },
    },
    // All of it at once, and as large as it ever is.
    {
      at: BURSTS_AT,
      steps: 7,
      isAtOnce: true,
      ease: overshoot,
      to: {
        shut: 0, peeps: 0, y: -8, free: 1, spin: 0, near: -2.3, nearFar: 1, far: 2.3,
        farFar: 1, nearLift: 1.9, farLift: 1.9, lining: 1.12, nearUp: 0.34, farUp: 0.34,
        nearFold: -0.15, farFold: -0.15, size: 1.66, ears: 1, nearX: -30, nearY: 26,
        farX: 28, farY: 26, nearToe: 0.7, farToe: 0.7, head: 0, headY: -4,
      },
      face: { eyes: "angry", mouth: "maw", nearHand: "open", farHand: "open" },
    }, // prettier-ignore
    // It comes down on its feet, bows, and the cloak falls around it.
    {
      at: DON_STEPS - 18,
      steps: 10,
      ease: easeOut,
      to: {
        y: 0, free: 0, nearX: -15, nearY: 0, farX: 14, farY: 0, nearToe: 0, farToe: 0,
        hipY: 26, lean: 0.34, head: 0.3, near: -1.2, far: 1.5, farFar: 0.8, nearLift: 0.7,
        farLift: 0.6, lining: 0, nearUp: -0.6, farUp: -0.6, nearFold: 1.2, farFold: 1.2,
        size: 0.9, ears: -0.2,
      },
      face: { eyes: "sly", mouth: "smirk" },
    }, // prettier-ignore
  ],

  /** Up on its toes, then back and down on all fours, and all of it snaps shut. */
  rush: [
    notices(),
    {
      at: 8,
      steps: 9,
      to: {
        hipX: -22, hipY: 18, lean: -0.16, head: 0.1, headY: 0, near: -1.5, far: 1.2,
        farFar: 1, nearUp: -0.1, farUp: 0.5, nearFold: 0.7, farFold: 0.7, size: 1, farX: 24,
      },
      face: HISSES,
    }, // prettier-ignore
    { at: 15, steps: 13, ease: overshoot, to: MANTLES },
    { at: 28, steps: 22, ease: creep, to: LEANS },
    rings(COILS),
  ],
  /** Its heels dig in, and its wings are its brakes. Then it whirls round. */
  turns: [
    {
      at: 0,
      steps: 7,
      isAtOnce: true,
      ease: overshoot,
      to: {
        hipX: 20, hipY: 36, lean: 0.62, nearX: -54, farX: -32, nearToe: -0.5, farToe: -0.5,
        head: 0.34, near: -1.9, nearFar: 1, far: 1.4, farFar: 1, nearUp: 0, farUp: 0.7,
        nearFold: -0.2, farFold: -0.2, size: 1.5, ears: -0.5, nearLift: 0.8, farLift: 0.2,
      },
      face: { eyes: "wide", mouth: "grit", nearHand: "open", farHand: "open" },
    }, // prettier-ignore
    {
      at: 15,
      steps: 12,
      ease: overshoot,
      to: { ...MANTLES, ears: 0.6 },
      face: HISSES,
    },
    { at: 26, steps: 12, ease: creep, to: LEANS },
    rings(COILS),
  ],

  /** It hugs itself until nothing is left of it. Then it throws its cloak open. */
  purse: [
    {
      ...notices({ near: 0.9, far: -0.9, nearFar: 0.5, farFar: 0.5 }),
      face: { eyes: "greedy", mouth: "oh", nearHand: "open", farHand: "open" },
    },
    {
      at: 6,
      steps: 9,
      to: {
        ears: -0.5, hipY: 44, lean: 0.1, wide: -0.14, head: 0.1, headY: 16, near: 1.3,
        nearFar: 0.6, far: -1.3, farFar: 0.6, nearLift: -0.14, farLift: -0.14,
      },
      face: { mouth: "smirk", eyes: "sly", nearHand: "grip", farHand: "grip" },
    }, // prettier-ignore
    {
      at: 18,
      steps: 13,
      ease: overshoot,
      to: OPENS,
      face: { mouth: "maw", eyes: "greedy", nearHand: "open", farHand: "open" },
    },
    { at: 32, steps: 24, ease: creep, to: LOOMS },
    JAWS,
  ],
  /** Nothing to see here: two hands before the gold, and its eyes at the ceiling. */
  baits: [
    notices(),
    {
      at: 7,
      steps: 9,
      ease: overshoot,
      to: {
        hipY: 6, headY: 2, ears: 0.1, nearLift: 1, farLift: 1, lining: 0.62, near: 0.75,
        nearFar: 0.52, far: -0.75, farFar: 0.52, nearHand: 0.3, farHand: -0.3, head: -0.3,
        lookX: -1, lookY: -1, swell: 0.16,
      },
      face: { eyes: "sly", mouth: "smirk" },
    }, // prettier-ignore
  ],
  /** That was what it had been waiting for. */
  bites: [
    {
      at: 0,
      steps: 6,
      isAtOnce: true,
      ease: overshoot,
      to: {
        ears: 1, hipY: 36, head: 0.16, headY: 12, near: -1.1, nearFar: 0.9, far: 1.1,
        farFar: 0.9, nearLift: 0.7, farLift: 0.7, lining: 0.7, swell: 0.1,
      },
      face: { eyes: "wide", mouth: "smirk", nearHand: "open", farHand: "open" },
    }, // prettier-ignore
    {
      at: 9,
      steps: 12,
      ease: overshoot,
      to: OPENS,
      face: { mouth: "maw", eyes: "greedy" },
    },
    { at: 21, steps: 16, ease: creep, to: LOOMS },
    JAWS,
  ],

  /** Up, head over heels, and it hangs there as if it had always done so. */
  drop: [
    {
      ...notices({ hipY: 48, headY: 12, lookY: -1, near: -0.6, far: 0.6, ears: -0.4 }), // prettier-ignore
      face: { eyes: "wide", mouth: "smirk", nearHand: "open", farHand: "open" },
    },
    {
      at: 6,
      steps: 6,
      isAtOnce: true,
      to: {
        free: 1, hipY: 0, headY: -6, tall: 0.12, wide: -0.06, near: -2.7, far: 2.7, nearFar: 1,
        farFar: 1, nearUp: -0.7, farUp: -0.7, nearFold: 0.2, farFold: 0.2, size: 1.1,
        nearY: -8, farY: -8, nearToe: 1.2, farToe: 1.2, ears: -1,
      },
    }, // prettier-ignore
    {
      at: 13,
      steps: 13,
      isAtOnce: true,
      to: COCOON,
      face: { eyes: "shut", mouth: "smirk", nearHand: "grip", farHand: "grip" },
    },
    { at: 34, steps: 8, to: { ears: 1 }, face: { eyes: "sly" } },
    rings(
      {
        nearUp: 0.18, farUp: 0.18, nearFold: 0, farFold: 0, size: 1.42, near: -2.2, nearFar: 1,
        far: 2.2, farFar: 1, nearLift: 0.3, farLift: 0.3, wide: 0, tall: 0, headY: -8,
      }, // prettier-ignore
      { mouth: "maw", nearHand: "open", farHand: "open" },
    ),
  ],
  /** The same way up, but there it gets rounder and rounder, and shakes itself. */
  rain: [
    {
      ...notices({ near: 0.8, far: -0.8, nearFar: 0.55, farFar: 0.55, lookY: -1 }), // prettier-ignore
      face: { eyes: "greedy", mouth: "smirk" },
    },
    {
      at: 10,
      steps: 15,
      ease: overshoot,
      to: {
        ...COCOON, wide: 0.05, tall: 0, swell: 0.4, nearLift: 0.35, farLift: 0.35,
        lining: 0.5, near: -0.7, far: 0.7, nearFar: 0.8, farFar: 0.8,
      },
      face: { eyes: "greedy", mouth: "smirk", nearHand: "grip", farHand: "grip" },
    }, // prettier-ignore
    { at: 28, steps: 24, ease: creep, to: { swell: 0.85, lining: 0.6 } },
    rings({ swell: 0.95, tall: -0.2, wide: 0.14, near: -0.3, far: 0.3 }, { mouth: "grit" }), // prettier-ignore
  ],

  /** Off comes the hat. A foot goes up, an arm far back, as one who throws a ball. */
  throw: [
    notices({ near: -2.6, nearFar: 0.9, nearHand: 0 }),
    {
      at: 7,
      steps: 9,
      to: {
        hipY: 18, hipX: -6, lean: -0.06, headY: 4, near: -2, nearFar: 0.95, far: 1.3,
        farFar: 0.9, ears: 0.4, nearUp: -0.5, farUp: -0.2, nearFold: 1, farFold: 1, size: 1,
      },
      face: { eyes: "sly", mouth: "smirk", nearHand: "grip" },
    }, // prettier-ignore
    {
      at: 16,
      steps: 15,
      ease: overshoot,
      to: {
        hipX: -26, hipY: 12, lean: -0.5, head: -0.02, headX: 6, nearX: -30, farX: 40, farY: 84,
        farToe: -0.5, far: 1.15, farFar: 1, farHand: 0.2, near: -2.3, nearFar: 1, nearUp: -1.2,
        farUp: 0.72, nearFold: 1.9, farFold: -0.1, size: 1.4, nearLift: 0.5, farLift: 0.3, ears: 0.7,
      },
      face: { eyes: "angry", mouth: "hiss", farHand: "open" },
    }, // prettier-ignore
    {
      at: 31,
      steps: 20,
      ease: creep,
      to: { hipX: -34, lean: -0.6, near: -2.42, farY: 94, size: 1.5 },
    },
    rings({ near: -2.6, lean: -0.66, farY: 100, farUp: 0.95 }),
  ],
}

const NO_GLINT = { glint: 0 }
/** As long and thin as it gets: its claws first, and its wings far behind. */
const FLIES: Partial<Stance> = {
  ...NO_GLINT, free: 1, spin: 1.42, hipX: 0, hipY: 6, lean: 0, ears: -1, head: -0.9, headX: 0,
  headY: -4, near: -2.9, nearFar: 1, far: 2.9, farFar: 1, nearX: -8, farX: 6, nearY: -6,
  farY: -6, nearToe: 1.4, farToe: 1.4, nearUp: -0.85, farUp: -0.85, nearFold: 0.5,
  farFold: 0.5, size: 1.15, nearLift: -0.05, farLift: -0.05, long: 0.05, tall: 0.1,
  wide: -0.08, streak: 1,
} // prettier-ignore
const BITING = { eyes: "angry", mouth: "maw", nearHand: "open", farHand: "open" } // prettier-ignore
const RUSHES: Act = [
  { at: 0, steps: 3, isAtOnce: true, to: FLIES, face: BITING },
  { at: 6, steps: 10, isAtOnce: true, to: { streak: 0.62, tall: 0.02 } },
]
const CLAPS: Act = [
  {
    at: 0,
    steps: 3,
    isAtOnce: true,
    to: {
      ...NO_GLINT, hipX: 12, hipY: 18, lean: 0.24, ears: -1, head: 0.1, headY: 6, near: 0.9,
      nearFar: 0.9, far: -0.9, farFar: 0.9, nearLift: 0.3, farLift: 0.3, lining: 0.5, swell: 0.1,
      nearUp: -0.3, farUp: -0.3, nearFold: 0.6, farFold: 0.6, size: 1.55, clap: 1,
    },
    face: { ...BITING, mouth: "grit" },
  }, // prettier-ignore
  {
    at: 4,
    steps: 5,
    isAtOnce: true,
    to: {
      clap: 0, hipY: 34, nearUp: -0.95, farUp: -0.95, nearFold: 1.5, farFold: 1.5, size: 1.2,
      lining: 0.3, near: 1.1, far: -1.1, nearFar: 0.7, farFar: 0.7, nearLift: -0.05,
      farLift: -0.05,
    },
  }, // prettier-ignore
]
export const STRIKES: Readonly<Record<string, Act>> = {
  rush: RUSHES,
  turns: RUSHES,
  purse: CLAPS,
  bites: CLAPS,
  drop: [
    {
      at: 0,
      steps: 3,
      isAtOnce: true,
      to: {
        ...FLIES, spin: Math.PI, head: 0, hipY: 0, tall: 0.16, nearUp: -1.1, farUp: -1.1,
        nearFold: 0.4, farFold: 0.4,
      },
      face: BITING,
    }, // prettier-ignore
  ],
  throw: [
    {
      at: 0,
      steps: 4,
      isAtOnce: true,
      to: {
        ...NO_GLINT, hipX: 26, hipY: 30, lean: 0.62, head: 0.1, headX: 4, nearX: -38, nearToe: 0.6,
        farX: 74, farY: 0, farToe: 0, far: -1.4, farFar: 1, near: -4.16, nearFar: 1, arc: 1,
        nearUp: 0.5, farUp: 0.4, nearFold: 0.3, farFold: 0.6, size: 1.2, ears: -1,
      },
      face: { ...BITING },
    }, // prettier-ignore
    {
      at: 4,
      steps: 7,
      isAtOnce: true,
      to: { arc: 0, near: -5.4, lean: 0.8, hipY: 38, nearUp: 0.1, farUp: 0 },
    },
    // What it has thrown comes back to it, and until then it waits for that.
    {
      at: 14,
      steps: 12,
      to: {
        lean: 0.1,
        hipX: 10,
        hipY: 6,
        near: -4.3,
        head: 0,
        ears: 0.3,
        size: 0.9,
      },
      face: { mouth: "smirk", eyes: "sly" },
    },
  ],
  rain: [
    {
      at: 0,
      steps: 6,
      isAtOnce: true,
      ease: overshoot,
      to: {
        ...COCOON, ...NO_GLINT, tall: 0, wide: 0, near: -1.7, nearFar: 1, far: 1.7, farFar: 1,
        nearLift: 1.4, farLift: 1.4, long: 0, lining: 1, nearUp: 0.2, farUp: 0.2, nearFold: -0.1,
        farFold: -0.1, size: 1.25, swell: 0.5, ears: -0.6, headY: -4,
      },
      face: { eyes: "greedy", mouth: "maw", nearHand: "open", farHand: "open" },
    }, // prettier-ignore
    { at: 12, steps: 60, to: { swell: 0 } },
  ],
}

/** It sits on the floor with its legs before it, and its tongue is out. */
const SITS: Partial<Stance> = {
  x: 0, y: 0, free: 0, spin: 0, wide: 0, tall: 0, hipX: -14, hipY: 67, lean: -0.1, nearX: 62,
  nearY: 2, nearToe: -1, farX: 80, farY: 0, farToe: -0.8, head: 0.24, headX: 6, headY: 12,
  ears: -0.85, near: -0.55, nearFar: 0.8, far: 0.3, farFar: 0.75, nearHand: 0.3, farHand: 0.4,
  nearLift: 0.35, farLift: 0.3, lining: 0, long: 0, nearUp: -0.42, farUp: -0.5, nearFold: 0.5,
  farFold: 0.6, size: 0.95, streak: 0, clap: 0, arc: 0, glint: 0, swell: 0,
} // prettier-ignore
/** And pulls itself up again, as somebody of its standing does. */
const rises = (at: number): Key => ({
  at,
  steps: 12,
  to: {
    hipX: 0, hipY: 16, lean: 0.12, nearX: -13, farX: 11, nearToe: 0, farToe: 0, head: 0.06, headX: 0,
    headY: 4, near: 0.5, far: -0.5, nearFar: 0.66, farFar: 0.66, nearLift: 0, farLift: 0,
    ears: -0.2, nearUp: -1.1, farUp: -1.1, nearFold: 1.8, farFold: 1.8, size: 0.8, swell: 0,
  },
  face: { eyes: "sly", mouth: "grit", nearHand: "grip", farHand: "grip" },
}) // prettier-ignore
const PANTS = { eyes: "tired", mouth: "pants", nearHand: "open", farHand: "open" } // prettier-ignore
const DAZED = { eyes: "dazed", mouth: "grit", nearHand: "open", farHand: "open" } // prettier-ignore

/** On its nose it skids, with its legs in the air. */
const PLOWS: Act = [
  {
    at: 0,
    steps: 4,
    isAtOnce: true,
    to: {
      ...SITS, free: 1, spin: 1.95, hipX: -6, hipY: -4, head: -0.7, headX: 0, headY: 10, near: 2.5,
      far: 2.9, nearFar: 1, farFar: 1, nearX: -34, nearY: 10, farX: 10, farY: 30, lean: 0,
      nearUp: 0.5, farUp: -1, nearFold: 0.4, farFold: 0.2, size: 1.05, nearLift: 0.5, farLift: 0.9,
      ears: -1,
    },
    face: DAZED,
  }, // prettier-ignore
  { at: 17, steps: 11, ease: overshoot, to: SITS, face: DAZED },
  { at: 30, steps: 6, to: {}, face: PANTS },
  rises(50),
]
/** It has bitten off more than it can hold. */
const STUFFED: Act = [
  {
    at: 0,
    steps: 7,
    isAtOnce: true,
    ease: overshoot,
    to: {
      hipY: 42, swell: 0.72, lean: -0.12, nearX: -30, farX: 28, head: 0.1, headY: 6, ears: -0.6,
      near: 0.1, far: -0.1, nearFar: 0.72, farFar: 0.72, nearLift: 0.42, farLift: 0.42,
      nearUp: -0.7, farUp: -0.7, nearFold: 0.8, farFold: 0.8, size: 1, nearHand: 0.6, farHand: -0.6,
    },
    face: { ...PANTS, eyes: "wide", mouth: "grit" },
  }, // prettier-ignore
  {
    at: 14,
    steps: 12,
    ease: overshoot,
    to: { ...SITS, swell: 0.66, near: 0.2, far: -0.2, nearFar: 0.7, farFar: 0.7 },
    face: PANTS,
  }, // prettier-ignore
  rises(50),
]
/** Head first in the floor, its legs in the air and its cloak over its ears. */
const STICKS: Act = [
  {
    at: 0,
    steps: 3,
    isAtOnce: true,
    to: {
      ...SITS, free: 1, spin: Math.PI, hipX: 0, hipY: 0, lean: 0, tall: -0.26, wide: 0.2, head: 0,
      headX: 0, headY: 14, ears: -1, near: -2, far: 2, nearFar: 1, farFar: 1, nearX: -24, nearY: 14,
      farX: 24, farY: 18, nearToe: 0.6, farToe: 0.6, nearLift: 1.5, farLift: 1.5, lining: 0.5,
      nearUp: 1.1, farUp: 1.1, nearFold: 0, farFold: 0, size: 1.2,
    },
    face: DAZED,
  }, // prettier-ignore
  {
    at: 5,
    steps: 9,
    ease: overshoot,
    to: { tall: 0, wide: 0, nearLift: 1.9, farLift: 1.9, nearY: -4, farY: -4 },
  },
  { at: 30, steps: 11, ease: overshoot, to: SITS, face: DAZED },
  { at: 43, steps: 5, to: {}, face: PANTS },
  rises(50),
]
/** Its hands are on its knees. */
const BENDS: Act = [
  {
    at: 0,
    steps: 10,
    to: {
      ...SITS, hipX: -12, hipY: 22, lean: 0.72, nearX: -26, farX: 22, nearToe: 0, farToe: 0, head: 0.4,
      headY: 8, near: 0.7, far: 0.8, nearFar: 0.95, farFar: 0.95, nearLift: 0.3, farLift: 0.1,
      ears: -0.9,
    },
    face: PANTS,
  }, // prettier-ignore
  rises(50),
]
export const RESTS: Readonly<Record<string, Act>> = {
  rush: PLOWS,
  turns: PLOWS,
  purse: STUFFED,
  bites: STUFFED,
  drop: STICKS,
  throw: BENDS,
  rain: BENDS,
  /** Its seam has burst. On all fours it goes after what fell out. */
  stung: [
    {
      at: 0,
      steps: 7,
      isAtOnce: true,
      ease: overshoot,
      to: {
        ...SITS, free: 0, hipX: 0, hipY: 0, lean: -0.5, tall: 0.14, near: -2.5, far: 2.5, nearFar: 1,
        farFar: 1, ears: 1, nearX: -24, farX: 26, lining: 0.8, nearLift: 1.4, farLift: 1.4, head: -0.2,
        headY: -12, nearUp: 0.7, farUp: 0.7, size: 1.2, nearFold: 0, farFold: 0,
      },
      face: { eyes: "wide", mouth: "maw", nearHand: "open", farHand: "open" },
    }, // prettier-ignore
    {
      at: 12,
      steps: 10,
      ease: overshoot,
      to: {
        tall: 0, hipX: -40, hipY: 50, lean: 1.3, nearX: -100, farX: -60, nearToe: 0.6, farToe: 0.5,
        near: 1.6, far: 1.6, nearFar: 0.9, farFar: 0.9, head: 0.2, headX: 0, headY: 6, ears: 0.5,
        lining: 0.42, nearLift: 0.3, farLift: 0.1, nearUp: -0.2, farUp: 2.9, nearFold: 1.4, farFold: -1.2, size: 0.8,
      },
      face: { eyes: "greedy", mouth: "oh" },
    }, // prettier-ignore
  ],
  /** It pulls its cloak over its head, and is a purse. Out of that flies a bat. */
  sheds: [
    {
      at: 0,
      steps: 8,
      isAtOnce: true,
      to: {
        hipY: 20, headY: 22, ears: -1, near: 2.4, far: -2.4, nearFar: 0.7, farFar: 0.7, nearLift: -0.3,
        farLift: -0.3, long: 0.1, wide: -0.1,
      },
      face: { eyes: "sly" },
    }, // prettier-ignore
    {
      at: 9,
      steps: 6,
      isAtOnce: true,
      ease: overshoot,
      to: { shut: 1.4, peeps: 1, free: 1, hipY: 0, headY: 0 },
    },
    {
      at: 20,
      steps: 7,
      isAtOnce: true,
      to: { shut: 0.8, peeps: 0, nearUp: -1, farUp: -1, size: 1 },
    },
    {
      at: FLIES_AT,
      steps: 8,
      isAtOnce: true,
      isBat: true,
      ease: overshoot,
      to: {
        shut: 0, nearUp: 1, farUp: 1, nearFold: -0.1, farFold: -0.1, size: 1.5, ears: 1, near: 0,
        far: 0, nearLift: 0, farLift: 0, wide: 0,
      },
      face: { eyes: "wide", mouth: "smirk" },
    }, // prettier-ignore
  ],
}

const AS_BAT = {
  nearUp: 0, farUp: 0, nearFold: 0.15, farFold: 0.15, size: 1.12, ears: 0.3, free: 1,
  nearX: -12, farX: 4, nearY: 30, farY: 26, nearToe: 1.1, farToe: 1.1,
} // prettier-ignore
export const IDLES: Readonly<Record<string, Act>> = {
  "": [
    {
      at: 0,
      steps: 9,
      isAtOnce: true,
      isBat: true,
      to: AS_BAT,
      face: { eyes: "sly", mouth: "smirk" },
    },
  ],
  /** Somebody is there: it starts, all ears. Then it smells what that one has on it. */
  notices: [
    {
      at: 0,
      steps: 6,
      isAtOnce: true,
      isBat: true,
      ease: overshoot,
      to: {
        ...AS_BAT, nearUp: 0.95, farUp: 0.95, nearFold: -0.25, farFold: -0.25, size: 1.62,
        ears: 1.1, headY: -14, lean: -0.3, head: -0.16, nearY: 44, farY: 40, lookX: 1,
      },
      face: { eyes: "wide", mouth: "oh" },
    }, // prettier-ignore
    {
      at: 30,
      steps: 12,
      isAtOnce: true,
      isBat: true,
      ease: overshoot,
      to: {
        nearUp: 0.5, farUp: 0.5, nearFold: 0.1, farFold: 0.1, size: 1.4, headY: 2,
        lean: 0.34, head: 0.14, nearY: 24, farY: 20,
      },
      face: { eyes: "greedy", mouth: "maw" },
    }, // prettier-ignore
  ],
  /** It hangs in the air like something wet. */
  tired: [
    {
      at: 0,
      steps: 20,
      isBat: true,
      to: { ...AS_BAT, ears: -0.8, head: 0.2, headY: 8, nearUp: -0.3, farUp: -0.3, size: 1.05 }, // prettier-ignore
      face: { eyes: "tired", mouth: "pants" },
    },
  ],
  stands: [{ at: 0, steps: 12, to: {} }],
}
