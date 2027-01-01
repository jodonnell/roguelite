import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import {
  BRIGHT_REACH,
  CHEST,
  DIM_REACH,
  type Hollow,
  hollowOf,
  type Light,
  type Spot,
} from "@/src/sim/foes/nobodyMind"
import { mix, placeOf } from "./between"
import { includeGlass, placeOfView } from "./foes/edges"
import {
  createFoeFigure,
  type FoeFigure,
  STRIKING,
  WARNING,
} from "./foes/figure"
import { EYES, EYES_AT, GLOVES, nobody } from "./foes/nobody"
import { createHalo } from "./glass/halo"
import { createPart } from "./glass/part"
import { LANTERN } from "./furniture/lantern"

/*
 * Nobody, twice over. In the dark there is no more of him than lead and a shimmer, and
 * two eyes. Exactly where the light falls he is glass, and that is what can be hit.
 */

const DARK = { tint: "#7f8cf0", alpha: 0.3 }
/** A glove that is up to something is told a little better. */
const DARK_GLOVE = 0.42
/** How big the lamp is inside him. */
const BELLY = 0.72
const HALF_TURN = Math.PI / 2

type Glove = Readonly<{
  view: Container
  halo: Container
}>
const createGlove = (i: 0 | 1): Glove => {
  const halo = createHalo(GLOVES[i])
  const { view: hand } = createPart(GLOVES[i])
  if (i === 1) hand.scale.x = -1
  return { view: new Container({ children: [halo, hand] }), halo }
}

/** How a glove is held, by what it is there for. */
const turnOf = (foe: Foe, i: 0 | 1, isBusy: boolean): number => {
  const side = i === 0 ? -1 : 1
  const { attack, mood } = foe
  if (attack === "caught") return side * -2.7
  if (attack === "home") return side * -2.4
  if (!isBusy || attack === "fetch") return side * -0.22
  const { way } = hollowOf(foe)
  if (attack === "clap") return side * (mood === "windup" ? -2.2 : -2.75)
  if (attack === "sweep") return mood === "windup" ? way * 0.5 : way * 0.95
  if (attack === "shove") return way * -HALF_TURN
  return mood === "windup" ? side * -0.5 : 0
}

type Seen = Readonly<{
  light: Light | null
  hands: Hollow["hands"]
  turns: readonly [number, number]
}>

