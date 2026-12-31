import { Container, Graphics } from "pixi.js"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import type { Worn } from "@/src/sim/gear"
import type { WeaponName } from "@/src/sim/weapons"
import { placeOf } from "./between"
import { dressOf } from "./gear/dressed"
import { heroLooks } from "./heroes"
import { preloadGlass } from "./glass/part"
import { paintStreaks } from "./glass/streaks"
import {
  createFigure,
  drawFigure,
  type HeroGlass,
  picturesOf,
} from "./heroes/figure"
import { type HeroFigure, INK } from "./look"
import { weaponLooks } from "./weapons"
import { createFlying } from "./weapons/flying"
import { armWith } from "./weapons/weapon"

/** A picture of a hero with its weapon at rest, as on the heirs' cards. */
export const drawHero = (name: HeroName, worn: Worn = {}): Container =>
  drawFigure({ ...heroLooks[name], gear: dressOf(worn) })

type Shown = Readonly<{
  run: Run
  weapon: WeaponName | null
  worn: Worn
  figure: HeroFigure
}>

/** The hero of a run, with what it holds now. */
const glassOf = ({ heir: { hero }, weapon, gear }: Run): HeroGlass => {
  const own = { ...heroLooks[hero], gear: dressOf(gear.worn) }
  return weapon ? armWith(own, weaponLooks[weapon], heroes[hero].hand.arm) : own
}

/** The hero of whichever run is shown, and the moth that flies with it. */
export const createHeroView = (): HeroFigure => {
  paintStreaks()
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

  /** Each run, each weapon and each piece of gear has a new one, so nothing is left of the last. */
  const show = (run: Run): HeroFigure => {
    const {
      weapon,
      gear: { worn },
    } = run
    const isSame = shown?.weapon === weapon && shown.worn === worn
    if (shown?.run === run && isSame) return shown.figure
    const isNew = shown?.run === run
    shown?.figure.view.destroy({ children: true })
    const figure = createFigure(glassOf(run), isNew)
    view.addChildAt(figure.view, 0)
    shown = { run, weapon, worn, figure }
    return figure
  }

  return {
    view,
    step(run) {
      show(run).step(run)
      flying.step(run)
    },
    draw(run, alpha) {
      const { view: figure, draw } = show(run)
      draw(run, alpha)
      // As a paper dart, it is all there is of it.
      figure.visible = !run.conjured.some(({ look }) => look === "dart")
      flying.draw(run, alpha)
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
