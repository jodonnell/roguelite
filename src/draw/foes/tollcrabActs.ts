import type { Foe } from "@/src/sim/foes/foe"
import {
  type Beat,
  beatOf,
  beatsOf,
  partOf,
} from "@/src/sim/foes/tollcrabBeats"
import { isEnding } from "./lastBreath"
import { creep, type Ease, easeIn, easeOut, overshoot, thump } from "../pose"

/*
 * How the Tollcrab acts: what its body, its bell, its eyes and its feet do in each beat.
 * Where its claws are is up to the rules (`tollcrabClaws.ts`).
 */

/** All of it that is posed. Lengths are in units of its glass, and turns in radians. */
export const CALM = {
  /** Its body. */
  x: 0,
  y: 0,
  turn: 0,
  wide: 0,
  tall: 0,
  /** Its bell on that. */
  bellX: 0,
  bellY: 0,
  bellTurn: 0,
  bellWide: 0,
  bellTall: 0,
  /** Its soft back. */
  curlTurn: 0,
  curlWide: 0,
  curlTall: 0,
  /** Its eyes: how far their stalks lean ahead, and how long they are. */
  far: -0.3,
  near: -0.12,
  farLong: 0,
  nearLong: 0,
  /** How far its claws are open, and how far they turn up. */
  frontOpen: 0.1,
  backOpen: 0.1,
  frontUp: 0.5,
  backUp: 0.5,
  /** How far apart its feet are, and how far they are drawn in, from 0 to 1. */
  stance: 1,
  tuck: 0,
  /** Those before it are in the air, and paw at it, from 0 to 1. */
  rears: 0,
  /** How far it has drawn its shell up into its bell. */
  hides: 0,
  /** How brightly its bell is lit from within. */
  glow: 0,
}
type Name = keyof typeof CALM
export type Stance = Record<Name, number>
type Change = Partial<Stance>

type Key = Readonly<{ pose: Change; steps: number; ease?: Ease }>
/** A pose from so many steps of a mood on. */
type Timed = Key & Readonly<{ at: number }>
type Act = Readonly<{
  /** Two of them follow each other. */
  windup?: Readonly<Partial<Record<Beat, Key | readonly [Key, Key]>>>
  strike?: readonly Timed[]
  rest?: readonly Timed[]
}>

const both = (open: number, up: number): Change => ({
  frontOpen: open,
  backOpen: open,
  frontUp: up,
  backUp: up,
})
const eyes = (far: number, near: number, long = 0): Change => ({
  far,
  near,
  farLong: long,
  nearLong: long,
})

/** It starts: up go its eyes, and it stands on tiptoe. */
const STARTS: Key = {
  pose: {
    y: -13,
    tall: 0.04,
    bellY: -9,
    ...eyes(0.05, 0.25, 0.34),
    ...both(0.8, 0.9),
    stance: 0.92,
  },
  steps: 5,
  ease: overshoot,
}

const REARS: Act = {
  windup: {
    starts: STARTS,
    gathers: [
      // It crouches before it, as everybody does who is about to jump up.
      {
        pose: {
          y: 26,
          x: 10,
          tall: -0.1,
          wide: 0.05,
          bellY: 14,
          bellTurn: 0.1,
          ...eyes(-0.5, -0.3, -0.1),
          ...both(0, 0.2),
          stance: 1.1,
        },
        steps: 11,
      },
      {
        pose: {
          x: -40,
          y: -76,
          turn: -0.55,
          bellX: -10,
          bellY: -6,
          bellTurn: -0.1,
          ...eyes(0.5, 0.7, 0.16),
          frontOpen: 0.9,
          frontUp: 0.15,
          backOpen: 0.2,
          rears: 1,
          stance: 1.05,
        },
        steps: 15,
        ease: easeOut,
      },
    ],
    holds: {
      pose: {
        x: -48,
        y: -84,
        turn: -0.66,
        bellX: -16,
        bellY: -4,
        bellTurn: -0.14,
        ...eyes(0.9, 1.1, 0.2),
        frontOpen: 1.1,
        frontUp: 0.1,
        backOpen: 0.2,
        rears: 1,
        stance: 1.1,
      },
      steps: 24,
      ease: creep,
    },
    last: {
      pose: {
        x: -58,
        y: -84,
        turn: -0.84,
        bellX: -18,
        bellY: 4,
        bellTurn: -0.2,
        ...eyes(0.8, 1, -0.1),
        frontOpen: 0,
        frontUp: -0.1,
        backOpen: 0,
        rears: 1,
        stance: 1.15,
      },
      steps: 8,
    },
  },
  strike: [
    {
      at: 0,
      pose: {
        x: 16,
        y: 32,
        turn: 0.13,
        bellX: 10,
        bellY: 26,
        bellTurn: 0.1,
        bellWide: 0.09,
        bellTall: -0.28,
        ...eyes(0.9, 1.05, -0.05),
        frontOpen: 0.9,
        frontUp: 0,
        stance: 1.05,
      },
      steps: 3,
    },
  ],
}

