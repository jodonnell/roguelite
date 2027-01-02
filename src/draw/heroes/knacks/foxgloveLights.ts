import { Container, Graphics, type PointData } from "pixi.js"
import { type Bolt, glowOf } from "@/src/sim/heroes/knacks/garden/bolts"
import { heartOf } from "@/src/sim/heroes/knacks/garden/flower"
import { LIGHT_AHEAD } from "@/src/sim/heroes/knacks/garden/lantern"
import { gatherSteps, wayOfLight } from "@/src/sim/heroes/styles/foxglove"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../../between"
import { INK } from "../../look"
import { GLOW, PETAL } from "./foxgloveGlass"

/*
 * The lights that the witch throws, as drops of leaded glass: green as they leave
 * her, and in the colors of a foxglove once they have been through one.
 */

/** What a light goes to as it fades. */
const DUSK = "#2a3a5a"
const PALE = "#f8ffe0"
const RIM = "#5cb82e"
/** How long the tail of a small one gets, as a part of how wide it is. */
const TAIL = 2.6

type Colors = Readonly<{ rim: string; body: string; heart: string }>
const FRESH: Colors = { rim: RIM, body: GLOW, heart: PALE }
const FED: Colors = { rim: PETAL[0], body: "#ffb0c8", heart: "#fff0c8" }

/** Puts pairs that are along and beside a way where they are in the room. */
const along =
  ({ x, y }: PointData, way: number) =>
  (points: readonly number[]) => {
    const [cos, sin] = [Math.cos(way), Math.sin(way)]
    return points.map((value, i) =>
      i % 2 === 0
        ? x + cos * value - sin * points[i + 1]
        : y + sin * points[i - 1] + cos * value,
    )
  }

const haze = (
  g: Graphics,
  { x, y }: PointData,
  size: number,
  color: string,
  much = 1,
) =>
  [1, 0.72, 0.46].forEach((part) =>
    g.circle(x, y, size * part).fill({ color, alpha: 0.09 * much }),
  )

const partsOf = (color: string) =>
  [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16))
/** A color that is so much of the way from one to another. */
const blend = (from: string, to: string, part: number) => {
  const [a, b] = [partsOf(from), partsOf(to)]
  const mixed = a.map((one, i) => Math.round(one + (b[i] - one) * part))
  return `#${mixed.map((one) => one.toString(16).padStart(2, "0")).join("")}`
}

/** What is left of its colors: it burns down to an ember of its own rim. */
const fadedTo = ({ rim, body, heart }: Colors, glow: number): Colors => {
  const lit = Math.min(1, glow * 1.6)
  return {
    rim: blend(DUSK, rim, 0.35 + 0.65 * lit),
    body: blend(rim, body, lit),
    heart: blend(body, heart, lit),
  }
}

/** A drop with its thick end ahead. */
const drawSmall = (
  g: Graphics,
  at: PointData,
  way: number,
  size: number,
  { rim, body, heart }: Colors,
  /** How long its tail has got, from 0 to 1. */
  grown: number,
  much: number,
) => {
  const r = size * 0.5
  const tail = -r * (1 + TAIL * 1.6 * grown)
  const put = along(at, way)
  haze(g, at, r * 2.6, body, much)
  g.poly(put([tail * 1.5, 0, 0, -r * 0.9, 0, r * 0.9]))
    .fill({ color: body, alpha: 0.28 })
    .poly(
      put([
        r * 1.25,
        0,
        r * 0.55,
        -r * 0.8,
        -r * 0.5,
        -r * 0.72,
        tail,
        0,
        -r * 0.5,
        r * 0.72,
        r * 0.55,
        r * 0.8,
      ]),
    )
    .fill(body)
    .stroke({ color: INK, width: 3.5, join: "round" })
    .poly(put([-r * 0.5, -r * 0.6, tail * 0.92, 0, -r * 0.5, r * 0.6]))
    .fill(rim)
    .poly(put([r, 0, r * 0.2, -r * 0.42, -r * 0.6, 0, r * 0.2, r * 0.42]))
    .fill(heart)
}

const LEAVES = 6

/** How long the wake of a large one gets, as a part of how wide it is. */
const WAKE = 2.1
/** How far back each leaf of it lies, to which side, and how long it is. */
const WAKE_LEAVES = [
  [0.34, -0.3, 0.62],
  [0.5, 0.34, 0.54],
  [0.72, -0.12, 0.42],
  [0.94, 0.1, 0.28],
] as const

