import { Container, Graphics } from "pixi.js"
import { type FindName, findOf } from "@/src/sim/finds"
import { BITE_COST } from "@/src/sim/finds/purseWithTeeth"
import { isWhole } from "@/src/sim/finds/eggshellCrown"
import type { Thing } from "@/src/sim/finds/find"
import { LATE_STEPS, lateFor } from "@/src/sim/finds/lateClock"
import { SHADOW_WAITS } from "@/src/sim/finds/leftBehindShadow"
import { BEAT_STEPS, isOnBeat } from "@/src/sim/finds/threeLeggedMetronome"
import { blowStats } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import {
  bee,
  bitingPurse,
  chair,
  coldFlame,
  comet,
  egg,
  FLAME_LENGTH,
  flame,
  headCrown,
  moon,
  PUFF_SIZE,
  puff,
  purse,
  slash,
  SLASH_REACH,
  sun,
  SUN_SIZE,
} from "./bag/pictures"
import { placeOf } from "./between"
import { findLooks } from "./finds/index"
import { drawHero } from "./hero"
import { type HeroFigure, INK } from "./look"
import { createCrowd } from "./things/crowd"
import { propGlass } from "./things/props"

/*
 * What finds do in a room: steam, bees, a comet and the like. It is as wide as it
 * hits, and calmer than any foe.
 */

type FindsView = Readonly<{
  /** Lies behind foes, so that they are always seen in it. */
  back: Container
  /** Flies along with the hero, and is behind it. */
  along: Container
  front: Container
  draw: (run: Run, alpha: number) => void
  /** Shows what the hero wears of them, once it is known where its head is. */
  wear: (run: Run, spots: ReturnType<HeroFigure["spots"]>) => void
}>

type Place = Readonly<{ x: number; y: number }>
type Moment = Readonly<{ run: Run; alpha: number; now: number }>
type Show = (thing: Thing, at: Place, moment: Moment) => void

const TURN = Math.PI * 2
const PUFFS = 11
/** How high a cold flame is. */
const FLAME_HIGH = 72
/** How far the sun of a bottle goes down. */
const SINKS = 330
/** The middle of a jar is so far over its foot. */
const JAR_MIDDLE = 33
/** For so long the purse has its mouth open. */
const BITES = 11
/** How far the hand of the metronome goes to each side, and how long it is. */
const HAND = { turn: 0.72, long: 58, over: 176 }
/** For so long the dragon's fire is there once it has come. */
const FIRE_STEPS = 18
/** Bees that wait fly around the hero this far off. */
const SWARM = { wide: 62, high: 26, up: 96 }

/** How far over the head a crown hovers. */
const CROWN_OVER = 22

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const hasFoes = ({ rooms, at }: Run) => rooms[at].foes.length > 0
/** The same number for the same two each time, from 0 to 1. */
const scatter = (a: number, b: number) => {
  const wild = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453
  return wild - Math.floor(wild)
}

