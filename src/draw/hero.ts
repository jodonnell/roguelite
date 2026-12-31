import { Container, Graphics } from "pixi.js"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import type { WeaponName } from "@/src/sim/weapons"
import { placeOf } from "./between"
import { heroLooks } from "./heroes"
import { preloadGlass } from "./glass/part"
import { knackLooks } from "./heroes/knacks"
import type { KnackView } from "./heroes/knacks/look"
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
export const drawHero = (name: HeroName): Container =>
  drawFigure(heroLooks[name])

type HeroView = HeroFigure &
  Readonly<{
    /** The gauge of its knack, where it belongs at the health bar. */
    gauge: Container
  }>

type Shown = {
  run: Run
  weapon: WeaponName | null
  figure: HeroFigure
  knack: KnackView
}

const GAUGE_PLACE = { x: 196, y: 104 }

/** The hero of a run, with what it holds now. */
const glassOf = ({ heir: { hero }, weapon }: Run): HeroGlass => {
  const own = heroLooks[hero]
  return weapon ? armWith(own, weaponLooks[weapon], heroes[hero].hand.arm) : own
}

/** The hero of whichever run is shown, and the moth that flies with it. */
export const createHeroView = (): HeroView => {
  for (const look of Object.values(heroLooks)) {
    preloadGlass(picturesOf(look))
  }
  for (const { pictures } of Object.values(knackLooks)) preloadGlass(pictures)
  // Those that are found can wait until all that is seen at once is painted.
  const looks = Object.values(weaponLooks)
  preloadGlass(
    looks.flatMap(({ glass, load }) => [glass, ...(load ? [load.glass] : [])]),
  )
  const flying = createFlying()
  const view = new Container()
  const gauge = new Container(GAUGE_PLACE)
  const moth = new Graphics().ellipse(-8, 0, 9, 13).ellipse(8, 0, 9, 13)
  moth.fill("#f5ecd2").stroke({ color: INK, width: 3 })
  view.addChild(flying.view, moth)
  let shown: Shown | null = null

  /** Each run begins with new ones, so that nothing is left of the last. */
  const begin = (run: Run): Shown => {
    if (shown) {
      const { figure, knack } = shown
      const old = [figure.view, knack.behind, knack.before, knack.gauge]
      for (const one of old) one.destroy({ children: true })
    }
    const { weapon } = run
    const figure = createFigure(glassOf(run), false)
    const knack = knackLooks[run.heir.hero].create()
    for (const one of [knack.before, figure.view, knack.behind]) {
      view.addChildAt(one, 0)
    }
    gauge.addChild(knack.gauge)
    return { run, weapon, figure, knack }
  }

  const show = (run: Run): Shown => {
    if (shown?.run !== run) shown = begin(run)
    if (shown.weapon === run.weapon) return shown
    // Another weapon needs another figure, but the knack goes on.
    const { figure: old, knack } = shown
    const at = view.getChildIndex(old.view)
    old.view.destroy({ children: true })
    const figure = createFigure(glassOf(run), true)
    view.addChildAt(figure.view, at)
    shown = { run, weapon: run.weapon, figure, knack }
    return shown
  }

  return {
    view,
    gauge,
    step(run) {
      const { figure, knack } = show(run)
      figure.step(run)
      knack.step(run)
      flying.step(run)
    },
    draw(run, alpha) {
      const { figure, knack } = show(run)
      figure.draw(run, alpha)
      knack.draw(run, alpha)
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
