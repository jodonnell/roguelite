import { Container, Graphics, type PointData } from "pixi.js"
import { type Sleeve, WALLS } from "@/src/sim/foes/tallboyarBody"
import { clamp01, mix, smooth } from "../between"
import { createPart, createRibbon } from "../glass/part"
import { createSpring } from "../spring"
import type { Beat, Plight } from "./beat"
import { HALF_SIZE } from "./chest"
import { hands } from "./hand"
import { createMitten } from "./mitten"
import { cuff, sleeve, sleeveLip } from "./sleeve"

/*
 * One of his arms: a sleeve that is far too long, and a mitten that acts. It feels its way,
 * notices somebody with a start, cocks back, and lets go.
 */

/** Turns are up and back if they are above zero, and in towards the palm below it. */
type Hand = Readonly<{
  /** Of all of it, about the wrist. */
  turn: number
  fingers: number
  tip: number
  /** The thumb opens below zero. */
  thumb: number
  size: number
  /** How far it is drawn long, and how tall it is. */
  wide: number
  tall: number
  /** Where its wrist is, from the middle of what can be hit. */
  x: number
  y: number
  /** How brightly it is lit from within. */
  light: number
  /** How far its sleeve is pushed together, like a caterpillar. */
  bunch: number
}>

const LIES: Hand = {
  turn: 0.05,
  fingers: 0,
  tip: 0,
  thumb: -0.2,
  size: 0.9,
  wide: 1,
  tall: 1,
  x: 42,
  y: 0,
  light: 0,
  bunch: 0,
}
const pose = (part: Partial<Hand>): Hand => ({ ...LIES, ...part })

/** A claw that gapes, as wide as it gets. */
const GAPES = pose({ turn: 0.16, fingers: 0.92, tip: -0.7, thumb: -1.05 })
/** A fist with nobody in it. */
const FIST = pose({ turn: -0.12, fingers: -1.15, tip: -1.5, thumb: 0.5 })
/** As upright as a page that is about to applaud. */
const UP = pose({
  turn: 1.5,
  fingers: 0.06,
  tip: 0.04,
  thumb: -0.5,
  x: 6,
  y: 62,
})
const LIMP = pose({
  turn: -0.95,
  fingers: -0.5,
  tip: -0.4,
  thumb: 0.2,
  size: 0.86,
})

/** It walks on its fingers through the air, and stops with a start. */
const feels = (steps: number, aimedAt: number): Hand => {
  const walk = Math.sin(steps * 0.42)
  if (steps < aimedAt - 11) {
    return pose({
      turn: 0.1 + walk * 0.16,
      fingers: -0.35 + walk * 0.42,
      tip: -0.5 - walk * 0.3,
      thumb: -0.1 - walk * 0.3,
      size: 0.84,
      y: walk * 9,
    })
  }
  return pose({
    turn: 0.34,
    fingers: 0.24,
    tip: 0.16,
    thumb: -0.75,
    size: 1.02,
    y: -10,
  })
}

/** So much larger it is as it holds its breath, as if it came towards us. */
const SWELLS = 0.42