/** Without its bell, its soft back goes up like the tail of a scorpion. */
const COILS: Act = {
  windup: {
    starts: STARTS,
    gathers: [
      {
        pose: {
          y: 22,
          x: 14,
          tall: -0.1,
          curlTall: -0.16,
          curlWide: 0.08,
          ...eyes(-0.5, -0.3, -0.1),
          stance: 1.1,
        },
        steps: 9,
      },
      {
        pose: {
          x: -40,
          y: 12,
          turn: -0.06,
          curlTurn: -0.5,
          curlTall: 0.62,
          curlWide: -0.2,
          ...eyes(0.5, 0.75, 0.05),
          frontOpen: 1,
          frontUp: 0.2,
          stance: 1.12,
        },
        steps: 14,
        ease: easeOut,
      },
    ],
    holds: {
      pose: {
        x: -48,
        y: 16,
        turn: -0.1,
        curlTurn: -0.62,
        curlTall: 0.74,
        curlWide: -0.24,
        ...eyes(0.55, 0.8, 0.05),
        frontOpen: 1.15,
        frontUp: 0.2,
        stance: 1.16,
      },
      steps: 20,
      ease: creep,
    },
    last: {
      pose: {
        x: -58,
        y: 28,
        turn: -0.16,
        curlTurn: -0.78,
        curlTall: 0.84,
        curlWide: -0.2,
        ...eyes(0.2, 0.35, -0.2),
        frontOpen: 0,
        frontUp: 0,
        stance: 1.2,
      },
      steps: 7,
    },
  },
  strike: [
    {
      at: 0,
      pose: {
        x: 30,
        y: 18,
        wide: 0.06,
        tall: -0.08,
        curlTurn: 0.1,
        curlTall: -0.2,
        curlWide: 0.14,
        ...eyes(0.9, 1.1, 0.1),
        frontOpen: 0.9,
        frontUp: 0,
      },
      steps: 3,
    },
  ],
}

/** It lays its chin on the floor like a cat, wags what is up behind it, and leaps. */
const SPRINGS: Act = {
  windup: {
    starts: STARTS,
    gathers: {
      pose: {
        x: -10,
        y: -16,
        turn: 0.44,
        curlTall: 0.6,
        curlWide: -0.12,
        curlTurn: -0.1,
        ...eyes(-0.5, -0.25, 0.2),
        ...both(0.6, -0.1),
        stance: 1.02,
      },
      steps: 18,
      ease: easeOut,
    },
    holds: {
      pose: {
        x: -16,
        y: -24,
        turn: 0.52,
        curlTall: 0.72,
        curlWide: -0.16,
        curlTurn: -0.16,
        ...eyes(-0.4, -0.15, 0.3),
        ...both(0.6, -0.1),
        stance: 1.04,
      },
      steps: 20,
      ease: creep,
    },
    last: {
      pose: {
        x: -34,
        y: -26,
        turn: 0.64,
        curlWide: -0.24,
        curlTall: 1,
        curlTurn: -0.3,
        ...eyes(-0.3, -0.1, -0.2),
        ...both(0, -0.2),
        stance: 1.12,
      },
      steps: 7,
    },
  },
  strike: [
    {
      at: 0,
      pose: {
        y: -34,
        wide: -0.12,
        tall: 0.3,
        curlTall: 0.3,
        curlWide: -0.12,
        ...eyes(0.1, 0.3, 0.4),
        ...both(0.9, 0.1),
      },
      steps: 3,
    },
    {
      // Over the top of it, it spreads, and looks where it will sit.
      at: 15,
      pose: {
        y: -6,
        wide: 0.08,
        tall: -0.06,
        curlTall: 0.16,
        ...eyes(1, 1.25, 0.2),
        ...both(1, 0.3),
      },
      steps: 10,
    },
  ],
}

const WHIRLS: Act = {
  windup: {
    starts: {
      pose: { y: 4, bellY: -12, ...eyes(0.5, 0.6, 0.15), ...both(0.9, 0.5) },
      steps: 5,
      ease: overshoot,
    },
    gathers: [
      // It reaches into its bell for it.
      {
        pose: {
          y: 14,
          turn: 0.05,
          bellY: -40,
          bellTurn: -0.16,
          ...eyes(0.9, 1, -0.1),
          frontOpen: 1,
          frontUp: -0.6,
        },
        steps: 12,
      },
      {
        pose: {
          y: -18,
          turn: -0.06,
          bellTurn: 0.06,
          ...eyes(-0.3, 0.1, 0.2),
          frontOpen: 0,
          frontUp: 0.2,
          backOpen: 0.6,
          stance: 1.05,
        },
        steps: 12,
        ease: overshoot,
      },
    ],
    holds: {
      pose: {
        x: -12,
        y: -16,
        turn: -0.14,
        bellTurn: -0.04,
        ...eyes(0.5, 0.7, 0.2),
        frontOpen: 0,
        frontUp: 0.1,
        backOpen: 0.6,
        stance: 1.1,
      },
      steps: 24,
      ease: creep,
    },
    last: {
      pose: {
        x: -34,
        y: 10,
        turn: -0.3,
        bellTurn: -0.12,
        ...eyes(0.75, 0.95, -0.1),
        frontOpen: 0,
        frontUp: 0,
        backOpen: 1,
        stance: 1.15,
      },
      steps: 9,
    },
  },
  strike: [
    {
      at: 0,
      pose: {
        x: 34,
        y: 18,
        turn: 0.24,
        bellTurn: 0.14,
        ...eyes(0.9, 1.1, 0.1),
        frontOpen: 1,
        frontUp: 0,
        rears: 0,
      },
      steps: 3,
    },
  ],
  rest: [
    {
      at: 0,
      pose: {
        x: 40,
        y: 26,
        turn: 0.26,
        bellTurn: 0.2,
        bellY: 6,
        ...eyes(0.9, 1.1, 0.2),
        frontOpen: 1,
        frontUp: 0,
      },
      steps: 8,
      ease: easeOut,
    },
    // It waits with an open claw, and can hardly stand still.
    {
      at: 16,
      pose: {
        x: 14,
        y: 2,
        turn: 0.05,
        bellTurn: 0.03,
        ...eyes(0.7, 0.9, 0.34),
        frontOpen: 1.1,
        frontUp: 0.5,
      },
      steps: 16,
      ease: easeOut,
    },
  ],
}

