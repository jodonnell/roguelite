import {
  type Container as Holder,
  Container,
  Graphics,
  GraphicsContext,
} from "pixi.js"
import { createHalo } from "../glass/halo"
import { curveThrough, type Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"

/*
 * The one look of all that hurts: glass that comes straight out of the furnace. It has all
 * of its own colors, a thick dark ring around them, and around that an edge that is white
 * with heat, and hottest where it flies to. Nothing else in the castle has that edge.
 */

/** The glow of the furnace around it. It also tells who makes a shot that it is to hurt. */
export const DANGER = "#ff9a2e"
/** The white heat itself, and where it is no longer quite so hot. */
export const EDGE = "#fff3c4"
export const EMBER = "#ffab2e"
export const RING = "#12041a"
export const CORE = "#fffdf2"

/** How far the hot edge and the dark ring go out from the shape. */
const EMBER_OUT = 15
const EDGE_OUT = 12
const RING_OUT = 8
/** So far the edge is ahead of what flies, in the units of the room. */
const AHEAD = 5
/** At this speed, in units a step, it is as far ahead as it gets. */
const FAST = 5

type Look = Readonly<{ edge: GraphicsContext; ring: GraphicsContext }>
/** Each is drawn once, however many of them fly. */
const looks = new Map<Glass, Look>()

const around = (
  glass: Glass,
  layers: readonly (readonly [color: string, out: number])[],
) => {
  const made = new GraphicsContext()
  const all = layers.flatMap((layer) =>
    glass.map((pane) => [layer, pane] as const),
  )
  for (const [[color, out], { points, isSharp }] of all)
    made
      .poly(isSharp ? [...points] : curveThrough(points))
      .fill(color)
      .stroke({ color, width: out * 2, join: "round" })
  return made
}

const lookOf = (glass: Glass): Look => {
  const known = looks.get(glass) ?? {
    edge: around(glass, [
      [EMBER, EMBER_OUT],
      [EDGE, EDGE_OUT],
    ]),
    ring: around(glass, [[RING, RING_OUT]]),
  }
  looks.set(glass, known)
  return known
}

const LABEL = "hot edge"

/** What lies under the glass of something that hurts. */
export const createHot = (glass: Glass): Container => {
  const { edge, ring } = lookOf(glass)
  const halo = createHalo(glass)
  halo.tint = DANGER
  return new Container({
    children: [
      halo,
      new Graphics({ context: edge, label: LABEL }),
      new Graphics(ring),
    ],
  })
}

/** A piece of glass that hurts, whole. */
export const hotGlass = (glass: Glass): Container =>
  new Container({ children: [createHot(glass), createPart(glass).view] })

export const hotEdgesOf = (view: Container): readonly Container[] =>
  view.getChildrenByLabel(LABEL, true)

/** Moves the heat to where it flies, however it is turned: `view` is somewhere in `holder`. */
export const leanAhead = (
  edges: readonly Container[],
  holder: Container,
  { x, y }: Readonly<{ x: number; y: number }>,
) => {
  const speed = Math.hypot(x, y)
  const far = speed && (AHEAD * Math.min(1, speed / FAST)) / speed
  for (const edge of edges) {
    const above: Holder[] = []
    for (let one = edge.parent; one && one !== holder; one = one.parent)
      above.unshift(one)
    let [ahead, down] = [x * far, y * far]
    for (const { rotation, scale } of above) {
      const [cos, sin] = [Math.cos(rotation), Math.sin(rotation)]
      const turned = (ahead * cos + down * sin) / (scale.x || 1)
      down = (down * cos - ahead * sin) / (scale.y || 1)
      ahead = turned
    }
    edge.position.set(ahead, down)
  }
}
