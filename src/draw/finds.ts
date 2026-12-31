import { Container, Graphics } from "pixi.js"
import { type FindName, findOf } from "@/src/sim/finds"
import { isWhole } from "@/src/sim/finds/eggshellCrown"
import type { Thing } from "@/src/sim/finds/find"
import { isLit } from "@/src/sim/finds/lastCandleEnd"
import { LATE_STEPS, lateFor } from "@/src/sim/finds/lateClock"
import { SHADOW_WAITS } from "@/src/sim/finds/leftBehindShadow"
import { blowStats } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import {
  bee,
  chair,
  coldFlame,
  comet,
  FLAME_LENGTH,
  flame,
  foeFire,
  headCrown,
  moon,
  needle,
  PUFF_SIZE,
  puff,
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
/** So many needles fly apart. */
const NEEDLES = 18
/** So many cold flames are around whoever has little health left. */
const COLD_FLAMES = 6
/** How far the sun of a bottle goes down. */
const SINKS = 330
/** The middle of a jar is so far over its foot. */
const JAR_MIDDLE = 33
/** So many flames whoever burns has on it. */
const FIRES = 5
/** For so long the dragon's fire is there once it has come. */
const FIRE_STEPS = 18
/** Bees that wait fly around the hero this far off. */
const SWARM = { wide: 62, high: 26, up: 96 }

const clamp = (value: number) => Math.max(0, Math.min(1, value))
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
    foeFire,
    needle,
    comet,
    bee,
    jar,
    chair,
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

  /** A ring of needles that flies apart, as far as they prick. */
  const pricks: Show = ({ age, lasts, reach }, at, { alpha }) => {
    const part = clamp((age + alpha) / lasts)
    const far = Math.max(20, reach - (1 - alpha) * (reach / Math.max(1, age)))
    for (let i = 0; i < NEEDLES; i += 1) {
      const way = (i / NEEDLES) * TURN + 0.2
      small.put(needle, {
        x: at.x + Math.cos(way) * far,
        y: at.y + Math.sin(way) * far,
        angle: way,
        alpha: 1 - clamp((part - 0.75) / 0.25),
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

  /** The sun of a bottle goes down, and lights whoever still comes. */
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

  /** One sees it swell, and how far it will reach. */
  const swells: Show = ({ age, lasts, reach }, at, { alpha }) => {
    const part = clamp((age + alpha) / lasts)
    const size = 0.8 + 0.7 * part ** 2
    under
      .circle(at.x, at.y, reach * (0.4 + 0.6 * part))
      .stroke({ color: "#d8f85e", width: 5, alpha: 0.35 + 0.4 * part })
    small.put(jar, {
      x: at.x,
      y: at.y + JAR_MIDDLE * size,
      angle: Math.sin(age * 1.9) * 0.16 * part,
      wide: size,
      high: size,
    })
  }

  /** Flames all around the feet of whoever burns, and one on its head. */
  const drawBurning = ({ run, alpha, now }: Moment) => {
    for (const { foe: id, steps } of run.finds.burning) {
      const foe = run.rooms[run.at].foes.find((one) => one.id === id)
      if (!foe) continue
      const { x, y } = placeOf(foe, alpha)
      const { width, height } = foe
      const fade = clamp(steps / 30)
      const size = Math.min(1.5, 0.6 + Math.max(width, height) / 220) * fade
      for (let i = 0; i < FIRES; i += 1) {
        const side = i / (FIRES - 1) - 0.5
        const isTop = i === Math.floor(FIRES / 2)
        const lick = 1 + 0.22 * Math.sin(now * 0.31 + i * 2.1 + id)
        small.put(foeFire, {
          x: x + side * width * 1.1,
          y: isTop ? y - height * 0.9 : y - height * 0.12 * (i % 2),
          angle: side * 0.5 + 0.1 * Math.sin(now * 0.2 + i + id),
          wide: size * (2 - lick),
          high: size * lick,
          alpha: 0.95,
        })
      }
    }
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

  /** Those that are not here are seen in effects alone. */
  const shows: Partial<Record<FindName, Show>> = {
    quarrelsomeKettle: steam,
    duchessCushion: pricks,
    leftBehindShadow: shadow,
    sockThunder: thunder,
    cometOnALeash: runsRound,
    pickledBees: flies,
    dragonsLeftovers: breathes,
    bottledSunset: sinks,
    pottersApology: swells,
    movingGhost: hurls,
    moonInABucket: floats,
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
    if (isLit(run)) {
      for (let i = 0; i < COLD_FLAMES; i += 1) {
        const way = (i / COLD_FLAMES) * TURN + now * 0.03
        const high = 0.7 + 0.14 * Math.sin(now * 0.21 + i * 2.4)
        clouds.put(coldFlame, {
          x: x + Math.cos(way) * 62,
          y: y - 30 + Math.sin(way) * 22,
          wide: high,
          high,
          angle: Math.sin(now * 0.13 + i) * 0.1,
        })
      }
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
    front: new Container({ children: [worn.view, small.view, over] }),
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
        drawBurning(moment)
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
        worn.put(headCrown, { x: crown.x, y: crown.y + 6, angle: crown.turn })
      }
      worn.finish()
    },
  }
}