/** It hangs from its rope, with its feet in the air. */
const HANGING: Change = {
  y: -30,
  ...eyes(0.7, 1, 0.1),
  ...both(0, 0.9),
  tuck: 0.3,
}

const ACTS: Readonly<Record<string, Act>> = {
  scuttle: REARS,
  nip: COILS,
  nipAgain: COILS,
  pounce: SPRINGS,
  pounceAgain: SPRINGS,
  clapper: WHIRLS,
  clapperAgain: WHIRLS,
  /** It squats under its bell, lifts it like a strong man, and slams it down over itself. */
  toll: {
    windup: {
      starts: STARTS,
      gathers: [
        {
          pose: {
            y: 34,
            wide: 0.06,
            tall: -0.12,
            bellY: 8,
            ...eyes(-0.6, -0.4, -0.15),
            ...both(0.6, 0.9),
            stance: 1.14,
          },
          steps: 12,
        },
        {
          pose: {
            y: -58,
            tall: 0.08,
            curlTall: 0.16,
            bellY: -116,
            bellTurn: -0.05,
            ...eyes(-0.45, -0.1, 0.25),
            ...both(0.5, 0.5),
            stance: 1.06,
            glow: 0.6,
          },
          steps: 17,
          ease: overshoot,
        },
      ],
      holds: {
        pose: {
          y: -62,
          tall: 0.1,
          curlTall: 0.2,
          bellY: -124,
          bellTurn: 0.03,
          ...eyes(-0.45, -0.05, 0.25),
          ...both(0.3, 0.5),
          stance: 1.08,
          glow: 1,
        },
        steps: 24,
        ease: creep,
      },
      last: {
        pose: {
          y: -76,
          tall: 0.16,
          wide: -0.04,
          curlTall: 0.28,
          bellY: -148,
          bellTurn: -0.1,
          bellTall: 0.06,
          ...eyes(-0.45, 0.02, -0.05),
          ...both(0, 0.6),
          stance: 1,
          glow: 1.35,
        },
        steps: 8,
        ease: easeOut,
      },
    },
    strike: [
      {
        at: 0,
        pose: {
          y: 46,
          wide: 0.1,
          tall: -0.24,
          bellY: 30,
          bellWide: 0.1,
          bellTall: -0.14,
          curlTall: -0.3,
          hides: 0.7,
          ...eyes(-1.1, 1.1, -0.5),
          ...both(0.9, -0.1),
          stance: 1.22,
          glow: 0.8,
        },
        steps: 2,
      },
      {
        at: 4,
        pose: {
          y: 36,
          wide: 0.04,
          tall: -0.1,
          bellY: 4,
          bellTurn: 0.08,
          bellTall: 0.06,
          ...eyes(-0.9, 1, -0.3),
          ...both(0.9, -0.1),
          stance: 1.22,
        },
        steps: 5,
      },
    ],
  },
  /** It opens as wide as it can, and claps together at whoever won't go away. */
  clap: {
    windup: {
      starts: {
        pose: {
          y: -14,
          bellY: -20,
          bellTurn: 0.12,
          ...eyes(-0.7, 0.8, 0.3),
          ...both(0, 0.6),
        },
        steps: 5,
        ease: overshoot,
      },
      gathers: [
        {
          pose: {
            y: 22,
            tall: -0.08,
            bellY: 8,
            ...eyes(0.1, 0.35, -0.1),
            ...both(0, 0.4),
          },
          steps: 12,
        },
        {
          pose: {
            y: -62,
            tall: 0.12,
            turn: -0.08,
            bellY: -18,
            bellTurn: -0.1,
            ...eyes(0.4, 0.7, 0.3),
            ...both(1, 0.35),
            stance: 1.1,
          },
          steps: 18,
          ease: overshoot,
        },
      ],
      holds: {
        pose: {
          y: -70,
          tall: 0.16,
          turn: -0.1,
          bellY: -22,
          bellTurn: -0.14,
          ...eyes(0.45, 0.75, 0.34),
          ...both(1.2, 0.3),
          stance: 1.12,
        },
        steps: 26,
        ease: creep,
      },
      last: {
        pose: {
          y: -84,
          tall: 0.22,
          turn: -0.17,
          bellY: -30,
          bellTurn: -0.2,
          ...eyes(0.2, 0.5, -0.05),
          ...both(1.5, 0.15),
          stance: 1.15,
        },
        steps: 8,
      },
    },
    strike: [
      {
        at: 0,
        pose: {
          y: 20,
          wide: -0.06,
          bellY: 4,
          bellWide: -0.2,
          bellTall: 0.16,
          ...eyes(-0.2, 0.2, -0.4),
          ...both(0.5, 0.5),
          stance: 1.1,
        },
        steps: 3,
      },
    ],
  },
  /** It pulls its bell down over all of it, until that jumps. */
  peal: {
    windup: {
      starts: {
        pose: {
          y: -10,
          bellY: -10,
          bellTurn: -0.12,
          ...eyes(-0.7, -0.5, 0.34),
          ...both(0.9, 0.8),
        },
        steps: 5,
        ease: overshoot,
      },
      gathers: [
        {
          pose: {
            y: -6,
            bellY: -12,
            ...eyes(-0.6, -0.4, 0.2),
            ...both(1, -0.5),
          },
          steps: 10,
        },
        {
          pose: {
            y: 22,
            bellY: 46,
            bellWide: 0.04,
            bellTall: -0.06,
            curlTall: -0.4,
            ...eyes(-0.5, 0.5, -0.25),
            ...both(0.1, 0.1),
            stance: 0.9,
            hides: 1,
            glow: 0.5,
          },
          steps: 14,
          ease: easeOut,
        },
      ],
      holds: {
        pose: {
          y: 26,
          bellY: 44,
          bellTall: -0.12,
          bellWide: 0.06,
          curlTall: -0.4,
          ...eyes(-0.6, 0.6, -0.2),
          ...both(0, 0.1),
          stance: 0.88,
          hides: 1,
          glow: 1,
        },
        steps: 20,
        ease: creep,
      },
      last: {
        pose: {
          y: 30,
          bellY: 42,
          bellTall: -0.32,
          bellWide: 0.16,
          curlTall: -0.5,
          ...eyes(-0.9, 0.9, -0.5),
          ...both(0, 0.1),
          stance: 0.94,
          hides: 1,
          glow: 1.35,
        },
        steps: 8,
      },
    },
    strike: [
      {
        at: 0,
        pose: {
          y: -36,
          tall: 0.16,
          bellY: -62,
          bellTall: 0.2,
          bellWide: -0.08,
          curlTall: 0.2,
          ...eyes(-0.3, 0.3, 0.5),
          ...both(1.1, 0.2),
          stance: 0.9,
          glow: 0.6,
        },
        steps: 2,
      },
    ],
  },
  /** It hauls itself up hand over hand, in three heaves. */
  hang: {
    windup: {
      starts: {
        pose: { y: -8, ...eyes(-0.8, -0.6, 0.35), ...both(1, 0.9) },
        steps: 5,
        ease: overshoot,
      },
      gathers: {
        pose: {
          y: 34,
          tall: -0.1,
          bellY: -4,
          ...eyes(-0.6, -0.4, 0.2),
          ...both(0, 0.9),
          stance: 1.08,
        },
        steps: 14,
      },
      holds: {
        pose: {
          y: 38,
          tall: -0.14,
          bellY: 2,
          ...eyes(-0.5, -0.2, 0.2),
          ...both(0, 0.9),
          stance: 1.1,
        },
        steps: 16,
        ease: creep,
      },
      last: {
        pose: {
          y: 52,
          wide: 0.08,
          tall: -0.28,
          bellY: 8,
          bellTall: -0.08,
          ...eyes(-0.4, 0, -0.2),
          ...both(0, 0.9),
          stance: 1.16,
        },
        steps: 8,
      },
    },
    rest: [
      {
        at: 0,
        pose: { ...HANGING, tall: 0.14, bellTall: 0.06, tuck: 0 },
        steps: 5,
      },
      { at: 18, pose: HANGING, steps: 14, ease: easeOut },
    ],
  },
  /** It draws all of it up into its bell, and lets go with one claw after the other. */
  drop: {
    windup: {
      starts: {
        pose: { ...HANGING, ...eyes(0.9, 1.2, 0.34), tuck: 0.2 },
        steps: 5,
      },
      gathers: {
        pose: {
          y: 4,
          hides: 1,
          bellY: 40,
          bellTall: 0.02,
          ...eyes(0.9, 1.3, -0.2),
          ...both(0, 0.9),
          tuck: 1,
          glow: 0.5,
        },
        steps: 13,
        ease: easeOut,
      },
      holds: {
        pose: {
          y: 2,
          hides: 1,
          bellY: 42,
          ...eyes(1, 1.4, 0),
          ...both(0, 0.9),
          tuck: 1,
          glow: 1,
        },
        steps: 18,
        ease: creep,
      },
      last: {
        pose: {
          y: -4,
          hides: 1,
          bellY: 40,
          bellTurn: 0.16,
          ...eyes(0.5, 0.9, -0.35),
          frontOpen: 1.2,
          frontUp: 0.4,
          backOpen: 0,
          backUp: 0.9,
          tuck: 1,
          glow: 1.35,
        },
        steps: 8,
        ease: overshoot,
      },
    },
    strike: [
      {
        at: 0,
        pose: {
          y: 8,
          hides: 0.8,
          bellY: 30,
          bellTall: 0.16,
          bellWide: -0.07,
          ...eyes(-0.7, 0.4, 0.3),
          ...both(1.2, 0.7),
          tuck: 0.8,
          glow: 1,
        },
        steps: 4,
      },
    ],
  },
  /** It sits in its bell as on a swing, and holds on. */
  swing: {
    windup: {
      starts: {
        pose: { y: 0, ...eyes(-0.8, -0.6, 0.35), ...both(1, 0.9) },
        steps: 5,
        ease: overshoot,
      },
      gathers: {
        pose: {
          y: 6,
          hides: 0.5,
          bellY: 26,
          ...eyes(0.5, 0.9, 0.1),
          ...both(0, 0.9),
          tuck: 0.55,
          glow: 0.4,
        },
        steps: 24,
        ease: easeOut,
      },
      holds: {
        pose: {
          y: 2,
          turn: -0.05,
          hides: 0.8,
          bellY: 32,
          ...eyes(0.7, 1.05, 0.2),
          ...both(0, 0.9),
          tuck: 0.8,
          glow: 1,
        },
        steps: 20,
        ease: creep,
      },
      last: {
        pose: {
          y: -8,
          turn: -0.16,
          hides: 1,
          bellY: 36,
          bellTurn: -0.08,
          ...eyes(0.3, 0.5, -0.3),
          ...both(0, 0.9),
          tuck: 1,
          glow: 1.35,
        },
        steps: 8,
      },
    },
    strike: [
      {
        at: 0,
        pose: {
          y: 4,
          turn: 0.06,
          hides: 0.6,
          bellY: 30,
          ...eyes(0.8, 1.05, 0.3),
          ...both(0, 0.9),
          tuck: 0.35,
          glow: 1,
        },
        steps: 8,
      },
    ],
  },
  /** It hauls at the rope of its house, and leans back as in a tug of war. */
  pull: {
    windup: {
      starts: {
        pose: { y: -14, ...eyes(-0.8, -0.6, 0.35), ...both(1, 0.9) },
        steps: 5,
        ease: overshoot,
      },
      gathers: [
        {
          pose: {
            y: -30,
            tall: 0.14,
            curlTall: 0.14,
            ...eyes(-0.6, -0.4, 0.3),
            ...both(0, 0.9),
            stance: 0.92,
          },
          steps: 10,
        },
        {
          pose: {
            x: -30,
            y: 10,
            turn: -0.3,
            curlTall: -0.1,
            ...eyes(-0.2, 0.1, 0),
            ...both(0, 0.8),
            stance: 1.16,
          },
          steps: 14,
          ease: easeOut,
        },
      ],
      holds: {
        pose: {
          x: -40,
          y: 18,
          turn: -0.38,
          curlTall: -0.14,
          ...eyes(0.2, 0.5, 0.05),
          ...both(0, 0.8),
          stance: 1.2,
        },
        steps: 24,
        ease: creep,
      },
      last: {
        pose: {
          x: -50,
          y: 26,
          turn: -0.48,
          curlTall: -0.2,
          ...eyes(0.5, 0.8, -0.3),
          ...both(0, 0.8),
          stance: 1.22,
        },
        steps: 8,
      },
    },
    strike: [
      {
        at: 0,
        pose: {
          x: 34,
          y: -30,
          turn: 0.24,
          tall: 0.1,
          curlTall: 0.34,
          ...eyes(0.4, 0.7, 0.5),
          ...both(1.2, 0.2),
        },
        steps: 3,
      },
    ],
  },
  /** It heaves its bell up on one side, as one who puts the shot. */
  guest: {
    windup: {
      starts: {
        pose: {
          y: -16,
          bellY: -20,
          ...eyes(0.5, 0.8, 0.34),
          ...both(0.8, 0.9),
        },
        steps: 5,
        ease: overshoot,
      },
      gathers: [
        {
          pose: {
            y: 34,
            tall: -0.12,
            bellY: 8,
            ...eyes(0.1, 0.4, -0.1),
            ...both(0.6, 0.9),
            stance: 1.14,
          },
          steps: 12,
        },
        {
          pose: {
            x: -14,
            y: -22,
            turn: -0.12,
            curlTall: 0.16,
            bellX: -18,
            bellY: -130,
            bellTurn: -0.24,
            ...eyes(0.5, 0.75, 0.2),
            ...both(0.5, 0.5),
            stance: 1.1,
            glow: 0.6,
          },
          steps: 18,
          ease: overshoot,
        },
      ],
      holds: {
        pose: {
          x: -24,
          y: -12,
          turn: -0.18,
          curlTall: 0.16,
          bellX: -24,
          bellY: -132,
          bellTurn: -0.3,
          ...eyes(0.6, 0.85, 0.2),
          ...both(0.5, 0.5),
          stance: 1.14,
          glow: 1,
        },
        steps: 24,
        ease: creep,
      },
      last: {
        pose: {
          x: -34,
          y: 14,
          turn: -0.26,
          tall: -0.08,
          bellX: -26,
          bellY: -112,
          bellTurn: -0.38,
          ...eyes(0.4, 0.6, -0.2),
          ...both(0.2, 0.5),
          stance: 1.18,
          glow: 1.35,
        },
        steps: 8,
      },
    },
    strike: [{ at: 0, pose: { y: -30, tall: 0.16 }, steps: 2 }],
    // Off it is. It looks after it, and feels a draught.
    rest: [
      {
        at: 0,
        pose: {
          x: 20,
          y: -26,
          turn: 0.14,
          tall: 0.12,
          curlTall: 0.2,
          ...eyes(-0.2, 0.1, 0.34),
          ...both(1.2, 0.3),
          stance: 0.95,
        },
        steps: 4,
        ease: easeOut,
      },
      {
        at: 18,
        pose: {
          y: 8,
          curlWide: -0.06,
          ...eyes(0.1, 0.4, 0.3),
          ...both(0.5, 0.6),
          stance: 0.9,
        },
        steps: 14,
      },
    ],
  },
  /** With nothing on, it holds its claws before itself, and runs. */
  fetch: {
    windup: {
      starts: {
        pose: {
          y: 14,
          curlTall: -0.1,
          ...eyes(-0.5, 0.6, 0.34),
          ...both(0, 0.4),
          stance: 0.84,
        },
        steps: 8,
      },
    },
    strike: [
      {
        at: 0,
        pose: {
          x: 10,
          y: -4,
          turn: 0.1,
          curlTall: -0.08,
          ...eyes(0.6, 0.8, 0.2),
          ...both(0, 0.4),
        },
        steps: 5,
      },
    ],
  },
}

