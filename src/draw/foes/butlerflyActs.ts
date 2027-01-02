import { RINGS_BEFORE } from "@/src/sim/foes/butlerflyAttacks"
import { creep, easeIn, overshoot } from "../pose"
import type { Act, Key, Stance } from "./butlerflyRig"

/*
 * How the Butlerfly acts. Each attack is played like a scene: he notices, he gathers
 * himself against the way of the blow, he holds his breath, his feelers light up, always
 * the same time before it, and he lets go, goes too far, and settles.
 */

/** He sees you: a start that goes through all of him. */
const NOTICES: Key = {
  at: 0,
  steps: 4,
  isAtOnce: true,
  ease: overshoot,
  to: { brow: 1, head: -0.16, headY: -5, hipY: -4, whisker: 0.5, open: 0.28 },
}
/** And the last sign, whatever it is that comes: his lamps go on, and all of him stiffens. */
const rings = (to: Partial<Stance> = {}): Key => ({
  at: -RINGS_BEFORE,
  steps: 5,
  isAtOnce: true,
  ease: overshoot,
  to: { feeler: 1, lamp: 1, whisker: 1, brow: 0.5, frown: 1, ...to },
})
/** Nothing of it is left as he lets go. */
const CALM = { feeler: 0, lamp: 0, whisker: 0.2, brow: 0 } as const

/** He throws what he has like one who throws a discus. */
const discus = (to: Partial<Stance> = {}): Act => [
  NOTICES,
  {
    at: 8,
    steps: 14,
    to: {
      prop: 1, propTurn: 0, brow: 0, frown: 0.6, head: 0.05, headY: 2, hipX: -8, hipY: 24,
      lean: 0.2, nearX: -40, farX: 34, near: 0.5, nearFar: 0.9, open: 0.35, ...to,
    }, // prettier-ignore
  },
  {
    at: 22,
    steps: 18,
    ease: overshoot,
    to: {
      hipX: -26, hipY: 42, lean: 0.52, nearX: -58, farX: 44, farToe: -0.25, near: -1.95,
      nearFar: 1, propTurn: -1.1, head: -0.1, lookX: 1, open: 0.55, lift: 0.35, whisker: 0.3,
    }, // prettier-ignore
  },
  {
    at: 40,
    steps: 40,
    ease: creep,
    to: { hipX: -32, hipY: 50, near: -2.25, lean: 0.56, propTurn: -1.5 },
  },
  rings({ near: -2.4, open: 0.85, lift: 0.6, farToe: -0.5 }),
]
const LETS_GO = { ...CALM, mouth: 0.8, frown: 0.8, prop: 0 } as const

