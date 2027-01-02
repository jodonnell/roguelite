import { Container, Graphics } from "pixi.js"
import type { HeroName } from "@/src/sim/heroes"
import { isLarge, LARGE } from "@/src/sim/finds/tableForOne"
import { isDart } from "@/src/sim/spells/paperDart"
import type { Run } from "@/src/sim/state"
import type { Worn } from "@/src/sim/gear"
import type { WeaponName } from "@/src/sim/weapons"
import { placeOf } from "./between"
import { edgeOfHero, isFought } from "./clear"
import { isInHeap } from "./heap"
import { type Dress, dressOf } from "./gear/dressed"
import { seenOf } from "./gear/seen"
import { heroLooks } from "./heroes"
import { lightUp } from "./glass/lit"
import { preloadGlass } from "./glass/part"
import { knackLooks } from "./heroes/knacks"
import type { KnackView } from "./heroes/knacks/look"
import { paintStreaks } from "./glass/streaks"
import type { Sparks } from "./sparks/sparks"
import {
  createFigure,
  drawFigure,
  type HeroGlass,
  picturesOf,
} from "./heroes/figure"
import { type HeroFigure, INK, type Spot } from "./look"
import { workedOf } from "./upgrades/worked"
import { weaponLooks } from "./weapons"
import { createFlying } from "./weapons/flying"
import { armWith, type Scene } from "./weapons/weapon"

/** A picture of a hero with its weapon at rest, as on the heirs' cards. */
export const drawHero = (
  name: HeroName,
  worn: Worn = {},
  weapon: WeaponName | null = null,
): Container => drawFigure({ ...withWeapon(name, weapon), gear: dressOf(worn) })

/** A hero with this in its hand, or its own weapon. */
const withWeapon = (name: HeroName, weapon: WeaponName | null): HeroGlass => {
  const own = heroLooks[name]
  return weapon ? armWith(own, weaponLooks[weapon]) : own
}

const NOWHERE = { x: 0, y: 0, turn: 0 }
type HeroView = Omit<HeroFigure, "rim"> &
  Readonly<{
    /** Has the hero of a run painted before it begins. */
    prepare: (run: Run) => void
    /** What of its knack is seen behind the foes. */
    far: Container
    /** The gauge of its knack, where it belongs at the health bar. */
    gauge: Container
  }>

type Shown = Readonly<{
  run: Run
  heir: Run["heir"]
  weapon: WeaponName | null
  glass: HeroGlass
  worn: Worn
  figure: HeroFigure
  /** What is seen of it at other times. */
  other?: HeroFigure
  knack: KnackView
  scene?: Scene
}>

/** So much more of its light edge is there with each step in a heap. */
const RIM_BY = 0.14
/** For so many steps before the end a large hero wavers. */
const WAVERS = 120

const figureOf = ({ glass, figure, other }: Shown, run: Run): HeroFigure => {
  // As a paper dart, it is all there is of it.
  const isOther = !!other && !!glass.other?.isNow(run)
  figure.view.visible = !isDart(run) && !isOther
  if (other) other.view.visible = !isDart(run) && isOther
  return isOther ? other : figure
}

const GAUGE_PLACE = { x: 196, y: 114 }

/** What it has on, it has on at all times, and whatever it holds. */
const wearing = (
  glass: HeroGlass,
  gear: Dress,
  worked: HeroGlass["worked"],
): HeroGlass => {
  const { other, armed } = glass
  return {
    ...glass,
    gear,
    worked,
    ...(armed && { armed: wearing(armed, gear, worked) }),
    ...(other && {
      other: { ...other, glass: wearing(other.glass, gear, worked) },
    }),
  }
}

/** The hero of a run, with what it holds now. */
export const glassOf = (run: Run): HeroGlass => {
  const {
    heir: { hero },
    weapon,
    gear: { worn },
  } = run
  return wearing(
    withWeapon(hero, weapon),
    dressOf(worn, seenOf(worn, run.levels)),
    workedOf(run.levels),
  )
}

