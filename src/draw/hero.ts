import { Container, Graphics } from "pixi.js"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import type { WeaponName } from "@/src/sim/weapons"
import { placeOf } from "./between"
import { heroLooks } from "./heroes"
import { preloadGlass } from "./glass/part"
import {
  createFigure,
  drawFigure,
  groundUnder,
  type HeroGlass,
  picturesOf,
} from "./heroes/figure"
import { createSpill, type Spill } from "./glass/spill"
import { type HeroFigure, INK } from "./look"
import { weaponLooks } from "./weapons"
import { createFlying } from "./weapons/flying"
import { armWith } from "./weapons/weapon"

/** A picture of a hero with its weapon at rest, as on the heirs' cards. */
export const drawHero = (name: HeroName): Container =>
  drawFigure(heroLooks[name])

type Shown = Readonly<{
  run: Run
  weapon: WeaponName | null
  figure: HeroFigure
  spill: Spill
}>

/** The hero of a run, with what it holds now. */
const glassOf = ({ heir: { hero }, weapon }: Run): HeroGlass => {
  const own = heroLooks[hero]
  return weapon ? armWith(own, weaponLooks[weapon], heroes[hero].hand.arm) : own
}

/** The hero of whichever run is shown, and the moth that flies with it. */
export const createHeroView = (): HeroFigure => {
  for (const look of Object.values(heroLooks)) {
    preloadGlass(picturesOf(look))
  }
  // Those that are found can wait until all that is seen at once is painted.
  const looks = Object.values(weaponLooks)
  preloadGlass(
    looks.flatMap(({ glass, load }) => [glass, ...(load ? [load.glass] : [])]),
  )
  const flying = createFlying()
  const view = new Container()
  const moth = new Graphics().ellipse(-8, 0, 9, 13).ellipse(8, 0, 9, 13)
  moth.fill("#f5ecd2").stroke({ color: INK, width: 3 })
  view.addChild(flying.view, moth)
  let shown: Shown | null = null

  /** Each run and each weapon has a new one, so nothing is left of the last. */
  const show = (run: Run): Shown => {
    const { weapon } = run
    if (shown?.run === run && shown.weapon === weapon) return shown
    const isNew = shown?.run === run
    shown?.figure.view.destroy({ children: true })
    shown?.spill.view.destroy({ children: true })
    const look = glassOf(run)
    const figure = createFigure(look, isNew)
    const spill = createSpill(look.ownColors, run.hero.width * 2)
    view.addChildAt(figure.view, 0)
    view.addChildAt(spill.view, 0)
    return (shown = { run, weapon, figure, spill })
  }

  return {
    view,
    step(run) {
      show(run).figure.step(run)
      flying.step(run)
    },
    draw(run, alpha) {
      const { figure, spill } = show(run)
      figure.draw(run, alpha)
      flying.draw(run, alpha)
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