/** What the hero sees of him before each of his blows. */
export const WINDUPS: Readonly<Record<string, Act>> = {
  /** As one who throws a ball: a knee up, far back, and a long flag of linen behind him. */
  napkin: [
    NOTICES,
    {
      at: 7,
      steps: 14,
      to: {
        brow: 0, frown: 0.5, head: 0.02, headY: 0, hipX: -14, hipY: 12, lean: -0.16,
        nearX: -22, farX: 26, farY: 20, farToe: -0.2, near: -0.5, nearFar: 0.95,
        lash: 1, lashTurn: 2.6, open: 0.3, whisker: 0.2,
      }, // prettier-ignore
    },
    {
      at: 21,
      steps: 15,
      ease: overshoot,
      to: {
        hipX: -26, hipY: 16, lean: -0.44, farX: 34, farY: 66, farToe: -0.5, near: -1.85,
        nearFar: 1, lashTurn: 3.05, head: 0.08, lookX: 1, open: 0.42, swept: -0.2,
      }, // prettier-ignore
    },
    {
      at: 36,
      steps: 30,
      ease: creep,
      to: { lean: -0.54, hipX: -32, near: -2.1, farY: 74, lashTurn: 3.25 },
    },
    rings({ near: -2.25, lean: -0.6, open: 0.75, lashTurn: 3.4 }),
  ],
  /** Like a sprinter in his blocks, and low: his nose over the dome, his tail in the air. */
  cloche: [
    NOTICES,
    {
      at: 7,
      steps: 11,
      to: {
        brow: 0, frown: 0.4, head: 0.16, headY: 2, hipY: 20, lean: 0.4, holds: 1,
        domeX: 92, domeY: -46, domeTurn: 0.2, domeSize: 0.66, near: 1, nearX: -30, open: 0.3,
      }, // prettier-ignore
    },
    {
      at: 17,
      steps: 14,
      ease: overshoot,
      to: {
        hipX: -46, hipY: 42, lean: 1.02, domeX: 52, domeY: 0, domeTurn: 0, nearX: -112,
        nearToe: 0.5, farX: -22, head: 0.16, headX: 4, lookX: 1, open: 0.72, lift: 0.5,
      }, // prettier-ignore
    },
    {
      at: 32,
      steps: 36,
      ease: creep,
      to: {
        hipX: -60,
        hipY: 50,
        lean: 1.12,
        domeX: 34,
        nearX: -122,
        head: 0.2,
      },
    },
    rings({
      hipX: -68,
      hipY: 38,
      lean: 1.22,
      open: 0.95,
      lift: 0.9,
      domeTurn: -0.12,
    }),
  ],
  /** As tall as he gets, with the dome over you like a bell, until its shadow is all there is. */
  lid: [
    { ...NOTICES, to: { ...NOTICES.to, lookY: 1 } },
    {
      at: 8,
      steps: 12,
      to: {
        brow: 0, frown: 0.5, head: 0.3, headY: 2, lookY: 1, hipX: -8, hipY: 42, lean: 0.4,
        holds: 1, domeX: 84, domeY: -6, domeTurn: 0.1, domeSize: 0.7, nearX: -26, farX: 24,
        open: 0.2, near: 1,
      }, // prettier-ignore
    },
    {
      at: 22,
      steps: 17,
      ease: overshoot,
      to: {
        hipX: -12, hipY: -5, nearToe: 0.55, farToe: 0.45, lean: -0.24, domeX: -50, domeY: -250,
        domeTurn: -0.3, domeSize: 1, near: -2.75, far: 2.5, farFar: 0.9, head: 0.24, open: 0.5,
        nearX: -22, farX: 12,
      }, // prettier-ignore
    },
    {
      at: 40,
      steps: 44,
      ease: creep,
      to: { lean: -0.34, domeX: -74, domeY: -258, domeSize: 1.12, domeTurn: -0.42, tall: 0.03, open: 0.62 }, // prettier-ignore
    },
    rings({ lean: -0.42, domeX: -84, domeY: -272, domeSize: 1.22, domeTurn: -0.5, tall: 0.07, open: 1 }), // prettier-ignore
  ],
  /** He deals them like cards, and has them high behind his head. */
  china: [
    NOTICES,
    {
      at: 7,
      steps: 9,
      to: {
        brow: 0.3, head: -0.1, headY: 0, near: 1.45, nearFar: 0.72, prop: 1, fans: 0, hipY: 4,
        open: 0.2,
      }, // prettier-ignore
    },
    {
      at: 18,
      steps: 10,
      ease: overshoot,
      to: { fans: 1, nearFar: 0.95, near: 1.7, lookX: 0.6, whisker: 0.8 },
    },
    {
      at: 30,
      steps: 16,
      ease: overshoot,
      to: {
        brow: 0, frown: 0.6, hipX: -18, hipY: 10, lean: -0.34, nearX: -34, farX: 42,
        farToe: -0.35, near: -2.35, nearFar: 1, head: 0, open: 0.34, fans: 1.15,
      }, // prettier-ignore
    },
    {
      at: 46,
      steps: 20,
      ease: creep,
      to: { lean: -0.44, near: -2.5, hipX: -24 },
    },
    rings({ lean: -0.48, near: -2.65, fans: 1.45, open: 0.8 }),
  ],
  tray: discus(),
  /** With a swing from far behind, as one empties a bucket. */
  soup: [
    NOTICES,
    {
      at: 7,
      steps: 12,
      to: {
        brow: 0.4, head: 0.2, headY: 2, near: 1.1, nearFar: 0.85, prop: 1, propTurn: 0, lookY: 1,
        hipY: 4, open: 0.5,
      }, // prettier-ignore
    },
    {
      at: 20,
      steps: 18,
      ease: overshoot,
      to: {
        brow: 0, frown: 0.6, hipX: 6, hipY: 20, lean: 0.72, near: -1, nearFar: 1, lookY: 0,
        propTurn: 0.4, prop: 1.15, head: 0, open: 0.3, lift: 0.7, nearX: -38, farX: 30,
      }, // prettier-ignore
    },
    {
      at: 38,
      steps: 30,
      ease: creep,
      to: { near: -1.35, lean: 0.9, hipY: 28, propTurn: 0.6, prop: 1.25 },
    },
    rings({ near: -1.55, open: 1, lift: 0.5, prop: 1.35 }),
  ],
  /** He draws all of his wings around him, and there is nothing but a bud with two eyes. */
  above: [
    NOTICES,
    {
      at: 5,
      steps: 9,
      to: { open: 0.95, lift: 0.3, near: -1.2, nearFar: 0.9, brow: 0.2, headY: -2, lean: -0.1 }, // prettier-ignore
    },
    {
      at: 16,
      steps: 10,
      to: {
        open: 0, lift: 0, cloak: 1, near: 0.9, nearFar: 0.72, brow: 0, frown: 0.7,
        hipY: 46, lean: 0.12, headY: 18, headX: 2, head: 0.06, nearX: -12, farX: 15,
      }, // prettier-ignore
    },
    {
      at: 30,
      steps: 36,
      ease: creep,
      to: {
        hipY: 78,
        lean: 0.24,
        headY: 30,
        wide: 0.16,
        tall: -0.14,
        lookY: -1,
      },
    },
    rings({ hipY: 90, wide: 0.3, tall: -0.24, headY: 34, lookY: -1 }),
  ],
  /** His heels against the floor, and all that he weighs at the end of the cloth. */
  cloth: [
    NOTICES,
    {
      at: 12,
      steps: 10,
      to: {
        brow: 0.3, head: 0, headY: 0, near: 1.5, nearFar: 1, hipX: -14, hipY: 8, lean: -0.1,
        nearX: 2, farX: 34, open: 0.3, whisker: 0.6,
      }, // prettier-ignore
    },
    {
      at: 24,
      steps: 30,
      ease: creep,
      to: {
        hipX: -56, hipY: 36, lean: -0.52, farToe: -0.35, nearToe: -0.3, near: 1.62, frown: 0.6,
        open: 0.8, lift: 0.3, mouth: 0.5,
      }, // prettier-ignore
    },
    rings({ hipX: -66, hipY: 42, lean: -0.66, open: 1.05, mouth: 0 }),
  ],
  /** He takes it down from his hand, and has it at his neck like one who puts the shot. */
  pudding: [
    { ...NOTICES, to: { ...NOTICES.to, lookY: -1, head: -0.3 } },
    {
      at: 6,
      steps: 12,
      to: {
        near: 1.9, nearFar: 1, prop: 1, far: 2.3, farFar: 0.8, head: -0.25, brow: 0.6, hipY: -4,
        propTurn: 0, lookY: -1,
      }, // prettier-ignore
    },
    {
      at: 20,
      steps: 18,
      ease: overshoot,
      to: {
        brow: 0, frown: 0.7, hipX: -30, hipY: 40, lean: -0.36, nearX: -48, farX: 42, farToe: -0.4,
        near: -2, nearFar: 1, far: 1.5, farFar: 1, head: 0.16, headX: 8, lookX: 1, lookY: 0,
        open: 0.4, chest: 0.12,
      }, // prettier-ignore
    },
    {
      at: 40,
      steps: 40,
      ease: creep,
      to: {
        hipX: -38,
        hipY: 52,
        lean: -0.44,
        chest: 0.24,
        near: -2.12,
        farY: 12,
      },
    },
    rings({ hipY: 56, farY: 26, prop: 1.14, open: 0.85, chest: 0.3, far: 1.9 }),
  ],
}