const windsUp = (beat: Beat, time: number): Hand => {
  const { attack, steps, left, gathers, holds, sign } = beat
  const aimedAt = steps + left - 40
  if (gathers === 0) return feels(steps, aimedAt)
  // It trembles more and more, and crouches once more right before it goes.
  const shake = Math.sin(time * 1.9) * 0.05 * holds
  const gulp = sign > 0 ? Math.sin(Math.min(1, sign * 1.25) * Math.PI) : 0
  const ready = {
    size: 0.95 + SWELLS * gathers + 0.08 * holds - gulp * 0.16,
    light: 0.35 * gathers + 0.4 * holds + gulp * 0.6,
    bunch: gathers,
  }
  if (attack === "slaps") {
    return pose({
      turn: 0.3 + 0.5 * gathers + 0.14 * holds + shake,
      fingers: 0.3 * gathers + 0.16 * holds + gulp * 0.25,
      tip: 0.2 * gathers + 0.24 * holds + gulp * 0.3,
      thumb: -0.45,
      ...ready,
      x: 50,
      y: 18,
    })
  }
  if (attack === "claps") {
    return {
      ...UP,
      turn: 0.34 + 1.3 * gathers + 0.24 * holds + shake,
      fingers: 0.22 * holds + gulp * 0.3,
      tip: 0.16 * holds + gulp * 0.3,
      thumb: -0.6 - 0.3 * holds - gulp * 0.3,
      ...ready,
      size: ready.size - 0.1,
    }
  }
  return {
    ...GAPES,
    turn: GAPES.turn * gathers + shake,
    fingers: GAPES.fingers * gathers + 0.14 * holds - gulp * 0.5,
    tip: GAPES.tip * gathers - gulp * 0.3,
    thumb: GAPES.thumb * gathers - 0.14 * holds + gulp * 0.5,
    ...ready,
    x: 52,
  }
}

const strikes = ({ attack, steps }: Beat): Hand => {
  const isNew = steps < 4
  if (attack === "slaps") {
    const isDown = steps > 7
    return isDown
      ? pose({
          turn: -0.06,
          fingers: -0.06,
          thumb: -0.3,
          tall: 0.78,
          wide: 1.14,
          size: 1,
          light: 1,
        })
      : pose({
          turn: 0.14,
          fingers: 0.5,
          tip: 0.4,
          thumb: -0.2,
          size: 1.06,
          tall: 1.1,
          light: 1,
        })
  }
  if (attack === "claps") {
    return {
      ...UP,
      turn: 1.34,
      fingers: 0.16,
      tip: 0.2,
      wide: isNew ? 1.16 : 1,
      size: 0.96,
      light: 1,
    }
  }
  return {
    ...GAPES,
    turn: 0.04,
    fingers: 0.62,
    tip: -0.4,
    thumb: -0.7,
    wide: isNew ? 1.42 : 1.1,
    tall: isNew ? 0.86 : 0.96,
    size: 0.96,
    light: 1,
  }
}

const rests = (
  beat: Beat,
  plight: Plight,
  since: number,
  time: number,
  isOver: boolean,
): Hand => {
  if (plight === "knots") {
    // They hold on to each other, and pull, first the one and then the other.
    const pull = Math.sin(time * 0.19)
    // The one has hold of the other from above, and that one from below.
    return isOver
      ? pose({
          turn: 0.5 + pull * 0.12,
          fingers: -0.95,
          tip: -0.3,
          thumb: 0.3,
          wide: 1 + pull * 0.1,
          x: 14,
          y: -12,
        })
      : pose({
          turn: -0.42 + pull * 0.12,
          fingers: 0.7,
          tip: 0.2,
          thumb: -0.2,
          wide: 1 - pull * 0.1,
          x: 14,
          y: 14,
        })
  }
  if (plight === "slapped") {
    const shakes = Math.sin(time * 0.9)
    return pose({
      turn: -0.1 + shakes * 0.22,
      fingers: 0.3 + shakes * 0.3,
      thumb: -0.6,
      size: 0.96,
    })
  }
  if (beat.attack === "slaps") {
    return since < 12
      ? pose({ thumb: -0.3, tall: 0.8, wide: 1.1, size: 1 })
      : LIMP
  }
  if (beat.attack === "claps" && since < 20) {
    return { ...UP, turn: 1.3, fingers: -0.2, size: 0.94 }
  }
  // It shuts on nothing, opens, and can't believe it.
  if (beat.attack === "grabs" && since < 16) return FIST
  if (beat.attack === "grabs" && since < 34) {
    return pose({ turn: 0.5, fingers: 0.3, tip: 0.1, thumb: -0.7 })
  }
  return {
    ...LIMP,
    turn: LIMP.turn + Math.sin(time * 0.07) * 0.14,
    tip: LIMP.tip + Math.sin(time * 0.07 - 0.9) * 0.16,
  }
}

