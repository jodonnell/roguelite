import { Container, Graphics } from "pixi.js"
import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import {
  boxOfCoat,
  boxOfHand,
  type Hollow,
  hollowOf,
  type Light,
  type Spot,
} from "@/src/sim/foes/nobodyMind"
import { mix } from "./between"
import {
  createFoeFigure,
  type FoeFigure,
  glowingOf,
  picturesOf,
} from "./foes/figure"
import { nobody } from "./foes/nobody"
import { GLOVES } from "./foes/nobodyGlove"
import { preloadHalos } from "./glass/halo"
import { preloadGlass } from "./glass/part"

/*
 * Nobody, twice over. In the dark there is no more of him than lead and a shimmer, and
 * two eyes. Exactly where the light falls he is glass, and that is what can be hit.
 */

const DARK = { tint: "#7f8cf0", alpha: 0.3 }
/** A glove is told a little better, and one that is up to something better still. */
const DARK_GLOVE = { idle: 0.42, busy: 0.66 }
const DARK_SHINE = 0.3
/** So far past him a glove has to be before it turns round. */
const PAST = 40
const SIDES = [0, 1] as const
type Side = (typeof SIDES)[number]

/** Both hands do these at once. */
const WITH_BOTH = new Set(["clap", "caught", "home", "crack"])

const isBusyWith = ({ mood, attack, hollow }: Foe, i: Side) =>
  WITH_BOTH.has(attack) ||
  (mood !== "idle" && hollow?.hand === i && attack !== "ready")

/** What a glove is up to, told as if it were a foe of its own. */
const createActor = (i: Side) => {
  let facing: 1 | -1 = i === 0 ? 1 : -1
  let does = ""
  return (foe: Foe, from: Spot, to: Spot, isHolding: boolean): Foe => {
    const { mood, attack } = foe
    const { way, hand } = hollowOf(foe)
    const isBusy = isBusyWith(foe, i)
    const isNew = does !== attack
    does = attack
    if (isBusy && (attack === "sweep" || attack === "shove")) facing = way
    else if (isBusy && (attack === "slap" || attack === "fetch")) {
      // Its fingers point away from him, as if there were an arm.
      const far = to.x - foe.x
      if (isNew || Math.abs(far) > PAST) facing = far < 0 ? -1 : 1
    } else facing = i === 0 ? 1 : -1
    const isSwinging =
      attack === "sweep" && (mood === "windup" || mood === "strike")
    const minds = mood === "idle" ? attack : isSwinging ? "grips" : "minds"
    return {
      ...foe,
      x: to.x,
      y: to.y,
      wasX: from.x,
      wasY: from.y,
      facing,
      isGrounded: false,
      mood: isBusy ? mood : "idle",
      attack: isHolding ? "holds" : isBusy ? attack : minds,
      // It is the other one that waves.
      hollow: { ...hollowOf(foe), hand: attack === "home" ? i : hand },
    }
  }
}

/** All that is seen of a figure but its eyes: of each part only what is its own. */
const shadesOf = (view: Container, names: ReadonlySet<string>): Container[] => {
  const holds = (child: Container): boolean =>
    child.children.some((one) => names.has(one.label) || holds(one))
  return [...names]
    .filter((name) => name !== "eyes")
    .flatMap((name) => view.getChildByLabel(name, true)?.children ?? [])
    .filter((child) => !names.has(child.label) && !holds(child))
}

/** So much further than what can be struck of him something of him may reach. */
const SPARE = 46
/** As large as a glove ever is. */
const GROWN = 1.6

/** Whether light falls on all of it, or on none: then it needn't be drawn twice. */
const litOf = (light: Light | null | undefined, box: Box) => {
  if (!light) return { isAll: false, isNone: true }
  const [left, right] = [
    box.left - SPARE - light.x,
    box.right + SPARE - light.x,
  ]
  const [top, bottom] = [
    box.top - SPARE - light.y,
    box.bottom + SPARE - light.y,
  ]
  const far = Math.hypot(Math.max(-left, right), Math.max(-top, bottom))
  const near = Math.hypot(Math.max(0, left, -right), Math.max(0, top, -bottom))
  return { isAll: far < light.reach, isNone: near > light.reach }
}

type Seen = Readonly<{ light: Light | null; hands: Hollow["hands"] }>

