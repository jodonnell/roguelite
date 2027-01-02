import { foeWith } from "@/src/sim/foes/foe"
import { Container, Graphics, type PointData } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import { CELL, cellAt, isSlope, isThin, slantAt } from "@/src/sim/grid"
import { blowStats, swingPhase } from "@/src/sim/hero"
import { highReach } from "@/src/sim/strike"
import {
  farBetween,
  type Knot,
  type Loose,
  MOST_BALLS,
  type Yarn,
} from "@/src/sim/heroes/knacks/yarn/yarn"
import { holdAbove } from "@/src/sim/heroes/knacks/yarn/needle"
import { isFirstNearer, TIGHT_STEPS } from "@/src/sim/heroes/knacks/yarn/tug"
import { willThrow } from "@/src/sim/heroes/knacks/grandmother"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../../between"
import { createPart } from "../../glass/part"
import { INK } from "../../look"
import { leanOnThread } from "../grandmother"
import type { KnackLook, KnackView } from "./look"
import type { Sparks } from "../../sparks/sparks"
import { ball, needleGlass, YARN, YARN_LIGHT } from "./yarn/glass"
import { createOdd, drawWire, oddPictures } from "./yarn/odd"
import { createLastBall } from "./yarn/lastBall"
import { createLunges } from "./yarn/lunges"
import {
  createHang,
  drawHold,
  drawStitches,
  drawThread,
  drawTurns,
  type Hang,
  stepHang,
  threadBetween,
} from "./yarn/rope"

const STEEL = ["#ffffff", "#ffd6f2", "#fff0fa"]
const GOLD = ["#fff6d8", "#ffe08a", "#ffffff"]

/** Where the hand is that holds the thread, by what she does with it. */
const HANDS = {
  resting: { x: 40, y: 47 },
  heaving: { x: 58, y: 42 },
  hauling: { x: -12, y: 76 },
  flying: { x: 46, y: 104 },
}
/** How high she gets with both arms up. */
const ARMS_UP = 142
/** Her ball of yarn hangs behind her. */
const BAG = { x: -40, y: 34 }
const BALL_SCALE = 0.74
const NEEDLE_SCALE = 0.8
const READY_SCALE = 1.05
/** From the tip of a needle to the thread at its end. */
const NEEDLE_LENGTH = 90 * NEEDLE_SCALE
/** How deep it goes into a wall. */
const NEEDLE_DEPTH = 18
/** How far a thread hangs down at most when it is slack. */
const MOST_SAG = 70
/** She takes the other end of the thread if it is nearer by this. */
const SWAPS_AT = 60
/** Foes that lie there longer than this have stars around them. */
const DAZED_FROM = 5
/** How high the tip of each of her lunges gets, one after the other. */
const LUNGE_HEIGHTS = [47, 84, 30]

const yarnOf = ({ hero }: Run): Yarn | null =>
  hero.knack?.of === "grandmother" ? hero.knack : null

/** Over her head, where her arms are as she hangs. */
const hangingHand = (run: Run, { pull }: Yarn): PointData | null => {
  if (run.hero.move !== "knack" || pull?.kind !== "swing") return null
  const lean = leanOnThread(run, pull)
  return { x: Math.sin(lean) * ARMS_UP, y: Math.cos(lean) * ARMS_UP }
}

/** A thread that hangs down onto a floor or a platform lies on it. */
const layDown = (run: Run, points: PointData[]) => {
  const { grid } = run.rooms[run.at]
  const [first, last] = [points[0], points[points.length - 1]]
  return points.map(({ x, y }, i) => {
    /** Where it would be if it were tight. What is above that is over it. */
    const tight = mix(first.y, last.y, i / (points.length - 1))
    const column = Math.floor(x / CELL)
    for (let row = Math.ceil(tight / CELL); row * CELL < y + 6; row += 1) {
      const slope = slantAt(grid, x, row * CELL)
      const cell = cellAt(grid, column, row)
      if (slope !== null && isSlope(cell) && y > slope - 6)
        return { x, y: Math.max(tight, slope - 6) }
      const isOnTop = cellAt(grid, column, row - 1) !== "solid"
      if (isOnTop && (cell === "solid" || isThin(cell)))
        return { x, y: Math.max(tight, row * CELL - 6) }
    }
    return { x, y }
  })
}