/** All that he has goes into it, at once. */
const go = (steps: number, to: Partial<Stance>): Key => ({
  at: 0,
  steps,
  isAtOnce: true,
  to: { ...LETS_GO, ...to },
})
/** Three plates, and for each of them he draws back a little. */
const deals: Act = [0, 1, 2].flatMap((i): Key[] => [
  {
    at: i * 36,
    steps: 4,
    isAtOnce: true,
    to: {
      ...CALM, mouth: 0.5, prop: 1, fans: 1.2, hipX: 14, hipY: 14, lean: 0.34, nearX: -38, farX: 46,
      near: -4.75, nearFar: 1, open: 0.5,
    }, // prettier-ignore
  },
  ...(i < 2
    ? ([
        {
          at: i * 36 + 10,
          steps: 11,
          to: {
            near: 1.4 - Math.PI * 2,
            mouth: 0,
            nearFar: 0.7,
            hipX: 0,
            lean: 0.05,
          },
        },
        {
          at: i * 36 + 16,
          steps: 8,
          to: { near: -2.5, nearFar: 1, hipX: -20, lean: -0.38, open: 0.35 },
        },
        {
          ...rings({ near: -2.65, open: 0.75 }),
          at: (i + 1) * 36 - RINGS_BEFORE,
        },
      ] satisfies Key[])
    : []),
])
const thrown = {
  hipX: 26, hipY: 20, lean: 0.62, nearX: -52, nearToe: 0.5, farX: 62, near: -4.5, nearFar: 1,
  head: 0.02, open: 0.95, swept: 0.3,
} as const // prettier-ignore

