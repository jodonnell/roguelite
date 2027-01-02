import { Container, Graphics } from "pixi.js"
import { champions } from "@/src/sim/champions"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Corner } from "../hud/clear"
import { INK } from "../look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"
import { turns } from "../turns"
import { words } from "../words"
import { DARK_GOLD } from "./dress"

type GreetingView = Readonly<{
  view: Container
  /** `seen` is the corner of the part of the room that is seen. */
  step: (run: Run, seen: Corner) => void
}>

const STAYS_STEPS = 120
const COMES_STEPS = 8
const FADES_STEPS = 16
/** It has no more to say than that once it is hit. */
const NICKED_STEPS = 50
const PAD = { x: 22, y: 13 }
const GLASS = "#2a1650"
/** So far from the champion it says it, with its crown lifted. */
const AWAY = 40
const BESIDE = 26
const TAIL = 24
/** It keeps clear of the edge, and of the name at the top. */
const EDGE = { side: 24, top: 130 }

type Side = "over" | "left" | "right"

/** From where its words come, as seen from them. */
const tailOf = (side: Side, half: number, high: number): number[] => {
  const middle = -high / 2
  if (side === "over") return [-15, -6, 0, TAIL, 15, -6]
  const way = side === "left" ? 1 : -1
  return [
    way * (half - 6),
    middle - 14,
    way * (half + TAIL),
    middle + 8,
    way * (half - 6),
    middle + 14,
  ]
}

const createPlate = (foe: Foe) => {
  const said = champions[foe.kind]?.greeting ?? ""
  const text = words(said, 0, 0, { size: 30, color: "#fff2d0" })
  const high = text.height + 2 * PAD.y
  const half = text.width / 2 + PAD.x
  text.y = -high / 2
  const pane = new Graphics()
  // Each corner is a little off, as all glass here is.
  const top = [-half, -high + 6, -half + 10, -high, half - 8, -high + 3]
  const body = [...top, half, -8, half - 12, 0, -half + 8, 0]
  const view = new Container({ children: [pane, text] })
  /** Cuts its pane anew, with its tail on this side. */
  const pointTo = (side: Side) => {
    const tail = tailOf(side, half, high)
    pane.clear()
    for (const color of [INK, DARK_GOLD]) {
      const width = color === INK ? 10 : 3.5
      for (const points of [body, tail])
        pane.poly(points).stroke({ color, width, join: "round" })
    }
    pane.poly(body).fill(GLASS).poly(tail).fill(GLASS)
  }
  return { view, said, half, high, pointTo }
}

/**
 * What a champion says as it sees the hero. It is over its head, or beside it if there
 * is no room there, and never in front of its face.
 */
export const createGreetingView = (): GreetingView => {
  const view = new Container()
  let shown: ReturnType<typeof createPlate> | null = null
  let foe: Foe | null = null
  let age = 0
  let side: Side | null = null
  const clear = () => {
    shown?.view.destroy({ children: true })
    shown = null
    foe = null
    side = null
  }
  return {
    view,
    step(run, seen) {
      const { foes } = run.rooms[run.at]
      const event = run.events.find(({ type }) => type === "hails")
      if (event?.type === "hails") {
        const { kind } = event
        clear()
        foe = foes.find((one) => one.reign && one.kind === kind) ?? null
        if (!foe) return
        shown = createPlate(foe)
        view.addChild(shown.view)
        age = 0
      }
      if (!shown || !foe) return
      if (!foes.includes(foe) || age > STAYS_STEPS) {
        clear()
        return
      }
      // What it says is on the screen alone.
      shown.view.visible = turns.ask("champion", "danger", shown.said)
      if (run.freeze === 0) age += 1
      // Nothing covers its first warning.
      if (foe.isNicked) age = Math.max(age, STAYS_STEPS - NICKED_STEPS)
      if (foe.mood === "windup") age = Math.max(age, STAYS_STEPS - FADES_STEPS)
      const { half, high } = shown
      const wide = STAGE_WIDTH / seen.scale
      const tall = STAGE_HEIGHT / seen.scale
      const within = (value: number, least: number, most: number) =>
        Math.max(least, Math.min(most, value))
      const top = seen.y + EDGE.top / seen.scale
      const aside = foe.width / 2 + BESIDE + TAIL + half
      const places = {
        over: { x: foe.x, y: foe.y - foe.height - AWAY - TAIL },
        left: { x: foe.x - aside, y: foe.y - foe.height * 0.55 + high / 2 },
        right: { x: foe.x + aside, y: foe.y - foe.height * 0.55 + high / 2 },
      }
      const fits = (one: Side) => {
        const { x, y } = places[one]
        if (one === "over") return y - high > top
        const ahead =
          one === "left" ? x - half - seen.x : seen.x + wide - x - half
        return ahead > EDGE.side
      }
      // Where the hero isn't, if it can choose.
      const sides: Side[] =
        run.hero.x < foe.x ? ["right", "left"] : ["left", "right"]
      const isNew = !side || !fits(side)
      if (isNew) {
        const next = (["over", ...sides] as const).find(fits) ?? sides[1]
        if (next !== side) shown.pointTo(next)
        side = next
      }
      const to = places[side ?? "over"]
      // It follows whoever says it, but not every step of it.
      const pace = isNew ? 1 : 0.2
      const at = shown.view.position
      const x = within(
        to.x,
        seen.x + half + EDGE.side,
        seen.x + wide - half - EDGE.side,
      )
      const y = within(to.y, top + high, seen.y + tall - EDGE.side)
      at.set(at.x + (x - at.x) * pace, at.y + (y - at.y) * pace)
      const big = Math.min(1, age / COMES_STEPS)
      shown.view.scale.set(1 + 0.3 * (1 - big) * big * 4 * 0.4, big)
      shown.view.alpha = Math.min(1, (STAYS_STEPS - age) / FADES_STEPS)
    },
  }
}
