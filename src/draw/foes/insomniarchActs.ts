import type { Foe } from "@/src/sim/foes/foe"
import { ATTACKS, isFlat, LAST_SIGN } from "@/src/sim/foes/insomniarchAttacks"
import { isOpen } from "@/src/sim/foes/insomniarch"
import { creep, type Ease, easeIn, easeOut, overshoot } from "../pose"

/*
 * All that the Insomniarch does, as an actor learns it: one pose after the other. Each
 * wind-up goes: he pricks up his ears, gathers himself against the way of the blow, holds
 * his breath, and gives a last sign, always as long before the blow.
 */

/** "part.what", and how far that is from where it belongs. */
type Pose = Readonly<Record<string, number>>
type Key = Readonly<{
  /** From this step of his mood on. */
  after?: number
  steps?: number
  ease?: Ease
  pose: Pose
}>
type Moment = Readonly<{
  foe: Foe
  time: number
  steps: number
  more: (part: string, what: Readonly<Record<string, number>>) => void
}>
export type Act = Readonly<{
  keys: readonly Key[]
  /** What goes on all the time while he does it. */
  stirs?: (moment: Moment) => void
}>

/** He has let go of the pole, and it lies behind him, with the snuffer on its side. */
const DROPPED: Pose = {
  "hold.near": 0,
  "hold.far": 0,
  "pole.x": -190,
  "pole.y": -20,
  "pole.turn": -1.545,
  "pole.up": 302,
  "pole.free": 1,
  "cone.stiff": 1,
  "cone.turn": 0.42,
}

/**
 * How he stands: a little bent, with the pole over his shoulder. Of the pole, x and y are
 * where he holds it, and `up` is how far the snuffer is from there. With `rules` at 1, its
 * end is where the rules have it.
 */
const STANDS: Pose = {
  "hips.y": 6,
  "torso.turn": 0.08,
  "head.turn": 0.05,
  "nearHorn.turn": 0.56,
  "farHorn.turn": -0.56,
  "pole.x": 34,
  "pole.y": -196,
  "pole.turn": -0.62,
  "pole.up": 300,
  "hold.near": 1,
  "hold.far": 1,
  "nearCape.turn": 0.08,
  "farCape.turn": -0.1,
  "jaw.open": 0.06,
}

/** He hears something: his ears are up before the rest of him knows why. */
const HEARS: Pose = {
  "hips.y": -8,
  "torso.turn": -0.06,
  "torso.tall": 0.07,
  "head.turn": -0.14,
  "brows.y": -11,
  "nearHorn.turn": 0.2,
  "farHorn.turn": -0.2,
  "nearHorn.tall": 0.28,
  "farHorn.tall": 0.28,
  "crown.y": -14,
  "jaw.open": 0.22,
  "nearCape.turn": 0.22,
  "farCape.turn": -0.22,
}
const hears = (pose: Pose = {}): Key => ({
  steps: 7,
  ease: overshoot,
  pose: { ...HEARS, ...pose },
})
const lastOf = (attack: string) => ATTACKS[attack].windupSteps - LAST_SIGN
/** He holds his breath: there is a little more of it to the end. */
const linear: Ease = (part) => part

/** He shakes with the strain of it, more and more. */
const strains =
  (attack: string, from: number, much = 1) =>
  ({ steps, more }: Moment) => {
    const part = Math.max(0, (steps - from) / (lastOf(attack) - from))
    const by = Math.sin(steps * 1.7) * Math.min(1, part) * much
    more("torso", { turn: by * 0.008 })
    more("head", { turn: -by * 0.014 })
    more("nearHorn", { turn: by * 0.05 })
    more("farHorn", { turn: by * 0.05 })
  }
/** The light in what will hit, from nothing to all of it at the last sign. */
const glows = (attack: string, steps: number, from: number) => {
  const last = lastOf(attack)
  const part = Math.min(1, Math.max(0, (steps - from) / (last - from)))
  return steps >= last ? 1 : part * part * 0.62
}
/** He breathes as one does who has carried something upstairs. */
const pants =
  (much = 1) =>
  ({ steps, more }: Moment) => {
    const breath = Math.sin(steps * 0.17)
    more("torso", { tall: breath * 0.026 * much, turn: -breath * 0.03 * much })
    more("head", { turn: -breath * 0.05 * much })
    more("jaw", { open: (0.5 - breath * 0.5) * 0.3 * much })
    more("nearCape", { turn: breath * 0.05 * much })
    more("farCape", { turn: -breath * 0.05 * much })
  }