/** It pants, with its bell down over its eyes. That slips, and it hitches it up. */
const PANTS: readonly Timed[] = [
  {
    at: 15,
    pose: {
      y: 38,
      tall: -0.12,
      wide: 0.05,
      bellX: 8,
      bellY: 16,
      bellTurn: 0.16,
      curlTall: -0.1,
      ...eyes(0.9, 1.25, 0),
      ...both(0.35, -0.3),
      stance: 1.18,
    },
    steps: 14,
    ease: thump,
  },
  {
    at: 62,
    pose: {
      y: 18,
      bellX: -4,
      bellY: -9,
      bellTurn: -0.1,
      ...eyes(0.3, 0.7, 0.2),
      ...both(0.35, -0.2),
      stance: 1.14,
    },
    steps: 9,
    ease: overshoot,
  },
  {
    at: 76,
    pose: {
      y: 40,
      tall: -0.14,
      wide: 0.05,
      bellX: 12,
      bellY: 20,
      bellTurn: 0.22,
      curlTall: -0.12,
      ...eyes(1, 1.35, 0),
      ...both(0.3, -0.35),
      stance: 1.2,
    },
    steps: 9,
    ease: thump,
  },
]

/** How it comes to a stop after what it has just done: too far, and then back. */
const LANDS: Readonly<Record<string, Key>> = {
  toll: {
    pose: {
      y: 50,
      wide: 0.08,
      tall: -0.26,
      bellY: 34,
      curlTall: -0.4,
      ...eyes(-1.1, 1.15, -0.25),
      ...both(0.8, -0.2),
      stance: 1.24,
    },
    steps: 6,
  },
  scuttle: {
    pose: {
      x: 30,
      y: 30,
      turn: 0.26,
      bellX: 22,
      bellY: 8,
      bellTurn: 0.26,
      ...eyes(1, 1.3, 0.1),
      ...both(0.8, -0.2),
      stance: 1.25,
    },
    steps: 6,
    ease: easeOut,
  },
  peal: {
    pose: {
      y: 46,
      wide: 0.06,
      tall: -0.2,
      bellY: 34,
      bellTurn: -0.14,
      bellWide: 0.07,
      bellTall: -0.1,
      ...eyes(-1, 1, -0.3),
      ...both(0.8, -0.2),
      stance: 1.15,
    },
    steps: 10,
    ease: easeIn,
  },
  nip: {
    pose: {
      x: 30,
      y: 30,
      turn: 0.2,
      curlTurn: 0.3,
      curlTall: 0.02,
      ...eyes(1, 1.3, 0.05),
      ...both(0.8, -0.2),
      stance: 1.25,
    },
    steps: 6,
    ease: easeOut,
  },
  pounce: {
    pose: {
      y: 56,
      wide: 0.18,
      tall: -0.36,
      curlTall: -0.46,
      curlWide: 0.24,
      ...eyes(-1.2, 1.3, 0.1),
      ...both(1, -0.2),
      stance: 1.28,
    },
    steps: 3,
  },
}