/** His arm swings on, down to his knee, when nothing is in his hand any more. */
const FOLLOWS: Key = {
  at: 3,
  steps: 9,
  isAtOnce: true,
  to: { near: -5.45, lean: 0.78, hipY: 26, headX: 3, mouth: 0.4 },
}
export const STRIKES: Readonly<Record<string, Act>> = {
  napkin: [
    go(3, {
      hipX: 30, hipY: 22, lean: 0.5, nearX: -46, nearToe: 0.6, farX: 74, near: -4.75, nearFar: 1,
      lash: 0.78, lashTurn: 6.3, open: 0.7, swept: 0.45, wide: 0.06,
    }), // prettier-ignore
  ],
  cloche: [
    go(3, {
      hipX: -14, hipY: 40, lean: 1.16, holds: 1, domeX: 56, domeSize: 0.66, nearX: -90, farX: 4,
      head: 0.12, headX: 6, open: 0.9, swept: 0.7, wide: 0.06,
    }), // prettier-ignore
  ],
  lid: [
    go(3, {
      hipX: 10, hipY: 30, lean: 0.98, holds: 1, domeX: 70, domeY: 0, domeTurn: 0, domeSize: 1.24,
      domeTall: 0.06, near: -4.9, nearX: -40, nearToe: 0.5, farX: 20, far: 3.3, farFar: 0.95, head: 0.3,
      headX: 4, open: 1.05, swept: 0.5,
    }), // prettier-ignore
  ],
  china: deals,
  tray: [go(3, thrown), FOLLOWS],
  /** What comes back, comes back to him: with the flat of his glove. */
  returns: [
    {
      at: 0,
      steps: 3,
      isAtOnce: true,
      to: { ...CALM, ...thrown, near: 2.7, mouth: 1, brow: 0.5, frown: 0.5 },
    },
  ],
  soup: [
    go(4, {
      hipX: 14, hipY: -4, lean: 0.12, near: 1.5, nearFar: 1, propTurn: -1.5, head: -0.1,
      open: 1.15, lift: 0.1, prop: 1,
    }), // prettier-ignore
  ],
  above: [
    go(4, {
      cloak: 0, hipY: -8, lean: -0.1, headY: -6, open: 1.2, lift: 0.35, tall: 0.12, wide: -0.06,
      near: -1.9, nearFar: 1,
    }), // prettier-ignore
    {
      at: 14,
      steps: 12,
      to: { tall: 0, wide: 0, lift: 0, open: 1, lean: 0.22, head: 0.3, headY: 0, lookY: 1, near: 0.5, nearFar: 0.9, mouth: 0, frown: 0.3 }, // prettier-ignore
    },
  ],
  cloth: [
    go(3, {
      hipX: -62, hipY: 30, lean: -0.7, near: -1.7, nearFar: 1, farX: 24, farY: 34, farToe: -0.6,
      nearX: -40, open: 1, swept: -0.3,
    }), // prettier-ignore
  ],
  pudding: [
    go(3, {
      ...thrown,
      near: -4,
      hipY: 2,
      far: 0.4,
      farFar: 0.9,
      chest: -0.06,
    }),
    FOLLOWS,
  ],
}