// The snuffer: he crouches to get under it, heaves it up as high as he can, on tiptoe and
// with his mantle thrown open, and slams it down with all of himself.
const SMALL: Pose = {
  "hips.y": 50,
  "hips.x": -8,
  "torso.turn": 0.62,
  "torso.tall": -0.06,
  "head.turn": -0.34,
  "brows.turn": 0.3,
  "nearHorn.turn": 0.9,
  "farHorn.turn": -0.3,
  "pole.x": 44,
  "pole.y": -138,
  "pole.turn": -1.16,
  "pole.up": 300,
  "nearCape.turn": 0.3,
  "farCape.turn": -0.2,
}
const HIGH: Pose = {
  "hips.y": -36,
  "nearFoot.turn": 0.62,
  "farFoot.turn": 0.62,
  "torso.turn": -0.2,
  "torso.tall": 0.16,
  "head.turn": -0.08,
  "brows.turn": 0.35,
  "nearHorn.turn": 0.3,
  "farHorn.turn": -0.3,
  "nearHorn.tall": 0.15,
  "farHorn.tall": 0.15,
  "pole.x": 52,
  "pole.y": -412,
  "pole.turn": 0.5,
  "pole.rules": 1,
  "nearCape.turn": 0.6,
  "farCape.turn": -0.6,
  "jaw.open": 0.3,
  "tail.turn": -0.3,
}
const DOWN: Pose = {
  "hips.y": 52,
  "hips.x": 16,
  "torso.turn": 0.94,
  "head.turn": -0.16,
  "brows.turn": 0.4,
  "nearHorn.turn": 1.1,
  "farHorn.turn": 0.2,
  "pole.x": 124,
  "pole.y": -196,
  "pole.turn": 2.4,
  "pole.rules": 1,
  "nearCape.turn": 1.5,
  "farCape.turn": 0.5,
  "nearFoot.x": -26,
  "nearFoot.turn": 0.5,
  "jaw.open": 0.8,
  "tail.turn": 0.9,
}
const snuff: Record<string, Act> = {
  "windup snuff": {
    keys: [
      hears(),
      { after: 8, steps: 13, ease: easeOut, pose: SMALL },
      { after: 24, steps: 15, ease: overshoot, pose: HIGH },
      {
        after: 40,
        steps: 24,
        ease: linear,
        pose: {
          ...HIGH,
          "hips.y": -44,
          "torso.turn": -0.34,
          "torso.tall": 0.2,
          "pole.x": 30,
          "pole.y": -422,
          "nearCape.turn": 0.72,
          "farCape.turn": -0.72,
        },
      },
      {
        after: lastOf("snuff"),
        steps: 6,
        ease: easeOut,
        pose: {
          ...HIGH,
          "hips.y": -56,
          "torso.turn": -0.46,
          "torso.tall": 0.25,
          "head.turn": 0.1,
          "pole.x": 8,
          "pole.y": -430,
          "cone.y": 34,
          "nearCape.turn": 1.05,
          "farCape.turn": -1.05,
          "nearHorn.turn": 1,
          "farHorn.turn": -1,
          "jaw.open": 0.9,
        },
      },
    ],
    stirs(moment) {
      strains("snuff", 40)(moment)
      moment.more("light", { cone: glows("snuff", moment.steps, 24) })
    },
  },
  "strike snuff": {
    keys: [{ steps: 8, ease: easeIn, pose: DOWN }],
    stirs: ({ steps, more }) => {
      more("light", { cone: 1 })
      // It is stretched as it falls, and squashed as it lands.
      const falls = steps < 9 ? Math.sin((steps / 9) * Math.PI) * 0.24 : 0
      const lands = steps >= 9 ? 0.26 * 0.72 ** (steps - 9) : 0
      more("cone", { tall: falls - lands, wide: lands * 0.8 - falls * 0.3 })
    },
  },
  // It is stuck on the floor. He tugs at it twice, and it doesn't come.
  "rest snuff": {
    keys: [
      {
        steps: 7,
        pose: {
          ...DOWN,
          "hips.y": 62,
          "torso.turn": 1.08,
          "nearCape.turn": 0.7,
        },
      },
      {
        after: 9,
        steps: 7,
        ease: easeOut,
        pose: {
          ...DOWN,
          "hips.x": -24,
          "hips.y": 44,
          "torso.turn": 0.42,
          "torso.tall": 0.08,
          "head.turn": -0.3,
          "nearCape.turn": 0.3,
          "farCape.turn": -0.3,
          "jaw.open": 0.1,
          "pole.bow": 34,
          "pole.x": 96,
        },
      },
      {
        after: 17,
        steps: 4,
        pose: {
          ...DOWN,
          "torso.turn": 0.84,
          "nearCape.turn": 0.5,
          "farCape.turn": 0,
        },
      },
      {
        after: 21,
        steps: 7,
        pose: {
          ...DOWN,
          "hips.x": -34,
          "hips.y": 48,
          "torso.turn": 0.3,
          "torso.tall": 0.12,
          "head.turn": -0.42,
          "nearCape.turn": 0.3,
          "farCape.turn": -0.3,
          "jaw.open": 0.12,
          "pole.bow": 46,
          "pole.x": 90,
        },
      },
      {
        after: 29,
        steps: 5,
        pose: {
          ...DOWN,
          "torso.turn": 0.72,
          "nearCape.turn": 0.4,
          "farCape.turn": 0,
        },
      },
    ],
    stirs: ({ steps, more }) => {
      const tugs = (steps > 9 && steps < 17) || (steps > 21 && steps < 29)
      more("cone", { turn: tugs ? Math.sin(steps * 2.1) * 0.05 : 0 })
      more("light", { cone: Math.max(0, 1 - steps / 12) })
    },
  },
}

