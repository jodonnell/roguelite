import { Container, Graphics } from "pixi.js"
import { foes } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { smooth } from "../between"
import { foeGlasses } from "../foes/index"
import { INK } from "../look"
import { STAGE_WIDTH } from "../stage"
import { turns } from "../turns"
import { words } from "../words"
import { isRecalling } from "../revenge/recalls"
import { isToBeNamed } from "./entrance"

/*
 * The name of a boss, written across its window as it gets ready: two arms of cut glass
 * reach out from the middle, and the letters come in between. It is behind all that
 * fights, and has gone before the first blow.
 */

const Y = 250
/** After it is down, for the dust to be seen before the letters. */
const WAITS = 8
const COMES = 14
const STAYS = 40
const GOES = 12
const ALL = WAITS + COMES + STAYS + GOES

const ARM = { long: 430, high: 15, panes: 4, below: 74 }
const JEWEL = 24
const GAP = 34

const drawArm = (g: Graphics, side: number, colors: readonly string[]) => {
  const { long, high, panes } = ARM
  const at = (part: number) => side * (GAP + long * part)
  // Each pane is thinner than the last, out to a point.
  const thick = (part: number) => high * (1 - part) ** 0.6
  for (let i = 0; i < panes; i += 1) {
    const [from, to] = [(i / panes) ** 0.8, ((i + 1) / panes) ** 0.8]
    g.poly([
      at(from),
      -thick(from),
      at(to),
      -thick(to),
      at(to),
      thick(to),
      at(from),
      thick(from),
    ])
      .fill(colors[i % colors.length])
      .stroke({ color: INK, width: 4, join: "round" })
  }
}

const bossesOf = ({ rooms, at }: Run): readonly Foe[] =>
  rooms[at].foes.filter(({ kind }) => kindOf(kind).isBoss)

export const createBossName = () => {
  const name = words("", 0, 0, { size: 118, color: "#ffe6a0", hasEdge: true })
  name.style.letterSpacing = 4
  const arms = [-1, 1].map((side) => ({ side, view: new Graphics() }))
  const jewel = new Graphics()
  const under = new Container({
    children: [...arms.map(({ view }) => view), jewel],
    y: ARM.below,
  })
  const lines = new Container({
    children: [under, name],
    x: STAGE_WIDTH / 2,
    y: Y,
  })
  const view = new Container({ children: [lines], visible: false })
  let shown: Run | null = null
  let at = -1
  let steps = Infinity
  /** It has still to come down, or to wake. */
  let isAwaited = false

  const announce = (bosses: readonly Foe[]) => {
    name.text = bosses.map(({ kind }) => foes[kind].name).join(" and ")
    // Red would mean danger.
    const colors = ["#ffd45e", "#f2a63a", "#6fd0c6"]
    const [first] = foeGlasses[bosses[0].kind].splinters
    for (const { side, view: arm } of arms) drawArm(arm.clear(), side, colors)
    const turned = [0, -JEWEL, JEWEL, 0, 0, JEWEL, -JEWEL, 0]
    jewel.clear().poly(turned).fill(first)
    jewel.stroke({ color: INK, width: 6, join: "round" })
    steps = 0
  }

  return {
    view,
    step(run: Run) {
      const bosses = bossesOf(run)
      if (run !== shown || run.at !== at) {
        steps = Infinity
        isAwaited = bosses.length > 0
      }
      shown = run
      at = run.at
      steps += 1
      if (isAwaited) {
        const [first] = bosses
        if (!first || isToBeNamed(first, run)) {
          isAwaited = false
          if (first) announce(bosses)
        }
      }
      // Nothing is in front of what is fought, and nothing is said in the end.
      const hasBegun = bosses.some(
        ({ mood }) => mood === "windup" || mood === "strike",
      )
      if (hasBegun || run.ending) steps = Math.max(steps, ALL - GOES)
      view.visible =
        steps > WAITS &&
        steps < ALL &&
        bosses.length > 0 &&
        !isRecalling(run) &&
        turns.ask("boss", "danger", name.text)
      if (!view.visible) return
      const come = smooth(Math.min(1, (steps - WAITS) / COMES))
      const go = Math.min(1, (ALL - steps) / GOES)
      view.alpha = go
      name.alpha = come
      name.scale.x = 1 + 0.16 * (1 - come)
      jewel.scale.set(come)
      for (const { view: arm } of arms) arm.scale.x = come
      lines.y = Y - 16 * (1 - go)
    },
    /** Holds it in its place, from wherever the world is seen. */
    draw(world: Container) {
      view.position.set(-world.x / world.scale.x, -world.y / world.scale.y)
      view.scale.set(1 / world.scale.x)
    },
  }
}
