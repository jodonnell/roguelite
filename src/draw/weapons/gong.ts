import { line, spot, type Stroke } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { hold } from "../heroes/moves"
import { box, oval } from "../things/shapes"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const BRONZE = { deep: "#5a1e58", high: "#ffe9a0" }
const PLUM = { deep: "#2a1050", high: "#e8a8f0" }
const LIGHT = ["#fff0c0", "#f0b868", "#d898f0"]
/** Where its middle is, and how large it is. */
const AT = 84
const SIZE = 50

/** What it thinks, from asleep to beside itself: its eyes, its brows and its mouth. */
const TEMPERS: readonly Readonly<{
  look: Look | null
  /** How far the brows come down in the middle, and how high they are. */
  brow: number
  high: number
  mouth: readonly number[]
  light: number
}>[] = [
  {
    look: null,
    brow: -1,
    high: -19,
    mouth: [-7, 23, 0, 25, 7, 23],
    light: 1,
  },
  {
    look: "tired",
    brow: 3,
    high: -20,
    mouth: [-10, 25, 0, 21, 10, 24],
    light: 1.12,
  },
  {
    look: "angry",
    brow: 7,
    high: -20,
    mouth: [-13, 28, 0, 20, 13, 28],
    light: 1.26,
  },
  {
    look: "angry",
    brow: 10,
    high: -21,
    mouth: [-15, 30, -8, 21, 8, 21, 15, 30],
    light: 1.45,
  },
]

const faceOf = (temper: number): Glass => {
  const { look, brow, high, mouth, light } = TEMPERS[temper]
  const at = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value : AT + value))
  const brows = ([-1, 1] as const).map((side): Stroke =>
    line(at([side * 27, high, side * 16, high - 3, side * 5, high + brow]), 7, {
      strength: 1,
    }),
  )
  /** One of these lights up for each hit that it took. */
  const studs = [-1, 0, 1].map((place, i): Shape => {
    const way = -Math.PI / 2 + place * 0.62
    const isLit = i < temper
    return {
      points: oval(
        AT + Math.cos(way) * (SIZE - 3),
        Math.sin(way) * (SIZE - 3),
        isLit ? 9 : 6,
      ),
      colors: [isLit ? "#ffd460" : "#6a3a80"],
      light: isLit ? 1.9 : 0.8,
      outer: 3.5,
      painted: isLit
        ? { deep: "#ff9a30", high: "#fffbe0", round: 5 }
        : { ...PLUM, round: 4 },
    }
  })
  return [
    {
      points: oval(AT, 0, SIZE, SIZE, 18),
      colors: ["#8a4a98"],
      light: 1,
      outer: 6,
      painted: { ...PLUM, round: 9 },
    },
    {
      points: oval(AT, 0, SIZE - 12, SIZE - 12, 16),
      colors: ["#d89a48"],
      light,
      outer: 4,
      painted: {
        ...BRONZE,
        deep: "#a0483c",
        round: 12,
        depth: 0.55,
        strokes: [
          line(at([-27, -12, -18, -26, -4, -32]), 3, { paint: "light" }),
          ...brows,
          // Asleep, there is only a line where each eye is.
          ...(look
            ? []
            : [-13, 13].map((x) =>
                line(at([x - 9, -7, x, -2, x + 9, -7]), 4, { strength: 1 }),
              )),
          // A nose, and whiskers as a butler has them.
          line(at([-1, -4, 5, 6, -2, 9]), 3.4),
          spot(
            at([-1, 11, -8, 9, -19, 11, -27, 5, -22, 17, -10, 18]),
            "#3a1438",
          ),
          spot(at([1, 11, 8, 9, 19, 11, 27, 5, 22, 17, 10, 18]), "#3a1438"),
          line(at(mouth), temper === 3 ? 6 : 3.6),
        ],
      },
    },
    ...([-1, 1] as const).flatMap((side) =>
      look
        ? lampEye(
            {
              x: AT + side * 13,
              y: -7,
              size: 7.5,
              color: "#ffe070",
              high: "#fffbe0",
              inward: side < 0 ? 1 : -1,
              dark: "#4a1c34",
            },
            look,
          )
        : [],
    ),
    ...studs,
  ]
}

const HANDLE: Glass = [
  {
    points: box(-30, -8, 74, 16),
    colors: ["#5a3a90"],
    isSharp: true,
    painted: {
      ...PLUM,
      round: 8,
      grain: 0,
      strokes: [-16, 0, 16].map((x) => line([x - 4, -9, x + 4, 9], 3)),
    },
  },
  {
    // The fork that it hangs in.
    points: [26, -14, 42, -24, 52, -20, 46, 0, 52, 20, 42, 24, 26, 14],
    colors: ["#c08038"],
    outer: 4.5,
    painted: { ...BRONZE, round: 7 },
  },
]
const stages = TEMPERS.map((_, temper) => ({
  glass: [...HANDLE, ...faceOf(temper)],
  length: AT + SIZE,
}))

/** Up before the body, as a shield. */
const GUARD = hold(20, -68, 0)

/** It hung in a dining hall, and was struck for each meal. It has kept count. */
export const gong: WeaponLook = {
  glass: stages[0].glass,
  length: AT + SIZE,
  stages: {
    of: ({ hero: { craft } }) => (craft?.of === "gong" ? craft.hum : 0),
    all: stages,
  },
  bladeLight: LIGHT,
  isThrust: true,
  isInFront: true,
  swings: [
    {
      windup: {
        lean: -0.08,
        tall: 0.95,
        bodyY: 5,
        bodyTurn: -0.06,
        ...GUARD,
        farHandX: 26,
        farHandY: -52,
      },
      cuts: [
        {
          lean: 0.14,
          bodyX: 12,
          bodyTurn: 0.06,
          ...hold(58, -68, 0),
          farHandX: 40,
          farHandY: -58,
        },
      ],
      ease: snap,
    },
  ],
  guardsAs: GUARD,
  carried: {
    standing: hold(34, -60, -0.35),
    moving: hold(28, -64, -0.45),
  },
  heldAs({ hero: { craft }, step }) {
    // Beside itself, it can't keep still.
    if (craft?.of !== "gong" || craft.hum < 3) return null
    return hold(34 + Math.sin(step * 1.9) * 2.4, -60, -0.35)
  },
  crafts: {
    rings({ x, y, force }, { ring, glow, crack, shakeBy, say }) {
      crack({ x, y }, { reach: 70 + force * 30, colors: LIGHT })
      ring({ x, y }, 60 + force * 70, LIGHT, 14)
      glow({ x, y }, 50 + force * 40, "#ffd070")
      if (force === 1) say("furious!", { x, y: y - 100 }, { color: "#ffd070" })
      shakeBy(5 + force * 4)
    },
    minds({ x, y, force }, { ring }) {
      ring({ x, y }, 50 + force * 40, LIGHT, 12)
    },
    booms({ x, y, reach, force }, { ring, glow, burst, after, shakeBy }) {
      ring({ x, y }, reach, ["#fffbe0", "#ffd070", "#f0a048"], 20)
      after(4, () => ring({ x, y }, reach * 0.72, LIGHT, 18))
      after(8, () => ring({ x, y }, reach * 0.45, LIGHT, 16))
      glow({ x, y }, reach * 1.3, "#ffc860")
      const count = 6 + Math.round(force * 10)
      burst({ x, y }, { count, colors: LIGHT, speed: 11, vy: -3, size: 24 })
      shakeBy(6 + force * 9)
    },
  },
}