// The crook: he drags it back over the floor and swings it up behind him, as one does who
// will mow a whole meadow with one blow. Then it comes down and goes along the floor.
const COILED: Pose = {
  "hips.y": 34,
  "hips.x": -14,
  "torso.turn": -0.12,
  "head.turn": 0.2,
  "brows.turn": 0.35,
  "nearHorn.turn": 0.1,
  "farHorn.turn": 0.5,
  "nearFoot.x": -40,
  "farFoot.x": 40,
  "pole.x": -34,
  "pole.y": -176,
  "pole.turn": 1.95,
  "pole.up": 44,
  "pole.bow": 24,
  "cone.stiff": 1,
  "nearCape.turn": 0.4,
  "farCape.turn": -0.1,
}
/** As far back as he gets, low on his hind leg, and the crook is high up behind him. */
const WOUND: Pose = {
  ...COILED,
  "hips.y": 58,
  "hips.x": -62,
  "torso.turn": -0.5,
  "torso.tall": -0.04,
  "head.turn": 0.7,
  "nearFoot.x": -72,
  "farFoot.x": 74,
  "farFoot.turn": -0.62,
  "pole.x": -96,
  "pole.y": -200,
  "pole.turn": 2.6,
  "pole.bow": 10,
  "nearCape.turn": 0.8,
  "farCape.turn": 0.3,
}
const LUNGES: Pose = {
  "hips.y": 50,
  "hips.x": 34,
  "torso.turn": 0.66,
  "head.turn": -0.3,
  "brows.turn": 0.35,
  "nearHorn.turn": 1.1,
  "farHorn.turn": 0.3,
  "nearFoot.x": -62,
  "nearFoot.turn": 0.8,
  "farFoot.x": 62,
  "pole.x": 92,
  "pole.y": -140,
  "pole.turn": -1.1,
  "pole.up": 130,
  "pole.rules": 1,
  "cone.stiff": 1,
  "nearCape.turn": 1.2,
  "farCape.turn": 0.7,
  "jaw.open": 0.5,
  "tail.turn": 0.7,
}
const crook: Record<string, Act> = {
  "windup crook": {
    keys: [
      hears({ "head.turn": 0.16, "farHorn.turn": 0.2, "nearHorn.turn": 0.9 }),
      { after: 8, steps: 12, pose: COILED },
      { after: 21, steps: 15, ease: overshoot, pose: WOUND },
      {
        after: 37,
        steps: 22,
        ease: linear,
        pose: {
          ...WOUND,
          "hips.y": 64,
          "hips.x": -70,
          "torso.turn": -0.58,
          "pole.x": -108,
          "pole.turn": 2.72,
        },
      },
      {
        after: lastOf("crook"),
        steps: 6,
        ease: easeOut,
        pose: {
          ...WOUND,
          "hips.x": -84,
          "torso.turn": -0.74,
          "head.turn": 0.9,
          "pole.x": -126,
          "pole.y": -214,
          "pole.turn": 2.98,
          "pole.bow": -16,
          "nearHorn.turn": 1.1,
          "farHorn.turn": -1,
          "farFoot.turn": -0.95,
          "nearCape.turn": 1.3,
          "farCape.turn": 0.9,
          "jaw.open": 0.8,
        },
      },
    ],
    stirs(moment) {
      const { steps, more } = moment
      strains("crook", 37)(moment)
      // He shifts from foot to foot, as a cat does before it jumps.
      if (steps > 37 && steps < lastOf("crook")) {
        const by = Math.sin((steps - 37) * 0.55)
        more("hips", { x: by * 10 })
        more("torso", { turn: by * 0.05 })
        more("nearCape", { turn: by * 0.1 })
        more("pole", { x: by * 10, turn: by * 0.05 })
      }
      moment.more("light", { hook: glows("crook", moment.steps, 12) })
    },
  },
  "strike crook": {
    keys: [
      { steps: 8, ease: easeOut, pose: LUNGES },
      {
        after: 9,
        steps: 22,
        ease: linear,
        pose: {
          ...LUNGES,
          "hips.x": 48,
          "hips.y": 62,
          "torso.turn": 1,
          "head.turn": -0.44,
          "pole.x": 148,
          "pole.y": -132,
          "nearFoot.x": -92,
          "nearFoot.y": -26,
          "nearCape.turn": 1.35,
        },
      },
    ],
    stirs: ({ more }) => more("light", { hook: 1 }),
  },
  // He has gone too far: one foot is in the air, and an arm wheels to keep him up.
  "rest crook": {
    keys: [
      {
        steps: 9,
        ease: overshoot,
        pose: {
          ...LUNGES,
          "hips.x": 60,
          "hips.y": 50,
          "torso.turn": 1.2,
          "head.turn": -0.5,
          "pole.x": 156,
          "pole.y": -124,
          "nearFoot.x": -128,
          "nearFoot.y": -58,
          "nearFoot.turn": 1.1,
          "hold.near": 0,
          "nearArm.turn": 2.1,
          "nearArm.fore": 0.4,
          "nearHand.turn": 0.2,
          "nearCape.turn": 0.9,
          "farCape.turn": 0.3,
        },
      },
      {
        after: 13,
        steps: 12,
        pose: {
          ...LUNGES,
          "hips.x": 34,
          "hips.y": 52,
          "torso.turn": 0.78,
          "head.turn": 0.1,
          "pole.x": 120,
          "pole.y": -140,
          "nearFoot.x": -40,
          "nearFoot.turn": 0.2,
          "nearCape.turn": 0.4,
          "farCape.turn": 0,
          "jaw.open": 0.6,
        },
      },
    ],
    stirs: ({ steps, more }) => {
      more("light", { hook: Math.max(0, 1 - steps / 10) })
      if (steps < 13) more("nearArm", { turn: Math.sin(steps * 0.9) * 0.5 })
      pants(0.8)({ steps, more } as Moment)
    },
  },
}

