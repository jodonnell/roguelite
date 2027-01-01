import { Container } from "pixi.js"
import { hasQuirk, type QuirkName, quirks } from "@/src/sim/quirks"
import type { Run } from "@/src/sim/state"
import type { Corner } from "../hud/clear"
import type { Comfort } from "@/src/session/comfort"
import type { Flashes } from "../flashes"
import { createSparks } from "../sparks/sparks"
import { FONT } from "../stage"
import { quirkLooks } from "./index"
import type { Spots } from "../look"
import type { QuirkView, Tools } from "./look"
import { createSayings } from "./sayings"

type QuirksView = Readonly<{
  behind: Container
  /** What flies before the foes, but never before the hero. */
  sparks: Container
  before: Container
  /** Has painted what will be seen of them, before the run begins. */
  prepare: (run: Run) => void
  step: (run: Run) => void
  /** `seen` is the corner of the part of the room that is seen. */
  draw: (run: Run, alpha: number, spots: Spots, seen: Corner) => void
}>

const names = Object.keys(quirks) as QuirkName[]

/** What is seen of the quirks of the ringer whose run is shown. */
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
  const before = new Container({ children: [things, sayings.view] })
  let shown: { run: Run; ringer: Run["ringer"]; views: QuirkView[] } | null =
    null
  let time = 0
  let isStill = false

  const create = ({ ringer }: Run): QuirkView[] =>
    names
      .filter((name) => hasQuirk(ringer, name))
      .flatMap((name) => quirkLooks[name]?.(tools) ?? [])

  /** Each run has new ones, so that nothing is left of the last. */
  const show = (run: Run): QuirkView[] => {
    if (shown?.run === run && shown.ringer === run.ringer) return shown.views
    for (const layer of [under, things]) {
      for (const child of layer.removeChildren()) {
        child.destroy({ children: true })
      }
    }
    sayings.clear()
    const views = create(run)
    for (const view of views) {
      if (view.behind) under.addChild(view.behind)
      if (view.before) things.addChild(view.before)
    }
    shown = { run, ringer: run.ringer, views }
    return views
  }

  return {
    behind,
    sparks: sparks.front,
    before,
    prepare(run) {
      // Their glass is painted once it is wanted, also if nobody is left to show it.
      for (const view of create(run)) {
        view.behind?.destroy({ children: true })
        view.before?.destroy({ children: true })
      }
    },
    step(run) {
      const views = show(run)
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
      for (const view of show(run))
        view.draw?.(run, alpha, spots, time + part, seen)
      sparks.draw(part)
      sayings.draw(seen)
    },
  }
}
