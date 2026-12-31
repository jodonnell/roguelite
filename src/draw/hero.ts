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
  }>

type Shown = Readonly<{
  run: Run
  figure: HeroFigure
  /** What is seen of it while its door stands somewhere else. */
  keyed?: HeroFigure
  knack: KnackView
}>

const figureOf = ({ figure, keyed }: Shown, { door }: Run): HeroFigure => {
  if (!keyed) return figure
  figure.view.visible = !door
  keyed.view.visible = !!door
  return door ? keyed : figure
}

const GAUGE_PLACE = { x: 290, y: 126 }

/** The hero of whichever run is shown, and the moth that flies with it. */
export const createHeroView = (): HeroView => {
  for (const look of Object.values(heroLooks)) {
    preloadGlass(picturesOf(look))
    if (look.withKey) preloadGlass(picturesOf(look.withKey))
  }
  for (const { pictures } of Object.values(knackLooks)) preloadGlass(pictures)
  const view = new Container()
  const gauge = new Container(GAUGE_PLACE)
  const moth = new Graphics().ellipse(-8, 0, 9, 13).ellipse(8, 0, 9, 13)
  moth.fill("#f5ecd2").stroke({ color: INK, width: 3 })
  view.addChild(moth)
  let shown: Shown | null = null

  /** Each run begins with a new one, so that nothing is left of the last. */
  const show = (run: Run): Shown => {
    if (shown?.run !== run) {
      if (shown) {
        const { figure, keyed, knack } = shown
        const views = [knack.behind, knack.before, knack.gauge, figure.view]
        if (keyed) views.push(keyed.view)
        for (const one of views) one.destroy({ children: true })
      }
      const { withKey, ...look } = heroLooks[run.heir.hero]
      const figure = createFigure(look)
      const keyed = withKey && createFigure(withKey)
      const knack = knackLooks[run.heir.hero].create()
      view.addChildAt(knack.before, 0)
      if (keyed) view.addChildAt(keyed.view, 0)
      view.addChildAt(figure.view, 0)
      view.addChildAt(knack.behind, 0)
      gauge.addChild(knack.gauge)
      shown = { run, figure, keyed, knack }
    }
    return shown
  }

  return {
    view,
    gauge,
    step(run) {
      const now = show(run)
      figureOf(now, run).step(run)
      now.knack.step(run)
    },
    draw(run, alpha) {
      const now = show(run)
      figureOf(now, run).draw(run, alpha)
      now.knack.draw(run, alpha)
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