// The sheep: he hides them under his mantle, which bulges. Then he throws it wide open, like
// the gate of a fold, and counts with one finger.
const HUGS: Pose = {
  "hips.y": 34,
  "torso.turn": 0.42,
  "torso.wide": 0.06,
  "head.turn": 0.2,
  "brows.y": -4,
  "nearHorn.turn": 0.8,
  "farHorn.turn": -0.8,
  "hold.far": 0,
  "cone.stiff": 1,
  "farArm.turn": -0.7,
  "farArm.fore": 1.9,
  "pole.x": -96,
  "pole.y": -236,
  "pole.turn": 3.0,
  "pole.up": 70,
  "nearCape.turn": -0.42,
  "farCape.turn": 0.38,
  "nearCape.wide": 0.1,
}
const OPENS: Pose = {
  "hips.y": -22,
  "nearFoot.turn": 0.3,
  "farFoot.turn": 0.3,
  "torso.turn": -0.22,
  "torso.tall": 0.1,
  "head.turn": -0.1,
  "brows.y": -10,
  "nearHorn.turn": 0.9,
  "farHorn.turn": -0.9,
  "pole.x": -150,
  "pole.y": -262,
  "pole.turn": 2.86,
  "pole.up": 92,
  "hold.far": 0,
  "cone.stiff": 1,
  "farArm.turn": -1.7,
  "farArm.fore": -0.12,
  "nearCape.turn": 1.85,
  "farCape.turn": -1.85,
  "jaw.open": 0.5,
}
const sheep: Record<string, Act> = {
  "windup sheep": {
    keys: [
      hears({ "head.turn": -0.2 }),
      { after: 8, steps: 12, pose: HUGS },
      { after: 28, steps: 12, ease: easeOut, pose: OPENS },
      {
        after: 41,
        steps: 10,
        ease: linear,
        pose: {
          ...OPENS,
          "torso.turn": -0.28,
          "nearCape.turn": 1.95,
          "farCape.turn": -1.98,
        },
      },
      {
        after: lastOf("sheep"),
        steps: 7,
        pose: {
          ...OPENS,
          "hips.y": -34,
          "torso.turn": -0.32,
          "head.turn": -0.26,
          "farArm.turn": -2.7,
          "farArm.fore": -0.2,
          "jaw.open": 0.95,
          "nearCape.turn": 2.15,
          "farCape.turn": -2.2,
        },
      },
    ],
    stirs: ({ steps, more }) => {
      // They can't keep still under there.
      if (steps > 14 && steps < 28) {
        more("nearCape", { wide: Math.sin(steps * 1.1) * 0.12 })
        more("farCape", { wide: Math.sin(steps * 1.3 + 1) * 0.14 })
        more("torso", { wide: Math.sin(steps * 0.9) * 0.04 })
      }
    },
  },
  "strike sheep": {
    keys: [
      {
        steps: 9,
        ease: easeOut,
        pose: {
          ...OPENS,
          "hips.y": 4,
          "torso.turn": 0.1,
          "head.turn": 0.06,
          "farArm.turn": -1.5,
          "nearCape.turn": 0.9,
          "farCape.turn": -0.8,
          "jaw.open": 0.2,
        },
      },
    ],
    // He counts, one for each, and his eyes get smaller.
    stirs: ({ steps, more }) => {
      const since = (steps - 1) % SHEEP_EVERY
      const counts = since < 16 ? Math.sin((since / 16) * Math.PI) : 0
      const draws =
        since > SHEEP_EVERY - 14
          ? Math.sin(((since - SHEEP_EVERY + 14) / 14) * Math.PI * 0.5)
          : 0
      more("farArm", { turn: counts * 0.35 - draws * 0.9 })
      more("torso", { turn: counts * 0.1 - draws * 0.12 })
      more("head", { turn: counts * 0.16 - draws * 0.16 })
      more("jaw", { open: counts * 0.6 + draws * 0.2 })
      more("hips", { y: counts * 10 - draws * 12 })
      more("farCape", { turn: counts * 0.2 - draws * 0.4 })
    },
  },
  "rest sheep": {
    keys: [
      {
        steps: 14,
        pose: { "jaw.open": 0.5, "torso.turn": 0.16, "head.turn": 0.2 },
      },
    ],
    stirs: pants(),
  },
}
const SHEEP_EVERY = 46

