import { Container } from "pixi.js"
import { hasQuirk, type QuirkName, quirks } from "@/src/sim/quirks"
import type { Run } from "@/src/sim/state"
import { createRings } from "../glass/rings"
import { createShards } from "../glass/shards"
import { quirkLooks } from "./index"
import type { Spots } from "../look"
import type { QuirkView, Tools } from "./look"
import { createSayings } from "./sayings"

type QuirksView = Readonly<{
  behind: Container
  before: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number, spots: Spots) => void
}>

const names = Object.keys(quirks) as QuirkName[]

/** What is seen of the quirks of the heir whose run is shown. */
export const createQuirksView = (): QuirksView => {
  const shards = createShards()
  const rings = createRings()
  const sayings = createSayings()
  const tools: Tools = {
    burst: shards.burst,
    ring: rings.ring,
    glow: rings.glow,
    shout: sayings.shout,
    speak: sayings.speak,
  }
  const behind = new Container()
  const things = new Container()
  const before = new Container({
    children: [things, rings.view, shards.view, sayings.view],
  })
  let shown: { run: Run; views: QuirkView[] } | null = null
  let time = 0
  let isStill = false

  /** Each run has new ones, so that nothing is left of the last. */
  const show = (run: Run): QuirkView[] => {
    if (shown?.run === run) return shown.views
    for (const layer of [behind, things]) {
      for (const child of layer.removeChildren()) {
        child.destroy({ children: true })
      }
    }
    sayings.clear()
    const views = names
      .filter((name) => hasQuirk(run.heir, name))
      .flatMap((name) => quirkLooks[name]?.(tools) ?? [])
    for (const view of views) {
      if (view.behind) behind.addChild(view.behind)
      if (view.before) things.addChild(view.before)
    }
    shown = { run, views }
    return views
  }

  return {
    behind,
    before,
    step(run) {
      const views = show(run)
      if (run.events.some(({ type }) => type === "room")) {
        shards.clear()
        rings.clear()
        sayings.clear()
      }
      for (const view of views) view.step?.(run, time)
      isStill = run.freeze > 0
      if (isStill) return
      time += 1
      shards.step(run.rooms[run.at].grid)
      rings.step()
      sayings.step()
    },
    draw(run, alpha, spots) {
      const part = isStill ? 0 : alpha
      for (const view of show(run)) view.draw?.(run, alpha, spots, time + part)
      shards.draw(part)
      rings.draw(part)
      sayings.draw()
    },
  }
}
