import { ATTACKS, LETS_GO } from "@/src/sim/foes/stenotaphAttacks"
import { creep, type Ease, easeIn, easeOut, overshoot, thump } from "../pose"
import type { FoeGlass } from "./figure"

/*
 * How the Stenotaph acts. Each wind-up goes the same way: he notices, gathers as far as he
 * can against the way of the blow, holds his breath, and then his spectacles fall back onto
 * his nose, always so long before he lets go. What he gathers looks like nothing else that
 * he does, also as a mere outline.
 */

type Poses = FoeGlass["poses"]
type Key = Poses[string]
type Pose = Key["pose"]

/**
 * An arm: how far it is raised ahead, or behind him if that is below 0, from where it
 * hangs down. First the upper arm, then the lower one, and how much longer it gets.
 */
type Arm = readonly [upper: number, lower: number, long?: number]
type Held = Readonly<{
  near: Arm
  far: Arm
  /** Where the feather of his pen points: 0 is ahead, and -PI / 2 is up. */
  pen?: number
  /** It is as large as he is mad about it: 0 is all of it, and -1 is nothing. */
  size?: number
}>

/** His pen, while he only writes with it. */
const SMALL = -0.46
const GONE = -1
const UP = -Math.PI / 2
/** The nib is ahead. */
const LEVEL = -Math.PI

/** What he does with his arms and his pen. */
const holds = ({ near, far, pen = UP, size = SMALL }: Held): Pose => ({
  nearArm: { turn: -near[0], tall: near[2] ?? 0 },
  nearFore: { turn: near[0] - near[1] },
  farArm: { turn: -far[0], tall: far[2] ?? 0 },
  farFore: { turn: far[0] - far[1] },
  quill: { turn: pen + near[1], wide: size, tall: size },
  // Paper hangs straight down, or stands up in his hand.
  scroll: { turn: near[1] },
  sheet: { turn: far[1] - Math.PI },
})

const key = (pose: Pose, steps: number, ease: Ease = easeOut) => ({
  pose,
  steps,
  ease,
})
const later = (after: number, pose: Pose, steps: number, ease?: Ease) => ({
  after,
  ...key(pose, steps, ease),
})

const READY: Pose = {
  ...holds({ near: [-0.2, 2.55], far: [0.1, 0.85], pen: -1.75 }),
}
/** Somebody is there! All of him hops, before anything else. */
const NOTICES: Pose = {
  ...holds({ near: [0.8, 1.7], far: [-0.8, -1.3], pen: -1.3 }),
  slab: { y: -20, tall: 0.03 },
  hood: { y: -5 },
  farBrow: { y: -9 },
  nearBrow: { y: -9 },
  daisy: { turn: 0.3 },
}
const STARTS = 7
const winds = (...next: NonNullable<Key["next"]>): Key => ({
  ...key(NOTICES, 5),
  next,
})
/** Brows that are drawn together, and brows that go up at their middle. */
const CROSS: Pose = {
  farBrow: { turn: 0.42, y: 5, x: 3 },
  nearBrow: { turn: -0.42, y: 5, x: -3 },
}
const AGHAST: Pose = {
  farBrow: { turn: -0.4, y: -11 },
  nearBrow: { turn: 0.4, y: -11 },
}
const WEARY: Pose = {
  farBrow: { turn: -0.35, y: 3 },
  nearBrow: { turn: 0.35, y: 3 },
}

/* He coils up like a spring, until he is hardly half as high. */
const PLANTED = { near: [1.15, 0.15], far: [-1.15, -0.15] } as const
const coils = (by: number): Pose => ({
  ...holds({ ...PLANTED, pen: -2.2, size: -0.5 }),
  ...CROSS,
  all: { tall: -0.13 - by * 0.15, wide: 0.06 + by * 0.1 },
  slab: { y: 20 + by * 24, wide: 0.03 + by * 0.03 },
  hood: { y: 4 + by * 7 },
  nearFoot: { x: 16 + by * 10, turn: -0.06 },
  farFoot: { x: -16 - by * 10, turn: 0.06 },
})

/* He leans back as far as a stone can, and a little farther. */
const WIDE_ARMS = { near: [1.9, 2.1], far: [-1.9, -2.1] } as const
const leans = (by: number, pose: Pose = {}): Pose => ({
  ...holds({ ...WIDE_ARMS, pen: -1.9 }),
  ...AGHAST,
  all: { turn: -0.52 * by, tall: 0.05 * by },
  slab: { y: -14 * by, turn: -0.05 * by },
  nearFoot: { turn: -0.55 * by, y: -8 * by, x: 8 * by },
  hood: { y: 5 },
  plate: { turn: 0.12 * by },
  ...pose,
})
const LIES: Pose = { all: { turn: Math.PI / 2, y: -92 } }

