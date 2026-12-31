import { Container, Graphics } from "pixi.js"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { heroLooks } from "./heroes"
import { preloadGlass } from "./glass/part"
import { knackLooks } from "./heroes/knacks"
import type { KnackView } from "./heroes/knacks/look"
import { createFigure, drawFigure, picturesOf } from "./heroes/figure"
import { type HeroFigure, INK } from "./look"

/** A picture of a hero with its weapon at rest, as on the heirs' cards. */
export const drawHero = (name: HeroName): Container =>
  drawFigure(heroLooks[name])

type HeroView = HeroFigure &
  Readonly<{
    /** The gauge of its knack, where it belongs at the health bar. */
    gauge: Container
    /** What its knack has laid out in the room, behind the foes. */
    under: Container
  }>

type Shown = { run: Run; figure: HeroFigure; knack: KnackView }

const GAUGE_PLACE = { x: 290, y: 126 }

/** The hero of whichever run is shown, and the moth that flies with it. */
export const createHeroView = (): HeroView => {
  for (const look of Object.values(heroLooks)) {
    preloadGlass(picturesOf(look))
  }
  for (const { pictures } of Object.values(knackLooks)) preloadGlass(pictures)
  const view = new Container()
  const gauge = new Container(GAUGE_PLACE)
  const under = new Container()
  const moth = new Graphics().ellipse(-8, 0, 9, 13).ellipse(8, 0, 9, 13)
  moth.fill("#f5ecd2").stroke({ color: INK, width: 3 })
  view.addChild(moth)
  let shown: Shown | null = null

  /** Each run begins with a new one, so that nothing is left of the last. */
  const show = (run: Run): Shown => {
    if (shown?.run === run) return shown
    if (shown) {
      const { figure, knack } = shown
      const old = [figure.view, knack.behind, knack.before, knack.gauge]
      for (const one of old) one.destroy({ children: true })
      knack.under?.destroy({ children: true })
    }
    const figure = createFigure(heroLooks[run.heir.hero])
    const knack = knackLooks[run.heir.hero].create()
    for (const one of [knack.before, figure.view, knack.behind]) {
      view.addChildAt(one, 0)
    }
    gauge.addChild(knack.gauge)
    if (knack.under) under.addChild(knack.under)
    shown = { run, figure, knack }
    return shown
  }

  return {
    view,
    gauge,
    under,
    step(run) {
      const { figure, knack } = show(run)
      figure.step(run)
      knack.step(run)
    },
    draw(run, alpha) {
      const { figure, knack } = show(run)
      figure.draw(run, alpha)
      knack.draw(run, alpha)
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
