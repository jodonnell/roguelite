import type { Run } from "@/src/sim/state"
import { between, line, spot, wash } from "../glass/brush"
import { hold } from "../heroes/moves"
import { box } from "../things/shapes"
import { quillScene, WRITING } from "./scenes/quill"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const VANE = { deep: "#5a5ab8", high: "#fffbe4" }
const GILT = { deep: "#8a3f2c", high: "#fff0a0" }

/** From a goose who had much to say, and never got to the end. */
export const quill: WeaponLook = {
  glass: [
    {
      // The vane, which waves behind the hand.
      points: [
        -176, -34, -150, -40, -110, -34, -62, -30, -20, -18, 22, -6, 22, 5, -8,
        18, -36, 20, -50, 12, -58, 26, -96, 26, -106, 14, -114, 24, -140, 14,
        -166, -8,
      ],
      colors: ["#f0ead8", "#a8c4ee"],
      light: 1.1,
      outer: 6,
      inner: 3,
      cut: (x, y) => (y > -20 + (x + 176) * 0.1 ? 1 : 0),
      painted: {
        ...VANE,
        round: 14,
        hatch: 0.08,
        strokes: [
          ...between(
            [-150, -36, -136, -24, -122, -14],
            [-20, -16, -8, -8, 4, 0],
            6,
            (at) => line(at, 2.4, { strength: 0.55 }),
          ),
          ...between(
            [-140, 10, -128, 0, -116, -13],
            [-12, 16, 0, 8, 10, 0],
            5,
            (at) => line(at, 2.4, { strength: 0.55 }),
          ),
          wash([-150, 2, -90, 18, -30, 14], 10, 0.4),
        ],
      },
    },
    {
      points: box(-20, -6, 124, 12),
      colors: ["#e4c890"],
      isSharp: true,
      light: 1.1,
      painted: { deep: "#7a4a86", high: "#fffbe0", round: 6, grain: 0 },
    },
    {
      // Its nib, cut and gilded.
      points: [94, -13, 117, -15, 134, -7, 160, 0, 134, 7, 117, 15, 94, 13],
      colors: ["#f0b83c"],
      isSharp: true,
      light: 1.2,
      outer: 5,
      painted: {
        ...GILT,
        round: 9,
        strokes: [
          line([158, 0, 136, 0, 116, 0], 2.6, { width: [2.6] }),
          spot([110, -3, 116, -3, 116, 3, 110, 3], "ink"),
          line([100, -12, 102, 0, 100, 12], 2.4),
        ],
      },
    },
  ],
  length: 160,
  bladeLight: [...WRITING, "#fff0a0"],
  isThrust: true,
  swings: [
    {
      windup: {
        lean: -0.14,
        bodyX: -8,
        bodyTurn: -0.08,
        ...hold(-38, -78, 0.04),
        farHandX: 38,
        farHandY: -84,
      },
      cuts: [
        {
          lean: 0.13,
          bodyX: 12,
          bodyTurn: 0.06,
          ...hold(66, -70, 0),
          farHandX: -52,
          farHandY: -82,
        },
      ],
      ease: snap,
    },
  ],
  carried: {
    standing: hold(44, -62, -1.15),
    moving: hold(26, -70, -0.5),
  },
  /** Its nib trails along where the line comes out of it. */
  heldAs: ({ hero: { craft } }: Run) =>
    craft?.of === "quill" && craft.isWriting
      ? { ...hold(-6, -122, 1.93), bodyTurn: 0.05 }
      : null,
  scene: quillScene,
  crafts: {
    true({ x, y, force }, { glow, burst, shakeBy }, { hero }) {
      const written = hero.craft?.of === "quill" ? hero.craft.written : null
      glow({ x, y }, 140 + force * 160, "#e4ecff")
      const line = written?.line ?? []
      for (let i = 0; i < line.length; i += 4) {
        burst(line[i], {
          count: 3,
          colors: WRITING,
          speed: 8,
          vy: -2,
          size: 26,
        })
      }
      shakeBy(5 + force * 10)
    },
    smudge({ x, y }, { burst }) {
      burst({ x, y }, { count: 10, colors: WRITING, speed: 5, vy: 2, size: 18 })
    },
  },
}