/* His pen goes up over him, until all of its feather stands in the air. */
const raises = (by: number, pen = -1.95): Pose => ({
  ...holds({
    near: [2.5 + by * 0.35, 3.0 + by * 0.25, 0.12 + by * 0.14],
    far: [-1.3 - by * 0.3, -1.5 - by * 0.5, 0.1],
    pen,
    size: -0.12 + by * 0.24,
  }),
  ...CROSS,
  all: { turn: -0.05 - by * 0.07, tall: 0.02 + by * 0.03 },
  slab: { y: -26 - by * 16, x: -8 - by * 6, turn: -0.07 - by * 0.06 },
  hood: { x: 6, y: 3 },
  nearFoot: { x: 8 },
  farFoot: { x: -10, turn: 0.05 },
})

/* A low line: he goes down, and draws his pen far back over the floor. */
const scythes = (by: number): Pose => ({
  ...holds({
    near: [-0.75 - by * 0.25, -1.15 - by * 0.25, 0.25 + by * 0.25],
    far: [-1.5 - by * 0.2, -1.9 - by * 0.3, 0.1],
    pen: -Math.PI + 0.1 - by * 0.06,
    size: -0.1 + by * 0.2,
  }),
  ...CROSS,
  all: { tall: -0.09 - by * 0.07, wide: 0.05 + by * 0.04 },
  slab: { y: 22 + by * 12, x: -10 - by * 8, turn: 0.07 + by * 0.05 },
  hood: { x: 9, y: 6 },
  nearFoot: { x: 24 },
  farFoot: { x: -22, turn: 0.08 },
})
/* A high one: he gets up on his toes, and has his pen level over his head. */
const levels = (by: number): Pose => ({
  ...holds({
    near: [2.45 + by * 0.2, 3.1, 0.1 + by * 0.16],
    far: [-2.45 - by * 0.2, -3.1, 0.1 + by * 0.16],
    pen: LEVEL,
    size: -0.08 + by * 0.24,
  }),
  ...CROSS,
  all: { tall: 0.03 + by * 0.04, wide: -0.03 },
  slab: { y: -34 - by * 18 },
  hood: { y: 5 },
  nearFoot: { x: -8, turn: 0.2 },
  farFoot: { x: 8, turn: -0.2 },
})

/* He holds all of it far away from him, and has a finger up. */
const quotes = (by: number): Pose => ({
  ...holds({
    near: [2.1, 2.35 + by * 0.1, 0.1 + by * 0.1],
    far: [-2.5 - by * 0.2, -3.05, 0.1 + by * 0.2],
    size: GONE,
  }),
  farBrow: { y: -10, turn: -0.15 },
  nearBrow: { y: -4, turn: 0.1 },
  all: { turn: -0.05 - by * 0.05, tall: 0.03 },
  slab: { y: -18 - by * 14, wide: 0.02 + by * 0.04, tall: by * 0.04 },
  hood: { x: 5, y: -3, turn: -0.06 },
})

const SLUMPS: Pose = {
  ...holds({ near: [0.35, 0.25], far: [-0.25, -0.05], pen: -0.3 }),
  ...WEARY,
  all: { tall: -0.06, wide: 0.03 },
  slab: { y: 24, turn: 0.07 },
  hood: { y: 13, turn: 0.05 },
  daisy: { turn: 0.9 },
}

/** He holds his sheet before him, and his pen goes over it. */
const WRITES: Pose = {
  ...holds({ near: [-0.1, -1.75], far: [0.15, 1.2], pen: -1.05 }),
  slab: { y: 8, turn: 0.045 },
  hood: { y: 9, turn: 0.04 },
  farBrow: { y: 2 },
  nearBrow: { y: 2 },
}

/*
 * How each blow ends. He lets go a few steps before it counts, so that his pen is there
 * when it does, and when all stands still for a moment because it has hit.
 */
