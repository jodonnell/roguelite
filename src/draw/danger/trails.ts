import { Container, Graphics } from "pixi.js"
import type { Shot } from "@/src/sim/shots"
import { placeOf } from "../between"
import { SHOT_COLORS } from "../effects/shotColors"
import { splinterOf } from "../shots/pieces"

/** What is slower than this leaves none. */
const SLOWEST = 1.5
/** How many splinters fly behind it, and how far from each other. */
const SPLINTERS = 4
const APART = 21
/** So far back it is known where it was. */
const KNOWN = 24

type Place = Readonly<{ x: number; y: number }>
type Trail = { been: Place[]; age: number; view: Container }

/** The place so far back along the way that it came, if it has come so far. */
const backAlong = (been: readonly Place[], far: number) => {
  let left = far
  for (let i = 1; i < been.length; i += 1) {
    const [from, to] = [been[i - 1], been[i]]
    const long = Math.hypot(to.x - from.x, to.y - from.y)
    if (long >= left && long > 0) {
      const part = left / long
      return {
        x: from.x + (to.x - from.x) * part,
        y: from.y + (to.y - from.y) * part,
        angle: Math.atan2(from.y - to.y, from.x - to.x),
      }
    }
    left -= long
  }
  return null
}

/** Splinters of its own glass behind each thing that hurts, along the way that it has come. */
export const createTrails = () => {
  const view = new Container()
  const trails = new Map<Shot, Trail>()
  return {
    view,
    draw(shots: readonly Shot[], alpha: number) {
      const flying = new Set(shots)
      for (const [shot, one] of trails) {
        if (flying.has(shot)) continue
        one.view.destroy({ children: true })
        trails.delete(shot)
      }
      for (const shot of shots) {
        const middle = shot.height / 2
        let one = trails.get(shot)
        if (!one) {
          const colors = SHOT_COLORS[shot.look]
          const children = Array.from(
            { length: SPLINTERS },
            (_, i) => new Graphics(splinterOf(colors[i % colors.length])),
          )
          one = { been: [], age: -1, view: new Container({ children }) }
          view.addChild(one.view)
          trails.set(shot, one)
        }
        if (one.age !== shot.age) {
          one.age = shot.age
          one.been.unshift({ x: shot.wasX, y: shot.wasY - middle })
          one.been.length = Math.min(one.been.length, KNOWN)
        }
        const speed = Math.hypot(shot.x - shot.wasX, shot.y - shot.wasY)
        one.view.visible = speed > SLOWEST && !shot.isDown
        if (!one.view.visible) continue
        const { x, y } = placeOf(shot, alpha)
        const been = [{ x, y: y - middle }, ...one.been]
        const size = Math.max(30, Math.min(70, shot.width, shot.height))
        one.view.children.forEach((piece, i) => {
          const at = backAlong(been, size * 0.8 + i * APART)
          piece.visible = !!at
          if (!at) return
          // They flutter, each on its own side, and the last is the smallest.
          const aside =
            (i % 2 ? 1 : -1) * size * 0.11 +
            Math.sin(shot.age * 0.5 + i * 2) * 3
          piece.position.set(
            at.x - Math.sin(at.angle) * aside,
            at.y + Math.cos(at.angle) * aside,
          )
          piece.rotation = at.angle + Math.sin(shot.age * 0.4 + i * 1.7) * 0.25
          piece.scale.set((size / 40) * (1 - i * 0.19))
        })
      }
    },
  }
}