/** He has gone too far, and has to find his feet again. */
const settles = (at: number, to: Partial<Stance> = {}): Key => ({
  at,
  steps: 14,
  to: {
    hipX: 0, hipY: 0, lean: 0, nearX: -9, farX: 13, nearToe: 0, farToe: 0, near: 0.95, nearFar: 0.62,
    lash: 0, mouth: 0, frown: 0, head: -0.06, headX: 0, open: 0.1, swept: 0, ...to,
  }, // prettier-ignore
})
/** On his toes, with a flat hand, until it comes back. */
const awaits: Act = [
  { at: 0, steps: 6, to: { ...thrown, near: -5.45, lean: 0.74 } },
  {
    at: 9,
    steps: 11,
    to: {
      hipX: 0, hipY: 24, lean: 0.24, nearX: -40, nearToe: 0.35, farX: 42, near: -0.9, nearFar: 0.9, swept: 0,
      open: 0.42, head: 0, brow: 0.7, whisker: 0.4, lookX: 1, far: 2.7,
    }, // prettier-ignore
  },
]
export const RESTS: Readonly<Record<string, Act>> = {
  napkin: [
    {
      at: 0,
      steps: 8,
      to: { hipX: 38, hipY: 26, lean: 0.72, nearX: -42, nearToe: 0.7, farX: 74, near: 1.1, nearFar: 1, lash: 0.78, lashTurn: 6.95, open: 0.35, head: 0.2, brow: 0.5 }, // prettier-ignore
    },
    // That was more than is good for him, and nobody need know.
    {
      at: 9,
      steps: 7,
      to: { hipX: -4, hipY: 34, lean: 0.5, nearX: -30, farX: 40, near: 0.5, nearFar: 1, head: 0.42, headY: 4, whisker: -0.9, feeler: -0.5, mouth: 0.7, open: 0.05, lash: 0, brow: 0.7 }, // prettier-ignore
    },
    settles(19, { near: 0.7, whisker: 0, feeler: 0, headY: 0 }),
  ],
  cloche: [
    {
      at: 0,
      steps: 7,
      to: { hipX: 4, hipY: 36, lean: 0.86, holds: 1, domeX: 66, domeSize: 0.66, domeTurn: 0.22, nearX: -38, farX: 22, farToe: -0.3, open: 0.6, swept: -0.3, brow: 0.7 }, // prettier-ignore
    },
    {
      at: 8,
      steps: 8,
      to: { hipX: -4, hipY: 40, lean: 0.72, holds: 0, domeX: 40, domeSize: 0, head: 0.44, headY: 4, whisker: -0.9, feeler: -0.5, mouth: 0.7, open: 0.05, swept: 0 }, // prettier-ignore
    },
    settles(19, { domeSize: 0, domeY: -30, holds: 0, domeTurn: 0, whisker: 0, feeler: 0, headY: 0 }), // prettier-ignore
  ],
  /** And what has he got there? */
  lid: [
    {
      at: 0,
      steps: 5,
      to: { hipX: 10, hipY: 34, lean: 0.9, holds: 1, domeX: 70, domeSize: 1.24, domeTall: -0.1, nearX: -36, farX: 20, near: 1, open: 0.5, head: 0.4 }, // prettier-ignore
    },
    {
      at: 8,
      steps: 9,
      ease: overshoot,
      to: { domeTurn: -0.34, domeY: -4, domeTall: 0, domeX: 84, hipY: 46, lean: 0.86, head: 0.66, headX: 6, brow: 1, lookX: 1, lookY: 1, whisker: 0.5 }, // prettier-ignore
    },
  ],
  china: [settles(3, { brow: 0.4, lookX: 1 })],
  tray: awaits,
  pudding: awaits,
  soup: [
    { at: 0, steps: 10, to: { near: 1.7, nearFar: 1, propTurn: -1.9, open: 0.9, lean: 0.1, head: 0.1, brow: 0.6 } }, // prettier-ignore
    settles(20, { open: 0.8, head: -0.12 }),
  ],
  above: [settles(0, { open: 0.9, lift: 0.3, hipY: 14 })],
  /** It worked. He bows, a little. */
  cloth: [
    {
      at: 0,
      steps: 8,
      to: { hipX: -6, hipY: 4, lean: 0.5, near: 1.2, nearFar: 0.5, head: 0.5, open: 0.8, lift: 0.5 }, // prettier-ignore
    },
  ],
  "": [settles(0)],
  /** Bent over with a hand on his knee, and his long tongue has come undone. */
  breath: [
    {
      at: 0,
      steps: 10,
      to: {
        hipX: -12, hipY: 20, lean: 0.55, nearX: -24, farX: 26, near: 0.35, nearFar: 0.8, head: 0.2, open: 0.3,
        mouth: 0.7, whisker: -0.4, brow: 0.8,
      }, // prettier-ignore
    },
    {
      at: 10,
      steps: 20,
      to: {
        hipX: -22, hipY: 36, lean: 0.92, nearX: -30, farX: 24, near: 0.34, nearFar: 1,
        far: 2.95, farFar: 0.86, head: 0.46, headX: 2, headY: 4, mouth: 1, whisker: -1.15, feeler: -0.5,
        brow: 0.9, frown: -0.7, open: 0, lookY: 1,
      }, // prettier-ignore
    },
    // He remembers who he is, and sets his bow right.
    {
      at: 136,
      steps: 12,
      to: { hipY: 6, hipX: -4, lean: 0.1, near: 1.2, nearFar: 0.36, head: -0.08, headX: 0, headY: 0, mouth: 0, whisker: 0, feeler: 0, brow: 0.3, frown: 0, nearX: -9, farX: 13, far: 3.02, farFar: 0.97, lookY: 0 }, // prettier-ignore
    },
  ],
  /** He sits in what is left of it, with a plate on his head. */
  down: [
    {
      at: 0,
      steps: 6,
      ease: easeIn,
      to: { hipX: -8, hipY: 78, lean: -0.12, nearX: 68, farX: 86, nearY: 24, farY: 34, nearToe: -0.7, farToe: -0.5, near: -0.5, nearFar: 0.9, far: 0.9, farFar: 0.9, open: 0.9, mouth: 1, brow: 1, feeler: -0.6 }, // prettier-ignore
    },
    {
      at: 7,
      steps: 16,
      ease: overshoot,
      to: { hipY: 82, lean: -0.04, nearY: 0, farY: 2, near: -0.35, nearFar: 0.98, far: 0.5, farFar: 0.95, open: 0.42, head: 0.22, mouth: 0.5, whisker: -0.9, frown: -0.8, brow: 0.6 }, // prettier-ignore
    },
    // Something is on his head. He feels what it is, and it is a plate.
    {
      at: 66,
      steps: 20,
      to: { near: -2.75, nearFar: 0.92, head: -0.04, lean: 0.02, whisker: -0.4, mouth: 0.2, brow: 1 }, // prettier-ignore
    },
    {
      at: 108,
      steps: 8,
      ease: overshoot,
      to: { near: -0.35, nearFar: 0.98, head: 0.34, lean: 0.08, whisker: -1.1, mouth: 0.8, brow: 0.2, frown: -1 }, // prettier-ignore
    },
    {
      at: 172,
      steps: 22,
      to: { hipY: 46, hipX: -8, lean: 0.5, nearX: -24, farX: 34, near: 0.5, nearFar: 1, far: 2.95, head: 0.1, open: 0.3, mouth: 0, whisker: 0, frown: 0.2, feeler: 0 }, // prettier-ignore
    },
  ],
  /** His own supper, at last. */
  supper: [
    {
      at: 0,
      steps: 24,
      to: { hipX: -8, hipY: 82, lean: 0.06, nearX: 80, farX: 90, nearToe: -0.5, farToe: -0.4, near: 1.1, nearFar: 0.8, far: 0.5, farFar: 0.9, open: 0.34, head: 0.1, whisker: 0.3, brow: 0.3 }, // prettier-ignore
    },
  ],
}

