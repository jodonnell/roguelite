import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Conjured } from "@/src/sim/spells/spell"
import { placeOf } from "./between"
import { preloadGlass } from "./glass/part"
import { spellLooks } from "./spells"
import type { ThingView } from "./spells/look"

type ConjuredView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** All that found spells have put into the room, or around the hero. */
export const createConjuredView = (): ConjuredView => {
  const view = new Container()
  const views = new Map<Conjured, ThingView>()
  for (const { pictures, emblem } of Object.values(spellLooks)) {
    preloadGlass([emblem, ...pictures])
  }
  return {
    view,
    draw(run, alpha) {
      const { conjured, freeze } = run
      for (const [thing, shown] of views) {
        if (conjured.includes(thing)) continue
        shown.view.destroy({ children: true })
        views.delete(thing)
      }
      for (const thing of conjured) {
        let shown = views.get(thing)
        if (!shown) {
          shown = spellLooks[thing.spell].create(thing)
          views.set(thing, shown)
          view.addChild(shown.view)
        }
        const { x, y } = placeOf(thing, alpha)
        shown.view.position.set(x, y)
        shown.draw(thing, thing.age + (freeze > 0 ? 0 : alpha), {
          run,
          alpha,
        })
      }
    },
  }
}
