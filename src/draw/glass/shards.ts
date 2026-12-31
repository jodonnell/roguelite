import { Graphics, type PointData } from "pixi.js"
import { cellAt, CELL, type Grid } from "@/src/sim/grid"
import { INK } from "../look"

type Throw = Readonly<{
  count: number
  colors: readonly string[]
  /** Which way most of them go, and how fast they fly apart. */
  vx?: number
  vy?: number
  speed?: number
  size?: number
  /** Dust hangs in the air, and what is heavy falls. */
  gravity?: number
  /** For about how many steps it lasts. */
  life?: number
  /** It has flown for so many steps already, to be seen while all stands still. */
  headStart?: number
}>

export type Shards = Readonly<{
  view: Graphics
  /** Glass bursts here. */
  burst: (from: PointData, how: Throw) => void
  /** A star of light where a blow lands. */
  star: (at: PointData, size: number) => void
  step: (grid: Grid) => void
  draw: (alpha: number) => void
  clear: () => void
}>

type Shard = {
  x: number
  y: number
  vx: number
  vy: number
  /** Its corners, as far from its middle as it is long. */
  corners: readonly number[]
  color: string
  gravity: number
  /** How thick the lead around it is. */
  lead: number
  angle: number
  spin: number
  /** It tumbles, and glints whenever it is flat to the eye. */
  tumble: number
  age: number
  life: number
}
type Star = PointData & {
  size: number
  angle: number
  age: number
}

const GRAVITY = 0.62
const STAR_LIFE = 8

const chance = (from: number, to: number) => from + Math.random() * (to - from)

/** Splinters: three or four corners, long and thin. */
const cutCorners = (size: number) => {
  const long = chance(0.7, 1.5) * size
  const wide = chance(0.5, 0.8) * size
  const corners = [-long, chance(-wide, 0), chance(-0.2, 0.5) * long, -wide]
  corners.push(long, chance(-0.3, 0.3) * wide)
  if (Math.random() < 0.5) corners.push(chance(-0.4, 0.3) * long, wide)
  return corners
}

/** Splinters of colored glass, and the stars where they come from. */
export const createShards = (): Shards => {
  const view = new Graphics()
  let shards: Shard[] = []
  let stars: Star[] = []

  const drawStar = ({ x, y, size, angle, age }: Star, alpha: number) => {
    const left = 1 - ((age + alpha) / STAR_LIFE) ** 2
    if (left <= 0) return
    const points: number[] = []
    for (let i = 0; i < 16; i += 1) {
      const isLong = i % 4 === 0
      const reach = i % 2 ? 0.24 : isLong ? 1 : 0.6
      const way = angle + (i / 16) * Math.PI * 2
      const far = size * reach * (i % 2 ? left : 0.6 + 0.4 * left)
      points.push(x + Math.cos(way) * far, y + Math.sin(way) * far)
    }
    view
      .poly(points)
      .fill("#ffffff")
      .stroke({ color: INK, width: 4 * left + 1, join: "bevel" })
  }

  return {
    view,
    burst(
      { x, y },
      {
        count,
        colors,
        vx = 0,
        vy = 0,
        speed = 9,
        size = 15,
        gravity = GRAVITY,
        life = 33,
        headStart = 0,
      },
    ) {
      for (let i = 0; i < count; i += 1) {
        const way = Math.random() * Math.PI * 2
        const fast = chance(0.2, 1) * speed
        const across = vx * chance(0.3, 1.3) + Math.cos(way) * fast
        const down = vy * chance(0.3, 1.3) + Math.sin(way) * fast
        shards.push({
          x: x + across * headStart,
          y: y + down * headStart,
          vx: across,
          vy: down,
          corners: cutCorners(size * chance(0.6, 1.2)),
          color: colors[i % colors.length],
          gravity,
          lead: Math.min(1.6, size * 0.14),
          angle: way,
          spin: chance(-0.35, 0.35),
          tumble: chance(0.15, 0.4),
          age: 0,
          life: chance(0.6, 1.4) * life,
        })
      }
    },
    star({ x, y }, size) {
      stars.push({ x, y, size, angle: chance(-0.4, 0.4), age: 0 })
    },
    step(grid) {
      for (const shard of shards) {
        shard.age += 1
        shard.vx *= 0.97
        shard.vy = shard.vy * 0.985 + shard.gravity
        shard.angle += shard.spin
        const below = cellAt(
          grid,
          Math.floor(shard.x / CELL),
          Math.floor((shard.y + shard.vy) / CELL),
        )
        if (below === "solid" && shard.vy > 0) {
          shard.vy *= -0.42
          shard.vx *= 0.6
          shard.spin *= -0.6
        }
        shard.x += shard.vx
        shard.y += shard.vy
      }
      shards = shards.filter(({ age, life }) => age < life)
      for (const star of stars) star.age += 1
      stars = stars.filter(({ age }) => age < STAR_LIFE)
    },
    draw(alpha) {
      view.clear()
      for (const shard of shards) {
        const { corners, color, lead, angle, spin, tumble, age, life } = shard
        const turned = Math.cos(tumble * (age + alpha))
        const size = Math.min(1, ((life - age) / life) * 2.2)
        const x = shard.x + shard.vx * alpha
        const y = shard.y + shard.vy * alpha
        const cos = Math.cos(angle + spin * alpha) * size
        const sin = Math.sin(angle + spin * alpha) * size
        const points: number[] = []
        for (let i = 0; i < corners.length; i += 2) {
          const down = corners[i + 1] * (0.55 + 0.45 * Math.abs(turned))
          points.push(
            x + corners[i] * cos - down * sin,
            y + corners[i] * sin + down * cos,
          )
        }
        view
          .poly(points)
          .fill(turned > 0.93 ? "#ffffff" : color)
          .stroke({ color: INK, width: lead, join: "bevel" })
      }
      for (const star of stars) drawStar(star, alpha)
    },
    clear() {
      shards = []
      stars = []
    },
  }
}
