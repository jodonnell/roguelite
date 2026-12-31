import { Container, Graphics, type PointData } from "pixi.js"
import { mix } from "../between"
import { INK } from "../look"
import type { Glass } from "./paintPart"
import { createSweep, type Edge, type Sweep } from "./sweep"

export type StreakLook = Readonly<{
  colors: readonly string[]
  /** It thins out towards the outside, 0, or towards its middle, 0.5. */
  taper: number
  /** How much of the way to the inside it is wide, where it is widest. */
  width: number
  /** Glass that is bent to it, instead of panes. */
  glass?: Glass
}>

type Streaks = Readonly<{
  view: Container
  /** The next edges go into a new streak. */
  begin: (look: StreakLook) => void
  /** The streak goes on to here. */
  add: (edge: Edge) => void
  /** One step. Calls back for each pane that comes loose. */
  step: (onLoose: (place: PointData, color: string) => void) => void
  /** What came in the last step is seen as far as it has got by now. */
  draw: (alpha: number) => void
  clear: () => void
}>

type Streak = {
  look: StreakLook
  edges: Edge[]
  /** How many of them came in the last step. */
  fresh: number
  /** Steps since the last edge came. */
  age: number
  /** How many edges have gone from its start. */
  gone: number
  sweep: Sweep | null
}

/** A pane goes from one edge to the next but one, and has lead around it. */
const EDGES_PER_PANE = 2
/** It hangs whole for a moment, and then comes apart from its start. */
const HOLD_STEPS = 2
const LEAVING_STEPS = 6

const between = (a: PointData, b: PointData, part: number) => ({
  x: mix(a.x, b.x, part),
  y: mix(a.y, b.y, part),
})

/** The first glow is wide, and the next lies in it. */
const GLOWS = [26, 13]

/** Round the part of these edges between two shares of the way inside. */
const outlineOf = (edges: readonly Edge[], from: number, to: number) => [
  ...edges.map(({ outer, inner }) => between(outer, inner, from)),
  ...edges.map(({ outer, inner }) => between(outer, inner, to)).reverse(),
]

/** Panes of light that whatever is fast leaves behind. */
export const createStreaks = (): Streaks => {
  const panes = new Graphics()
  const sweeps = new Container()
  const view = new Container({ children: [sweeps, panes] })
  let streaks: Streak[] = []
  /** Those that aren't seen now, to be used again. */
  const spare = new Map<Glass, Sweep[]>()

  const takeSweep = ({ glass, colors }: StreakLook): Sweep | null => {
    if (!glass) return null
    const known = spare.get(glass)?.pop()
    if (known) return known
    const sweep = createSweep(glass, colors[0])
    sweeps.addChild(sweep.view)
    return sweep
  }
  const putAway = ({ look: { glass }, sweep }: Streak) => {
    if (!glass || !sweep) return
    sweep.view.visible = false
    spare.set(glass, [...(spare.get(glass) ?? []), sweep])
  }

  const shapeOf = ({ look, edges, age }: Streak) => {
    const thin = 1 - 0.5 * Math.min(1, age / (HOLD_STEPS + LEAVING_STEPS))
    return edges.map(({ outer, inner }, i) => {
      const part = i / Math.max(1, edges.length - 1)
      const wide = look.width * part ** 0.7 * thin
      return {
        outer: between(outer, inner, look.taper * (1 - wide)),
        inner: between(outer, inner, look.taper * (1 - wide) + wide),
      }
    })
  }

  const drawStreak = (streak: Streak, alpha: number) => {
    const { colors } = streak.look
    const coming = Math.floor(streak.fresh * (1 - alpha))
    const { sweep, edges } = streak
    if (sweep) {
      const seen = edges.slice(0, edges.length - coming)
      sweep.draw(seen, Math.min(1, streak.gone / (seen.length - 1)))
      return
    }
    const seen = shapeOf(streak).slice(0, edges.length - coming)
    const left = seen.slice(streak.gone)
    if (left.length < 2) return
    for (const width of GLOWS) {
      panes
        .poly(outlineOf(left, 0, 1))
        .stroke({ color: colors[0], width, alpha: 0.14, join: "round" })
    }
    const cut: Edge[][] = []
    for (let i = 0; i < left.length - 1; i += EDGES_PER_PANE) {
      cut.push(left.slice(i, i + EDGES_PER_PANE + 1))
    }
    cut.forEach((pane, i) => {
      const color = colors[(i + streak.gone / EDGES_PER_PANE) % colors.length]
      panes.poly(outlineOf(pane, 0, 1)).fill(color)
      // Light gathers in the middle of a pane.
      panes
        .poly(outlineOf(pane, 0.28, 0.6))
        .fill({ color: "#ffffff", alpha: 0.4 })
    })
    // The lead goes last, over the light of the panes on both sides.
    for (const pane of cut) {
      panes
        .poly(outlineOf(pane, 0, 1))
        .stroke({ color: INK, width: 3.5, join: "round" })
    }
  }

  return {
    view,
    begin(look) {
      streaks.push({
        look,
        edges: [],
        fresh: 0,
        age: 0,
        gone: 0,
        sweep: takeSweep(look),
      })
    },
    add(edge) {
      const streak = streaks.at(-1)
      if (!streak) return
      streak.edges.push(edge)
      streak.fresh += 1
      streak.age = 0
    },
    step(onLoose) {
      for (const streak of streaks) {
        const { edges, look, age } = streak
        streak.age += 1
        streak.fresh = 0
        if (age < HOLD_STEPS) continue
        const panes = Math.ceil(edges.length / EDGES_PER_PANE / LEAVING_STEPS)
        for (let i = 0; i < panes && streak.gone < edges.length; i += 1) {
          const { outer, inner } = edges[streak.gone]
          const color =
            look.colors[(streak.gone / EDGES_PER_PANE) % look.colors.length]
          onLoose(between(outer, inner, look.taper || 0.15), color)
          streak.gone += EDGES_PER_PANE
        }
      }
      streaks = streaks.filter((streak) => {
        const { edges, gone, age } = streak
        const isLeft = age <= HOLD_STEPS || gone < edges.length - 1
        if (!isLeft) putAway(streak)
        return isLeft
      })
    },
    draw(alpha) {
      panes.clear()
      for (const streak of streaks) drawStreak(streak, alpha)
    },
    clear() {
      for (const streak of streaks) putAway(streak)
      streaks = []
      panes.clear()
    },
  }
}