const hasWire = ({ finds }: Run) => finds.has.includes("cheeseWire")

const holdOf = ({ hero }: Run, { pull }: Yarn): keyof typeof HANDS => {
  if (!pull) return "resting"
  if (hero.move === "knack") return "flying"
  if (hero.move !== "free") return "resting"
  return pull.steps <= TIGHT_STEPS ? "heaving" : "hauling"
}

const createGauge = () => {
  const view = new Container()
  const empty = new Graphics()
  const balls = Array.from({ length: MOST_BALLS }, (_, i) => {
    const x = (i - (MOST_BALLS - 1) / 2) * 25
    empty.circle(x, 0, 11).fill("#51465c").stroke({ color: INK, width: 4 })
    const one = createPart(ball).view
    one.position.set(x, 0)
    return one
  })
  view.addChild(empty, ...balls)
  const sizes = balls.map(() => 1)
  return {
    view,
    step(left: number) {
      balls.forEach((one, i) => {
        sizes[i] += ((i < left ? 1 : 0) - sizes[i]) * 0.25
        one.scale.set(sizes[i] * 0.5)
        one.rotation = (1 - sizes[i]) * 4
        one.visible = sizes[i] > 0.05
      })
    },
  }
}

const createView = (sparks: Sparks): KnackView => {
  const behind = new Container()
  const before = new Container()
  const threads = new Graphics()
  const light = new Graphics()
  const loose = new Container()
  const pins = new Container()
  const bag = createPart(ball).view
  /** It sticks in her bag while the next press throws it. */
  const ready = createPart(needleGlass).view
  const flying = createPart(needleGlass).view
  const lunges = createLunges()
  const odd = createOdd()
  const lastBall = createLastBall()
  const gauge = createGauge()
  behind.addChild(
    ready,
    bag,
    odd.small,
    loose,
    pins,
    threads,
    odd.balls,
    flying,
  )
  before.addChild(odd.large, light)

  const balls = new Map<Loose, Container>()
  const pinned = new Map<Knot, { view: Container; eye: PointData }>()
  const hangs: Hang[] = []
  /** What hangs between her hand and the end of the thread that is nearest. */
  const inHand = createHang()
  let isFirstNear = false
  /** Where she let go of the ground to fly along her thread. */
  let flownFrom: PointData | null = null
  let time = 0
  let isStill = false
  let bagSize = 1
  let bagTurn = 0
  let bagSway = 0
  /** How far it sticks out, from 0 to 1. */
  let shown = 1
  let lit = 0
  let swings = 0
  /** Where her hand is now, before her feet. */
  let hand: PointData = HANDS.resting

  const handAt = ({ hero }: Run, alpha: number): PointData => {
    const { x, y } = placeOf(hero, alpha)
    return { x: x + hero.facing * hand.x, y: y - hand.y }
  }
  const knotAt = (run: Run, knot: Knot, alpha: number): PointData => {
    const foe = foeWith(run, knot.foe)
    if (!foe) return knot
    const { x, y } = placeOf(foe, alpha)
    return { x, y: y - foe.height / 2 }
  }

  const feel = (run: Run, event: GameEvent) => {
    if (event.type === "room") {
      lunges.clear()
      return
    }
    if (event.type === "foeHit") {
      for (const hang of [inHand, ...hangs]) hang.shake = 1
    }
    if (event.type !== "knack") return
    const { hero } = run
    switch (event.what) {
      case "throw":
        sparks.burst(event, {
          count: 4,
          colors: YARN_LIGHT,
          vx: hero.facing * 8,
          speed: 4,
          size: 18,
        })
        break
      case "sew":
        sparks.ring(event, 54, YARN_LIGHT)
        sparks.burst(event, {
          count: 6,
          colors: YARN_LIGHT,
          speed: 7,
          size: 20,
        })
        break
      case "tug":
        sparks.glow(event, 110, YARN)
        for (const hang of [inHand, ...hangs]) hang.shake = 0.6
        break
      case "meet":
        sparks.ring(event, 180, YARN_LIGHT)
        sparks.glow(event, 230, YARN)
        sparks.burst(event, {
          count: 26,
          inFront: 7,
          colors: YARN_LIGHT,
          vy: -5,
          speed: 15,
          size: 33,
          headStart: 2,
        })
        break
      case "arrive":
        // The light that she leaves on her way there.
        if (flownFrom) {
          const { x, y } = event
          lunges.add({
            from: flownFrom,
            to: { x, y },
            wide: 15,
            colors: YARN_LIGHT,
          })
        }
        sparks.ring(event, 80, YARN_LIGHT)
        sparks.burst(event, {
          count: 8,
          colors: YARN_LIGHT,
          speed: 7,
          size: 22,
        })
        break
      case "pierce":
        sparks.crack(event, { reach: 90, colors: GOLD })
        sparks.ring(event, 120, GOLD)
        sparks.burst(event, {
          count: 14,
          inFront: 5,
          colors: [...GOLD, ...YARN_LIGHT],
          vx: hero.vx * 0.5,
          speed: 9,
          size: 26,
          headStart: 1,
        })
        break
      case "trip":
        sparks.crack(event, { reach: 80, colors: YARN_LIGHT })
        sparks.ring(event, 150, YARN_LIGHT)
        break
      case "snap":
        sparks.burst(event, {
          count: 10,
          colors: YARN_LIGHT,
          vy: -4,
          speed: 9,
          size: 26,
        })
        break
      case "tip":
        sparks.glint(event, 2)
        sparks.crack(event, { reach: 74, colors: GOLD, count: 6 })
        sparks.ring(event, 74, GOLD)
        break
      // No gold: who was too near is only pushed away.
      case "shove":
        sparks.burst(event, {
          count: 5,
          colors: STEEL,
          vx: hero.facing * 11,
          speed: 4,
          size: 20,
          life: 14,
        })
        break
      case "hang":
        sparks.ring(event, 64, YARN_LIGHT)
        sparks.glow(event, 90, YARN)
        for (const hang of [inHand, ...hangs]) hang.shake = 0.6
        break
      case "evade": {
        // The blow goes through where she just was, and her blade catches the light.
        const { facing } = hero
        const at = { x: event.x, y: event.y }
        sparks.glint({ x: hero.x + facing * 96, y: hero.y - 62 }, 2.4, GOLD[1])
        sparks.ring(at, 88, STEEL)
        sparks.burst(at, {
          count: 7,
          colors: STEEL,
          vx: -facing * 9,
          speed: 4,
          size: 20,
          life: 16,
        })
        break
      }
      case "riposte": {
        const { x, y } = event
        sparks.crack(event, { reach: 100, colors: GOLD })
        sparks.ring(event, 190, GOLD)
        sparks.glow(event, 260, "#ffe08a")
        sparks.burst(event, {
          count: 18,
          inFront: 6,
          colors: GOLD,
          vx: hero.facing * 16,
          vy: -3,
          speed: 9,
          headStart: 2,
        })
        lunges.add({
          from: { x: x - hero.facing * 110, y },
          to: { x: x + hero.facing * 300, y },
          wide: 24,
          colors: GOLD,
        })
        break
      }
      // The same light as from a pie.
      case "mend":
        sparks.glow(event, 150, "#a5f08a", 24)
        sparks.burst(event, {
          count: 7,
          colors: ["#c8ffb0", "#a5f08a", "#f4ffe8"],
          vy: -5,
          speed: 4,
          size: 18,
          gravity: -0.12,
          life: 34,
        })
        break
      case "call":
        sparks.ring(event, 70, YARN_LIGHT)
        break
      case "wind":
        sparks.glow(event, 70, YARN)
        sparks.burst(event, {
          count: 4,
          colors: YARN_LIGHT,
          speed: 4,
          size: 15,
          life: 18,
        })
        break
    }
  }

  /** The light of a lunge, in the first step in which it hits. */
  const watchLunge = (run: Run) => {
    const { hero } = run
    const stats = blowStats(hero, run.stats)
    if (swingPhase(hero, stats) !== "active" || hero.swings === swings) return
    swings = hero.swings
    // Only her own rapier is thrust like this. What she finds has its own light.
    if (run.weapon) return
    const high = LUNGE_HEIGHTS[(swings - 1) % LUNGE_HEIGHTS.length]
    const { facing, x, y, height, isHigh } = hero
    const ahead = {
      from: { x: x + facing * 50, y: y - 50 },
      to: { x: x + facing * (stats.reach + 14), y: y - high },
    }
    const top = y - height / 2 - highReach(stats)
    const over = {
      from: { x: x + facing * 14, y: y - height },
      to: { x: x + facing * 14, y: top - 14 },
    }
    lunges.add({
      ...(isHigh ? over : ahead),
      wide: 13,
      colors: STEEL,
    })
  }

  const step = (run: Run, yarn: Yarn) => {
    time += 1
    const { hero } = run
    const isTight = !!yarn.pull
    odd.step(yarn)
    lastBall.step(run, bag)
    const goesAlong = ["fly", "stitch"].includes(yarn.pull?.kind ?? "")
    if (!goesAlong) flownFrom = null
    else flownFrom ??= { x: hero.x, y: hero.y - hero.height / 2 }
    lit = mix(lit, isTight ? 1 : 0, 0.3)
    const to = hangingHand(run, yarn) ?? HANDS[holdOf(run, yarn)]
    hand = { x: mix(hand.x, to.x, 0.4), y: mix(hand.y, to.y, 0.4) }
    const left = yarn.balls / MOST_BALLS
    bagSize = mix(bagSize, 0.5 + left * 0.5, 0.2)
    const isReady = !yarn.needle && !yarn.pull && willThrow(run, yarn)
    shown = mix(shown, isReady ? 1 : 0, 0.3)
    bagSway = mix(bagSway, -hero.vx * hero.facing * 0.9, 0.15)
    const isPaying = yarn.needle || isTight
    bagTurn += isPaying ? 0.5 : hero.vx * 0.02
    const places = yarn.knots.map((knot) => knotAt(run, knot, 1))
    const from = handAt(run, 1)
    const settle = (hang: Hang, far: number) =>
      stepHang(hang, isTight ? 0 : Math.min(MOST_SAG, 12 + far * 0.13))
    while (hangs.length < places.length) hangs.push(createHang())
    places
      .slice(1)
      .forEach((place, i) => settle(hangs[i], farBetween(place, places[i])))
    if (places.length > 0) {
      const first = farBetween(places[0], from)
      const last = farBetween(places[places.length - 1], from)
      if (goesAlong) isFirstNear = false
      // Where it cuts, it has to be seen just where it is.
      else if (hasWire(run)) isFirstNear = isFirstNearer(run, yarn)
      else if (Math.abs(first - last) > SWAPS_AT) isFirstNear = first < last
      settle(inHand, isFirstNear ? first : last)
    }
    watchLunge(run)
    lunges.step()
    for (const one of yarn.loose) {
      const view = balls.get(one)
      if (view) view.rotation += one.isComing ? 0.4 : one.vx * 0.06
    }
  }

  const drawLoose = ({ loose: here }: Yarn, alpha: number) => {
    for (const [one, view] of balls) {
      if (here.includes(one)) continue
      view.destroy({ children: true })
      balls.delete(one)
    }
    for (const one of here) {
      let view = balls.get(one)
      if (!view) {
        view = loose.addChild(createPart(ball).view)
        balls.set(one, view)
      }
      const { x, y } = placeOf(one, alpha)
      view.position.set(x, y - one.height / 2)
      const grown = Math.min(1, 0.4 + one.age / 12)
      view.scale.set(BALL_SCALE * grown)
    }
  }

  /** Puts a needle with its tip here. Tells where the thread is tied to it. */
  const putNeedle = (view: Container, tip: PointData, turn: number) => {
    view.position.set(tip.x, tip.y)
    view.rotation = turn
    view.scale.set(NEEDLE_SCALE)
    return {
      x: tip.x - Math.cos(turn) * NEEDLE_LENGTH,
      y: tip.y - Math.sin(turn) * NEEDLE_LENGTH,
    }
  }

  /** Needles in walls lean the way that they were thrown. */
  const drawPins = (yarn: Yarn, from: PointData) => {
    const stuck = yarn.knots.filter(({ foe }) => foe === null)
    for (const [knot, pin] of pinned) {
      if (stuck.includes(knot)) continue
      pin.view.destroy({ children: true })
      pinned.delete(knot)
    }
    for (const knot of stuck) {
      if (pinned.has(knot)) continue
      const turn = Math.atan2(knot.y - from.y, knot.x - from.x)
      const view = pins.addChild(createPart(needleGlass).view)
      const tip = {
        x: knot.x + Math.cos(turn) * NEEDLE_DEPTH,
        y: knot.y + Math.sin(turn) * NEEDLE_DEPTH,
      }
      pinned.set(knot, { view, eye: putNeedle(view, tip, turn) })
    }
  }

  const drawThreads = (run: Run, yarn: Yarn, alpha: number) => {
    threads.clear()
    const from = handAt(run, alpha)
    drawPins(yarn, from)
    const at = yarn.knots.map(
      (knot) => pinned.get(knot)?.eye ?? knotAt(run, knot, alpha),
    )
    const now = time + alpha
    const draw = (a: PointData, b: PointData, hang: Hang | undefined) => {
      if (!hang) return
      if (hasWire(run)) {
        drawWire(threads, a, b, now)
        return
      }
      const points = threadBetween(a, b, hang, now)
      drawThread(threads, layDown(run, points), lit)
    }
    at.slice(1).forEach((place, i) => draw(at[i], place, hangs[i]))
    if (at.length > 0) draw(at[isFirstNear ? 0 : at.length - 1], from, inHand)
    yarn.knots.forEach((knot, i) => {
      const foe = foeWith(run, knot.foe)
      if (foe) drawTurns(threads, at[i], foe.width, foe.height, lit)
    })
    const { needle } = yarn
    flying.visible = !!needle
    if (!needle) return
    const tip = placeOf(needle, alpha)
    const turn = needle.isBack
      ? Math.atan2(tip.y - from.y, tip.x - from.x)
      : Math.atan2(needle.vy, needle.vx)
    const eye = putNeedle(flying, tip, turn)
    // It has not left her hand yet as far as it is long.
    const far = Math.hypot(tip.x - from.x, tip.y - from.y)
    if (far < NEEDLE_LENGTH) return
    if (hasWire(run)) {
      drawWire(threads, eye, from, now)
      return
    }
    const hang = { sag: 0, speed: 0, shake: needle.isBack ? 1 : 0.4 }
    drawThread(threads, threadBetween(eye, from, hang, now), 0.5)
  }

  return {
    behind,
    before,
    gauge: gauge.view,
    step(run) {
      const yarn = yarnOf(run)
      if (!yarn) return
      for (const event of run.events) feel(run, event)
      gauge.step(yarn.balls)
      isStill = run.freeze > 0
      if (isStill) watchLunge(run)
      else step(run, yarn)
    },
    draw(run, alpha) {
      const yarn = yarnOf(run)
      if (!yarn) return
      const { hero } = run
      const { x, y } = placeOf(hero, alpha)
      const part = isStill ? 0 : alpha
      bag.position.set(
        x + hero.facing * (BAG.x + bagSway),
        y - BAG.y - Math.max(-8, Math.min(12, -hero.vy)),
      )
      bag.scale.set(BALL_SCALE * bagSize)
      bag.rotation = bagTurn
      ready.visible = run.ending !== "fallen" && shown > 0.05
      ready.scale.set(NEEDLE_SCALE * READY_SCALE * shown)
      // Its knob is up behind her, and its tip in the wool.
      ready.position.set(bag.x + hero.facing * 14, bag.y + 12)
      ready.rotation = hero.facing > 0 ? 0.95 : Math.PI - 0.95
      drawThreads(run, yarn, part)
      lastBall.draw(run, bag, threads, part)
      odd.draw(run, bag, part)
      drawLoose(yarn, part)
      light.clear()
      for (const foe of run.rooms[run.at].foes) {
        if (foe.stunSteps < DAZED_FROM || foe.mood !== "rest") continue
        if (yarn.pull) continue
        const at = placeOf(foe, part)
        const top = { x: at.x, y: at.y - foe.height - 16 }
        drawStitches(light, top, foe.width * 0.42, time + part)
      }
      const isIdle = !yarn.needle && !yarn.pull && hero.move === "free"
      const hold = isIdle && !run.ending ? holdAbove(run, yarn) : null
      if (hold) drawHold(light, handAt(run, part), hold, time + part)
      lunges.draw(light, part)
    },
  }
}

export const grandmother: KnackLook = {
  pictures: [ball, needleGlass, ...oddPictures],
  create: createView,
}
