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
  }
  const view = new Container()
  const moth = new Graphics().ellipse(-8, 0, 9, 13).ellipse(8, 0, 9, 13)
  moth.fill("#f5ecd2").stroke({ color: INK, width: 3 })
  view.addChild(moth)
  let shown: { run: Run; figure: HeroFigure } | null = null

  /** Each run begins with a new one, so that nothing is left of the last. */
  const show = (run: Run): HeroFigure => {
    if (shown?.run === run) return shown.figure
    shown?.figure.view.destroy({ children: true })
    const figure = createFigure(heroLooks[run.heir.hero])
    view.addChildAt(figure.view, 0)
    shown = { run, figure }
    return figure
  }

  return {
    view,
    step(run) {
      show(run).step(run)
    },
    draw(run, alpha) {
      const { view: figure, draw } = show(run)
      draw(run, alpha)
      // As a paper dart, it is all there is of it.
      figure.visible = !run.conjured.some(({ look }) => look === "dart")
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
