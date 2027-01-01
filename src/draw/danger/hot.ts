import { Container, Graphics, GraphicsContext } from "pixi.js"
import { createHalo } from "../glass/halo"
import { curveThrough, type Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"

/*
 * The one look of all that hurts: a red edge, a thick dark ring, and a core that is as
 * white as what comes out of a furnace. Nothing else in the castle has it. What it is can
 * still be told by its shape, and by the glass between the ring and the core.
 */

/** Red is danger, and nothing of the hero's is ever red. */
export const DANGER = "#ff3a1e"
export const EDGE = "#ff2a14"
export const RING = "#12041a"
export const CORE = "#fffdf2"
export const HEAT = "#ffd24a"

/** How far the red edge and the dark ring go out from the shape. */
const EDGE_OUT = 15
const RING_OUT = 8
/** The core is as large as this part of the shape, and the heat around it. */
const CORE_PART = 0.4
const HEAT_PART = 0.62

type Look = Readonly<{ under: GraphicsContext; over: GraphicsContext }>
/** Each is drawn once, however many of them fly. */
const looks = new Map<Glass, Look>()

const areaOf = (points: readonly number[]) => {
  let area = 0
  for (let i = 0; i < points.length; i += 2) {
    const next = (i + 2) % points.length
    area += points[i] * points[next + 1] - points[next] * points[i + 1]
  }
  return Math.abs(area) / 2
}
/** The middle of its weight, which is inside of anything that isn't bent. */
const middleOf = (points: readonly number[]) => {
  let [x, y, all] = [0, 0, 0]
  for (let i = 0; i < points.length; i += 2) {
    const next = (i + 2) % points.length
    const part = points[i] * points[next + 1] - points[next] * points[i + 1]
    x += (points[i] + points[next]) * part
    y += (points[i + 1] + points[next + 1]) * part
    all += part
  }
  return { x: x / (3 * all), y: y / (3 * all) }
}
const shrunk = (points: readonly number[], part: number) => {
  const middle = middleOf(points)
  return points.map((at, i) => {
    const from = i % 2 ? middle.y : middle.x
    return from + (at - from) * part
  })
}

const paint = (glass: Glass): Look => {
  const outlines = glass.map(({ points, isSharp }) =>
    isSharp ? [...points] : curveThrough(points),
  )
  const under = new GraphicsContext()
  for (const [color, out] of [
    [EDGE, EDGE_OUT],
    [RING, RING_OUT],
  ] as const) {
    for (const outline of outlines) {
      under
        .poly(outline)
        .fill(color)
        .stroke({ color, width: out * 2, join: "round" })
    }
  }
  const [largest] = outlines.toSorted((a, b) => areaOf(b) - areaOf(a))
  const over = new GraphicsContext()
    .poly(shrunk(largest, HEAT_PART))
    .fill({ color: HEAT, alpha: 0.75 })
    .poly(shrunk(largest, CORE_PART))
    .fill(CORE)
  return { under, over }
}

const lookOf = (glass: Glass): Look => {
  const known = looks.get(glass) ?? paint(glass)
  looks.set(glass, known)
  return known
}

/** What lies under the glass of something that hurts, and its core. */
export const createHot = (glass: Glass) => {
  const { under, over } = lookOf(glass)
  const halo = createHalo(glass)
  halo.tint = DANGER
  return {
    under: new Container({ children: [halo, new Graphics(under)] }),
    core: new Graphics(over),
  }
}

/** A piece of glass that hurts, whole. */
export const hotGlass = (glass: Glass): Container => {
  const { under, core } = createHot(glass)
  return new Container({ children: [under, createPart(glass).view, core] })
}
