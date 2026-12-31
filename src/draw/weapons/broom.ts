import { alongLines, line, wash } from "../glass/brush"
import { box, oval } from "../things/shapes"
import { holdShaft } from "./swings"
import type { WeaponLook } from "./weapon"
import type { Ease } from "../pose"

const STRAW = { deep: "#6e2f50", high: "#ffec9c" }
const TWINE = { deep: "#143a6e", high: "#b4f8ec" }
/** Along the floor it goes, and through whatever lies there. */
const sweep: Ease = (part) => 1 - (1 - part) ** 8

/** From the scullery. It has never let anything lie about. */
export const broom: WeaponLook = {
  glass: [
    {
      points: box(-88, -6, 218, 12),
      colors: ["#8a5668"],
      isSharp: true,
      painted: { deep: "#341648", high: "#ecb49a", grain: 0, round: 7 },
    },
    {
      points: oval(-90, 0, 10),
      colors: ["#2f9a94"],
      painted: { ...TWINE, round: 9 },
    },
    {
      // It has been swept to one side for years, and stays there.
      points: [
        122, -15, 148, -24, 188, -34, 220, -42, 224, -26, 232, -12, 227, 4, 234,
        20, 224, 32, 228, 46, 192, 40, 150, 27, 122, 15,
      ],
      colors: ["#e8ac3c", "#f0c052", "#e09a34"],
      light: 1.08,
      outer: 6,
      inner: 2.6,
      cut: alongLines(
        [122, -5, 170, -12, 222, -18],
        [122, 5, 170, 11, 222, 15],
      ),
      painted: {
        ...STRAW,
        round: 18,
        hatch: 0.1,
        grain: 0,
        strokes: [
          line([148, -13, 180, -22, 208, -30], 2.6, { strength: 0.6 }),
          line([152, 0, 184, 0, 214, -3], 2.6, { strength: 0.6 }),
          line([148, 15, 180, 26, 208, 34], 2.6, { strength: 0.6 }),
          wash([146, -20, 148, 0, 146, 22], 14, 0.6),
        ],
      },
    },
    {
      points: [112, -14, 134, -20, 137, 0, 134, 20, 112, 14],
      colors: ["#2f9a94"],
      outer: 4,
      painted: {
        ...TWINE,
        round: 9,
        strokes: [
          line([120, -18, 122, 0, 120, 18], 2.6),
          line([128, -20, 130, 0, 128, 20], 2.6),
        ],
      },
    },
  ],
  length: 232,
  bladeLight: ["#ffe9b0", "#ffc85a", "#d8c4f0"],
  swings: [
    {
      windup: {
        lean: -0.14,
        bodyTurn: -0.16,
        ...holdShaft(-26, -84, -3.7, 46, -8),
      },
      cuts: [
        {
          lean: 0.16,
          tall: 0.95,
          bodyX: 12,
          bodyTurn: 0.12,
          ...holdShaft(58, -52, 0.13, 0, -46),
        },
      ],
      ease: sweep,
    },
    {
      // And back the other way, from below.
      windup: {
        lean: -0.1,
        bodyTurn: -0.1,
        ...holdShaft(-28, -60, -2.9, 40, -8),
      },
      cuts: [
        {
          lean: 0.12,
          bodyX: 12,
          bodyTurn: 0.06,
          ...holdShaft(58, -60, 0.02 - Math.PI * 2, 0, -46),
        },
      ],
      ease: sweep,
    },
  ],
  carried: {
    standing: holdShaft(48, -88, -1.46, -18, -18),
    moving: holdShaft(24, -76, -2.7, 0, 0),
  },
  crafts: {
    bump(event, { crack, dust, burst, shakeBy }) {
      crack(event, { reach: 92, colors: ["#fff2b8", "#ffd45a", "#d8c4f0"] })
      burst(event, {
        count: 7,
        colors: ["#ffec9c", "#e8ac3c"],
        speed: 9,
        vy: -4,
        size: 26,
      })
      dust({ x: event.x, y: event.y + 24 }, { count: 6, speed: 7 })
      shakeBy(7)
    },
  },
}
