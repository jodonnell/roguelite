import { Graphics } from "pixi.js"
import type { Hero } from "@/src/sim/hero"
import { heftOf, stoneAt, type Turning } from "@/src/sim/stone"
import { mix } from "../between"
import { INK } from "../look"

/** What the turning stone leaves behind: panes of moved air, a part of a ring. */
type Edge = Readonly<{ x: number; y: number; outX: number; outY: number }>

const LIGHT = ["#dfe9f6", "#b9c9de"]
const HEAVY = ["#ffe6a8", "#fff6dc", "#ffc96a"]
/** As far from the middle of the stone as it is wide. */
const WIDE = 33
const EDGE_TURN = 0.19
/** How many edges there are behind a light stone, and a heavy one. */
const LONG = { light: 7, heavy: 17 }

export const createWake = () => {
  const view = new Graphics()
  let edges: Edge[] = []
  let heft = 0
  let last: number | null = null

  const edgeAt = (hero: Hero, angle: number): Edge => {
    const { hand, stone } = stoneAt(hero, angle)
    const x = stone.x - hand.x
    const y = stone.y - hand.y
    const far = Math.hypot(x, y) || 1
    return { x: stone.x, y: stone.y, outX: x / far, outY: y / far }
  }

  return {
    view,
    step(hero: Hero, turning: Turning | null) {
      if (!turning) {
        last = null
        edges = edges.slice(3)
        return
      }
      const { angle } = turning
      heft = heftOf(turning)
      const from = last ?? angle
      const count = Math.max(1, Math.round(Math.abs(angle - from) / EDGE_TURN))
      for (let i = 1; i <= count; i += 1) {
        edges.push(edgeAt(hero, mix(from, angle, i / count)))
      }
      last = angle
      const most = Math.round(mix(LONG.light, LONG.heavy, heft))
      if (turning.hauled !== null) edges = edges.slice(2)
      edges = edges.slice(-most)
    },
    draw() {
      view.clear()
      const colors = heft > 0.5 ? HEAVY : LIGHT
      for (let i = 0; i < edges.length - 1; i += 2) {
        const pane = edges.slice(i, i + 3)
        const at = (edge: Edge, n: number, side: number) => {
          const part = (i + n) / Math.max(1, edges.length - 1)
          const wide = WIDE * part ** 0.8 * side
          return [edge.x + edge.outX * wide, edge.y + edge.outY * wide]
        }
        const outline = [
          ...pane.flatMap((edge, n) => at(edge, n, 1)),
          ...pane
            .map((edge, n) => at(edge, n, -0.75))
            .reverse()
            .flat(),
        ]
        view
          .poly(outline)
          .fill({ color: colors[(i / 2) % colors.length], alpha: 0.9 })
          .stroke({ color: INK, width: 3, join: "round" })
      }
    },
  }
}