export const createHollowFigure = (seed: number): FoeFigure => {
  // Nothing is seen of him for a while, and by then his gloves are painted too.
  preloadGlass(GLOVES.flatMap(picturesOf), "next")
  preloadHalos(GLOVES.flatMap(glowingOf), "next")
  const dark = createFoeFigure(nobody, seed)
  const lit = createFoeFigure(nobody, seed)
  const [darkGloves, litGloves] = [0, 1].map(() =>
    SIDES.map((i) => createFoeFigure(GLOVES[i], seed + i * 2)),
  )
  const actors = SIDES.map(createActor)
  const all = [dark, lit, ...darkGloves, ...litGloves]
  const views = (figures: readonly FoeFigure[]) =>
    figures.map((one) => one.view)
  const shades = new Container({ children: views([dark, ...darkGloves]) })
  const mask = new Graphics()
  const glass = new Container({ children: views([lit, ...litGloves]) })
  glass.mask = mask
  const view = new Container({ children: [shades, glass, mask] })

  // His eyes are as bright in the dark as in the light.
  const shaded = shadesOf(dark.view, new Set(Object.keys(nobody.parts)))
  for (const part of shaded) {
    part.alpha = DARK.alpha
    part.tint = DARK.tint
  }

  // What shines of a glove is only a hint as long as it is in the dark.
  for (const { view: hand } of darkGloves)
    for (const name of ["glow", "smear"]) {
      const part = hand.getChildByLabel(name, true)
      if (part) part.alpha = DARK_SHINE
    }

  let was: Seen | null = null
  let now: Seen | null = null
  let gloves: readonly Foe[] = []

  const look = (foe: Foe) => {
    const { light, hands } = hollowOf(foe)
    was = now ?? { light, hands }
    now = { light, hands }
    const [from, to] = [was.hands, now.hands]
    const isHolding = foe.cracks === 1 && foe.attack !== "fetch"
    gloves = SIDES.map((i) =>
      actors[i](foe, from[i], to[i], i === 0 && isHolding),
    )
  }

  return {
    ...lit,
    view,
    hit(...how) {
      for (const one of all) one.hit(...how)
    },
    step(foe, isFrozen, hero) {
      if (!isFrozen || !now) look(foe)
      else was = now
      for (const one of [dark, lit]) one.step(foe, isFrozen, hero)
      for (const i of SIDES) {
        darkGloves[i].step(gloves[i], isFrozen)
        litGloves[i].step(gloves[i], isFrozen)
      }
    },
    draw(foe, alpha) {
      if (!now) look(foe)
      dark.draw(foe, alpha)
      lit.draw(foe, alpha)
      const isWaking = foe.attack === "wake"
      const light = now?.light
      const { isAll, isNone } = litOf(light, boxOfCoat(foe))
      // His eyes are always there, and so this is never all of him.
      for (const part of shaded) part.visible = !isWaking && !isAll
      lit.view.visible = !isNone
      for (const i of SIDES) {
        darkGloves[i].draw(gloves[i], alpha)
        litGloves[i].draw(gloves[i], alpha)
        const { view: hand } = darkGloves[i]
        const on = litOf(light, boxOfHand(gloves[i], GROWN))
        hand.visible = !isWaking && !on.isAll
        litGloves[i].view.visible = !on.isNone
        hand.tint = DARK.tint
        const isBusy = foe.mood !== "idle" && isBusyWith(foe, i)
        hand.alpha = isBusy ? DARK_GLOVE.busy : DARK_GLOVE.idle
      }
      shades.alpha = isWaking ? Math.min(1, foe.moodSteps / 60) : 1
      mask.clear()
      const [from, to] = [was?.light ?? now?.light, now?.light]
      glass.visible = !!to
      if (!from || !to) return
      mask
        .circle(
          mix(from.x, to.x, alpha),
          mix(from.y, to.y, alpha),
          mix(from.reach, to.reach, alpha),
        )
        .fill("#ffffff")
    },
    edges(hasLight) {
      const reach = { ...lit.edges(hasLight) }
      for (const one of litGloves) {
        const { left, right, top, bottom } = one.edges(hasLight)
        reach.left = Math.min(reach.left, left)
        reach.right = Math.max(reach.right, right)
        reach.top = Math.min(reach.top, top)
        reach.bottom = Math.max(reach.bottom, bottom)
      }
      return reach
    },
    cool() {
      for (const one of all) one.cool()
    },
    shatter() {
      // He doesn't fall apart: the lamp shows what becomes of him.
      shades.visible = false
      glass.visible = false
    },
    scatter: () => false,
    /** He is there only where there is light: an edge would give him away. */
    edge: () => {},
    destroy() {
      for (const one of all) one.destroy()
      view.destroy({ children: true })
    },
  }
}
