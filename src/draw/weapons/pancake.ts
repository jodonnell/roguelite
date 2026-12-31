import { line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { hold } from "../heroes/moves"
import { box, oval } from "../things/shapes"
import { cakeGlass } from "./scenes/pancakeGlass"
import { pancakeScene } from "./scenes/pancake"
import type { Ease } from "../pose"
import type { WeaponLook } from "./weapon"

const IRON = { deep: "#1c1450", high: "#a8b8f0" }
const COPPER = { deep: "#4a163c", high: "#ffb080" }
const BUTTER = ["#fff0c0", "#ffd070", "#f0b050"]
const MIDDLE = 100
/** Out of the wrist. */
const toss: Ease = (part) => 1 - (1 - part) ** 7

const pan: Glass = [
  {
    points: [-34, -7, -18, -10, 20, -7, 58, -8, 58, 8, 20, 7, -18, 10, -34, 7],
    colors: ["#b86038"],
    painted: {
      ...COPPER,
      round: 8,
      grain: 0,
      strokes: [spot(oval(-24, 0, 4), "#1c0a24")],
    },
  },
  {
    points: box(48, -11, 12, 22),
    colors: ["#5a78b8"],
    isSharp: true,
    outer: 4,
    painted: { ...IRON, round: 6 },
  },
  {
    // It is seen from above.
    points: oval(MIDDLE, 0, 42, 42, 16),
    colors: ["#6c86c8"],
    outer: 6,
    light: 1.05,
    painted: {
      ...IRON,
      round: 9,
      strokes: [
        spot(oval(MIDDLE, 0, 32, 32, 16), "#151038", { soft: 2 }),
        wash(
          [MIDDLE - 20, 12, MIDDLE - 4, 22, MIDDLE + 16, 18],
          6,
          0.6,
          "#5a4a98",
        ),
        line([MIDDLE + 8, -24, MIDDLE + 21, -14, MIDDLE + 25, 0], 4, {
          paint: "light",
        }),
      ],
    },
  },
]
/** With who lives in it, on its side. */
const full: Glass = [
  ...pan,
  ...cakeGlass.map(({ points, painted, ...shape }) => ({
    ...shape,
    points: inPan(points),
    painted: painted && {
      ...painted,
      strokes: painted.strokes?.map((stroke) => ({
        ...stroke,
        points: inPan(stroke.points),
      })),
    },
  })),
]
function inPan(points: readonly number[]) {
  return points.map((value, i) => (i % 2 ? value * 0.92 : MIDDLE + value * 0.8))
}

/** The first of the batch never turns out. This one turned out rather lively. */
export const pancake: WeaponLook = {
  glass: full,
  length: 142,
  stages: {
    of: ({ hero: { craft } }) =>
      craft?.of === "pancake" && craft.cake ? 1 : 0,
    all: [
      { glass: full, length: 142 },
      { glass: pan, length: 142 },
    ],
  },
  bladeLight: ["#dfe8ff", "#a8b8f0", "#ffd070"],
  isInFront: true,
  swings: [
    {
      // From below, as one tosses a pancake.
      windup: {
        lean: -0.1,
        tall: 0.94,
        bodyY: 5,
        bodyTurn: -0.1,
        ...hold(-24, -54, -3.3),
        farHandX: 30,
        farHandY: -90,
      },
      cuts: [
        {
          lean: 0.12,
          bodyX: 6,
          bodyTurn: 0.06,
          ...hold(62, -76, -0.04 - Math.PI * 2),
          farHandX: -52,
          farHandY: -78,
        },
      ],
      ease: toss,
    },
  ],
  highSwing: {
    windup: {
      tall: 0.88,
      bodyY: 8,
      helmTurn: -0.2,
      ...hold(28, -46, 0.5),
      farHandX: -30,
      farHandY: -58,
    },
    cuts: [
      {
        tall: 1.08,
        helmTurn: -0.32,
        ...hold(8, -134, -1.57),
        farHandX: -46,
        farHandY: -70,
      },
    ],
    ease: toss,
  },
  carried: {
    standing: hold(46, -62, -0.12),
    moving: hold(36, -66, -0.3),
  },
  scene: pancakeScene,
  crafts: {
    toss: ({ x, y }, { ring }) => ring({ x, y }, 50, BUTTER, 11),
    caught({ x, y, force }, { ring, glow, say }) {
      ring({ x, y: y - 20 }, 60 + force * 60, BUTTER, 14)
      glow({ x, y: y - 20 }, 80 + force * 100, "#ffc060")
      if (force === 1) say("hot!", { x, y: y - 100 }, { color: "#ffd070" })
    },
    volley({ x, y, force }, { crack, ring, shakeBy }) {
      crack({ x, y }, { reach: 90, colors: BUTTER })
      ring({ x, y }, 90, BUTTER, 14)
      shakeBy(4 + force * 4)
    },
    smack({ x, y, force }, { burst, crack }) {
      crack({ x, y }, { reach: 70 + force * 40, colors: BUTTER })
      burst({ x, y }, { count: 6, colors: BUTTER, speed: 8, vy: -3, size: 20 })
    },
    blaze({ x, y, reach }, { burst, ring, glow, crack, shakeBy }) {
      ring({ x, y }, reach, ["#fff8d0", "#ffc040", "#ff9a30"], 20)
      glow({ x, y }, reach * 1.6, "#ffb040")
      crack({ x, y }, { reach: 120, colors: ["#fff8d0", "#ffc040"] })
      burst(
        { x, y },
        { count: 16, colors: BUTTER, speed: 12, vy: -4, size: 28 },
      )
      shakeBy(12)
    },
    flop({ x, y }, { dust, burst }) {
      dust({ x, y }, { count: 5, speed: 5 })
      burst(
        { x, y: y - 8 },
        { count: 4, colors: BUTTER, speed: 4, vy: -3, size: 14 },
      )
    },
    picked: ({ x, y }, { ring }) => ring({ x, y }, 50, BUTTER, 11),
    next: ({ x, y }, { ring }) => ring({ x, y }, 50, BUTTER, 11),
  },
}
