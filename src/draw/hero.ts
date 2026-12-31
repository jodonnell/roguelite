import { Container, Graphics } from "pixi.js"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { heroLooks } from "./heroes"
import { preloadGlass } from "./glass/part"
import { createFigure, drawFigure, picturesOf } from "./heroes/figure"
import { type HeroFigure, INK } from "./look"

/** A picture of a hero with its weapon at rest, as on the heirs' cards. */
export const drawHero = (name: HeroName): Container =>
  drawFigure(heroLooks[name])

/** The hero of whichever run is shown, and the moth that flies with it. */
export const createHeroView = (): HeroFigure => {
  for (const look of Object.values(heroLooks)) {
    preloadGlass(picturesOf(look))
    if (look.withKey) preloadGlass(picturesOf(look.withKey))
  }
  const view = new Container()
  const moth = new Graphics().ellipse(-8, 0, 9, 13).ellipse(8, 0, 9, 13)
  moth.fill("#f5ecd2").stroke({ color: INK, width: 3 })
  view.addChild(moth)
  let shown: { run: Run; figure: HeroFigure; keyed?: HeroFigure } | null = null

  /** Each run begins with a new one, so that nothing is left of the last. */
  const show = (run: Run): HeroFigure => {
    if (shown?.run !== run) {
      shown?.figure.view.destroy({ children: true })
      shown?.keyed?.view.destroy({ children: true })
      const { withKey, ...look } = heroLooks[run.heir.hero]
      shown = {
        run,
        figure: createFigure(look),
        keyed: withKey && createFigure(withKey),
      }
      if (shown.keyed) view.addChildAt(shown.keyed.view, 0)
      view.addChildAt(shown.figure.view, 0)
    }
    const { figure, keyed } = shown
    if (!keyed) return figure
    figure.view.visible = !run.door
    keyed.view.visible = !!run.door
    return run.door ? keyed : figure
  }

  return {
    view,
    step(run) {
      show(run).step(run)
    },
    draw(run, alpha) {
      show(run).draw(run, alpha)
      const { hero, step } = run
      const { x, y } = placeOf(hero, alpha)
      moth.visible = hero.moths > 0
      moth.position.set(
        x + Math.cos(step / 17) * 58,
        y - 100 + Math.sin(step / 11) * 30,
      )
      moth.scale.x = 0.6 + Math.abs(Math.sin(step / 3)) * 0.4
    },
  }
}
