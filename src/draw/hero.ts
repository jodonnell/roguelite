import { Container, Graphics } from "pixi.js"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { heroLooks } from "./heroes"
import { preloadGlass } from "./glass/part"
import {
  createFigure,
  drawFigure,
  groundUnder,
  picturesOf,
} from "./heroes/figure"
import { createSpill, type Spill } from "./glass/spill"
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
  let shown: { run: Run; figure: HeroFigure; spill: Spill } | null = null

  /** Each run begins with a new one, so that nothing is left of the last. */
  const show = (run: Run) => {
    if (shown?.run === run) return shown
    shown?.figure.view.destroy({ children: true })
    shown?.spill.view.destroy({ children: true })
    const look = heroLooks[run.heir.hero]
    const figure = createFigure(look)
    const spill = createSpill(look.ownColors, run.hero.width * 2)
    view.addChildAt(figure.view, 0)
    view.addChildAt(spill.view, 0)
    shown = { run, figure, spill }
    return shown
  }

  return {
    view,
    step(run) {
      show(run).figure.step(run)
    },
    draw(run, alpha) {
      const { figure, spill } = show(run)
      figure.draw(run, alpha)
      const { hero, step } = run
      const { x, y } = placeOf(hero, alpha)
      const floor = groundUnder(run, hero)
      const light = run.ending === "fallen" ? 0 : 1
      spill.draw(x, floor ?? y, floor === null ? Infinity : floor - y, light)
      moth.visible = hero.moths > 0
      moth.position.set(
        x + Math.cos(step / 17) * 58,
        y - 100 + Math.sin(step / 11) * 30,
      )
      moth.scale.x = 0.6 + Math.abs(Math.sin(step / 3)) * 0.4
    },
  }
}