// The clocks: he digs one out from under his nightshirt, winds it up before his face, and
// leans back with a leg in the air, as one does who will throw it very far.
const PITCH: Pose = {
  "hips.x": -22,
  "hips.y": -4,
  "torso.turn": -0.56,
  "torso.tall": 0.06,
  "head.turn": 0.4,
  "brows.turn": 0.35,
  "nearHorn.turn": 0.9,
  "farHorn.turn": -0.1,
  "farFoot.x": 92,
  "farFoot.y": -84,
  "farFoot.turn": -0.7,
  "nearFoot.x": 0,
  ...DROPPED,
  "nearArm.turn": 1.75,
  "nearArm.fore": 0.2,
  "farArm.turn": -1.5,
  "farArm.fore": -0.15,
  "nearHand.turn": 0.3,
  "nearCape.turn": 0.2,
  "farCape.turn": -0.1,
  "jaw.open": 0.3,
}
const THROWN: Pose = {
  "hips.x": 30,
  "hips.y": 34,
  "torso.turn": 0.72,
  "head.turn": -0.3,
  "brows.turn": 0.3,
  "nearHorn.turn": 1.1,
  "farHorn.turn": 0.1,
  "farFoot.x": 56,
  "nearFoot.x": -60,
  "nearFoot.turn": 0.8,
  ...DROPPED,
  "nearArm.turn": -1.5,
  "nearArm.fore": -0.2,
  "farArm.turn": 1,
  "farArm.fore": -1.4,
  "nearCape.turn": 1.3,
  "farCape.turn": 0.2,
  "jaw.open": 0.7,
  "tail.turn": 0.8,
}
const WINDS: Pose = {
  "hips.y": 12,
  "torso.turn": 0.02,
  "head.turn": 0.3,
  "brows.y": 4,
  "nearHorn.turn": 0.2,
  "farHorn.turn": -0.2,
  ...DROPPED,
  "nearArm.turn": -0.62,
  "nearArm.fore": -1.35,
  "farArm.turn": -0.5,
  "farArm.fore": -1.3,
  "nearCape.turn": 0.2,
}
const clocks: Record<string, Act> = {
  "windup clocks": {
    keys: [
      hears(),
      {
        after: 7,
        steps: 10,
        pose: {
          ...WINDS,
          "hips.y": 40,
          "torso.turn": 0.66,
          "head.turn": 0.3,
          "nearArm.turn": 0.5,
          "nearArm.fore": 0.3,
          "nearCape.turn": 0.8,
          "farArm.turn": -0.5,
          "farArm.fore": -0.4,
        },
      },
      { after: 19, steps: 9, ease: overshoot, pose: WINDS },
      { after: 38, steps: 13, ease: easeOut, pose: PITCH },
      {
        after: 51,
        steps: 9,
        ease: linear,
        pose: {
          ...PITCH,
          "torso.turn": -0.66,
          "farFoot.y": -100,
          "nearArm.turn": 1.95,
        },
      },
      {
        after: lastOf("clocks"),
        steps: 7,
        pose: {
          ...PITCH,
          "hips.x": -36,
          "torso.turn": -0.8,
          "head.turn": 0.55,
          "farFoot.y": -128,
          "farFoot.x": 122,
          "farArm.turn": -1.55,
          "nearArm.turn": 2.15,
          "nearArm.fore": 0.1,
          "nearArm.tall": 0.14,
          "nearCape.turn": 0.35,
          "farCape.turn": -0.3,
          "nearHorn.turn": 1.2,
          "farHorn.turn": -1,
          "jaw.open": 0.9,
        },
      },
    ],
    stirs(moment) {
      const { steps, more } = moment
      // Three turns of the key, and the last one is hard.
      if (steps > 24 && steps < 38)
        more("farArm", { fore: Math.sin(steps * 0.9) * 0.3 })
      if (steps > 24 && steps < 38)
        more("torso", { turn: Math.sin(steps * 0.9) * 0.05 })
      strains("clocks", 46)(moment)
    },
  },
  "strike clocks": {
    keys: [
      { steps: 4, ease: easeOut, pose: THROWN },
      {
        after: 5,
        steps: 4,
        pose: {
          ...THROWN,
          "torso.turn": 0.2,
          "nearArm.turn": 0.9,
          "nearArm.fore": 0.5,
        },
      },
      {
        after: 9,
        steps: 4,
        pose: {
          ...THROWN,
          "torso.turn": 0.86,
          "nearArm.turn": -2,
          "nearArm.fore": -0.3,
        },
      },
    ],
  },
  "rest clocks": {
    keys: [
      {
        steps: 8,
        ease: overshoot,
        pose: {
          ...THROWN,
          "hips.y": 46,
          "torso.turn": 1,
          "nearArm.turn": -0.3,
          "nearCape.turn": 0.6,
        },
      },
      {
        after: 11,
        steps: 15,
        pose: {
          "hips.y": 16,
          "torso.turn": 0.3,
          "head.turn": 0.3,
          "jaw.open": 0.5,
        },
      },
    ],
    stirs: pants(),
  },
}

// He is so tired that he falls over: one enormous yawn, with all that he has stretched out.
// Then he goes back on his heels like a tree that has been cut, and comes down.
const YAWNS: Pose = {
  "hips.y": -16,
  "torso.turn": -0.24,
  "torso.tall": 0.18,
  "head.turn": -0.5,
  "brows.y": -14,
  "brows.turn": -0.3,
  "nearHorn.turn": 1.2,
  "farHorn.turn": -1.2,
  "hold.near": 0,
  "hold.far": 0,
  "nearArm.turn": 2.5,
  "nearArm.fore": 0.5,
  "farArm.turn": -2.5,
  "farArm.fore": -0.5,
  "nearArm.tall": 0.16,
  "farArm.tall": 0.16,
  ...DROPPED,
  "nearCape.turn": 0.7,
  "farCape.turn": -0.8,
  "jaw.open": 1.35,
  "tail.turn": -0.3,
}
const LEANS: Pose = {
  ...YAWNS,
  "all.turn": -0.24,
  "hips.y": -2,
  "torso.turn": -0.06,
  "head.turn": -0.3,
  "nearArm.turn": 1.9,
  "nearArm.fore": 0.3,
  "farArm.turn": -1.9,
  "farArm.fore": -0.3,
  "farFoot.turn": -0.5,
  "nearFoot.turn": -0.35,
  "jaw.open": 0.35,
  "brows.turn": -0.4,
}
const FLAT: Pose = {
  ...DROPPED,
  "all.turn": 1.5,
  "all.y": -40,
  "hips.y": 0,
  "torso.turn": 0.03,
  "head.turn": -0.16,
  "nearHorn.turn": -0.7,
  "farHorn.turn": -0.3,
  "hold.near": 0,
  "hold.far": 0,
  "nearArm.turn": -2.9,
  "nearArm.fore": -0.1,
  "farArm.turn": -3.05,
  "farArm.fore": 0.1,
  "nearFoot.turn": 0.9,
  "farFoot.turn": 0.9,
  "crown.y": -10,
  "crown.turn": 0.2,
  "jaw.open": 0.3,
  "nearCape.turn": 0.1,
  "farCape.turn": 0.05,
}
const topple: Record<string, Act> = {
  "windup topple": {
    keys: [
      // He nods off where he stands.
      {
        steps: 12,
        ease: easeIn,
        pose: {
          "hips.y": 22,
          "torso.turn": 0.4,
          "head.turn": 0.6,
          "brows.y": 5,
          "nearHorn.turn": 1,
          "farHorn.turn": -1,
        },
      },
      { after: 14, steps: 18, ease: easeOut, pose: YAWNS },
      { after: 42, steps: 18, ease: creep, pose: LEANS },
      {
        after: lastOf("topple"),
        steps: 9,
        ease: easeOut,
        pose: {
          ...LEANS,
          "all.turn": -0.33,
          "torso.turn": -0.16,
          "nearArm.turn": 2.5,
          "farArm.turn": -2.4,
          "farFoot.turn": -0.95,
          "farFoot.x": 16,
          "jaw.open": 0.9,
          "nearCape.turn": 1,
          "farCape.turn": -1.1,
        },
      },
    ],
    stirs: ({ steps, more }) => {
      const yawns = steps > 20 && steps < 42 ? 1 : 0
      more("jaw", { open: yawns * Math.sin(steps * 0.3) * 0.08 })
      const sways = Math.min(1, Math.max(0, (steps - 42) / 16))
      more("all", { turn: Math.sin(steps / 5) * 0.09 * sways })
      more("nearArm", { turn: Math.sin(steps / 3) * 0.6 * sways })
      more("farArm", { turn: -Math.sin(steps / 3 + 1) * 0.6 * sways })
    },
  },
  "strike topple": {
    keys: [
      {
        steps: 15,
        ease: (part) => part * (0.22 + 0.78 * part),
        pose: {
          ...FLAT,
          "torso.tall": 0.08,
          "nearCape.turn": 0.8,
          "farCape.turn": 1,
          "tail.turn": 1,
          "jaw.open": 0.8,
          "nearArm.turn": -2.2,
          "farArm.turn": -2,
        },
      },
    ],
  },
  // He bounces once, and sleeps. His feet come down last.
  "rest topple": {
    keys: [
      {
        steps: 4,
        pose: {
          ...FLAT,
          "all.y": -30,
          "all.turn": 1.56,
          "nearFoot.y": -50,
          "farFoot.y": -34,
          "torso.tall": -0.05,
        },
      },
      {
        after: 5,
        steps: 7,
        ease: easeOut,
        pose: { ...FLAT, "all.y": -62, "all.turn": 1.44 },
      },
      { after: 13, steps: 6, ease: easeIn, pose: FLAT },
    ],
    stirs: ({ steps, more }) => {
      const snores =
        Math.max(0, Math.min(1, (steps - 16) / 10)) * Math.sin(steps / 9)
      more("torso", { wide: snores * 0.05, tall: snores * 0.015 })
      more("jaw", { open: snores * 0.25 })
      more("tail", { turn: -snores * 0.35 })
      more("moustache", { y: snores * 2 })
    },
  },
  "rest rises": {
    keys: [
      {
        steps: 15,
        ease: (part) => 1 - (1 - part) ** 3,
        pose: {
          "hips.y": 20,
          "head.turn": 0.3,
          "brows.y": -6,
          "torso.turn": 0.2,
        },
      },
    ],
  },
}

