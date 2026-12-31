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

type Shown = Readonly<{
  run: Run
  weapon: WeaponName | null
  glass: HeroGlass
  figure: HeroFigure
  /** What is seen of it at other times. */
  other?: HeroFigure
  knack: KnackView
}>

const figureOf = ({ glass, figure, other }: Shown, run: Run): HeroFigure => {
  if (!other) return figure
  const isOther = !!glass.other?.isNow(run)
  figure.view.visible = !isOther
  other.view.visible = isOther
  return isOther ? other : figure
}

const GAUGE_PLACE = { x: 290, y: 126 }

/** The hero of a run, with what it holds now. */
const glassOf = ({ heir: { hero }, weapon }: Run): HeroGlass => {
  const own = heroLooks[hero]
  return weapon ? armWith(own, weaponLooks[weapon], heroes[hero].hand.arm) : own
}

/** The hero of whichever run is shown, and the moth that flies with it. */
export const createHeroView = (): HeroView => {
  for (const look of Object.values(heroLooks)) {
    preloadGlass(picturesOf(look))
    for (const more of [look.other?.glass, look.armed]) {
      if (more) preloadGlass(picturesOf(more))
    }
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

  const createKnack = (run: Run): KnackView => {
    const knack = knackLooks[run.heir.hero].create()
    view.addChildAt(knack.before, 0)
    view.addChildAt(knack.behind, 0)
    gauge.addChild(knack.gauge)
    return knack
  }

  /** Each run and each weapon has a new one, so nothing is left of the last. */
  const show = (run: Run): Shown => {
    const { weapon } = run
    if (shown?.run === run && shown.weapon === weapon) return shown
    const isSameRun = shown?.run === run
    if (shown) {
      const { knack, figure, other } = shown
      figure.view.destroy({ children: true })
      other?.view.destroy({ children: true })
      const old = [knack.behind, knack.before, knack.gauge]
      for (const one of isSameRun ? [] : old) one.destroy({ children: true })
    }
    const knack = shown && isSameRun ? shown.knack : createKnack(run)
    const glass = glassOf(run)
    const figure = createFigure(glass, isSameRun)
    const other = glass.other && createFigure(glass.other.glass, isSameRun)
    for (const one of other ? [figure, other] : [figure]) {
      view.addChildAt(one.view, view.getChildIndex(knack.before))
    }
    shown = { run, weapon, glass, figure, other, knack }
    return shown
  }

  return {
    view,
    gauge,
    step(run) {
      const now = show(run)
      figureOf(now, run).step(run)
      now.knack.step(run)
      flying.step(run)
    },
    draw(run, alpha) {
      const now = show(run)
      figureOf(now, run).draw(run, alpha)
      now.knack.draw(run, alpha)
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
