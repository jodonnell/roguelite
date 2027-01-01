import { along, line, spot, wash } from "../glass/brush"
import { hold } from "../heroes/moves"
import { box, oval } from "../things/shapes"
import { fiddleScene, NOTE_COLORS } from "./scenes/fiddle"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const VARNISH = { deep: "#5a1c3c", high: "#ffd070" }
const EBONY = { deep: "#180a38", high: "#9a88dc" }

/** Left behind by a wedding, with three strings on it. */
export const fiddle: WeaponLook = {
  glass: [
    {
      // The scroll, behind the hand.
      points: [
        -46, -4, -40, -16, -26, -14, -22, -5, -6, -7, -6, 7, -28, 8, -42, 8,
      ],
      colors: ["#a85a30"],
      painted: {
        ...VARNISH,
        round: 8,
        strokes: [line([-28, -6, -36, -9, -39, -2, -32, 0], 2.6)],
      },
    },
    ...[-20, -8].map((x) => ({
      points: box(x, 5, 6, 12),
      colors: ["#4a3a90"],
      isSharp: true,
      outer: 3,
      painted: EBONY,
    })),
    {
      points: [
        52, -14, 60, -32, 82, -38, 100, -28, 112, -26, 124, -33, 146, -47, 170,
        -44, 184, -20, 184, 20, 170, 44, 146, 47, 124, 33, 112, 26, 100, 28, 82,
        38, 60, 32, 52, 14,
      ],
      colors: ["#e08a3c"],
      light: 1.1,
      outer: 6,
      painted: {
        ...VARNISH,
        round: 28,
        hatch: 0.1,
        grain: 0,
        strokes: [
          // Two holes like letters, which it sings through.
          line([104, -31, 114, -25, 128, -33, 140, -27], 7),
          line([104, 31, 114, 25, 128, 33, 140, 27], 7),
          spot(oval(103, -29, 5), "ink"),
          spot(oval(141, -30, 5), "ink"),
          spot(oval(103, 29, 5), "ink"),
          spot(oval(141, 30, 5), "ink"),
          wash([172, -26, 177, 0, 172, 26], 8, 0.5),
        ],
      },
    },
    {
      points: [-8, -7, 50, -8, 96, -11, 96, 11, 50, 8, -8, 7],
      colors: ["#4a3a90"],
      isSharp: true,
      outer: 4,
      painted: { ...EBONY, grain: 0, round: 7 },
    },
    {
      points: box(118, -17, 10, 34),
      colors: ["#f0d9a0"],
      isSharp: true,
      outer: 3.5,
      painted: { deep: "#8a5a88", high: "#fffbe0" },
    },
    {
      // Three strings, in the colors of what they can say.
      points: box(-6, -5, 172, 10),
      colors: ["#4a3a90"],
      isSharp: true,
      outer: 0,
      painted: {
        ...EBONY,
        strokes: along([0, -5, 0, 5], 3, (_, y, __, i) =>
          line([-4, y, 80, y * 1.2, 164, y], 2.6, {
            width: [2.6],
            strength: 1,
            paint: Object.values(NOTE_COLORS)[i],
          }),
        ),
      },
    },
  ],
  length: 184,
  size: 0.72,
  bladeLight: ["#ffe9b0", "#ffb45e", "#c9b4ff"],
  isInFront: true,
  swings: [
    {
      windup: {
        lean: -0.14,
        bodyTurn: -0.14,
        ...hold(-26, -98, -2.75),
        farHandX: 32,
        farHandY: -88,
      },
      cuts: [
        {
          lean: 0.13,
          bodyX: 6,
          bodyTurn: 0.08,
          ...hold(52, -70, -0.04),
          farHandX: -52,
          farHandY: -78,
        },
      ],
      ease: snap,
    },
  ],
  highSwing: {
    windup: {
      lean: -0.2,
      tall: 0.93,
      bodyTurn: -0.1,
      helmTurn: -0.2,
      ...hold(-30, -60, -3.5),
      farHandX: 30,
      farHandY: -100,
    },
    cuts: [
      {
        tall: 1.08,
        helmTurn: -0.25,
        ...hold(6, -126, -1.56),
        farHandX: -46,
        farHandY: -66,
      },
    ],
    ease: snap,
  },
  carried: {
    standing: hold(50, -46, -0.8),
    moving: hold(26, -64, -2.5),
  },
  scene: fiddleScene,
  crafts: {
    high: ({ x, y }, { ring }) =>
      ring({ x, y: y - 130 }, 60, [NOTE_COLORS.high], 12),
    level: ({ x, y }, { ring }, { hero }) =>
      ring({ x: x + hero.facing * 130, y }, 60, [NOTE_COLORS.level], 12),
    low: ({ x, y }, { ring }, { hero }) =>
      ring({ x: x + hero.facing * 120, y: y + 40 }, 60, [NOTE_COLORS.low], 12),
    sour({ x, y }, { burst }, { hero }) {
      burst(
        { x: x + hero.facing * 110, y: y - 10 },
        { count: 5, colors: ["#8a86a8", "#b0a8c8"], speed: 4, size: 18 },
      )
    },
    "chord high": ({ x, y }, tools) => strikeUp({ x, y: y - 60 }, tools),
    "chord level": ({ x, y }, tools) => strikeUp({ x, y }, tools),
    "chord low": ({ x, y }, tools) => strikeUp({ x, y: y + 50 }, tools),
  },
}

type Tools = Parameters<NonNullable<WeaponLook["crafts"]>[string]>[1]
const strikeUp = (
  at: { x: number; y: number },
  { ring, glow, burst, shakeBy }: Tools,
) => {
  const colors = Object.values(NOTE_COLORS)
  ring(at, 150, colors, 18)
  glow(at, 200, "#fff0c0")
  burst(at, { count: 12, colors, speed: 11, vy: -4, size: 26, inFront: 4 })
  shakeBy(9)
}