const CROSSES: Pose = {
  ...holds({
    near: [1.35, 1.45, 0.2],
    far: [-1.9, -2.5],
    pen: -0.2,
    size: -0.14,
  }),
  ...CROSS,
  all: { turn: 0.04, tall: -0.05 },
  slab: { y: 4, x: 20, turn: 0.13 },
  hood: { x: 8, y: 6 },
}
const CROSSES_BACK: Pose = {
  ...holds({
    near: [1.9, 2.2, 0.2],
    far: [-1.1, -1.5],
    pen: -1.1,
    size: -0.14,
  }),
  ...CROSS,
  all: { turn: 0.05 },
  slab: { y: -18, x: 16, turn: 0.07 },
  hood: { x: 8 },
}
/** Over the top, and only then along the floor: else its nib would dig itself in. */
const MOWS_OVER: Pose = {
  ...holds({
    near: [1.9, 2.9],
    far: [-1.6, -2],
    pen: -1.5,
    size: -0.5,
  }),
  ...CROSS,
  all: { tall: -0.06, wide: 0.03 },
  slab: { y: 6, x: 10, turn: 0.08 },
  hood: { x: 9, y: 5 },
  nearFoot: { x: 26 },
  farFoot: { x: -24 },
}
const MOWS: Pose = {
  ...holds({
    near: [1.45, 1.52, 0.2],
    far: [-1.7, -2.1],
    pen: -0.14,
    size: -0.1,
  }),
  ...CROSS,
  all: { tall: -0.12, wide: 0.07 },
  slab: { y: 24, x: 20, turn: 0.13 },
  hood: { x: 9, y: 5 },
  nearFoot: { x: 26 },
  farFoot: { x: -24 },
}
const SLASHES: Pose = {
  ...holds({
    near: [1.6, 1.68, 0.2],
    far: [-1.6, -1.9, 0.1],
    pen: -0.2,
    size: -0.1,
  }),
  ...CROSS,
  slab: { y: -14, x: 14, turn: 0.05 },
  hood: { x: 9 },
}
const DOTS: Pose = {
  ...holds({
    near: [1.25, 1.0, 0.15],
    far: [-0.7, -0.2],
    pen: -1.3,
    size: 0,
  }),
  ...CROSS,
  all: { tall: -0.13, wide: 0.07 },
  slab: { y: 26, turn: 0.05 },
  hood: { y: 12 },
}
const SPREADS: Pose = {
  ...holds({
    near: [1, 0.85, 0.2],
    far: [-0.9, -0.3, 0.2],
    pen: -0.35,
    size: -0.1,
  }),
  ...CROSS,
  all: { tall: -0.1, wide: 0.06 },
  slab: { y: 24 },
  hood: { y: 10 },
}
const letsGo = (attack: string, pose: Pose, steps = LETS_GO) =>
  later(ATTACKS[attack].windupSteps - steps, pose, 4, easeIn)

