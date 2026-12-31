import {
  DARK_REACH,
  LIGHT_REACH,
  lightOf,
  WINDUP_STEPS,
} from "@/src/sim/foes/lumbago"
import { placeOf } from "../between"
import { INK } from "../look"
import type { Ground } from "./ground"

const SECTORS = 22
const RINGS = 4
const NIGHTS = ["#07041a", "#0b0626", "#050312", "#100830"]
/** Its lead is lighter than its panes, or nobody would see that they are glass. */
const LEAD = "#4b3a9e"
const GOLD = "#ffe08a"
const DANGER = "#ff3a1e"
/** Each pane takes so long to go dark. */
const DIMS = 9
/** The last of them is dark so long before it hurts. */
const EARLY = 34
const FADES = 20
const DARKNESS = 0.93

/** Always the same number for the same pane, from 0 to 1. */
const chance = (ring: number, sector: number) => {
  const value = Math.sin((ring + 1) * 127.1 + (sector + 1) * 311.7) * 43758.5
  return value - Math.floor(value)
}

/** The corners of its panes: the light has a clean edge, and the dark has too. */
const corners = Array.from({ length: RINGS + 1 }, (_, ring) => {
  const isEdge = ring === 0 || ring === RINGS
  const far = LIGHT_REACH + (DARK_REACH - LIGHT_REACH) * (ring / RINGS) ** 1.25
  return Array.from({ length: SECTORS }, (_, sector) => {
    const off = isEdge ? 0 : chance(ring, sector) - 0.5
    const way = ((sector + off * 0.7) / SECTORS) * Math.PI * 2
    const reach = far * (1 + off * 0.22)
    return { x: Math.cos(way) * reach, y: Math.sin(way) * reach }
  })
})

const panes = Array.from({ length: RINGS }, (_, ring) =>
  Array.from({ length: SECTORS }, (_, sector) => {
    const next = (sector + 1) % SECTORS
    const luck = chance(ring + 9, sector)
    // From the outside in, but not all of a ring at once.
    const wait = ((RINGS - 1 - ring + luck * 0.9) / RINGS) * 0.96
    return {
      points: [
        corners[ring][sector],
        corners[ring + 1][sector],
        corners[ring + 1][next],
        corners[ring][next],
      ],
      color: NIGHTS[Math.floor(luck * NIGHTS.length)],
      from: wait * (WINDUP_STEPS - EARLY - DIMS),
      isInner: ring === 0,
    }
  }),
).flat()

/** The room goes dark around it, pane by pane, until only its own light is left. */
export const lumbago = (): Ground => ({
  draw(foe, { paint, time, alpha }) {
    const { mood } = foe
    if (mood !== "windup" && mood !== "strike") return
    const at = lightOf(placeOf(foe, alpha))
    const steps = foe.moodSteps + alpha
    const isOut = mood === "strike"
    const fade = isOut ? Math.max(0, 1 - steps / FADES) : 1
    const near = isOut ? 1 : Math.max(0, 1 - (WINDUP_STEPS - steps) / 70)
    for (const { points, color, from } of panes) {
      const part = isOut ? 1 : Math.max(0, Math.min(1, (steps - from) / DIMS))
      if (part === 0) continue
      const shape = points.map(({ x, y }) => ({ x: at.x + x, y: at.y + y }))
      const isStruck = isOut && steps < 5
      paint
        .poly(shape)
        .fill({
          color: isStruck ? DANGER : color,
          alpha: DARKNESS * part * fade * (isStruck ? 0.7 : 1),
        })
        .stroke({
          color: LEAD,
          width: 3,
          join: "round",
          alpha: part * fade * 0.8,
        })
    }
    if (isOut) return
    const come = Math.min(1, steps / 16)
    const light = LIGHT_REACH * (0.7 + 0.3 * come)
    paint
      .circle(at.x, at.y, light)
      .fill({ color: "#9a4f0c", alpha: 0.6 * come })
      .stroke({ color: INK, width: 13, alpha: come })
      .stroke({ color: GOLD, width: 6, alpha: come })
    // It is brightest right under its shade.
    for (const part of [0.8, 0.5]) {
      paint
        .circle(at.x, at.y, light * part)
        .fill({ color: "#ffa826", alpha: 0.24 * come })
    }
    // The side of the edge that is no good place to be.
    const pulse = 0.65 + 0.35 * Math.sin(time * (0.2 + near * 0.35))
    paint
      .circle(at.x, at.y, light + 13)
      .stroke({ color: DANGER, width: 9, alpha: near * pulse })
  },
})
