import { Container, Graphics, GraphicsContext } from "pixi.js"
import { chance } from "../between"
import { RING } from "../danger/hot"
import { curveThrough, type Glass } from "../glass/paintPart"
import { glassIn } from "./shotView"

/*
 * What is left of a shot: it bursts into pieces of its own shape, which are gone before
 * they lie anywhere. And the splinters that come along as it is let go of.
 */

type Flying = {
  view: Graphics
  vx: number
  vy: number
  spin: number
  size: number
  age: number
  life: number
}

const GRAVITY = 0.55
const SHRINKS = 10
/** So many panes of it are cut up, the largest first, and into so many pieces each. */
const PANES = 3
const PIECES = [6, 3, 2]
const LEAD = 7

const sizeOf = (points: readonly number[]) => {
  const along = (by: number) => points.filter((_, i) => i % 2 === by)
  return [0, 1].reduce(
    (size, by) => size * (Math.max(...along(by)) - Math.min(...along(by))),
    1,
  )
}

type Piece = Readonly<{ context: GraphicsContext; x: number; y: number }>
/** Each glass is cut once. */
const known = new Map<Glass, readonly Piece[]>()

/** Cut from its middle outwards, as a pane breaks that is hit there. */
const cutUp = (glass: Glass): readonly Piece[] => {
  const largest = glass
    .toSorted((a, b) => sizeOf(b.points) - sizeOf(a.points))
    .slice(0, PANES)
  return largest.flatMap(({ points, isSharp, colors, painted }, pane) => {
    const edge = isSharp ? points : curveThrough(points)
    const count = edge.length / 2
    const middle = [0, 1].map(
      (by) =>
        edge.reduce((sum, at, i) => sum + (i % 2 === by ? at : 0), 0) / count,
    )
    const pieces = PIECES[pane]
    return Array.from({ length: pieces }, (_, i) => {
      const from = Math.round((i / pieces) * count)
      const to = Math.round(((i + 1) / pieces) * count)
      const rim = Array.from({ length: to - from + 1 }, (_step, k) => {
        const at = ((from + k) % count) * 2
        return [edge[at], edge[at + 1]]
      })
      const corners = [middle, ...rim]
      const [x, y] = [0, 1].map(
        (by) => corners.reduce((sum, one) => sum + one[by], 0) / corners.length,
      )
      const outline = corners.flatMap(([cx, cy]) => [cx - x, cy - y])
      const color = (i % 2 && painted?.high) || colors[i % colors.length]
      const context = new GraphicsContext()
        .poly(outline)
        .stroke({ color: RING, width: LEAD * 2, join: "round" })
        .poly(outline)
        .fill(color)
      return { context, x, y }
    })
  })
}
const piecesOf = (glass: Glass) => {
  const pieces = known.get(glass) ?? cutUp(glass)
  known.set(glass, pieces)
  return pieces
}

const splinters = new Map<string, GraphicsContext>()
/** A long splinter that points to the right, about 30 long. */
export const splinterOf = (color: string) => {
  const made =
    splinters.get(color) ??
    new GraphicsContext()
      .poly([16, 0, 2, 7, -16, 0, 2, -7])
      .stroke({ color: RING, width: 9, join: "round" })
      .poly([16, 0, 2, 7, -16, 0, 2, -7])
      .fill(color)
  splinters.set(color, made)
  return made
}

const SPLINTERS = 5

type Place = Readonly<{ x: number; y: number }>
type Way = Readonly<{ vx: number; vy: number }>

export const createShotPieces = () => {
  const view = new Container()
  let flying: Flying[] = []
  const add = (one: Omit<Flying, "age">) => {
    view.addChild(one.view)
    flying.push({ ...one, age: 0 })
  }
  return {
    view,
    /** What is seen as `picture` bursts where it is, and its pieces go on a little. */
    burst(picture: Container, { vx, vy }: Way) {
      for (const { part, glass } of glassIn(picture)) {
        if (!part.visible) continue
        const { a, b, c, d, tx, ty } = part.getGlobalTransform()
        const here = view.worldTransform
        const scale = Math.hypot(here.a, here.b) || 1
        const turn = Math.atan2(b, a)
        for (const { context, x, y } of piecesOf(glass)) {
          const piece = new Graphics(context)
          const [right, down] = [
            (a * x + c * y) / scale,
            (b * x + d * y) / scale,
          ]
          piece.position.set(
            (tx - here.tx) / scale + right,
            (ty - here.ty) / scale + down,
          )
          piece.rotation = turn
          const size = Math.hypot(a, b) / scale
          const far = Math.hypot(right, down) || 1
          const fast = chance(4, 9)
          add({
            view: piece,
            vx: (right / far) * fast + vx * 0.25,
            // Up off the floor if it came down on it.
            vy: (down / far) * fast - Math.abs(vy) * 0.3 - 2,
            spin: chance(-0.3, 0.3),
            size,
            life: Math.round(chance(16, 26)),
          })
        }
      }
    },
    /** It is let go of here, and flies this way. */
    fire(at: Place, { vx, vy }: Way, colors: readonly string[]) {
      const way = Math.atan2(vy, vx)
      for (let i = 0; i < SPLINTERS; i += 1) {
        const piece = new Graphics(splinterOf(colors[i % colors.length]))
        const aside = way + chance(-0.7, 0.7)
        const fast = chance(5, 11)
        piece.position.set(at.x, at.y)
        piece.rotation = aside
        add({
          view: piece,
          vx: Math.cos(aside) * fast,
          vy: Math.sin(aside) * fast,
          spin: chance(-0.08, 0.08),
          size: chance(0.5, 0.95),
          life: Math.round(chance(11, 17)),
        })
      }
    },
    /** A crumb comes off something that is about to fall, and shows its way. */
    crumble(at: Place, colors: readonly string[]) {
      const color = colors[Math.floor(chance(0, colors.length))]
      const piece = new Graphics(splinterOf(color))
      piece.position.set(at.x + chance(-12, 12), at.y)
      piece.rotation = Math.PI / 2
      const spin = chance(-0.1, 0.1)
      add({ view: piece, vx: 0, vy: 3, spin, size: 0.6, life: 34 })
    },
    step() {
      flying = flying.filter((one) => {
        one.age += 1
        one.vy += GRAVITY
        one.view.x += one.vx
        one.view.y += one.vy
        one.view.rotation += one.spin
        one.view.scale.set(
          one.size * Math.min(1, (one.life - one.age) / SHRINKS),
        )
        if (one.age < one.life) return true
        one.view.destroy()
        return false
      })
    },
    clear() {
      for (const one of flying) one.view.destroy()
      flying = []
    },
  }
}
