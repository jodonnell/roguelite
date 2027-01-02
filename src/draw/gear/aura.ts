import { Container, Graphics } from "pixi.js"
import { mix, placeOf } from "@/src/draw/between"
import { pane } from "@/src/draw/finds/look"
import { strips } from "@/src/draw/glass/cuts"
import { createHalo } from "@/src/draw/glass/halo"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart, preloadGlass } from "@/src/draw/glass/part"
import { arch, box, ellipse } from "@/src/draw/glass/shapes"
import { INK } from "@/src/draw/look"
import { createSpring } from "@/src/draw/spring"
import { countOf, SOME } from "@/src/sim/gear"
import { LAMP_REACH, LAMP_STEPS } from "@/src/sim/gear/powers/lamplighter"
import { MOST_READY } from "@/src/sim/gear/powers/lastFair"
import { MOST_FEATHERS } from "@/src/sim/gear/powers/latePost"
import { isLow } from "@/src/sim/gear/powers/smallHours"
import { HELD_STEPS } from "@/src/sim/gear/powers/sundayBell"
import type { Run } from "@/src/sim/state"
import { ballGlass, createBallView } from "./auras/ball"
import { createFiresView, fireGlass } from "./auras/fires"
import { createKiteView, kiteGlass } from "./auras/kite"
import { SET_COLORS } from "./colors"
import { badges, badgeOf } from "./index"

/*
 * What the sets do, to be seen around the hero: small, and never as bright as a foe.
 */

