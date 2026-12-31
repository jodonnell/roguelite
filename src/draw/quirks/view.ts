import { Container } from "pixi.js"
import { hasQuirk, type QuirkName, quirks } from "@/src/sim/quirks"
import type { Run } from "@/src/sim/state"
import type { PointData } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import type { Flashes } from "../flashes"
import { arePainted, noteGlass, preloadGlass } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { createSparks } from "../sparks/sparks"
import { FONT } from "../stage"
import { quirkLooks } from "./index"
import type { Spots } from "../look"
import type { QuirkView, Tools } from "./look"
import { createSayings } from "./sayings"

type QuirksView = Readonly<{
  behind: Container
  before: Container
  /** Has all of it painted before the run begins, and tells whether it is. */
  prepare: (run: Run) => void
  isReady: (run: Run) => boolean
  step: (run: Run) => void
  /** `seen` is the corner of the part of the room that is seen. */
  draw: (run: Run, alpha: number, spots: Spots, seen: PointData) => void
}>

const names = Object.keys(quirks) as QuirkName[]

type Shown = Readonly<{
  run: Run
  views: readonly QuirkView[]
  pictures: readonly Glass[]
}>

/** What is seen of the quirks of the heir whose run is shown. */
export const createQuirksView = (
  comfort: Pick<Comfort, "flashes">,
  flashes: Flashes,
): QuirksView => {
  const sparks = createSparks(FONT, {
    small: () => comfort.flashes,
    large: flashes.ask,
  })
  const sayings = createSayings()
  const tools: Tools = {
    burst: sparks.burst,
    ring: sparks.ring,
    glow: sparks.glow,
    shout: sayings.shout,
    speak: sayings.speak,
  }
  const under = new Container()
  const behind = new Container({ children: [sparks.behind, under] })
  const things = new Container()
  const before = new Container({
    children: [things, sparks.front, sayings.view],
  })
  let shown: Shown | null = null
  let time = 0
  let isStill = false

  /** Each run has new ones, so that nothing is left of the last. */
  const show = (run: Run): Shown => {
    if (shown?.run === run) return shown
    for (const layer of [under, things]) {
      for (const child of layer.removeChildren()) {
        child.destroy({ children: true })
      }
    }
    sayings.clear()
    const { made: views, pictures } = noteGlass(() =>
      names
        .filter((name) => hasQuirk(run.heir, name))
        .flatMap((name) => quirkLooks[name]?.(tools) ?? []),
    )
    for (const view of views) {
      if (view.behind) under.addChild(view.behind)
      if (view.before) things.addChild(view.before)
    }
    shown = { run, views, pictures }
    return shown
  }

  return {
    behind,
    before,
    prepare: (run) => preloadGlass(show(run).pictures, "first"),
    isReady: (run) => arePainted(show(run).pictures),
    step(run) {
      const { views } = show(run)
      if (run.events.some(({ type }) => type === "room")) {
        sparks.clear()
        sayings.clear()
      }
      for (const view of views) view.step?.(run, time)
      isStill = run.freeze > 0
      if (isStill) return
      time += 1
      sparks.step(run.rooms[run.at].grid)
      sayings.step()
    },
    draw(run, alpha, spots, seen) {
      const part = isStill ? 0 : alpha
      for (const view of show(run).views)
        view.draw?.(run, alpha, spots, time + part, seen)
      sparks.draw(part)
      sayings.draw(seen)
    },
  }
}