/** A bell comes down on it here, in the end. */
export const LAST_BELL = 30
/**
 * It is thrown back, looks up, and sees what comes. Then it is in there for good: one eye
 * comes out to see, and the other, and both of them hang down.
 */
const ENDS: readonly Timed[] = [
  {
    at: 0,
    pose: {
      x: -34,
      y: -30,
      turn: -0.3,
      tall: 0.1,
      curlTurn: -0.2,
      ...eyes(-0.7, -0.9, 0.4),
      ...both(1.2, 0.6),
      rears: 1,
      stance: 0.95,
    },
    steps: 5,
    ease: overshoot,
  },
  {
    at: 8,
    pose: {
      x: -20,
      y: 20,
      turn: 0.14,
      ...eyes(1, -0.8, 0.1),
      ...both(0.8, 0.3),
      stance: 1.2,
    },
    steps: 7,
  },
  {
    at: 15,
    pose: {
      x: -14,
      y: 4,
      turn: -0.1,
      tall: 0.08,
      ...eyes(-0.12, 0.1, 1.3),
      ...both(0.3, 1),
      stance: 1.1,
    },
    steps: 6,
    ease: overshoot,
  },
  {
    at: 24,
    pose: {
      x: -8,
      y: 46,
      tall: -0.24,
      wide: 0.07,
      ...eyes(0.5, -0.5, -0.45),
      ...both(0, 1.1),
      stance: 1.25,
    },
    steps: 5,
  },
  {
    at: LAST_BELL,
    pose: {
      y: 70,
      tall: -0.5,
      wide: 0.14,
      hides: 1,
      bellY: 44,
      bellWide: 0.18,
      bellTall: -0.24,
      curlTall: -0.5,
      ...eyes(-1.2, 1.2, -1),
      stance: 1.55,
    },
    steps: 2,
  },
  {
    at: LAST_BELL + 3,
    pose: {
      y: 52,
      hides: 1,
      bellY: 8,
      bellWide: -0.04,
      bellTall: 0.07,
      curlTall: -0.4,
      ...eyes(-1.2, 1.2, -1),
      stance: 1.45,
    },
    steps: 7,
    ease: overshoot,
  },
  {
    at: LAST_BELL + 13,
    pose: {
      y: 50,
      hides: 1,
      bellY: 32,
      bellTurn: -0.09,
      curlTall: -0.4,
      far: -1.2,
      farLong: -1,
      near: 0.9,
      nearLong: 0.45,
      stance: 1.4,
    },
    steps: 6,
    ease: overshoot,
  },
  {
    at: LAST_BELL + 22,
    pose: {
      y: 50,
      hides: 1,
      bellY: 30,
      bellTurn: 0.07,
      curlTall: -0.4,
      ...eyes(-0.95, 1, 0.5),
      stance: 1.4,
    },
    steps: 6,
    ease: overshoot,
  },
  {
    at: LAST_BELL + 34,
    pose: {
      y: 66,
      tall: -0.1,
      hides: 1,
      bellY: 44,
      bellTurn: 0.03,
      curlTall: -0.6,
      ...eyes(-1.9, 2, 0.35),
      stance: 1.6,
    },
    steps: 10,
    ease: easeIn,
  },
]