/** The hero of whichever run is shown, and the moth that flies with it. */
export const createHeroView = (sparks: Sparks): HeroView => {
  paintStreaks()
  for (const look of Object.values(heroLooks)) {
    for (const one of [look, look.other?.glass, look.armed])
      if (one) lightUp(picturesOf(one))
    preloadGlass(picturesOf(look))
    for (const more of [look.other?.glass, look.armed]) {
      if (more) preloadGlass(picturesOf(more))
    }
  }
  for (const { pictures } of Object.values(knackLooks)) preloadGlass(pictures)
  // Those that are found can wait until all that is seen at once is painted.
  const looks = Object.values(weaponLooks)
  preloadGlass(
    looks.flatMap(({ glass, load, stages, scene }) => [
      glass,
      ...(load ? [load.glass] : []),
      ...(stages?.all.map((stage) => stage.glass) ?? []),
      ...(scene?.pictures ?? []),
    ]),
  )
  const flying = createFlying()
  const view = new Container()
  const far = new Container()
  const gauge = new Container(GAUGE_PLACE)
  const moth = new Graphics().ellipse(-8, 0, 9, 13).ellipse(8, 0, 9, 13)
  moth.fill("#f5ecd2").stroke({ color: INK, width: 3 })
  view.addChild(flying.view, moth)
  let shown: Shown | null = null

  /** Each run has a new one, so that nothing is left of the last. */
  const showKnack = (run: Run): KnackView => {
    if (shown?.run === run && shown.heir === run.heir) return shown.knack
    if (shown) {
      const { behind, before, gauge: old, far: farOld } = shown.knack
      for (const one of [behind, before, old, farOld]) {
        one?.destroy({ children: true })
      }
    }
    const knack = knackLooks[run.heir.hero].create(sparks)
    // By these names `scripts/film/loud.ts` takes them away.
    knack.before.label = knack.behind.label = "own knack"
    view.addChildAt(knack.before, 0)
    view.addChildAt(knack.behind, 0)
    if (knack.far) far.addChild(knack.far)
    gauge.addChild(knack.gauge)
    return knack
  }

  const showScene = ({ weapon }: Run): Scene | undefined => {
    shown?.scene?.behind.destroy({ children: true })
    shown?.scene?.before.destroy({ children: true })
    return weapon ? weaponLooks[weapon].scene?.create() : undefined
  }

  /** The figure is a new one for each weapon and each piece of gear as well. */
  const show = (run: Run): Shown => {
    const {
      weapon,
      gear: { worn },
    } = run
    const isSame =
      shown?.weapon === weapon && shown.worn === worn && shown.heir === run.heir
    if (shown?.run === run && isSame) return shown
    const isSameRun = shown?.run === run
    shown?.figure.view.destroy({ children: true })
    shown?.other?.view.destroy({ children: true })
    const knack = showKnack(run)
    const glass = glassOf(run)
    const figure = createFigure(glass, isSameRun)
    const other = glass.other && createFigure(glass.other.glass, isSameRun)
    figure.view.label = "figure"
    const scene = showScene(run)
    // Between what of the knack is behind the hero, and what is before it.
    for (const one of [
      scene?.behind,
      figure.view,
      other?.view,
      scene?.before,
    ]) {
      if (one) view.addChildAt(one, view.getChildIndex(knack.before))
    }
    shown = {
      run,
      heir: run.heir,
      weapon,
      worn,
      glass,
      figure,
      other,
      knack,
      scene,
    }
    return shown
  }

  let rim = 0
  /** The same edge, for as long as there is a fight. */
  let fight = 0
  /** How large it is seen. It wavers before it is as small as ever again. */
  let size = 1
  const grow = (run: Run) => {
    const left = run.finds.tallies.tableForOne ?? 0
    const isWavering = left < WAVERS && left % 20 < 10
    const aim = isLarge(run) && !isWavering ? LARGE : 1
    size += (aim - size) * 0.18
    if (Math.abs(aim - size) < 0.002) size = aim
  }

  const spotIn = ({ x, y, turn }: Spot): Spot => {
    if (!shown) return NOWHERE
    const { position } = shown.figure.view
    return { x: position.x + x * size, y: position.y + y * size, turn }
  }

  return {
    view,
    prepare: (run) => preloadGlass(picturesOf(glassOf(run)), "next"),
    spots() {
      if (!shown) {
        return { crown: NOWHERE, back: NOWHERE, hand: NOWHERE, tip: NOWHERE }
      }
      const { crown, back, hand, tip } = shown.figure.spots()
      return {
        crown: spotIn(crown),
        back: spotIn(back),
        hand: spotIn(hand),
        tip: spotIn(tip),
      }
    },
    blaze(much) {
      shown?.figure.blaze(much)
      shown?.other?.blaze(much)
    },
    far,
    gauge,
    step(run) {
      const now = show(run)
      const figure = figureOf(now, run)
      figure.step(run)
      // It goes more slowly than it comes, so that it never flickers.
      const change = isInHeap(run) ? RIM_BY : -RIM_BY / 4
      rim = Math.max(0, Math.min(1, rim + change))
      const isIn = isFought(run) && !run.ending
      fight = Math.max(0, Math.min(1, fight + (isIn ? RIM_BY : -RIM_BY / 4)))
      now.knack.step(run)
      now.scene?.step(run)
      flying.step(run)
    },
    draw(run, alpha) {
      const now = show(run)
      const { knack } = now
      const figure = figureOf(now, run)
      figure.rim(Math.max(rim, fight * edgeOfHero()))
      figure.draw(run, alpha)
      const { x, y } = placeOf(run.hero, alpha)
      grow(run)
      // It grows from where it stands.
      figure.view.scale.set(size)
      figure.view.position.set(x * (1 - size), y * (1 - size))
      if (knack.hides?.(run)) figure.view.visible = false
      knack.draw(run, alpha)
      now.scene?.draw(run, alpha)
      flying.draw(run, alpha)
      const { hero, step } = run
      moth.visible = hero.moths > 0
      moth.position.set(
        x + Math.cos(step / 17) * 58,
        y - 100 + Math.sin(step / 11) * 30,
      )
      moth.scale.x = 0.6 + Math.abs(Math.sin(step / 3)) * 0.4
    },
  }
}