/** He has to yawn, and hangs on his pole meanwhile. */
const HANGS: Pose = {
  "hips.y": 26,
  "torso.turn": 0.34,
  "head.turn": -0.34,
  "brows.y": -8,
  "brows.turn": -0.3,
  "nearHorn.turn": 1.1,
  "farHorn.turn": -1.1,
  "hold.near": 0,
  "nearArm.turn": -0.9,
  "nearArm.fore": -2.1,
  "pole.x": 178,
  "pole.y": -244,
  "pole.turn": 3.06,
  "cone.stiff": 1,
  "pole.up": 82,
  "nearCape.turn": 0.06,
  "farCape.turn": -0.02,
  "jaw.open": 1.15,
}
const WORN: Pose = {
  ...HANGS,
  "hips.y": 38,
  "torso.turn": 0.54,
  "head.turn": 0.34,
  "brows.y": 5,
  "brows.turn": -0.35,
  "nearHorn.turn": 1.2,
  "farHorn.turn": -1.2,
  "hold.near": 1,
  "jaw.open": 0.3,
  "pole.apart": -4,
}
const EMPTY: Pose = {
  "hold.near": 0,
  "hold.far": 0,
  "nearHorn.turn": 1.1,
  "farHorn.turn": -1.1,
  "brows.turn": -0.3,
}
const others: Record<string, Act> = {
  idle: {
    keys: [{ steps: 14, pose: {} }],
    stirs: ({ time, more }) => {
      const breath = Math.sin(time / 30)
      more("torso", { tall: breath * 0.028 })
      // He can't stand still either: his weight goes from one leg to the other.
      const sways = Math.sin(time / 47)
      more("hips", { x: sways * 9, y: Math.abs(sways) * 4 })
      more("torso", { turn: -sways * 0.05 })
      more("head", { turn: sways * 0.09 + Math.sin(time / 71) * 0.07 })
      more("pole", { turn: sways * 0.05 })
      more("nearCape", { turn: breath * 0.03 })
      more("farCape", { turn: -breath * 0.03 })
      // His ears turn about by themselves, each after something else.
      more("nearHorn", { turn: Math.sin(time / 19) * 0.24 })
      more("farHorn", { turn: Math.sin(time / 13 + 2) * 0.2 })
      // Now and then he nods off, and starts up at once.
      const nod = time % 190
      if (nod < 46) {
        const part = nod / 46
        more("head", { turn: part * part * 0.5, y: part * 6 })
        more("torso", { turn: part * part * 0.16 })
        more("brows", { y: part * 5 })
      } else if (nod < 60) {
        const part = Math.cos(((nod - 46) / 14) * Math.PI * 0.5)
        more("head", { turn: -part * 0.24 })
        more("brows", { y: -part * 13 })
        more("nearHorn", { turn: -part * 0.5, tall: part * 0.25 })
        more("farHorn", { turn: part * 0.5, tall: part * 0.25 })
        more("crown", { y: -part * 12 })
      }
      // The floor is cold: one foot warms the other.
      const rub = (time % 260) - 130
      if (rub > 0 && rub < 64) {
        const lifts = Math.sin((rub / 64) * Math.PI)
        more("farFoot", {
          x: -lifts * 26,
          y: -lifts * 20 + Math.sin(rub * 0.5) * 5 * lifts,
          turn: lifts * 0.3,
        })
        more("hips", { x: -lifts * 7 })
      }
    },
  },
  // He stands with his back bent, and both ears down. Then somebody opens the door.
  "idle wake": {
    keys: [
      { steps: 1, pose: { ...WORN, "jaw.open": 0.2 } },
      {
        after: 30,
        steps: 8,
        ease: overshoot,
        pose: {
          ...HEARS,
          "pole.x": 150,
          "pole.y": -262,
          "pole.turn": 3.06,
          "cone.stiff": 1,
          "pole.up": 100,
        },
      },
      {
        after: 50,
        steps: 14,
        pose: {
          ...HEARS,
          "torso.turn": 0.3,
          "head.turn": 0.1,
          "jaw.open": 0.1,
          "nearHorn.turn": 0.9,
          "farHorn.turn": 0.3,
          "pole.x": 152,
          "pole.y": -244,
          "pole.turn": 3.06,
          "cone.stiff": 1,
          "pole.up": 82,
          "brows.turn": 0.3,
        },
      },
      {
        after: 70,
        steps: 9,
        pose: { "torso.turn": -0.1, "jaw.open": 0.9, "head.turn": -0.1 },
      },
    ],
  },
  rest: { keys: [{ steps: 12, pose: {} }], stirs: pants() },
  // He hangs on his pole, and yawns. One hand flutters before it, as he was well brought up.
  "rest tired": {
    keys: [
      { steps: 12, ease: easeOut, pose: HANGS },
      { after: 42, steps: 14, pose: WORN },
    ],
    stirs: (moment) => {
      const { steps, more } = moment
      if (steps > 10 && steps < 42)
        more("nearHand", { turn: Math.sin(steps * 0.75) * 0.5 })
      if (steps < 42) more("jaw", { open: Math.sin(steps * 0.25) * 0.1 })
      else pants(1.3)(moment)
    },
  },
  "rest crack": {
    keys: [
      {
        steps: 5,
        ease: easeOut,
        pose: {
          "hips.y": -10,
          "torso.turn": -0.5,
          "head.turn": -0.5,
          "brows.y": -14,
          "nearHorn.turn": 1.3,
          "farHorn.turn": -1.3,
          "hold.near": 0,
          "nearArm.turn": -2.6,
          "nearArm.fore": 0.6,
          "mask.y": 7,
          "mask.turn": 0.16,
          "jaw.open": 1.2,
          "nearCape.turn": 1,
          "farCape.turn": -1,
          "pole.x": 60,
          "pole.y": -250,
          "pole.turn": 0.4,
          "pole.up": 210,
        },
      },
      {
        after: 20,
        steps: 18,
        pose: {
          "torso.turn": 0.3,
          "head.turn": 0.2,
          "mask.y": 7,
          "mask.turn": 0.1,
          "hold.near": 0,
          "nearArm.turn": -2.7,
          "nearArm.fore": -0.5,
          "jaw.open": 0.4,
          "pole.x": 152,
          "pole.y": -244,
          "pole.turn": 3.06,
          "cone.stiff": 1,
          "pole.up": 82,
        },
      },
    ],
  },
  // It rings in there, and nothing else gets in.
  "rest deaf": {
    keys: [
      {
        steps: 6,
        ease: overshoot,
        pose: {
          "hips.y": -14,
          "torso.turn": -0.3,
          "head.turn": -0.3,
          "brows.y": -14,
          "hold.near": 0,
          "hold.far": 0,
          "nearArm.turn": 2.5,
          "nearArm.fore": 1.3,
          "farArm.turn": -2.5,
          "farArm.fore": -1.3,
          "nearHorn.turn": 0.5,
          "farHorn.turn": -0.5,
          "mask.y": 9,
          "mask.turn": 0.22,
          "crown.y": -12,
          "crown.turn": 0.2,
          "jaw.open": 1.3,
          ...DROPPED,

          "nearCape.turn": 0.8,
          "farCape.turn": -0.8,
        },
      },
      {
        after: 26,
        steps: 16,
        pose: {
          "hips.y": 26,
          "torso.turn": 0.14,
          "head.turn": 0.16,
          "hold.near": 0,
          "hold.far": 0,
          "nearArm.turn": 2.4,
          "nearArm.fore": 1.6,
          "farArm.turn": -2.4,
          "farArm.fore": -1.6,
          "nearHorn.turn": 0.7,
          "farHorn.turn": -0.7,
          "mask.y": 9,
          "mask.turn": 0.22,
          "crown.y": -8,
          "crown.turn": 0.2,
          "jaw.open": 0.5,
          ...DROPPED,
        },
      },
    ],
    stirs: ({ steps, more }) => {
      const rings = Math.max(0.25, 1 - steps / 100)
      const by = Math.sin(steps * 1.9) * rings
      more("nearHorn", { turn: by * 0.2, tall: by * 0.1 })
      more("farHorn", { turn: by * 0.2, tall: -by * 0.1 })
      more("head", { turn: by * 0.05 })
      // His head goes round and round.
      more("torso", { turn: Math.sin(steps / 9) * 0.16 * rings })
      more("hips", { x: Math.cos(steps / 9) * 12 * rings })
    },
  },
  // The end of him: he lets go of everything, yawns, and walks to his bed as sleepwalkers do.
  "rest nods": {
    keys: [
      {
        steps: 12,
        ease: easeOut,
        pose: {
          ...EMPTY,
          "hips.y": -14,
          "torso.turn": -0.2,
          "torso.tall": 0.12,
          "head.turn": -0.46,
          "brows.y": -12,
          "nearArm.turn": 2.6,
          "nearArm.fore": 0.5,
          "farArm.turn": -2.6,
          "farArm.fore": -0.5,
          "nearCape.turn": 0.5,
          "farCape.turn": -0.5,
          "jaw.open": 1.35,
        },
      },
      {
        after: 18,
        steps: 16,
        pose: {
          ...EMPTY,
          "hips.y": 20,
          "torso.turn": 0.3,
          "head.turn": 0.5,
          "nearArm.turn": 0.1,
          "farArm.turn": -0.4,
          "jaw.open": 0.2,
        },
      },
    ],
  },
  "idle sleepwalks": {
    keys: [
      {
        steps: 12,
        ease: overshoot,
        pose: {
          ...EMPTY,
          "head.turn": 0.12,
          "nearArm.turn": -1.5,
          "nearArm.fore": -0.12,
          "farArm.turn": -1.75,
          "farArm.fore": 0.1,
          "nearHand.turn": 0.9,
          "farHand.turn": 0.9,
          "jaw.open": 0.3,
        },
      },
    ],
    stirs: ({ steps, more }) => {
      more("nearArm", { turn: Math.sin(steps / 5) * 0.09 })
      more("farArm", { turn: Math.sin(steps / 5 + 1.4) * 0.09 })
    },
  },
  "idle bed": {
    keys: [
      {
        steps: 30,
        pose: {
          ...EMPTY,
          "torso.turn": 0,
          "nearArm.turn": -0.3,
          "nearArm.fore": -1.3,
          "farArm.turn": 0.1,
          "farArm.fore": -1.5,
          "nearCape.turn": 0.02,
          "farCape.turn": -0.04,
        },
      },
    ],
    stirs: ({ steps, more }) => {
      const snores = Math.sin(steps / 13)
      more("torso", { wide: snores * 0.06, tall: snores * 0.02 })
      more("jaw", { open: 0.2 + snores * 0.2 })
      more("tail", { turn: snores * 0.3 })
    },
  },
  // At last. He sleeps on his pole, and his nightcap goes up and down with it.
  "rest doze": {
    keys: [
      {
        steps: 10,
        ease: easeOut,
        pose: {
          ...HANGS,
          "hold.near": 1,
          "jaw.open": 1.3,
          "torso.turn": -0.06,
          "head.turn": -0.5,
        },
      },
      {
        after: 14,
        steps: 26,
        ease: easeOut,
        pose: {
          ...WORN,
          "hips.y": 48,
          "torso.turn": 0.66,
          "head.turn": 0.46,
          "crown.x": 9,
          "crown.y": 3,
          "crown.turn": 0.3,
          "pole.x": 190,
          "pole.y": -218,
          "pole.up": 56,
        },
      },
    ],
    stirs: ({ steps, more }) => {
      const snores = Math.sin(steps / 13) * Math.min(1, steps / 40)
      more("torso", {
        turn: -snores * 0.06,
        tall: snores * 0.04,
        wide: snores * 0.03,
      })
      more("head", { turn: -snores * 0.08 })
      more("jaw", { open: snores * 0.3 })
      more("tail", { turn: -snores * 0.7 })
      more("nearHorn", { turn: snores * 0.12 })
      more("farHorn", { turn: -snores * 0.12 })
    },
  },
}