/** What it does now, if that isn't a plain one of its attacks. */
const pulledTogether: Change = { y: -10, bellY: -14, ...eyes(0, 0.2, 0.2) }
const restsOf = (foe: Foe): readonly Timed[] => {
  const { attack, mind } = foe
  if (isEnding(foe)) return ENDS
  const own = ACTS[attack]?.rest
  if (own) return own
  if (attack === "tired") {
    const did = mind?.did ?? ""
    const lands = LANDS[did] ?? LANDS.toll
    return [{ at: 0, ...lands }, ...PANTS]
  }
  if (attack === "stars" && mind?.by === "wall") {
    return [
      // Its claw is in the wall, and it runs right into that.
      {
        at: 0,
        pose: {
          x: 46,
          y: 8,
          turn: -0.16,
          bellX: 30,
          bellTurn: 0.34,
          curlTurn: 0.24,
          ...eyes(1.1, 1.4, 0.2),
          stance: 1.1,
        },
        steps: 3,
      },
      {
        at: 14,
        pose: {
          x: -10,
          y: 14,
          turn: -0.12,
          ...eyes(0.5, 0.8, 0.1),
          stance: 1.2,
        },
        steps: 12,
      },
      // Out it comes, and the crab sits down on its back.
      {
        at: 64,
        pose: {
          x: -30,
          y: 46,
          turn: -0.34,
          bellX: -12,
          bellTurn: -0.26,
          ...eyes(-0.9, 1, 0.2),
          ...both(0.9, 0.4),
          rears: 1,
          stance: 1.2,
        },
        steps: 8,
        ease: thump,
      },
      {
        at: 100,
        pose: {
          y: 34,
          turn: 0.05,
          bellY: -8,
          bellTurn: 0.1,
          ...eyes(-0.8, 1, 0.1),
          ...both(0.9, 0.2),
          stance: 1.2,
        },
        steps: 16,
      },
    ]
  }
  if (attack === "stars") {
    return [
      {
        at: 0,
        pose: {
          y: -20,
          bellY: -40,
          bellTurn: -0.2,
          ...eyes(-0.9, 1, 0.5),
          ...both(1, 0.5),
          stance: 1,
        },
        steps: 4,
      },
      {
        at: 10,
        pose: {
          y: 32,
          wide: 0.05,
          bellY: -2,
          bellTurn: -0.1,
          ...eyes(-0.85, 1.05, 0.15),
          ...both(0.9, 0.3),
          stance: 1.2,
        },
        steps: 14,
        ease: thump,
      },
    ]
  }
  // Its house has cracked. It is flung back with its bell in the air, hears that go, looks up
  // with one eye and then with the other, and sinks under it. And then it has had enough.
  return [
    {
      at: 0,
      pose: {
        x: -30,
        y: 14,
        turn: -0.2,
        tall: 0,
        bellY: 8,
        bellTurn: -0.28,
        curlTurn: -0.3,
        ...eyes(-1, -0.7, 0.3),
        ...both(1.1, 0.5),
        rears: 1,
        stance: 0.95,
      },
      steps: 4,
      ease: overshoot,
    },
    {
      at: 9,
      pose: {
        x: -26,
        y: 34,
        turn: 0.1,
        tall: -0.2,
        wide: 0.1,
        bellY: 20,
        bellTurn: 0.18,
        bellWide: 0.05,
        bellTall: -0.08,
        curlTurn: 0.24,
        ...eyes(1.25, -1.25, -0.6),
        ...both(0.1, 0.2),
        stance: 1.24,
      },
      steps: 5,
      ease: thump,
    },
    {
      at: 22,
      pose: {
        x: -18,
        y: 30,
        tall: -0.14,
        bellY: 16,
        bellTall: -0.08,
        bellTurn: 0.14,
        far: -0.45,
        farLong: -0.1,
        near: 1.1,
        nearLong: -0.3,
        stance: 1.16,
      },
      steps: 7,
    },
    {
      at: 40,
      pose: {
        x: -14,
        y: 30,
        bellY: 8,
        bellTurn: 0.1,
        ...eyes(-0.16, 0.18, 0.3),
        ...both(0.9, 0.5),
        stance: 1.1,
      },
      steps: 6,
      ease: overshoot,
    },
    {
      at: 54,
      pose: {
        x: -10,
        y: 34,
        tall: -0.1,
        bellY: 14,
        bellTurn: -0.06,
        ...eyes(-1.15, 1.15, -0.1),
        ...both(0.2, 0.4),
        stance: 1.2,
      },
      steps: 10,
    },
    {
      at: 68,
      pose: {
        y: -6,
        tall: 0.02,
        bellY: -8,
        ...eyes(0.2, 0.5, 0.2),
        ...both(1, 0.8),
      },
      steps: 9,
      ease: overshoot,
    },
  ]
}

