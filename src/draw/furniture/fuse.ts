import { Container } from "pixi.js"
import {
  alongFuse,
  FOUNTAINS,
  riseOf,
  ROCKET,
  SPRAY,
  spraysOf,
  WAY,
} from "@/src/sim/furniture/fuse"
import { CELL } from "@/src/sim/grid"
import { mix } from "../between"
import { fan, strips } from "../glass/cuts"
import type { Light } from "../glass/filter"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, limb } from "../glass/shapes"
import { oval, slices } from "../things/shapes"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const PAPER = ["#e8dcb8", "#dccfa8"]
const GOLD = ["#ffcf4a", "#f0b838"]
const VIOLET = ["#7a68c0", "#8876ce", "#6c5ab0"]
const TEAL = ["#4f9a9c", "#5caaaa"]
const { half: W, high: H } = ROCKET
const [BODY, NOSE] = [64, 150]

/** A bride and a groom are on it, and the date. Its foot is at 0. */
const rocket: Glass = [
  {
    points: box(-7, -40, 14, 46),
    colors: ["#8a6448"],
    isSharp: true,
    light: 0.54,
    outer: 5,
  },
  ...[-1, 1].map((side): Shape => ({
    points: [
      side * 40,
      -106,
      side * 104,
      -44,
      side * 104,
      -8,
      side * 72,
      -26,
      side * 40,
      -30,
    ],
    colors: TEAL,
    light: 0.62,
    outer: 6.5,
    cut: (x) => Math.floor(Math.abs(x) / 32),
  })),
  // The cap: it stands up behind whoever rides
  {
    points: [
      -BODY + 6,
      -H + 6,
      -44,
      -H - 62,
      0,
      -H - NOSE,
      44,
      -H - 62,
      BODY - 6,
      -H + 6,
    ],
    colors: VIOLET,
    light: 0.66,
    outer: 7.5,
    cut: (x, y) => Math.floor((y + x * 0.5 + 900) / 40),
  },
  {
    points: oval(0, -H - NOSE - 4, 12),
    colors: GOLD,
    light: 0.9,
    outer: 5,
  },
  {
    points: [
      -BODY,
      -34,
      -BODY,
      -H + 26,
      BODY,
      -H + 26,
      BODY,
      -34,
      BODY - 16,
      -22,
      -BODY + 16,
      -22,
    ],
    colors: PAPER,
    light: 0.7,
    outer: 7.5,
    cut: (_, y) => Math.floor((y + 400) / 54),
  },
  // A heart, with a crack in it that somebody drew later
  {
    points: [
      0, -108, -40, -152, -42, -178, -24, -194, 0, -178, 24, -194, 42, -178, 40,
      -152,
    ],
    colors: ["#d88ac0", "#c87ab0"],
    light: 0.76,
    outer: 6,
    cut: (x, y) => (x + Math.sin(y / 9) * 8 < 0 ? 0 : 1),
  },
  {
    points: limb([0, -180, -10, -164, 8, -150, -6, -134, 2, -112], [3]),
    colors: ["#2a2440"],
    isSharp: true,
    light: 0.3,
    outer: 0,
  },
  {
    points: box(-BODY - 5, -70, BODY * 2 + 10, 17),
    colors: GOLD,
    isSharp: true,
    light: 0.74,
    outer: 5,
    cut: strips(0, 32),
  },
  // Its shoulders: a hoop to stand on
  {
    points: [
      -W + 2,
      -H + 12,
      W - 2,
      -H + 12,
      W - 18,
      -H + 30,
      -W + 18,
      -H + 30,
    ],
    colors: VIOLET,
    isSharp: true,
    light: 0.62,
    outer: 6,
    cut: strips(0, 40),
  },
  lip(-W, W, -H + 1),
]
const flame: Glass = [
  {
    points: [-28, 0, -34, 34, -14, 78, 0, 118, 14, 78, 34, 34, 28, 0],
    colors: ["#ffb84a", "#ffcf4a"],
    light: 0.94,
    outer: 5,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  {
    points: [-13, 0, -14, 26, 0, 62, 14, 26, 13, 0],
    colors: ["#fff4c4"],
    light: 1,
    outer: 0,
  },
]
/** A paper dragon with a flint for a tongue: the wedding was to be a grand one. */
const flint: Glass = [
  {
    points: [
      -44, 0, -40, -58, -14, -96, 26, -92, 50, -66, 26, -58, 48, -34, 40, 0,
    ],
    colors: TEAL,
    light: 0.64,
    outer: 7,
    cut: fan(-60, 10, 9),
  },
  {
    points: [-14, -94, -34, -112, -26, -82],
    colors: GOLD,
    light: 0.72,
    outer: 5,
  },
  {
    points: oval(6, -74, 10, 11),
    colors: PAPER,
    light: 0.9,
    outer: 4.5,
  },
  { points: oval(9, -73, 4), colors: ["#241f3a"], light: 0.2, outer: 0 },
  {
    points: [18, -52, 52, -60, 56, -46, 24, -40],
    colors: ["#8c88a8"],
    light: 0.66,
    outer: 5,
    cut: (x) => (x < 38 ? 0 : 1),
  },
]
const GLOW = [1, 0.78, 0.4] as const
const LINK = 24
const cord = (isBurnt: boolean): Glass => [
  {
    points: box(-1, isBurnt ? -3 : -6, LINK + 2, isBurnt ? 6 : 12),
    colors: isBurnt ? ["#3a3450"] : ["#e8dcb8", "#b09ad0"],
    isSharp: true,
    light: isBurnt ? 0.3 : 0.7,
    outer: isBurnt ? 2 : 4,
    cut: isBurnt ? undefined : (x, y) => Math.floor((x + y + 60) / 9) % 2,
  },
]
const [whole, burnt] = [cord(false), cord(true)]
const spark: Glass = [
  {
    points: [
      0, -30, 7, -9, 28, -8, 12, 5, 19, 24, 0, 12, -19, 24, -12, 5, -28, -8, -7,
      -9,
    ],
    colors: ["#ffe28a", "#ffcf4a"],
    light: 1,
    outer: 4,
    cut: fan(0, 0, 10),
  },
]
const pot: Glass = [
  {
    points: [-30, 0, -34, -44, -24, -58, 24, -58, 34, -44, 30, 0],
    colors: VIOLET,
    light: 0.58,
    outer: 7,
    cut: strips(0.5, 22),
  },
  {
    points: box(-27, -64, 54, 12),
    colors: GOLD,
    isSharp: true,
    light: 0.7,
    outer: 5,
    cut: strips(0, 18),
  },
]
const star = (colors: readonly string[]): Glass => [
  {
    points: [0, -13, 4, -4, 13, 0, 4, 4, 0, 13, -4, 4, -13, 0, -4, -4],
    colors,
    light: 1,
    outer: 0,
    inner: 0,
  },
]
const stars = [star(["#ffdf80"]), star(["#c8b0ff"]), star(["#a0ecd8"])]
const wheel: Glass = [
  ...[0, 1, 2, 3].map((i): Shape => {
    const way = (i / 4) * Math.PI * 2
    const at = (far: number, turn: number) => [
      Math.cos(way + turn) * far,
      Math.sin(way + turn) * far,
    ]
    return {
      points: [
        ...at(8, -0.6),
        ...at(52, -0.24),
        ...at(70, 0.14),
        ...at(48, 0.24),
        ...at(12, 0.7),
      ],
      colors: [VIOLET[0], PAPER[0], TEAL[0], PAPER[1]].slice(i, i + 1),
      light: 0.62,
      outer: 5.5,
    }
  }),
  {
    points: oval(0, 0, 13),
    colors: GOLD,
    light: 0.8,
    outer: 5,
    cut: slices(4),
  },
]

/** Pinwheels on the wall, that go round once the spark has gone by. */
const WHEELS = [
  { x: 520, y: -390 },
  { x: 1330, y: -470 },
  { x: 1990, y: -350 },
]

type Fly = {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
}

export const fuse: FurnitureLook = dimmed({
  glasses: [rocket, flame, flint, whole, burnt, spark, pot, ...stars, wheel],
  create(piece) {
    const { homeX, homeY } = piece
    const view = new Container()
    view.position.set(homeX, homeY)
    const long = WAY.slice(1).reduce(
      (sum, { x, y }, i) => sum + Math.hypot(x - WAY[i].x, y - WAY[i].y),
      0,
    )
    const links = Array.from({ length: Math.floor(long / LINK) }, (_, i) => {
      const from = alongFuse(i * LINK)
      const to = alongFuse((i + 1) * LINK)
      return [whole, burnt].map((glass) => {
        const part = createPart(glass).view
        part.position.set(from.x, from.y)
        part.rotation = Math.atan2(to.y - from.y, to.x - from.x)
        return part
      })
    })
    const wheels = WHEELS.map(({ x, y }) => {
      const part = createPart(wheel).view
      part.position.set(x, y)
      return { part, x, turn: 0, speed: 0 }
    })
    const pots = FOUNTAINS.map((x) => {
      const part = createPart(pot).view
      part.x = x
      return part
    })
    const fire = createPart(flame).view
    fire.y = -20
    const carrier = new Container({ children: [fire, createPart(rocket).view] })
    const dragon = createPart(flint).view
    const glow = createPart(spark).view
    const flies = Array.from({ length: 150 }, (_, i) => {
      const part = createPart(stars[i % 3]).view
      part.visible = false
      const fly: Fly = { x: 0, y: 0, vx: 0, vy: 0, age: 1, life: 0 }
      return { part, fly }
    })
    view.addChild(
      ...wheels.map(({ part }) => part),
      carrier,
      ...links.flat(),
      ...pots,
      dragon,
      ...flies.map(({ part }) => part),
      glow,
    )
    let next = 0
    let snap = 0
    let hue = 0
    const throwOne = (fly: Omit<Fly, "age">) => {
      Object.assign(flies[next].fly, { ...fly, age: 0 })
      next = (next + 1) % flies.length
    }
    return {
      view,
      trembling: [dragon],
      told({ what, x, y }) {
        if (what === "lights") snap = 1
        if (what !== "bursts") return
        for (let i = 0; i < flies.length; i += 1) {
          const way = (i / 50) * Math.PI * 2 + (i % 3) * 0.04
          const fast = 8 + (i % 3) * 7
          throwOne({
            x: x - homeX,
            y: y - homeY,
            vx: Math.cos(way) * fast,
            vy: Math.sin(way) * fast,
            life: 70 + (i % 5) * 7,
          })
        }
      },
      step() {
        hue += 1
        snap *= 0.85
        for (const one of wheels) {
          const isLit = piece.state === "burns" && piece.x - homeX > one.x
          one.speed += ((isLit ? 0.26 : 0.004) - one.speed) * 0.03
          one.turn += one.speed
        }
        for (const [i, steps] of spraysOf(piece).entries()) {
          if (steps < 0 || steps > SPRAY.steps - 12) continue
          for (const side of [-1, 1]) {
            const lean = ((hue * 7) % 11) / 11
            throwOne({
              x: FOUNTAINS[i],
              y: -60,
              vx: side * lean * 3,
              vy: -14 - ((hue * 3 + side) % 5),
              life: 42,
            })
          }
        }
        if (piece.state === "rises" || piece.state === "hangs") {
          throwOne({
            x: ROCKET.x + ((hue * 13) % 40) - 20,
            y: -riseOf(piece) + 40,
            vx: ((hue * 5) % 7) - 3,
            vy: 5,
            life: 26,
          })
        }
        for (const { fly } of flies) {
          fly.age += 1
          fly.x += fly.vx
          fly.y += fly.vy
          fly.vx *= 0.97
          fly.vy = fly.vy * 0.97 + 0.34
          if (fly.y > 0 && fly.vy > 0) {
            fly.y = 0
            fly.vy *= -0.4
          }
        }
      },
      draw(run, alpha) {
        const time = run.step + alpha
        const { state, steps } = piece
        const far = state === "" || state === "lights" ? 0 : piece.turn
        links.forEach(([fresh, spent], i) => {
          const isBurnt = i * LINK < far
          fresh.visible = !isBurnt
          spent.visible = isBurnt
        })
        dragon.rotation = snap * 0.16
        dragon.scale.set(1 + snap * 0.08, 1 - snap * 0.1)
        glow.visible = state === "lights" || state === "burns"
        glow.position.set(
          mix(piece.wasX, piece.x, alpha) - homeX,
          mix(piece.wasY, piece.y, alpha) - homeY,
        )
        if (state === "lights") glow.position.set(48, -44)
        glow.rotation = time * 0.45
        glow.scale.set(1.5 + Math.sin(time * 1.7) * 0.4)
        const isUp = state === "rises" || state === "hangs"
        const shake = isUp ? Math.sin(time * 2.6) * 2.4 : 0
        // The next one is put there while nobody looks.
        carrier.visible = state !== "gone" || steps > 200
        carrier.alpha = state === "gone" ? Math.min(1, (steps - 200) / 50) : 1
        carrier.position.set(ROCKET.x + shake, -riseOf(piece))
        fire.visible = isUp
        const weak = state === "hangs" ? 0.55 + Math.sin(time * 0.9) * 0.3 : 1
        fire.scale.set(1.5 + Math.sin(time * 1.3) * 0.16, weak * 1.4)
        for (const { part, turn } of wheels) part.rotation = turn
        for (const { part, fly } of flies) {
          part.visible = fly.age < fly.life
          part.position.set(fly.x + fly.vx * alpha, fly.y + fly.vy * alpha)
          part.rotation = fly.age * 0.2
          part.scale.set(Math.max(0.2, 2.3 * (1 - fly.age / (fly.life + 1))))
        }
      },
      lights() {
        const shining: Light[] = []
        if (glow.visible) {
          const x = homeX + glow.x
          const y = homeY + glow.y - 10
          shining.push({ x, y, reach: 260, strength: 0.6, color: GLOW })
        }
        spraysOf(piece).forEach((steps, i) => {
          if (steps < 0) return
          const strength = 0.75 * Math.sin((steps / SPRAY.steps) * Math.PI)
          const x = homeX + FOUNTAINS[i]
          const y = homeY - SPRAY.high / 2
          shining.push({ x, y, reach: 420, strength, color: GLOW })
        })
        if (fire.visible) {
          const x = homeX + ROCKET.x
          const y = homeY - riseOf(piece)
          shining.push({ x, y, reach: 460, strength: 0.8, color: GLOW })
        }
        if (piece.state === "gone" && piece.steps < 60) {
          const strength = 1 - piece.steps / 60
          const x = homeX + ROCKET.x
          const y = homeY - 11 * CELL
          shining.push({ x, y, reach: 1100, strength, color: GLOW })
        }
        return shining
      },
    }
  },
})