const ALL = { ...others, ...snuff, ...crook, ...sheep, ...clocks, ...topple }
/** All that any of his poses moves, where it belongs. */
const NOWHERE: Pose = Object.fromEntries(
  Object.values(ALL).flatMap(({ keys }) =>
    keys.flatMap(({ pose }) => Object.keys(pose).map((name) => [name, 0])),
  ),
)
/** Every one of these poses names all of that. */
export const ACTS: Readonly<Record<string, Act>> = Object.fromEntries(
  Object.entries(ALL).map(([name, { keys, stirs }]) => [
    name,
    {
      stirs,
      keys: keys.map((key) => ({
        ...key,
        pose: { ...NOWHERE, ...STANDS, ...key.pose },
      })),
    },
  ]),
)

/** What he does now, by the name of its poses. */
export const actOf = (foe: Foe): string => {
  const { mood, attack } = foe
  const isUp = attack === "topple" && mood === "rest" && !isFlat(foe)
  const name = `${mood} ${isUp ? "rises" : attack}`
  return name in ACTS ? name : mood in ACTS ? mood : "idle"
}

const SLIPS = ["topple", "deaf", "crack"]
/** What is sewn onto his mask says what he feels, as he has his eyes shut behind it. */
export const maskOf = (foe: Foe): string => {
  const { mood, attack, moodSteps } = foe
  if (mood === "rest") {
    if (SLIPS.includes(attack)) return "slipped"
    return attack === "doze" || attack === "nods" ? "smiles" : "sleeps"
  }
  if (attack === "topple") return "sleeps"
  if (attack === "wake") return moodSteps > 28 ? "starts" : "sleeps"
  if (mood === "idle") return attack ? "smiles" : "sleeps"
  if (mood === "windup" && moodSteps < 12) return "starts"
  if (attack === "sheep") return "smiles"
  const isLast = mood === "windup" && moodSteps >= lastOf(attack)
  return isLast || mood === "strike" ? "strains" : "cross"
}

/** What his hands do, while they don't hold on to the pole. */
export const handOf = (foe: Foe, side: "near" | "far"): string => {
  const { mood, attack } = foe
  if (attack === "sheep" && side === "far") return "points"
  if (attack === "topple" || attack === "tired" || isOpen(foe)) return "open"
  return mood === "rest" || mood === "idle" ? "open" : "fist"
}
/** He has one of his clocks in his hand. */
export const hasClock = ({ attack, mood, moodSteps }: Foe) =>
  attack === "clocks" &&
  ((mood === "windup" && moodSteps > 17) ||
    (mood === "strike" && moodSteps > 4 && moodSteps < 10))