export const createHollowFigure = (seed: number): FoeFigure => {
  const dark = createFoeFigure(nobody, seed)
  const lit = createFoeFigure(nobody, seed)
  const [darkGloves, litGloves] = [0, 1].map(() => [
    createGlove(0),
    createGlove(1),
  ])
  const eyes = Object.fromEntries(
    Object.entries(EYES).map(([look, glass]) => {
      const { view: made } = createPart(glass)
      made.visible = false
      return [look, made]
    }),
  )
  const face = new Container({ children: Object.values(eyes) })
  const shades = new Container({
    children: [dark.view, ...darkGloves.map((one) => one.view)],
  })
  // The lamp that he has swallowed shines through his coat.
  const flame = createHalo(LANTERN)
  flame.tint = "#ffcf70"
  const swallowed = createPart(LANTERN).view
  const belly = new Container({ children: [flame, swallowed] })
  belly.scale.set(BELLY)
  const mask = new Graphics()
  const glass = new Container({
    children: [lit.view, belly, ...litGloves.map((one) => one.view)],
  })
  glass.mask = mask
  const view = new Container({ children: [shades, face, glass, mask] })
  let was: Seen | null = null
  let now: Seen | null = null
  let time = 0

  const isBusyWith = (foe: Foe, i: 0 | 1) => {
    const isAtIt = foe.mood === "windup" || foe.mood === "strike"
    const { hand } = hollowOf(foe)
    return isAtIt && (foe.attack === "clap" || hand === i)
  }

  const look = (foe: Foe) => {
    const { light, hands } = hollowOf(foe)
    const turnTo = (i: 0 | 1) => {
      const wanted = turnOf(foe, i, isBusyWith(foe, i))
      return now ? mix(now.turns[i], wanted, 0.24) : wanted
    }
    const turns = [turnTo(0), turnTo(1)] as const
    was = now ?? { light, hands, turns }
    now = { light, hands, turns }
  }

  const drawGloves = (foe: Foe, alpha: number) => {
    if (!was || !now) return
    for (const i of [0, 1] as const) {
      const from: Spot = was.hands[i]
      const to: Spot = now.hands[i]
      const isBusy = isBusyWith(foe, i) && foe.attack !== "fetch"
      const heat = foe.mood === "strike" ? 1 : Math.min(1, foe.moodSteps / 9)
      // It strains before it lets go, as everybody else does.
      const strain =
        isBusy && foe.mood === "windup" ? Math.sin(time * 1.9) * 2 : 0
      for (const [{ view: hand, halo }, most] of [
        [darkGloves[i], 0.7],
        [litGloves[i], 1],
      ] as const) {
        hand.position.set(
          mix(from.x, to.x, alpha) + strain,
          mix(from.y, to.y, alpha),
        )
        hand.rotation = mix(was.turns[i], now.turns[i], alpha)
        halo.visible = isBusy
        halo.alpha = heat * most * (0.85 + 0.15 * Math.sin(time * 0.26))
        halo.tint = foe.mood === "strike" ? STRIKING : WARNING
      }
      darkGloves[i].view.tint = DARK.tint
      darkGloves[i].view.alpha = isBusy ? DARK_GLOVE + 0.2 : DARK_GLOVE
    }
  }

  return {
    ...lit,
    view,
    hit(...how) {
      dark.hit(...how)
      lit.hit(...how)
    },
    step(foe, isFrozen) {
      dark.step(foe, isFrozen)
      lit.step(foe, isFrozen)
      if (!isFrozen) {
        time += 1
        look(foe)
      } else if (now) was = now
    },
    draw(foe, alpha) {
      dark.draw(foe, alpha)
      lit.draw(foe, alpha)
      if (!now) look(foe)
      const isWaking = foe.attack === "wake"
      dark.view.tint = DARK.tint
      dark.view.alpha = isWaking ? 0 : DARK.alpha
      for (const { view: hand } of darkGloves) hand.visible = !isWaking
      drawGloves(foe, alpha)
      const { x, y } = placeOf(foe, alpha)
      const isBlinking = foe.mood === "idle" && time % 170 < 7
      const named = [`${foe.mood} ${foe.attack}`, foe.mood].find(
        (name) => name in EYES,
      )
      for (const [name, picture] of Object.entries(eyes))
        picture.visible = name === (named ?? "idle")
      const [aside, up] = EYES_AT
      face.position.set(
        x + aside * foe.facing,
        y + up + Math.sin(time / 24) * 4,
      )
      face.scale.set(foe.facing, isBlinking ? 0.12 : 1)
      face.alpha = isWaking ? Math.min(1, foe.moodSteps / 60) : 1
      belly.visible = foe.cracks === 2 && foe.attack !== "crack"
      belly.position.set(x, y - CHEST + Math.sin(time / 15) * 3)
      belly.rotation = Math.sin(time / 23) * 0.09
      const wide = hollowOf(foe).light?.reach ?? DIM_REACH
      const bright = (wide - DIM_REACH) / (BRIGHT_REACH - DIM_REACH)
      flame.alpha = 0.25 + 0.75 * Math.max(0, Math.min(1, bright))
      swallowed.alpha = 0.7 + 0.3 * flame.alpha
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
      const all = lit.edges(hasLight)
      for (const [i, { view: hand }] of litGloves.entries()) {
        includeGlass(all, GLOVES[i], placeOfView(hand))
      }
      return all
    },
    cool() {
      dark.cool()
      lit.cool()
      for (const { halo } of [...darkGloves, ...litGloves]) halo.visible = false
    },
    shatter() {
      // He doesn't fall apart: the lamp shows what becomes of him.
      shades.visible = false
      face.visible = false
      glass.visible = false
    },
    scatter: () => false,
    /** He is there only where there is light: an edge would give him away. */
    edge: () => {},
    destroy() {
      dark.destroy()
      lit.destroy()
      view.destroy({ children: true })
    },
  }
}