type AuraView = Readonly<{
  /** Behind the hero, and before it. */
  back: Container
  front: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

const DOOR = ["#2f9a80", "#3fb894", "#26806c", "#4fcfa0"]
/** A door with nobody behind it but the hero. Its foot is at 0, 0. */
const door: Glass = [
  pane(arch(0, 0, 92, 178), "#8a6a2e", { outer: 9 }),
  pane(arch(0, 0, 72, 164), DOOR, { cut: strips(0, 24), light: 1.05 }),
  pane(arch(0, -96, 38, 40), "#b8f5d8", { light: 1.4, outer: 6 }),
  pane(ellipse(22, -72, 7), "#ffe28a", { light: 1.5, outer: 4 }),
]
const lampPost: Glass = [
  pane(box(-5, -78, 10, 76), "#4856a8", { isSharp: true, outer: 6 }),
  pane(box(-20, -9, 40, 9), "#5a6ac8", { isSharp: true, outer: 6 }),
]
/** Which way the feathers of a full fan point. */
const SPREAD = 1.5
/** After so long at rest, the bell can be seen to fill. */
const FILLS_FROM = 40

export const createAuraView = (): AuraView => {
  preloadGlass([
    door,
    lampPost,
    ...badges,
    ...ballGlass,
    ...kiteGlass,
    ...fireGlass,
  ])
  const feathers = Array.from({ length: MOST_FEATHERS }, () => {
    const view = createPart(badgeOf("latePost")).view
    view.pivot.set(-40, 80)
    return view
  })
  const fan = new Container({ children: feathers })
  const held = new Graphics()
  const bell = createPart(badgeOf("sundayBell")).view
  const bellHalo = createHalo(badgeOf("sundayBell"), 40)
  bellHalo.tint = SET_COLORS.sundayBell[0]
  const bellView = new Container({ children: [bellHalo, held, bell] })
  const coins = new Graphics()
  const tally = new Graphics()
  const low = createPart(badgeOf("smallHours")).view
  const near = new Container({ children: [fan, bellView, coins, low, tally] })
  const pool = new Graphics()
  const lampHalo = createHalo(badgeOf("lamplighter"), 60)
  lampHalo.tint = SET_COLORS.lamplighter[0]
  const lampHead = createPart(badgeOf("lamplighter")).view
  const head = new Container({ y: -106, children: [lampHalo, lampHead] })
  head.scale.set(0.42)
  const lamp = new Container({
    children: [pool, createPart(lampPost).view, head],
  })
  const ball = createBallView()
  const kite = createKiteView()
  const fires = createFiresView()
  const back = new Container({ children: [lamp, kite.view, near, ball.back] })
  const doorView = createPart(door).view
  const front = new Container({ children: [fires.view, doorView, ball.front] })

  // The light on the ground, in rings of panes
  for (const [part, light] of [
    [1, 0.07],
    [0.72, 0.08],
    [0.42, 0.1],
  ] as const) {
    pool
      .ellipse(0, -LAMP_REACH * 0.3 * part, LAMP_REACH * part, 128 * part)
      .fill({ color: SET_COLORS.lamplighter[0], alpha: light })
  }

  const shut = createSpring(0, { stiffness: 0.24, damping: 0.66 })
  const fanned = Array.from({ length: MOST_FEATHERS }, () =>
    createSpring(0, { stiffness: 0.2, damping: 0.7 }),
  )
  let side = 1
  let doorX = 0
  let shownFor: Run | null = null

  return {
    back,
    front,
    step(run) {
      ball.step(run)
      kite.step(run)
      const { powers } = run.gear
      const { hero } = run
      if (shownFor !== run) {
        shownFor = run
        shut.set(0)
        for (const one of fanned) one.set(0)
      }
      shut.step(powers.hasDoor ? 1 : 0)
      fanned.forEach((one, i) => one.step(i < powers.feathers ? 1 : 0))
      side += (hero.facing - side) * 0.25
      // The door stands on the side to which the hero looks.
      doorX += (hero.facing * 68 - doorX) * 0.3
    },
    draw(run, alpha) {
      ball.draw(run, alpha)
      kite.draw(run, alpha)
      fires.draw(run, alpha)
      const { hero, gear, at, ending } = run
      const { powers, worn } = gear
      const now = run.step + alpha
      const { x, y } = placeOf(hero, alpha)
      near.visible = !ending
      near.position.set(x, y)
      feathers.forEach((feather, i) => {
        const grown = Math.max(0, fanned[i].now())
        feather.visible = grown > 0.02
        const way = (i / (MOST_FEATHERS - 1) - 0.5) * SPREAD
        feather.position.set(-side * 20, -62)
        feather.rotation =
          -0.5 - side * 0.9 + way + 0.05 * Math.sin(now * 0.09 + i)
        feather.scale.set(0.34 * grown)
      })
      const isFull = powers.feathers >= MOST_FEATHERS
      fan.alpha = isFull ? 0.95 : 0.7

      const part = powers.heldSteps / HELD_STEPS
      const isReady = part >= 1
      bellView.visible = isReady || powers.heldSteps > FILLS_FROM
      bellView.position.set(-side * 62, -112 + 3 * Math.sin(now * 0.06))
      bellView.rotation = isReady ? 0.32 * Math.sin(now * 0.22) : 0
      bellView.scale.set(mix(0.14, 0.24, part))
      bellView.alpha = isReady ? 1 : 0.35 + 0.3 * part
      bellHalo.visible = isReady

      coins.clear()
      const count = powers.coins
      for (let i = 0; i < count; i += 1) {
        // They go round the hero, and one sees how many there are.
        const way = now * 0.035 + (i / MOST_READY) * Math.PI * 2
        const [cx, cy] = [Math.cos(way) * 80, -74 + Math.sin(way) * 24]
        const wide = 7 * Math.abs(Math.cos(now * 0.07 + i)) + 2
        coins.ellipse(cx, cy, wide + 3, 10).fill(INK)
        coins.ellipse(cx, cy, wide, 7).fill("#ffc93c")
      }
      coins.alpha = 0.8

      // Chalked up behind the hero: the next after four is the hard one.
      tally.clear()
      tally.position.set(-side * 58, -128)
      for (let i = 0; i < powers.tally; i += 1) {
        const stroke = [-18 + i * 12, -12, -20 + i * 12, 12] as const
        tally.moveTo(stroke[0], stroke[1]).lineTo(stroke[2], stroke[3])
      }
      if (powers.tally > 0) {
        tally.stroke({ color: INK, width: 10, cap: "round" })
        for (let i = 0; i < powers.tally; i += 1) {
          tally.moveTo(-18 + i * 12, -12).lineTo(-20 + i * 12, 12)
        }
        tally.stroke({ color: "#fff6e0", width: 5, cap: "round" })
      }

      // It burns over the hero for as long as there is little health left.
      low.visible = countOf(worn, "smallHours") >= SOME && isLow(run) && !ending
      low.position.set(-side * 46, -112 + 4 * Math.sin(now * 0.05))
      low.scale.set(0.24 + 0.02 * Math.sin(now * 0.31))

      const stands = powers.lamp
      lamp.visible = stands?.room === at
      if (stands && lamp.visible) {
        const { steps } = stands
        const grown = Math.min(1, (LAMP_STEPS - steps + alpha) / 14)
        // It flickers before it goes out.
        const isLast = steps < 70 && Math.floor(steps / 6) % 2 === 0
        lamp.position.set(stands.x, stands.y)
        lamp.scale.set(grown, grown * (2 - grown))
        pool.alpha = (isLast ? 0.4 : 1) * (0.9 + 0.1 * Math.sin(now * 0.13))
        lampHalo.alpha = isLast ? 0.2 : 0.7
      }

      const closed = shut.now()
      doorView.visible = closed > 0.03 && !ending
      doorView.position.set(x + doorX, y + 2)
      // It swings in on its hinge.
      doorView.scale.set(
        0.7 * Math.max(0.05, closed) * Math.sign(side || 1),
        0.7,
      )
      doorView.alpha = 0.62 * Math.min(1, closed * 1.5)
    },
  }
}
