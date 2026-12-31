import type { Run } from "@/src/sim/state"
import { box } from "../things/shapes"
import { hold } from "../heroes/moves"
import { chandelierScene, HAND } from "./scenes/chandelier"
import { lampAlong, linkGlass } from "./scenes/chandelierGlass"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const LIGHT = ["#ffe9a8", "#ffc85a", "#c8b4ff"]
const CRYSTAL = ["#9adcff", "#f4ffff", "#c8b4ff", "#ffe9a8"]
const LINKS = 6

/** A chain, and at the end of it what is left of the ballroom. */
export const chandelier: WeaponLook = {
  glass: [
    ...Array.from({ length: LINKS }, (_, i) =>
      linkGlass.map((shape) => ({
        ...shape,
        points: shape.points.map((value, at) =>
          at % 2 ? value * (i % 2 ? 0.55 : 1) : value + i * 21,
        ),
        painted: { deep: "#7a3048", high: "#fff0a0", round: 5 },
      })),
    ).flat(),
    ...lampAlong(176),
    {
      points: box(-24, -6, 26, 12),
      colors: ["#6a3a80"],
      isSharp: true,
      outer: 4,
      painted: { deep: "#2c1440", high: "#d8a0e8", round: 6 },
    },
  ],
  length: 228,
  bladeLight: LIGHT,
  isInFront: true,
  swings: [
    {
      windup: {
        lean: -0.07,
        bodyTurn: -0.1,
        ...hold(8, -112, -1.4),
        farHandX: -30,
        farHandY: -58,
      },
      cuts: [
        {
          lean: 0.1,
          bodyX: 6,
          bodyTurn: 0.12,
          ...hold(62, -92, 0),
          farHandX: -48,
          farHandY: -78,
        },
      ],
      ease: snap,
    },
  ],
  heldAs({ hero: { craft, facing } }: Run) {
    const { x, y } = HAND
    if (craft?.of !== "chandelier" || craft.spin === 0) return hold(x, y, 0.4)
    // The hand goes round after it.
    const aside = Math.cos(craft.angle) * facing
    return hold(x + aside * 14, y + Math.sin(craft.angle) * 7, 0.4)
  },
  scene: chandelierScene,
  crafts: {
    push({ x, y, force }, { burst }) {
      burst(
        { x, y: y - 20 },
        { count: 2 + Math.round(force * 3), colors: LIGHT, speed: 5, size: 15 },
      )
    },
    well({ x, y, force }, { ring, glow, glint }) {
      ring({ x, y }, 60 + force * 40, LIGHT, 13)
      glow({ x, y }, 110, "#ffd87a")
      glint({ x, y: y - 24 }, 1.3)
    },
    wall({ x, y, force }, { crack, burst, shakeBy }) {
      crack({ x, y }, { reach: 40 + force * 40, colors: CRYSTAL })
      burst({ x, y }, { count: 6, colors: CRYSTAL, speed: 7, size: 18 })
      shakeBy(4 * force)
    },
  },
}
