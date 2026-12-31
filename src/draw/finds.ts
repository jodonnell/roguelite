import { Container, Graphics } from "pixi.js"
import type { FindName } from "@/src/sim/finds"
import type { Thing } from "@/src/sim/finds/find"
import { blowStats } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import {
  bee,
  coldFlame,
  comet,
  egg,
  FLAME_LENGTH,
  flame,
  PUFF_SIZE,
  puff,
  slash,
  SLASH_REACH,
} from "./bag/pictures"
import { placeOf } from "./between"
import { drawHero } from "./hero"
import { INK } from "./look"
import { createCrowd } from "./things/crowd"

/*
 * What finds do in a room: steam, bees, a comet and the like. It is as wide as it
 * hits, and calmer than any foe.
 */

type FindsView = Readonly<{
  /** Lies behind foes, so that they are always seen in it. */
  back: Container
  front: Container
  draw: (run: Run, alpha: number) => void
}>

type Place = Readonly<{ x: number; y: number }>
type Moment = Readonly<{ run: Run; alpha: number; now: number }>
type Show = (thing: Thing, at: Place, moment: Moment) => void

const TURN = Math.PI * 2
const PUFFS = 11
const FLAMES = 13
/** How high a cold flame is. */
const FLAME_HIGH = 72
/** The shadow strikes when it is so old, and is gone at the end. */
const SHADOW_WAITS = 30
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
  const clouds = createCrowd([puff, coldFlame, flame, slash])
  const shadows = new Container()
  const under = new Graphics()
  const small = createCrowd([egg, comet, bee])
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

  const candle: Show = ({ age, reach }, at, { alpha, now }) => {
    const grown = clamp((age + alpha) / 14)
    for (let i = 0; i < FLAMES; i += 1) {
      const way = (i / FLAMES) * TURN + now * 0.012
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
      under.moveTo(points[0].x, points[0].y)
      for (const point of points.slice(1)) under.lineTo(point.x, point.y)
      under.stroke({ color, width: width * thick, join: "miter", cap: "butt" })
    }
  }

  const runsRound: Show = ({ reach }, at, { run, alpha }) => {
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
        .quadraticCurveTo(from.x + x / 2, from.y + y / 2 + 30, at.x, at.y)
        .stroke({ color, width })
    }
    const isLeft = y > 0
    const way = Math.atan2(y, x) + Math.PI / 2
    const size = reach / 26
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

  const echoes: Show = ({ age, lasts }, at, { alpha }) => {
    const part = clamp((age + alpha) / lasts)
    // It comes back from all sides.
    for (const late of [0, 0.25, 0.5]) {
      const here = clamp((part - late) / (1 - late))
      if (here === 0) continue
      over
        .circle(at.x, at.y, 14 + 70 * (1 - here))
        .stroke({ color: "#8ad4ff", width: 4, alpha: 0.75 * here })
    }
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
    jamJarEcho: echoes,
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

  return {
    back: new Container({ children: [clouds.view, shadows, under] }),
    front: new Container({ children: [small.view, over] }),
    draw(run, alpha) {
      const { things } = run.finds
      const moment = { run, alpha, now: run.step + alpha }
      under.clear()
      over.clear()
      for (const thing of things) {
        shows[thing.find]?.(thing, placeOf(thing, alpha), moment)
      }
      if (!run.ending) drawSwarm(moment)
      clouds.finish()
      small.finish()
      for (const [thing, figure] of cast) {
        if (things.includes(thing)) continue
        figure.destroy({ children: true })
        cast.delete(thing)
      }
    },
  }
}
