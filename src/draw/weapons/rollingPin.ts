import { between, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { box } from "../things/shapes"
import { FLOUR, rollingPinScene } from "./scenes/rollingPin"
import type { WeaponLook } from "./weapon"

const WOOD = { deep: "#7a3040", high: "#fff0c0" }
const PEG = { deep: "#1c1a5c", high: "#c8dcff" }

const pegs: Glass = [
  {
    points: [
      -44, -9, -32, -13, -18, -8, 44, -8, 44, 8, -18, 8, -32, 13, -44, 9,
    ],
    colors: ["#5f7fd0"],
    painted: {
      ...PEG,
      round: 9,
      strokes: [line([-34, -6, -14, -3, 36, -3], 2.6, { strength: 0.6 })],
    },
  },
  {
    points: [
      138, -9, 152, -9, 160, -13, 168, -8, 168, 8, 160, 13, 152, 9, 138, 9,
    ],
    colors: ["#5f7fd0"],
    outer: 5,
    painted: { ...PEG, round: 9 },
  },
]

const full: Glass = [
  ...pegs,
  {
    points: [
      36, -24, 44, -30, 138, -30, 146, -24, 146, 24, 138, 30, 44, 30, 36, 24,
    ],
    colors: ["#e8ae62"],
    light: 1.12,
    outer: 7,
    painted: {
      ...WOOD,
      round: 20,
      strokes: [
        ...between([46, -18, 136, -18], [46, 18, 136, 18], 4, (at) =>
          line(at, 2.6, { strength: 0.5 }),
        ),
        wash([50, -20, 90, -23, 132, -20], 8, 0.7, "light"),
        // It hasn't been wiped since the last time.
        wash([62, 14, 84, 20, 104, 12], 9, 0.7, "#fff4e0"),
      ],
    },
  },
  ...[52, 126].map((x) => ({
    points: box(x, -31, 8, 62),
    colors: ["#c8643c"],
    isSharp: true,
    outer: 4,
    painted: { deep: "#5a1c3c", high: "#ffb080", round: 14 },
  })),
]

/** What is left in his hands while the wood rolls away: only the axle. */
const axle: Glass = [
  ...pegs,
  {
    points: box(34, -6, 110, 12),
    colors: ["#d8a24a"],
    outer: 5,
    painted: { deep: "#6a3320", high: "#ffe39a", round: 5 },
  },
]

/** Turned from one beam of the mill, when that still had wings to spare. */
export const rollingPin: WeaponLook = {
  glass: full,
  length: 168,
  stages: {
    of: ({ hero: { craft } }) =>
      craft?.of === "rollingPin" && craft.pin ? 1 : 0,
    all: [
      { glass: full, length: 168 },
      { glass: axle, length: 168 },
    ],
  },
  bladeLight: FLOUR,
  isInFront: true,
  scene: rollingPinScene,
  crafts: {
    rolls({ x, y, force }, { dust, ring, shakeBy }) {
      dust({ x, y: y + 20 }, { count: 4 + force * 5, speed: 6 })
      ring({ x, y }, 50 + force * 50, FLOUR, 13)
      shakeBy(3 + force * 6)
    },
    flat({ x, y, force }, { crack, burst, shakeBy }) {
      crack({ x, y }, { reach: 60 + force * 40, colors: FLOUR })
      burst({ x, y }, { count: 7, colors: FLOUR, speed: 9, vy: -6, size: 20 })
      shakeBy(3 + force * 4)
    },
    breaks({ x, y, force }, { burst, dust }) {
      burst(
        { x, y },
        {
          count: 7 + force * 6,
          colors: ["#e8ae62", "#c27c46", "#5f7fd0"],
          speed: 9,
          vy: -7,
          size: 26,
        },
      )
      dust({ x, y: y + 20 }, { count: 5, speed: 5 })
    },
  },
}