export const IDLES: Readonly<Record<string, Act>> = {
  "": [{ at: 0, steps: 12, to: {} }],
  /**
   * He sleeps in his wings, as in a chrysalis. Something stirs in there, he ducks, and out
   * he comes as large as he gets. And then he bows, as this is still a dinner.
   */
  wake: [
    { at: 0, steps: 1, to: { head: 0.42, headY: 6, lean: 0.06, hipY: 14, near: 0.3, nearFar: 0.92, whisker: -0.4, feeler: -0.5, open: 0, cloak: 1 } }, // prettier-ignore
    { at: 22, steps: 12, to: { hipY: 40, lean: 0.2, head: 0.6, headY: 10, nearX: -22, farX: 24, wide: 0.08, tall: -0.1 } }, // prettier-ignore
    { at: 36, steps: 5, isAtOnce: true, ease: overshoot, to: { cloak: 0, hipY: -10, hipX: 0, lean: -0.3, head: -0.34, headY: -6, open: 1.2, lift: 0.9, near: -2.1, nearFar: 1, brow: 1.2, whisker: 1, feeler: 0.9, mouth: 0.8, wide: -0.05, tall: 0.1, nearToe: 0.6, farToe: 0.6 } }, // prettier-ignore
    { at: 50, steps: 9, to: { hipX: -8, hipY: 16, lean: 0.62, head: 0.42, headY: 0, open: 0.95, lift: 0.5, near: 1.25, nearFar: 0.45, nearX: -28, nearToe: 0.2, farToe: 0, brow: 0.2, whisker: 0.3, feeler: 0.2, mouth: 0, wide: 0, tall: 0 } }, // prettier-ignore
    { at: 62, steps: 9, ease: overshoot, to: { ...CALM, whisker: 0, feeler: 0, head: -0.1, headY: 0, lean: 0, hipX: 0, hipY: 0, near: 1.2, nearFar: 0.36, open: 0.3, lift: 0, nearX: -9, farX: 13 } }, // prettier-ignore
  ],
  /** A seam gives, and there they are. Nobody is more astonished than he is. */
  opens: [
    { at: 0, steps: 7, to: { hipY: 34, lean: 0.4, head: 0.3, open: 0, near: 0.5, nearFar: 0.6, brow: -0.4, wide: 0.06, tall: -0.06 } }, // prettier-ignore
    { at: 9, steps: 12, isAtOnce: true, ease: overshoot, to: { hipY: -5, lean: -0.24, head: -0.3, open: 1.15, lift: 0.2, near: -1.7, nearFar: 1, brow: 1.3, mouth: 1, whisker: 1, feeler: 0.8, wide: 0, tall: 0.05, nearToe: 0.5, farToe: 0.5 } }, // prettier-ignore
    { at: 32, steps: 14, to: { lean: 0, head: -0.1, near: 0.95, nearFar: 0.62, mouth: 0, brow: 0.2, tall: 0, feeler: 0, whisker: 0.2, open: 0.9 } }, // prettier-ignore
  ],
  /** With a snap of his fingers it burns. */
  lights: [
    { at: 0, steps: 8, to: { hipY: 14, lean: 0.16, near: 0.4, nearFar: 0.7, head: 0.1, open: 0.5 } }, // prettier-ignore
    { at: 9, steps: 7, isAtOnce: true, ease: overshoot, to: { hipY: -5, lean: -0.1, near: -2.5, nearFar: 1, head: -0.24, lookY: -1, brow: 0.9, open: 0.9, mouth: 0.6, whisker: 0.8, nearToe: 0.4, farToe: 0.4 } }, // prettier-ignore
    { at: 34, steps: 12, to: { hipY: 0, lean: 0, near: 0.95, nearFar: 0.62, head: 0, brow: 0, frown: 0.5, open: 0.2, mouth: 0, nearToe: 0, farToe: 0 } }, // prettier-ignore
  ],
}