/** It comes down in its bell, and only then looks who is there: one eye, and the other. */
const ENTERS: readonly Timed[] = [
  {
    at: 0,
    pose: {
      y: 30,
      hides: 1,
      bellY: 38,
      bellWide: 0.06,
      bellTall: -0.08,
      curlTall: -0.5,
      ...eyes(-1.1, 1.1, -1),
      ...both(0, 0),
      stance: 1.1,
    },
    steps: 3,
  },
  {
    at: 16,
    pose: {
      y: 28,
      hides: 1,
      bellY: 34,
      bellTurn: -0.1,
      curlTall: -0.5,
      far: -1.1,
      farLong: -1,
      near: 0.5,
      nearLong: 0.3,
      stance: 1.1,
    },
    steps: 7,
    ease: overshoot,
  },
  {
    at: 30,
    pose: {
      y: 26,
      hides: 0.9,
      bellY: 26,
      bellTurn: 0.08,
      curlTall: -0.5,
      ...eyes(0.2, 0.6, 0.34),
      stance: 1.1,
    },
    steps: 7,
    ease: overshoot,
  },
  {
    at: 44,
    pose: {
      y: -12,
      tall: 0.04,
      bellY: -9,
      ...eyes(0.1, 0.35, 0.3),
      ...both(1.1, 0.9),
    },
    steps: 12,
    ease: overshoot,
  },
  { at: 62, pose: {}, steps: 16 },
]
const FALLS: readonly Timed[] = [
  {
    at: 0,
    pose: {
      y: 8,
      hides: 1,
      bellY: 36,
      bellTall: 0.06,
      ...eyes(-1, 1, -1),
      tuck: 1,
      glow: 1,
    },
    steps: 2,
  },
]
const STANDS: readonly Timed[] = [{ at: 0, pose: {}, steps: 16, ease: easeOut }]

