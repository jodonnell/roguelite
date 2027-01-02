import {
  DARK_REACH,
  LIGHT_HEIGHT,
  lightHalfAt,
  lightOf,
  WINDUP,
  WINDUP_STEPS,
} from "@/src/sim/foes/lumbago"
import { lightLook } from "../foes/lumbagoStirs"
import { mix, placeOf } from "../between"
import { INK } from "../look"
import type { Ground } from "./ground"

const SECTORS = 22
const RINGS = 4
const NIGHTS = ["#07041a", "#0b0626", "#050312", "#100830"]
/** Its lead is lighter than its panes, or nobody would see that they are glass. */
const LEAD = "#4b3a9e"
/** And it flashes like ice as the dark hurts. */
const CRACK = "#b6a4ff"
const CRACKS = 6
const LIGHT = ["#8a4a10", "#a85c12", "#c47418", "#a85c12", "#8a4a10"]
const GOLD = "#ffe08a"
/** Each pane takes so long to go dark. */
const DIMS = 9
/** The last of them is dark so long before it hurts. */
const EARLY = 34
const FADES = 20
/** One still finds the ledges in it. */
const DARKNESS = 0.8
/** Between its panes the lead is faint, so that it doesn't lie over the fight like a net. */
const FAINT = 0.32
/** The light goes on down, where the floor does. */
const BELOW = 60

type Point = Readonly<{ x: number; y: number }>

/** Always the same number for the same pane, from 0 to 1. */
const chance = (ring: number, sector: number) => {
  const value = Math.sin((ring + 1) * 127.1 + (sector + 1) * 311.7) * 43758.5
  return value - Math.floor(value)
}

/** From the middle of the dark. */
const middle = lightOf({ x: 0, y: 0 })
const [low, high] = [-BELOW, LIGHT_HEIGHT]
const cone: readonly Point[] = [
  { x: -lightHalfAt(low), y: -low - middle.y },
  { x: -lightHalfAt(high), y: -high - middle.y },
  { x: lightHalfAt(high), y: -high - middle.y },
  { x: lightHalfAt(low), y: -low - middle.y },
]

/** How far it is from there to the edge of the light, if one goes this way. */
const edgeOf = (way: number): number => {
  const [x, y] = [Math.cos(way), Math.sin(way)]
  const found = cone.flatMap((from, i) => {
    const to = cone[(i + 1) % cone.length]
    const [alongX, alongY] = [to.x - from.x, to.y - from.y]
    const across = x * alongY - y * alongX
    if (Math.abs(across) < 1e-6) return []
    const far = (from.x * alongY - from.y * alongX) / across
    const part = (from.x * y - from.y * x) / across
    return far > 0 && part >= -1e-6 && part <= 1 + 1e-6 ? [far] : []
  })
  return Math.min(...found)
}

/** Each corner of the light has a lead line of its own, so that its edge is straight. */
const ways = Array.from(
  { length: SECTORS },
  (_, i) => (i / SECTORS) * Math.PI * 2 - Math.PI,
)
for (const { x, y } of cone) {
  const way = Math.atan2(y, x)
  const nearest = ways.reduce(
    (best, one, i) =>
      Math.abs(one - way) < Math.abs(ways[best] - way) ? i : best,
    0,
  )
  ways[nearest] = way
}

/** The corners of its panes: the light has a clean edge, and the dark has too. */
const corners = Array.from({ length: RINGS + 1 }, (_, ring) => {
  const isEdge = ring === 0 || ring === RINGS
  return ways.map((way, sector) => {
    const off = isEdge ? 0 : chance(ring, sector) - 0.5
    const near = edgeOf(way)
    const far = near + (DARK_REACH - near) * (ring / RINGS) ** 1.25
    const turned = way + (off * 0.7 * Math.PI * 2) / SECTORS
    const reach = far * (1 + off * 0.22)
    return { x: Math.cos(turned) * reach, y: Math.sin(turned) * reach }
  })
})

const panes = Array.from({ length: RINGS }, (_, ring) =>
  ways.map((_way, sector) => {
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
      isLast: ring === RINGS - 1,
      from: wait * (WINDUP_STEPS - EARLY - DIMS),
    }
  }),
).flat()

const smooth = (part: number) => {
  const at = Math.max(0, Math.min(1, part))
  return at * at * (3 - 2 * at)
}

/**
 * Its shade throws a cone of light, as all lamps do, and the room goes dark around that,
 * pane by pane.
 */
export const lumbago = (): Ground => ({
  draw(foe, { paint, alpha }) {
    const { mood, facing } = foe
    if (mood !== "windup" && mood !== "strike") return
    const place = placeOf(foe, alpha)
    const at = lightOf(place)
    const steps = foe.moodSteps + alpha
    const isOut = mood === "strike"
    const fade = isOut ? Math.max(0, 1 - steps / FADES) : 1
    const cracks = isOut ? Math.max(0, 1 - steps / CRACKS) : 0
    for (const { points, color, from, isLast } of panes) {
      const part = isOut ? 1 : Math.max(0, Math.min(1, (steps - from) / DIMS))
      if (part === 0 || fade === 0) continue
      const shape = points.map(({ x, y }) => ({ x: at.x + x, y: at.y + y }))
      paint
        .poly(shape)
        .fill({ color, alpha: DARKNESS * part * fade })
        .stroke({
          color: cracks > 0 ? CRACK : LEAD,
          width: 3 + cracks * 5,
          join: "round",
          alpha: part * fade * (cracks > 0 ? 1 : FAINT),
        })
      // Its outer edge is where one is safe again, so that is plain to see.
      if (isLast)
        paint
          .moveTo(shape[1].x, shape[1].y)
          .lineTo(shape[2].x, shape[2].y)
          .stroke({ color: LEAD, width: 4, alpha: part * fade, cap: "round" })
    }
    if (isOut) return
    // It hangs down from its shade: that comes up, and goes over its feet, with its back.
    const come = smooth((steps - 4) / 16)
    const rises = smooth((steps - WINDUP.gathers) / 64)
    const top = {
      x: place.x + mix(70, 0, rises) * facing,
      y: place.y - mix(150, LIGHT_HEIGHT, rises),
    }
    const isLow = lightLook(foe) === "rest"
    const bright = come * (isLow ? 0.35 : 1)
    const half = lightHalfAt(LIGHT_HEIGHT)
    const wide = lightHalfAt(0)
    const edge = (part: number) => [
      { x: top.x + part * half, y: top.y },
      { x: place.x + part * wide * come, y: place.y },
    ]
    LIGHT.forEach((color, i) => {
      const [from, to] = [i, i + 1].map((n) => (n / LIGHT.length) * 2 - 1)
      const [a, b] = edge(from)
      const [d, c] = edge(to)
      paint
        .poly([a, b, c, d])
        .fill({ color, alpha: 0.62 * bright })
        .stroke({ color: "#ffb84a", width: 2, alpha: 0.3 * bright })
    })
    // Its two sides say where the dark begins.
    for (const side of [-1, 1]) {
      const [from, to] = edge(side)
      for (const [color, width] of [
        [INK, 13],
        [GOLD, 5],
      ] as const) {
        paint
          .moveTo(from.x, from.y)
          .lineTo(to.x, to.y)
          .stroke({ color, width, alpha: come, cap: "round" })
      }
    }
    // And it lies on the floor as a pool.
    paint
      .ellipse(place.x, place.y, wide * come, 13)
      .fill({ color: GOLD, alpha: 0.5 * bright })
  },
})