const NAMES = Object.keys(LIES) as (keyof Hand)[]
/** The further out on the hand, the later it follows, and the more it swings past. */
const FOLLOWS: Readonly<Record<keyof Hand, readonly [number, number]>> = {
  turn: [0.24, 0.66],
  fingers: [0.24, 0.7],
  tip: [0.19, 0.74],
  thumb: [0.22, 0.72],
  size: [0.2, 0.68],
  wide: [0.4, 0.62],
  tall: [0.4, 0.62],
  x: [0.3, 0.6],
  y: [0.3, 0.6],
  light: [0.3, 0.6],
  bunch: [0.2, 0.7],
}

const CUFF_SIZE = 0.92
/** From the wrist to the middle of the cuff. */
const CUFF_BACK = 30
/** The sleeve is cut into so many pieces, so that it can bend. */
const PIECES = 18
/** Its cloth is as thick as it was painted where it is so long. */
const USUAL_LONG = 760
/** So long he takes to draw in a sleeve that he needs no more. */
const LEAVES_FOR = 26
const SMEARS_FROM = 9

export const createArm = (which: number) => {
  const mitten = createMitten(which)
  const end = createPart(cuff).view
  const smear = createPart(hands[which].smear).view
  const hand = new Container({ children: [mitten.view, end] })

  const points: PointData[] = Array.from({ length: PIECES + 1 }, (_, i) => ({
    x: i,
    y: 0,
  }))
  const cloth = createRibbon(sleeve, points).view
  const edge = createPart(sleeveLip).view
  edge.position.y = -30
  const window = new Graphics().rect(0, -40, 1, 60).fill("#ffffff")
  const plank = new Container({ children: [window, edge] })
  edge.mask = window
  const view = new Container({ children: [cloth, smear, plank, hand] })

  const springs = Object.fromEntries(
    NAMES.map((name) => {
      const [stiffness, damping] = FOLLOWS[name]
      return [name, createSpring(LIES[name], { stiffness, damping })]
    }),
  ) as Record<keyof Hand, ReturnType<typeof createSpring>>
  const read = () =>
    Object.fromEntries(
      NAMES.map((name) => [name, springs[name].now()]),
    ) as Record<keyof Hand, number>
  let was = read()
  let now = was
  /** How high his shoulder is: it comes after his hand. */
  const shoulder = createSpring(0, { stiffness: 0.07, damping: 0.8 })
  /** A wave that runs through the sleeve as the hand is stopped. */
  const ripple = createSpring(0, { stiffness: 0.34, damping: 0.9 })
  let at: Sleeve | null = null
  let before: Sleeve | null = null
  let leaves = 0
  let since = 0
  let key = ""
  let speed = 0
  let flat = 0
  let time = 0

  const targetOf = (beat: Beat, plight: Plight): Hand => {
    if (leaves > 0) return { ...LIMP, turn: -0.4, size: 0.8, bunch: 0.5 }
    if (beat.mood === "windup") return windsUp(beat, time)
    if (beat.mood === "strike") return strikes(beat)
    return rests(beat, plight, since, time, which === 0)
  }

  return {
    view,
    step(own: Sleeve | null, beat: Beat, plight: Plight) {
      time += 1
      since += 1
      const nowKey = `${beat.mood} ${plight}`
      const isNew = nowKey !== key
      if (isNew) {
        if (beat.mood === "strike") ripple.set(0)
        if (key.startsWith("strike")) {
          ripple.kick(Math.min(30, Math.abs(speed) * 1.3))
          // What it strikes stops it, and its fingers go on.
          springs.fingers.kick(-0.3)
          springs.tip.kick(-0.3)
          since = 0
        }
        key = nowKey
      }
      const isFirst = own && (!at || leaves > 0 || at.side !== own.side)
      if (own) {
        leaves = 0
        if (isFirst) {
          for (const name of NAMES) springs[name].set(LIES[name])
          shoulder.set(own.y)
        }
        before = isFirst ? own : at
        at = own
      } else if (at) {
        leaves += 1
        const part = clamp01(leaves / LEAVES_FOR)
        const wall = WALLS[at.side > 0 ? 1 : 0] + at.side * 190
        before = at
        at = {
          ...at,
          x: mix(at.x, wall, part * part * 0.5),
          y: at.y + part * 5,
          holds: 0,
        }
        if (leaves > LEAVES_FOR) at = null
      }
      if (!at || !before) return
      speed = Math.hypot(at.x - before.x, at.y - before.y)
      const target = targetOf(beat, plight)
      was = now
      for (const name of NAMES) {
        springs[name].step(target[name])
        // A blow isn't late.
        if (beat.mood === "strike") springs[name].step(target[name])
      }
      now = read()
      if (isFirst) was = now
      shoulder.step(at.y)
      ripple.step(0)
      flat = at.holds > 0 ? Math.min(1, flat + 0.25) : 0
    },
    draw(alpha: number, beat: Beat) {
      view.visible = !!at
      if (!at || !before) return
      const part = (name: keyof Hand) => mix(was[name], now[name], alpha)
      const { side } = at
      view.position.set(mix(before.x, at.x, alpha), mix(before.y, at.y, alpha))
      view.scale.x = side
      const turn = part("turn")
      const size = part("size")
      const [x, y] = [part("x"), part("y")]
      hand.position.set(x, y)
      hand.scale.set(size * part("wide"), size * part("tall"))
      mitten.hold({
        turn,
        fingers: part("fingers"),
        tip: part("tip"),
        thumb: part("thumb"),
        light: part("light"),
      })
      // The cuff goes half of the way with the wrist.
      const bent = turn * 0.55
      end.rotation = bent
      end.scale.set(CUFF_SIZE)
      end.position.set(Math.cos(bent) * CUFF_BACK, Math.sin(bent) * CUFF_BACK)
      const isStriking = beat.mood === "strike"
      smear.visible = isStriking && speed > SMEARS_FROM
      if (smear.visible) {
        const isDown = beat.attack === "slaps"
        smear.rotation = isDown ? -Math.PI / 2 : 0
        smear.position.set(isDown ? -14 : 20, isDown ? -20 : 0)
        const long = Math.min(1.15, speed / 30)
        smear.scale.set(long, isDown ? 1.5 : 1.15)
        smear.alpha = 0.9
      }
      // His cloth, from the wrist to the wall.
      const wall = Math.abs(WALLS[side > 0 ? 1 : 0] - view.position.x)
      const from = x + Math.cos(bent) * (CUFF_BACK + 24) * size
      const fromY = y + Math.sin(bent) * (CUFF_BACK + 24) * size
      const wide = Math.max(8, wall - from + 12)
      const thick = Math.max(0.84, Math.min(1.3, (USUAL_LONG / wide) ** 0.3))
      const loose = 1 - flat
      const drop = (shoulder.now() - at.y) * loose
      const bunch = part("bunch") * 15 * loose
      cloth.scale.set(HALF_SIZE, HALF_SIZE * thick)
      points.forEach((point, i) => {
        const along = i / PIECES
        const inner = Math.sin(along * Math.PI)
        const wave =
          Math.sin(along * 19 + time * 0.16) * bunch +
          Math.sin(along * 11 - time * 0.5) * ripple.now() * 0.7 +
          Math.sin(along * 5 + time * 0.07) * 7 * loose
        const down =
          mix(fromY * (1 - smooth(along * 1.6)), drop, smooth(along)) +
          wave * inner
        point.x = (from + wide * along) / HALF_SIZE
        point.y = down / (HALF_SIZE * thick)
      })
      plank.visible = flat >= 1
      if (plank.visible) {
        plank.x = 0
        window.x = from - 20
        window.scale.x = wide + 20
      }
    },
  }
}