export const createFindsView = (): FindsView => {
  const [jar] = propGlass.jar
  const echo = findLooks.jamJarEcho.emblem
  const clock = findLooks.lateClock.emblem
  const hush = findLooks.librariansShush.emblem
  const clouds = createCrowd([sun, moon, puff, coldFlame, flame, slash])
  const shadows = new Container()
  const under = new Graphics()
  /** Lightning is seen in front of steam. */
  const bolts = new Graphics()
  const small = createCrowd([
    echo,
    clock,
    hush,
    egg,
    comet,
    bee,
    jar,
    chair,
    purse,
    bitingPurse,
  ])
  const worn = createCrowd([headCrown])
  const over = new Graphics()
  /** Each shadow that is there now has the shape of its hero. */
  const cast = new Map<Thing, Container>()

  const steam: Show = ({ age, lasts, reach, x }, at, { alpha, now }) => {
    const old = age + alpha
    const grown = 1 - (1 - clamp(old / 12)) ** 3
    const fade = clamp((lasts - old) / 26) * 0.62
    for (let i = 0; i < PUFFS; i += 1) {
      const wild = scatter(i, x)
      const big = 0.66 + 0.5 * wild
      const way = i * 2.4 + x
      // They well up, and roll over each other as they go.
      const far =
        (reach - PUFF_SIZE * big) * Math.sqrt((i + 0.6) / PUFFS) * grown
      const size = big * grown * (1 + 0.1 * Math.sin(now * 0.06 + i * 2))
      const side = i % 2 ? 1 : -1
      clouds.put(puff, {
        x: at.x + Math.cos(way) * far,
        y: at.y + Math.sin(way) * far * 0.94 - Math.sin(now * 0.04 + i) * 5,
        angle: side * (0.25 * Math.sin(now * 0.03 + i) + wild - 0.5),
        wide: size * side,
        high: size,
        alpha: fade * (0.7 + 0.3 * wild),
      })
    }
  }

  const candle: Show = ({ age, reach }, at, { run, alpha, now }) => {
    const grown = clamp((age + alpha) / 14)
    const flames = run.finds.tallies.lastCandleEnd ?? 0
    // So that one sees how far they burn, however few there are.
    under
      .circle(at.x, at.y, reach * grown)
      .stroke({ color: "#8ac0ff", width: 3, alpha: 0.12 + flames * 0.03 })
    for (let i = 0; i < flames; i += 1) {
      const way = (i / flames) * TURN + now * 0.022
      const high = 0.82 + 0.18 * Math.sin(now * 0.21 + i * 2.4)
      // Their tips are as far out as they burn.
      const far = (reach - FLAME_HIGH * high) * grown
      clouds.put(coldFlame, {
        x: at.x + Math.cos(way) * far,
        y: at.y + Math.sin(way) * far,
        angle: way + Math.PI / 2 + Math.sin(now * 0.13 + i) * 0.1,
        wide: 0.9,
        high,
        alpha: 0.86 * grown,
      })
    }
  }

  const shadow: Show = (thing, { x, y }, { run, alpha }) => {
    let figure = cast.get(thing)
    if (!figure) {
      figure = drawHero(run.heir.hero)
      figure.tint = "#7a5cf0"
      cast.set(thing, figure)
      shadows.addChild(figure)
    }
    const old = thing.age + alpha
    const struck = clamp((old - SHADOW_WAITS) / (thing.lasts - SHADOW_WAITS))
    // It crouches before it strikes, so that one sees it coming.
    const crouch = struck > 0 ? 0 : clamp((old - 16) / 14) ** 2
    figure.position.set(x, y + run.hero.height / 2)
    figure.scale.set(
      thing.facing * (1 + crouch * 0.14),
      1 - crouch * 0.2 + 0.1 * Math.sin(struck * Math.PI),
    )
    figure.alpha = 0.64 * clamp(old / 5) * (1 - struck)
    if (struck === 0) return
    const turned = thing.facing * (1 - (1 - struck) ** 2) * TURN * 0.8
    for (const half of [0, Math.PI]) {
      clouds.put(slash, {
        x,
        y,
        angle: turned + half,
        high: thing.facing,
        wide: thing.reach / SLASH_REACH,
        alpha: 1 - struck ** 2,
      })
    }
  }

  const thunder: Show = ({ age, lasts, x }, at, { alpha }) => {
    const old = age + alpha
    const part = clamp(old / lasts)
    // It flickers: every few steps it takes another way down.
    const way = Math.floor(old / 4)
    const legs = Math.max(4, Math.ceil(at.y / 90))
    const points = Array.from({ length: legs + 1 }, (_, i) => ({
      x:
        at.x +
        (i === legs
          ? 0
          : (scatter(i + x, way) - 0.5) * 76 * (1 - i / legs / 2)),
      y: (at.y * i) / legs,
    }))
    const thick = 1 - part ** 2
    for (const [width, color] of [
      [22, INK],
      [14, "#ffd83e"],
      [6, "#fffbe0"],
    ] as const) {
      bolts.moveTo(points[0].x, points[0].y)
      for (const point of points.slice(1)) bolts.lineTo(point.x, point.y)
      bolts.stroke({ color, width: width * thick, join: "miter", cap: "butt" })
    }
  }

  const runsRound: Show = (thing, at, { run, alpha }) => {
    const { reach, since } = thing
    const hero = placeOf(run.hero, alpha)
    const from = { x: hero.x, y: hero.y - run.hero.height / 2 }
    const x = at.x - from.x
    const y = at.y - from.y
    // The leash hangs through a little.
    for (const [width, color] of [
      [8, INK],
      [3.5, "#ffc84a"],
    ] as const) {
      under
        .moveTo(from.x, from.y)
        .quadraticCurveTo(
          from.x + x / 2,
          from.y + y / 2 + (since === null ? 30 : 0),
          at.x,
          at.y,
        )
        .stroke({ color, width })
    }
    const isLeft = since === null ? y > 0 : thing.x < thing.wasX
    const way =
      since === null
        ? Math.atan2(y, x) + Math.PI / 2
        : Math.atan2(thing.y - thing.wasY, thing.x - thing.wasX)
    // Once it is loose, it is as wide as it hits.
    const size = (reach / 26) * (since === null ? 1 : 1.5)
    small.put(comet, {
      ...at,
      angle: way,
      wide: size,
      high: isLeft ? -size : size,
    })
  }

  const flies: Show = ({ facing, age }, at) => {
    small.put(bee, {
      x: at.x,
      y: at.y + Math.sin(age * 0.9) * 5,
      wide: facing,
      angle: facing * 0.25,
    })
  }

  const brews: Show = ({ age, lasts, reach }, at, { alpha }) => {
    const part = clamp((age + alpha) / lasts)
    const wobble = Math.sin(age * (0.4 + part * 0.7)) * (0.08 + part * 0.22)
    const size = 1 + part * 0.3
    small.put(egg, { ...at, angle: wobble, wide: size, high: size })
    // Dots all around come in, and when they are there it bursts.
    const count = 28
    for (let i = 0; i < count; i += 1) {
      const way = (i / count) * TURN
      const isLit = i / count < part
      under
        .circle(
          at.x + Math.cos(way - Math.PI / 2) * reach,
          at.y + Math.sin(way - Math.PI / 2) * reach,
          isLit ? 6 : 4,
        )
        .fill({
          color: isLit ? "#ffe07a" : "#fff4d6",
          alpha: isLit ? 0.9 : 0.35,
        })
    }
  }

  const breathes: Show = (fire, at, { run, alpha }) => {
    const { windup } = blowStats(run.hero, run.stats)
    const old = fire.age + alpha - windup
    if (fire.age < windup) {
      const facing = run.hero.facing
      const size = 0.1 + 0.06 * clamp(1 + old / windup)
      clouds.put(flame, {
        x: at.x + facing * 16,
        y: at.y - 14,
        wide: facing * size,
        high: size * 1.6,
      })
      return
    }
    const out = 1 - (1 - clamp((old + 3) / 7)) ** 2
    const part = clamp(old / FIRE_STEPS)
    clouds.put(flame, {
      ...at,
      wide: (fire.facing * out * fire.reach) / FLAME_LENGTH,
      high: (1 + 0.08 * Math.sin(old * 1.7)) * (1 - 0.5 * part ** 3),
      alpha: 1 - part ** 3,
    })
  }

  /** The sun of a bottle goes down, and with it the good price for a foe. */
  const sinks: Show = ({ age, lasts }, at, { alpha }) => {
    const old = age + alpha
    const part = clamp(old / lasts)
    const grown = clamp(old / 20)
    const size = grown * (1 + 0.3 * Math.sin(grown * Math.PI))
    const y = at.y + part * SINKS
    const fade = clamp((lasts - old) / 90)
    for (const [far, light] of [
      [3.4, 0.05],
      [2.4, 0.07],
      [1.7, 0.09],
    ] as const) {
      under
        .circle(at.x, y, SUN_SIZE * far * size)
        .fill({ color: "#ffb45e", alpha: light * fade })
    }
    clouds.put(sun, {
      x: at.x,
      y,
      angle: Math.sin(old * 0.02) * 0.06,
      wide: size,
      high: size,
      alpha: 0.85 * fade,
    })
  }

  const flings: Show = ({ age, facing }, at, { alpha }) => {
    const angle = facing * (age + alpha) * 0.42
    small.put(jar, {
      x: at.x - Math.sin(angle) * JAR_MIDDLE,
      y: at.y + Math.cos(angle) * JAR_MIDDLE,
      angle,
    })
  }

  const hurls: Show = ({ age, facing }, at, { alpha }) => {
    const old = age + alpha
    const grown = clamp(old / 8)
    small.put(chair, {
      ...at,
      angle: facing * Math.max(0, old - 8) * 0.31 + Math.sin(old) * 0.05,
      wide: grown,
      high: grown,
    })
  }

  const floats: Show = ({ since, age }, at, { alpha }) => {
    if (since !== null) return
    const size = clamp((age + alpha) / 9)
    clouds.put(moon, { ...at, wide: size, high: size, alpha: 0.8 })
  }

  const hops: Show = (thing, at, { run, alpha, now }) => {
    const { since, age, facing, x, wasX } = thing
    const isBiting = since !== null && age - since < BITES
    const isRunning = Math.abs(x - wasX) > 1
    const up = isRunning ? Math.abs(Math.sin(now * 0.24)) * 24 : 0
    // Without gold it hangs its head.
    const isSad = run.gold < BITE_COST
    const squash = isSad ? 0.86 : 1 + Math.sin(now * 0.09) * 0.03
    small.put(isBiting ? bitingPurse : purse, {
      x: at.x,
      y: at.y - up + (isSad ? 4 : 0),
      wide: facing * (2 - squash),
      high: squash * (isBiting ? 1.15 : 1),
      angle: facing * (isSad ? 0.2 : up * -0.007),
      alpha: clamp((age + alpha) / 10),
    })
  }

  /** Those that are not here are seen in effects alone. */
  const shows: Partial<Record<FindName, Show>> = {
    quarrelsomeKettle: steam,
    lastCandleEnd: candle,
    leftBehindShadow: shadow,
    sockThunder: thunder,
    cometOnALeash: runsRound,
    pickledBees: flies,
    gandersCough: brews,
    dragonsLeftovers: breathes,
    bottledSunset: sinks,
    pottersApology: flings,
    movingGhost: hurls,
    moonInABucket: floats,
    purseWithTeeth: hops,
  }

  /** The bees that wait for a foe. */
  const drawSwarm = ({ run, alpha, now }: Moment) => {
    const count = run.finds.tallies.pickledBees ?? 0
    const { x, y } = placeOf(run.hero, alpha)
    for (let i = 0; i < count; i += 1) {
      const way = (i / count) * TURN + now * 0.055
      small.put(bee, {
        x: x + Math.cos(way) * SWARM.wide,
        y: y - SWARM.up + Math.sin(way * 2 + i) * SWARM.high,
        wide: Math.sin(way) > 0 ? -0.8 : 0.8,
        high: 0.8,
      })
    }
  }

  /** It swings over the hero's head, and is lit while a blow would be on the beat. */
  const drawHand = ({ run, alpha }: Moment) => {
    const { hero } = run
    const beat = (run.finds.tallies.threeLeggedMetronome ?? 0) + alpha
    const turn = HAND.turn * Math.cos((beat / BEAT_STEPS) * Math.PI)
    const { x, y } = placeOf(hero, alpha)
    const foot = { x, y: y - HAND.over + HAND.long / 2 }
    const end = {
      x: foot.x + Math.sin(turn) * HAND.long,
      y: foot.y - Math.cos(turn) * HAND.long,
    }
    const isLit = isOnBeat(run)
    for (const side of [-1, 1]) {
      over
        .circle(
          foot.x + Math.sin(HAND.turn) * HAND.long * side,
          foot.y - Math.cos(HAND.turn) * HAND.long,
          13,
        )
        .stroke({
          color: isLit ? "#fff0c8" : "#ffb85a",
          width: 3,
          alpha: isLit ? 0.9 : 0.4,
        })
    }
    for (const [width, color] of [
      [8, INK],
      [3.5, "#e8a45a"],
    ] as const) {
      over.moveTo(foot.x, foot.y).lineTo(end.x, end.y).stroke({ color, width })
    }
    over
      .circle(end.x, end.y, isLit ? 10 : 7)
      .fill(isLit ? "#fffbe0" : "#ffb85a")
      .stroke({ color: INK, width: 3 })
  }

  /** What hangs at the hero, or flies along with it. */
  const drawAlong = (moment: Moment) => {
    const { run, alpha, now } = moment
    const { finds, hero } = run
    const { x, y } = placeOf(hero, alpha)
    const full = findOf("jamJarEcho").count?.(run) ?? 0
    if (finds.has.includes("jamJarEcho")) {
      const size = 0.17 + full * 0.018
      small.put(echo, {
        x: x - hero.facing * 40,
        y: y - 44,
        // The more there is in it, the less it keeps still.
        angle: Math.sin(now * 0.9) * 0.035 * full,
        wide: size,
        high: size,
      })
    }
    const late = lateFor(run)
    if (late > 0) {
      const at = { x: x + hero.facing * 62, y: y - 128 }
      const hurry = 1 - late / LATE_STEPS
      small.put(clock, {
        ...at,
        angle: Math.sin(now * (0.2 + hurry * 0.5)) * (0.06 + hurry * 0.2),
        wide: 0.27,
        high: 0.27,
      })
      over
        .arc(at.x, at.y, 33, -Math.PI / 2, -Math.PI / 2 + TURN * (1 - hurry))
        .stroke({ color: "#ffe9a8", width: 5 })
    }
    if (finds.has.includes("threeLeggedMetronome") && hasFoes(run)) {
      drawHand(moment)
    }
    if (!finds.has.includes("librariansShush")) return
    for (const foe of run.rooms[run.at].foes) {
      if (foe.heldSteps === 0) continue
      const place = placeOf(foe, alpha)
      const size = 0.24 * clamp(foe.heldSteps / 10)
      small.put(hush, {
        x: place.x,
        y: place.y - foe.height - 34,
        wide: size,
        high: size,
      })
    }
  }

  return {
    back: new Container({ children: [under, clouds.view, shadows, bolts] }),
    along: new Container({ children: [small.view, over] }),
    front: worn.view,
    draw(run, alpha) {
      const { things } = run.finds
      const moment = { run, alpha, now: run.step + alpha }
      under.clear()
      bolts.clear()
      over.clear()
      for (const thing of things) {
        shows[thing.find]?.(thing, placeOf(thing, alpha), moment)
      }
      if (!run.ending) {
        drawSwarm(moment)
        drawAlong(moment)
      }
      clouds.finish()
      small.finish()
      for (const [thing, figure] of cast) {
        if (things.includes(thing)) continue
        figure.destroy({ children: true })
        cast.delete(thing)
      }
    },
    wear(run, { crown }) {
      if (isWhole(run) && !run.ending) {
        // It hovers over the head, which stays the hero's own.
        const y = crown.y - CROWN_OVER + Math.sin(run.step / 24) * 3
        worn.put(headCrown, { x: crown.x, y, angle: crown.turn * 0.4 })
      }
      worn.finish()
    },
  }
}