const lastOf = (keys: readonly Timed[], foe: Foe, name: string) => {
  const i = keys.findLastIndex(({ at }) => foe.moodSteps >= at)
  const key = keys[Math.max(0, i)]
  return { ...key, name: `${name} ${i}` }
}

/** The pose that it is on its way to now, with a name of its own. */
export const aimOf = (foe: Foe): Key & Readonly<{ name: string }> => {
  const { mood, attack, isGrounded } = foe
  const act = ACTS[attack]
  const name = `${mood} ${attack}`
  if (mood === "windup" && act?.windup) {
    const order = ["starts", "gathers", "holds", "last"] as const
    const now = order.indexOf(beatOf(foe))
    const beat = order.slice(0, now + 1).findLast((one) => act.windup?.[one])
    const key = beat && act.windup[beat]
    if (beat && key) {
      if (!("pose" in key)) {
        const which = partOf(foe, "gathers") < 0.38 ? 0 : 1
        return { ...key[which], name: `${name} ${beat} ${which}` }
      }
      const { holds, last } = beatsOf(foe)
      // It is drawn on to the very end of its breath.
      const steps = beat === "holds" ? last - holds : key.steps
      return { ...key, steps, name: `${name} ${beat}` }
    }
  }
  if (mood === "strike" && act?.strike) return lastOf(act.strike, foe, name)
  if (mood === "rest") return lastOf(restsOf(foe), foe, name)
  if (mood === "idle" && !attack) {
    return isGrounded
      ? lastOf(ENTERS, foe, "enters")
      : lastOf(FALLS, foe, "falls")
  }
  if (mood === "idle" && foe.moodSteps < 6 && attack === "tired") {
    return { pose: pulledTogether, steps: 5, name: "pulls itself together" }
  }
  return lastOf(STANDS, foe, "stands")
}

export type Face =
  "calm" | "sly" | "tired" | "dazed" | "shut" | "wide" | "angry" | "glares"

const HOT: readonly string[] = ["scuttle", "nip", "nipAgain", "clap", "drop"]
const SLY: readonly string[] = ["clapper", "clapperAgain", "guest", "peal"]
/** These hurt so much, or take so much, that it can't look. */
const BLIND: readonly string[] = ["toll", "peal", "hang", "pull", "swing"]

/** What its eyes say. */
export const faceOf = (foe: Foe): Face => {
  const { mood, attack, moodSteps, isGrounded } = foe
  if (mood === "windup") {
    if (attack === "fetch") return "wide"
    const beat = beatOf(foe)
    if (beat === "starts") return "wide"
    if (beat === "last") return BLIND.includes(attack) ? "shut" : "angry"
    if (SLY.includes(attack)) return "sly"
    return HOT.includes(attack) ? "angry" : "glares"
  }
  if (mood === "strike") {
    if (attack === "toll") return moodSteps < 4 ? "shut" : "wide"
    return attack === "fetch" || attack === "peal" ? "wide" : "angry"
  }
  if (isEnding(foe)) {
    if (moodSteps < 25) return "wide"
    return moodSteps < LAST_BELL + 34 ? "dazed" : "tired"
  }
  if (mood === "rest") {
    if (attack === "stars" || attack === "crack") return "dazed"
    if (attack === "tired") {
      if (moodSteps < 12) return "wide"
      return moodSteps > 62 && moodSteps < 78 ? "calm" : "tired"
    }
    return attack === "hang" ? "sly" : "wide"
  }
  if (attack) return "calm"
  return isGrounded && moodSteps > 30 ? "sly" : "wide"
}

export type Mouth = "shut" | "grits" | "gapes" | "oh" | "pants"

const GAPES: readonly string[] = ["clap", "scuttle", "nip", "nipAgain"]
export const mouthOf = (foe: Foe): Mouth => {
  const { mood, attack, moodSteps } = foe
  if (mood === "windup") {
    const beat = beatOf(foe)
    if (beat === "starts") return "oh"
    if (beat === "holds" && GAPES.includes(attack)) return "gapes"
    return "grits"
  }
  if (mood === "strike") return attack === "toll" ? "grits" : "gapes"
  if (mood !== "rest") return "shut"
  if (attack === "tired") return moodSteps < 12 ? "oh" : "pants"
  return attack === "stars" ? "pants" : "oh"
}

/** With which claws it strikes: those burn from within by then. */
const WITH_ONE: readonly string[] = [
  "scuttle",
  "nip",
  "nipAgain",
  "clapper",
  "clapperAgain",
]
export type Heat = "idle" | "warm" | "hot"
/** How hot its claw is: the one before it, or the one behind it. */
export const heatOf =
  (which: "front" | "back") =>
  (foe: Foe): Heat => {
    const { attack, mood } = foe
    const isIt =
      attack === "clap" || (which === "front" && WITH_ONE.includes(attack))
    if (!isIt) return "idle"
    if (mood === "strike") return "hot"
    if (mood !== "windup") return "idle"
    const beat = beatOf(foe)
    if (beat === "last") return "hot"
    return beat === "holds" ? "warm" : "idle"
  }
