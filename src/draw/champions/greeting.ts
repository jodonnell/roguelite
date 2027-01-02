import { Container, Graphics } from "pixi.js"
import { champions } from "@/src/sim/champions"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import type { Corner } from "../hud/clear"
import { INK } from "../look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"
import { turns } from "../turns"
import { words } from "../words"
import { DARK_GOLD } from "./dress"
import { createPrize } from "./prize"

type GreetingView = Readonly<{
  view: Container
  /** `seen` is the corner of the part of the room that is seen. */
  step: (run: Run, seen: Corner) => void
}>

const STAYS_STEPS = 150
const COMES_STEPS = 8
const FADES_STEPS = 16
/** It has no more to say than that once it is hit. */
const NICKED_STEPS = 50
const PAD = { x: 24, y: 14 }
const GLASS = "#2a1650"
/** So far over the head, with its crown lifted. */
const OVER = 74
const TAIL = 20
/** So high a crown may be lifted. */
const LIFTED = 44
/** And so far beside the body, where there is no room over that. */
const BESIDE = 24
/** It keeps clear of the edge, and of the name at the top. */
const EDGE = { side: 30, top: 190 }

const createPlate = (run: Run, foe: Foe) => {
  const said = champions[foe.kind]?.greeting ?? ""
  const text = words(said, 0, 0, {
    size: 30,
    color: "#fff2d0",
  })
  const prize = createPrize(run, foe)
  const wide = Math.max(text.width, prize.width) + 2 * PAD.x
  const high = text.height + prize.height + 2 * PAD.y + 8
  text.y = -high + PAD.y + text.height / 2
  prize.y = -PAD.y - prize.height / 2
  const half = wide / 2
  const pane = new Graphics()
    .poly([
      -half,
      -high + 8,
      -half + 12,
      -high,
      half - 8,
      -high + 3,
      half,
      -10,
      half - 14,
      0,
      -half + 8,
      0,
    ])
    .fill({ color: GLASS, alpha: 0.94 })
    .stroke({ color: INK, width: 10, join: "round" })
    .stroke({ color: DARK_GOLD, width: 3.5, join: "round" })
  // Only over its head does it point at who says it.
  const tail = new Graphics()
    .poly([16, -5, 0, TAIL, -14, -5])
    .fill(GLASS)
    .stroke({ color: INK, width: 7, join: "round" })
    .stroke({ color: DARK_GOLD, width: 3.5, join: "round" })
  const view = new Container({ children: [tail, pane, text, prize] })
  return { view, tail, said, half, high }
}

/** What a champion says as it sees the hero, and what it has on it. */
export const createGreetingView = (): GreetingView => {
  const view = new Container()
  let shown: ReturnType<typeof createPlate> | null = null
  let foe: Foe | null = null
  let age = 0
  const clear = () => {
    shown?.view.destroy({ children: true })
    shown = null
    foe = null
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
        shown = createPlate(run, foe)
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
      const { half, high, tail } = shown
      const { x: middle } = foe
      const wide = STAGE_WIDTH / seen.scale
      const tall = STAGE_HEIGHT / seen.scale
      const within = (value: number, least: number, most: number) =>
        Math.max(least, Math.min(most, value))
      const inX = (x: number) =>
        within(x, seen.x + half + EDGE.side, seen.x + wide - half - EDGE.side)
      const inY = (y: number) =>
        within(
          y,
          seen.y + high + EDGE.top / seen.scale,
          seen.y + tall - EDGE.side,
        )
      // It follows whoever says it, but not every step of it.
      const pace = age <= 1 ? 1 : 0.12
      const at = shown.view.position
      const head = Math.min(...boxesOf(foe).map(({ top }) => top))
      const over = head - OVER
      // Nothing that it says hangs over its face: high up there is room beside it, and
      // rather on the side where neither the hero is nor the second of two.
      tail.visible = inY(over) < head - LIFTED
      const aside = foe.width / 2 + BESIDE + half
      const isLeft = foe.x < run.hero.x
      const away = isLeft === !champions[foe.kind]?.isTwo ? -1 : 1
      const isFree = (way: number) =>
        inX(middle + way * aside) === middle + way * aside
      const way = isFree(away) || !isFree(-away) ? away : -away
      const x = tail.visible ? foe.x : foe.x + way * aside
      const y = tail.visible ? over : head + high
      at.set(inX(at.x + (x - at.x) * pace), inY(at.y + (y - at.y) * pace))
      const big = Math.min(1, age / COMES_STEPS)
      shown.view.scale.set(1 + 0.3 * (1 - big) * big * 4 * 0.4, big)
      shown.view.alpha = Math.min(1, (STAYS_STEPS - age) / FADES_STEPS)
    },
  }
}