export const poses: Poses = {
  idle: key(READY, 14),
  "idle wake": key({ ...WRITES, hood: { y: 11, turn: 0.07 } }, 16),
  "idle notes": key({ ...WRITES, all: { tall: -0.02 } }, 10),
  // It hurts, he is cross, and then he turns the page with both arms.
  "idle crack": {
    ...key(
      {
        ...holds({ near: [1.7, 2.2], far: [-1.7, -2.2], pen: -1.2 }),
        ...AGHAST,
        all: { turn: -0.13 },
        slab: { y: -40, turn: -0.08 },
        hood: { y: -6 },
      },
      5,
    ),
    next: [
      later(
        14,
        {
          ...holds({ near: [0.5, 1.3], far: [-0.5, -1.3], pen: -2.4 }),
          ...CROSS,
          all: { tall: -0.14, wide: 0.06 },
          slab: { y: 30 },
          hood: { y: 10 },
        },
        16,
        creep,
      ),
      later(
        38,
        {
          ...holds({
            near: [2.0, 1.75, 0.3],
            far: [1.3, 1.6, 0.2],
            pen: -2.9,
          }),
          ...CROSS,
          slab: { y: -18, x: 10, turn: 0.13 },
          hood: { x: 8 },
        },
        9,
      ),
      later(
        50,
        {
          ...holds({
            near: [-1.1, -1.9, 0.2],
            far: [-1.9, -1.75, 0.3],
            pen: -3.9,
          }),
          ...CROSS,
          slab: { y: -18, x: -12, turn: -0.13 },
          hood: { x: -8 },
        },
        12,
      ),
      later(70, READY, 12),
    ],
  },
  // He lets go of his pen, for the first time.
  "idle home": key(
    {
      ...holds({ near: [0.1, 0.05], far: [-0.1, -0.05], size: GONE }),
      farBrow: { y: -4, turn: -0.15 },
      nearBrow: { y: -4, turn: 0.15 },
    },
    14,
  ),

  "windup stamp": winds(
    later(STARTS, coils(0.3), 17),
    later(26, coils(0.85), 24, creep),
    later(50, coils(1.4), 6),
  ),
  "strike stamp": {
    ...key(
      {
        ...holds({
          near: [0.15, 0.05, 0.2],
          far: [-0.15, -0.05, 0.2],
          pen: LEVEL / 2,
        }),
        all: { tall: 0.24, wide: -0.13 },
        slab: { y: -34 },
        hood: { y: -8 },
        nearFoot: { y: 8, x: -12, turn: 0.5 },
        farFoot: { y: 8, x: 12, turn: -0.4 },
      },
      4,
    ),
    next: [
      // At the top he has a moment to look down.
      later(
        13,
        {
          ...holds({ near: [1.9, 2.3], far: [-1.9, -2.3], pen: -1.1 }),
          ...CROSS,
          all: { tall: -0.04, turn: 0.1 },
          slab: { y: 10 },
          hood: { y: 12 },
          nearFoot: { y: -6, x: 8 },
          farFoot: { y: -6, x: -8 },
        },
        11,
      ),
      later(
        27,
        {
          ...holds({
            near: [2.7, 3.05, 0.2],
            far: [-2.7, -3.05, 0.2],
            pen: -1.5,
            size: -0.3,
          }),
          ...CROSS,
          all: { tall: 0.17, wide: -0.08 },
          slab: { y: -22 },
          hood: { y: 14 },
          nearFoot: { y: 12, x: 4 },
          farFoot: { y: 12, x: -4 },
        },
        8,
      ),
      later(
        44,
        {
          ...holds({
            near: [1.3, 0.35],
            far: [-1.3, -0.35],
            pen: -2.3,
          }),
          ...CROSS,
          all: { tall: -0.24, wide: 0.17 },
          slab: { y: 38 },
          hood: { y: 12 },
          nearFoot: { x: 26 },
          farFoot: { x: -26 },
        },
        2,
      ),
    ],
  },
  "rest stamp": {
    ...key({ ...READY, all: { tall: 0.05 }, slab: { y: -16 } }, 9, overshoot),
    next: [later(10, SLUMPS, 12)],
  },

  "windup flop": winds(
    later(
      STARTS,
      leans(0.55, { ...holds({ near: [1.6, 1.6], far: [-1.6, -1.6] }) }),
      16,
    ),
    later(46, leans(0.95), 10),
    later(58, leans(1.16, { hood: { y: -7 } }), 11, creep),
  ),
  "strike flop": {
    ...key(
      {
        ...holds({
          near: [3.2, 3.3, 0.2],
          far: [-2.7, -2.9, 0.2],
          pen: -1.68,
        }),
        ...AGHAST,
        all: { ...LIES.all, tall: 0.1 },
        slab: { y: -12 },
      },
      5,
      easeIn,
    ),
    next: [
      later(
        6,
        {
          ...holds({ near: [3.25, 3.3], far: [-2.3, -1.9], pen: -1.68 }),
          ...AGHAST,
          ...LIES,
          slab: { y: 26, tall: -0.06, wide: 0.05 },
          nearFoot: { turn: -0.5, y: -10 },
          farFoot: { turn: 0.5, y: -10 },
        },
        6,
        thump,
      ),
    ],
  },
  "rest flop": key(
    {
      ...holds({ near: [3.25, 3.3], far: [-2.5, -3.3], pen: -1.68 }),
      ...WEARY,
      ...LIES,
      plate: { turn: 0.16 },
      daisy: { turn: 0.5 },
    },
    12,
  ),

  "windup cross": winds(
    later(STARTS, raises(0.5), 20),
    later(30, raises(0.9), 28, creep),
    later(60, raises(1.3, -2.25), 8),
    letsGo("cross", CROSSES),
  ),
  // It has come down already as the blow counts, and goes up again: two strokes.
  "strike cross": { ...key(CROSSES, 3), next: [later(6, CROSSES_BACK, 4)] },
  // The stroke was too much for him: he hangs on his pen, which is stuck.
  "rest cross": {
    ...key(
      {
        ...holds({
          near: [1.35, 1.25, 0.1],
          far: [0.4, 0.2],
          pen: -1.8,
          size: 0,
        }),
        ...WEARY,
        all: { tall: -0.03 },
        slab: { y: 16, x: 12, turn: 0.15 },
        hood: { y: 12, x: 6, turn: 0.08 },
        daisy: { turn: 0.8 },
      },
      7,
    ),
    next: [later(34, READY, 10)],
  },

  "windup rule low": winds(
    later(STARTS, scythes(0.5), 18),
    later(27, scythes(0.85), 26, creep),
    later(54, scythes(1.3), 7),
    later(ATTACKS.rule.windupSteps - LETS_GO - 2, MOWS_OVER, 3),
    letsGo("rule", MOWS, 3),
  ),
  "strike rule low": key(MOWS, 3),
  "windup rule high": winds(
    later(STARTS, levels(0.5), 18),
    later(27, levels(0.85), 26, creep),
    later(54, levels(1.3), 7),
    letsGo("rule", SLASHES),
  ),
  "strike rule high": key(SLASHES, 3),
  "rest rule low": {
    ...key({ ...SLUMPS, slab: { y: 26, x: 12, turn: 0.13 } }, 9),
    next: [later(32, READY, 10)],
  },
  "rest rule high": {
    ...key({ ...SLUMPS, slab: { y: 22, x: 8, turn: 0.1 } }, 9),
    next: [later(32, READY, 10)],
  },

  "windup reads": winds(
    later(STARTS, quotes(0.5), 14),
    later(24, quotes(0.9), 16, creep),
    later(42, quotes(1.25), 9),
  ),
  "strike reads": key(quotes(0.8), 7),

  "rest tired": {
    ...key(SLUMPS, 15),
    next: [
      // He wipes his brow with his sleeve, once there and once back.
      later(
        30,
        {
          ...SLUMPS,
          ...holds({ near: [0.35, 0.25], far: [-1.75, -3.9], pen: -0.3 }),
          hood: { y: 9, turn: -0.06 },
        },
        12,
      ),
      later(
        46,
        {
          ...SLUMPS,
          ...holds({ near: [0.35, 0.25], far: [-1.5, -4.35], pen: -0.3 }),
          hood: { y: 9, turn: 0.07 },
        },
        12,
      ),
      later(62, SLUMPS, 12),
    ],
  },
  rest: key(SLUMPS, 14),
  // Who wrote that? His pen is gone, and his arms look for something to hold on to.
  "rest caught": {
    ...key(
      {
        ...holds({ near: [2.3, 2.7], far: [-2.3, -2.7], size: GONE }),
        ...AGHAST,
        slab: { y: -22 },
        hood: { y: -6 },
        plate: { turn: 0.25 },
        specs: { y: 4, turn: 0.1 },
      },
      5,
    ),
    next: [
      later(
        20,
        {
          ...holds({ near: [1.1, 1.6], far: [-1.1, -1.7], size: GONE }),
          ...AGHAST,
          slab: { y: -4 },
          hood: { y: 7 },
          plate: { turn: 0.34 },
          specs: { y: 9, turn: 0.2 },
        },
        18,
      ),
    ],
  },

  // What he only does for those who know him. His pen goes straight up, with all that it
  // has to say hanging from it.
  "windup stop": winds(
    later(
      STARTS,
      {
        ...raises(0.5, UP),
        ...holds({
          near: [2.7, 3.5, 0.1],
          far: [-2.7, -3.5, 0.1],
          pen: UP,
          size: -0.1,
        }),
        all: { tall: 0.04 },
      },
      18,
    ),
    later(
      27,
      {
        ...raises(1, UP),
        ...holds({
          near: [2.75, 3.6, 0.3],
          far: [-2.75, -3.6, 0.3],
          pen: UP,
          size: 0.1,
        }),
        all: { tall: 0.08, wide: -0.03 },
      },
      30,
      creep,
    ),
    letsGo("stop", DOTS),
  ),
  "strike stop": key(DOTS, 3),
  // Both arms go wide, over the whole page.
  "windup stays": winds(
    later(
      STARTS,
      {
        ...holds({
          near: [1.7, 1.75, 0.2],
          far: [-1.7, -1.75, 0.2],
          pen: 0.15,
          size: -0.1,
        }),
        ...CROSS,
        slab: { y: -24, wide: 0.04 },
      },
      20,
    ),
    later(
      30,
      {
        ...holds({
          near: [1.9, 2, 0.4],
          far: [-1.9, -2, 0.4],
          pen: -0.05,
          size: 0.1,
        }),
        ...CROSS,
        slab: { y: -44, wide: 0.06 },
      },
      46,
      creep,
    ),
    letsGo("stays", SPREADS),
  ),
  "strike stays": key(SPREADS, 3),
}