/** What a large one tears along behind it: a beam, and leaves that lag behind. */
const drawWake = (
  g: Graphics,
  at: PointData,
  way: number,
  size: number,
  { rim, body }: Colors,
  /** How long it has got, from 0 to 1. */
  grown: number,
  time: number,
) => {
  const long = size * WAKE * grown
  if (long < 8) return
  const put = along(at, way)
  for (const [wide, far, alpha] of [
    [0.46, 1, 0.2],
    [0.26, 0.78, 0.3],
  ]) {
    g.poly(
      put([0, -size * wide, -long * far, 0, 0, size * wide, size * 0.2, 0]),
    ).fill({ color: body, alpha })
  }
  WAKE_LEAVES.forEach(([back, aside, part], i) => {
    const x = -long * back - size * 0.3
    const y = (aside + Math.sin(time * 0.5 + i * 2) * 0.07) * size
    const half = size * part * 0.5
    g.poly(
      put([
        x + half,
        y,
        x,
        y - half * 0.42,
        x - half * 1.3,
        y,
        x,
        y + half * 0.42,
      ]),
    )
      .fill(i % 2 ? body : rim)
      .stroke({ color: INK, width: 3, join: "round" })
  })
}

/** A rose of glass that turns, around a pale heart. */
const drawLarge = (
  g: Graphics,
  at: PointData,
  size: number,
  { rim, body, heart }: Colors,
  time: number,
  much = 1,
) => {
  const r = size * 0.5
  haze(g, at, r * 2.3 * much, body)
  for (let i = 0; i < LEAVES; i += 1) {
    const put = along(at, time * 0.16 + (i / LEAVES) * Math.PI * 2)
    g.poly(
      put([
        r * 0.3,
        0,
        r * 0.72,
        -r * 0.42,
        r * 1.12,
        -r * 0.16,
        r * 1.2,
        r * 0.12,
        r * 0.72,
        r * 0.4,
      ]),
    )
      .fill(i % 2 ? rim : body)
      .stroke({ color: INK, width: Math.min(4, r * 0.14), join: "round" })
  }
  g.circle(at.x, at.y, r * 0.56)
    .fill(heart)
    .stroke({ color: INK, width: Math.min(4, r * 0.14) })
    .circle(at.x - r * 0.12, at.y - r * 0.14, r * 0.24)
    .fill("#ffffff")
}

/** What gathers before her while she holds the key, there where it will leave. */
const drawGathering = (
  g: Graphics,
  run: Run,
  hero: PointData,
  time: number,
) => {
  const { stats, rooms, at } = run
  if (stats.ownAttack !== "foxglove" || run.hero.move !== "swing") return
  if (run.hero.charge === 0 || run.hero.moveSteps > stats.windup) return
  const part = Math.min(1, run.hero.charge / gatherSteps(stats))
  const way = wayOfLight(run.hero, rooms[at].grid)
  const heart = heartOf({ ...run.hero, ...hero })
  const place = {
    x: heart.x + way.x * LIGHT_AHEAD,
    y: heart.y + way.y * LIGHT_AHEAD,
  }
  const isFull = part === 1
  // Fireflies come from all around, and closer as it grows.
  const flies = 7
  for (let i = 0; i < flies; i += 1) {
    const round = (time * 0.045 + i / flies) % 1
    const far = (isFull ? 52 : 118) * (1 - round * 0.8)
    const turn = i * 2.4 + round * 3.2
    const x = place.x + Math.cos(turn) * far
    const y = place.y + Math.sin(turn) * far
    const size = 3 + 3 * round
    g.poly([x - size, y, x, y - size, x + size, y, x, y + size])
      .fill({ color: PALE, alpha: Math.min(1, round * 3) })
      .stroke({ color: RIM, width: 1.5, alpha: Math.min(1, round * 3) })
  }
  const beat = isFull ? 1 + Math.sin(time * 0.5) * 0.09 : 1
  const size = (16 + 50 * part) * beat
  drawLarge(g, place, size, FRESH, time * (1 + part), isFull ? 1.35 : 1)
}

export const createLights = () => {
  const view = new Container()
  const g = new Graphics()
  view.addChild(g)
  return {
    view,
    draw(
      run: Run,
      bolts: readonly Bolt[],
      hero: PointData,
      time: number,
      alpha: number,
    ) {
      g.clear()
      for (const bolt of bolts) {
        const place = placeOf(bolt, alpha)
        const glow = glowOf(bolt)
        const colors = fadedTo(bolt.fed.length > 0 ? FED : FRESH, glow)
        // Never so small that it hits where it isn't.
        const size = bolt.size * (0.62 + 0.46 * glow)
        const way = Math.atan2(bolt.vy, bolt.vx)
        const gone = Math.hypot(bolt.x - hero.x, bolt.y - hero.y)
        if (bolt.isFull) {
          const wake = Math.min(1, gone / 260) * (0.3 + 0.7 * glow)
          drawWake(g, place, way, size, colors, wake, time)
          drawLarge(g, place, size, colors, time, 0.4 + 0.8 * glow)
          continue
        }
        // It gets out of the lantern first, and its tail is burnt last.
        const grown = Math.min(1, gone / 160) * (0.25 + 0.95 * glow)
        drawSmall(
          g,
          place,
          way,
          size * Math.min(1, 0.45 + bolt.left * 0.12),
          colors,
          grown,
          0.35 + glow,
        )
      }
      drawGathering(g, run, hero, time)
    },
  }
}
