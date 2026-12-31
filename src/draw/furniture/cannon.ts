import { Container } from "pixi.js"
import { CANNON, FUSE_STEPS, SHOT, wayOf } from "@/src/sim/furniture/cannon"
import { mix } from "../between"
import { fan, shards, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, limb } from "../glass/shapes"
import { oval, slices } from "../things/shapes"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const BRONZE = ["#b88a4a", "#a87c40", "#c49858"]
const WOOD = ["#6e4c3c", "#7a5644", "#624234"]
const { half: W, high: H } = CANNON

/** It looks to the right. Its foot is at 0. */
const barrel: Glass = [
  {
    points: [
      -W + 2,
      -H + 12,
      -W - 14,
      -H + 34,
      -W - 8,
      -H + 66,
      -W + 14,
      -H + 80,
      W - 8,
      -H + 66,
      W + 28,
      -H + 70,
      W + 30,
      -H - 8,
      W + 8,
      -H - 6,
      W - 8,
      -H + 9,
    ],
    colors: BRONZE,
    light: 0.7,
    outer: 8,
    cut: strips(Math.PI / 2, 46),
  },
  ...[-58, 26].map((x): Shape => ({
    points: box(x, -H + 7, 16, 68),
    colors: ["#dcae58"],
    isSharp: true,
    light: 0.76,
    outer: 5,
    cut: (_, y) => (y < -H + 40 ? 0 : 1),
  })),
  {
    points: oval(W + 30, -H + 31, 10, 32, 16),
    colors: ["#241f3a"],
    light: 0.24,
    outer: 5,
  },
  // Its knob, and a face that was cast on it: it has just had enough
  {
    points: oval(-W - 22, -H + 46, 13),
    colors: BRONZE,
    light: 0.74,
    outer: 5,
  },
  ...[-20, 2].map((x): Shape => ({
    points: limb([x - 7, -H + 31, x, -H + 36, x + 7, -H + 31], [3]),
    colors: ["#4a3420"],
    isSharp: true,
    light: 0.3,
    outer: 0,
  })),
  {
    points: limb([-24, -H + 56, -9, -H + 49, 6, -H + 56], [3.4]),
    colors: ["#4a3420"],
    isSharp: true,
    light: 0.3,
    outer: 0,
  },
  lip(-W, W, -H + 1),
]
const cart: Glass = [
  {
    points: [-W + 6, -14, -W + 18, -58, 34, -58, W - 4, -30, W - 4, -14],
    colors: WOOD,
    light: 0.52,
    outer: 7,
    cut: strips(0, 48),
  },
]
const wheel: Glass = [
  {
    points: oval(0, 0, 33, 33, 18),
    colors: WOOD,
    light: 0.58,
    outer: 7,
    cut: slices(8),
  },
  {
    points: oval(0, 0, 11),
    colors: ["#dcae58"],
    light: 0.76,
    outer: 4,
  },
]
const fuse: Glass = [
  {
    points: limb([0, 0, -8, -20, 4, -36], [4]),
    colors: ["#d8ccb0"],
    light: 0.7,
    outer: 3.4,
  },
]
const spark: Glass = [
  {
    points: [
      0, -22, 6, -7, 21, -5, 9, 4, 14, 18, 0, 9, -14, 18, -9, 4, -21, -5, -6,
      -7,
    ],
    colors: ["#ffe28a", "#ffcf4a"],
    light: 1,
    outer: 4,
    cut: fan(0, 0, 10),
  },
]
/** A pudding, with what somebody poured over it, and a cherry that isn't red. */
const pudding: Glass = [
  {
    points: oval(0, 4, SHOT, SHOT - 5, 20),
    colors: ["#8a5a48", "#7c4e3e", "#966654"],
    light: 0.62,
    outer: 7,
    cut: shards(30, 5),
  },
  {
    points: [
      -SHOT + 3,
      -6,
      -SHOT + 13,
      -SHOT + 14,
      -14,
      -SHOT + 3,
      14,
      -SHOT + 3,
      SHOT - 13,
      -SHOT + 14,
      SHOT - 3,
      -6,
      26,
      7,
      15,
      -4,
      3,
      12,
      -10,
      -4,
      -24,
      9,
    ],
    colors: ["#f4e8c0", "#e8dab0"],
    light: 0.9,
    outer: 5,
    cut: strips(0, 22),
  },
]
const cherry: Glass = [
  {
    points: oval(0, 0, 9),
    colors: ["#8a70d0"],
    light: 0.84,
    outer: 4,
  },
]
const crumb: Glass = [
  {
    points: [-11, 6, -7, -9, 6, -10, 12, 3, 2, 11],
    colors: ["#966654", "#f4e8c0"],
    light: 0.7,
    outer: 4,
    cut: (x) => (x < 0 ? 0 : 1),
  },
]
const puff: Glass = [
  {
    points: oval(0, 0, 30, 28, 12),
    colors: ["#8c88a8", "#9a96b4"],
    light: 0.56,
    outer: 6,
    cut: slices(5),
  },
]

type Bit = { x: number; y: number; vx: number; vy: number; age: number }

export const cannon: FurnitureLook = dimmed({
  glasses: [barrel, cart, wheel, fuse, spark, pudding, cherry, crumb, puff],
  create(piece, run) {
    const way = wayOf(piece, run)
    const gun = createPart(barrel).view
    const wheels = [-38, 40].map((x) => {
      const part = createPart(wheel).view
      part.position.set(x, -33)
      return part
    })
    const wick = createPart(fuse).view
    wick.position.set(-W + 22, -H + 8)
    const glow = createPart(spark).view
    const body = new Container({
      children: [wick, gun, createPart(cart).view, ...wheels, glow],
    })
    body.position.set(piece.homeX, piece.homeY)
    body.scale.x = way
    const top = createPart(cherry).view
    top.y = -SHOT - 3
    const shot = new Container({ children: [createPart(pudding).view, top] })
    const many = (glass: Glass, count: number) =>
      Array.from({ length: count }, () => {
        const part = createPart(glass).view
        part.visible = false
        return { part, bit: { x: 0, y: 0, vx: 0, vy: 0, age: 1e3 } as Bit }
      })
    const smoke = many(puff, 6)
    const crumbs = many(crumb, 12)
    const view = new Container({
      children: [
        ...smoke.map(({ part }) => part),
        body,
        shot,
        ...crumbs.map(({ part }) => part),
      ],
    })
    let kick = 0
    let roll = 0
    return {
      view,
      trembling: [body],
      told({ what, x, y }) {
        if (what === "fires" || what === "carries") {
          kick = 1
          smoke.forEach(({ bit }, i) => {
            const vy = (i - 2.5) * 1.1
            Object.assign(bit, {
              x,
              y,
              vx: way * (7 - (i % 3) * 2),
              vy,
              age: 0,
            })
          })
        }
        if (what !== "lands") return
        crumbs.forEach(({ bit }, i) => {
          const lean = (i - 5.5) / 5.5
          const vy = -6 - ((i * 5) % 7)
          Object.assign(bit, { x, y, vx: lean * 9, vy, age: 0 })
        })
      },
      step() {
        kick *= 0.9
        roll += way * 0.07
        for (const { bit } of smoke) {
          bit.age += 1
          bit.x += bit.vx
          bit.y += bit.vy - 0.6
          bit.vx *= 0.9
          bit.vy *= 0.92
        }
        for (const { bit } of crumbs) {
          bit.age += 1
          bit.x += bit.vx
          bit.y += bit.vy
          bit.vy += 0.7
        }
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const { state, steps } = piece
        const burns = state === "burns"
        const left = burns ? 1 - Math.min(1, (steps + alpha) / FUSE_STEPS) : 1
        const isLoading = state !== "" && !burns
        wick.visible = !isLoading
        wick.scale.y = 0.2 + left * 0.8
        glow.visible = burns
        glow.position.set(-W + 26, -H + 8 - 36 * wick.scale.y)
        glow.rotation = time * 0.5
        glow.scale.set(0.8 + Math.sin(time * 1.9) * 0.25)
        // It swells before it goes off, and jumps back when it does.
        const swell = burns ? (1 - left) ** 2 : 0
        const shake = Math.sin(time * 2.4) * swell * 3
        gun.scale.set(1 - swell * 0.06, 1 + swell * 0.07)
        gun.position.set(shake - kick * 26, 0)
        gun.rotation = -kick * 0.12
        body.x = piece.homeX - way * kick * 20
        for (const part of wheels) part.rotation = -kick * 0.6
        const isFlying = state === "lobs" || state === "carries"
        shot.visible = isFlying
        shot.position.set(
          mix(piece.wasX, piece.x, alpha),
          mix(piece.wasY, piece.y, alpha),
        )
        // With somebody on it, it takes care to stay upright.
        shot.rotation = state === "carries" ? Math.sin(time / 6) * 0.08 : roll
        for (const { part, bit } of smoke) {
          part.visible = bit.age < 44
          part.position.set(bit.x, bit.y)
          part.scale.set(0.5 + bit.age / 34)
          part.alpha = Math.max(0, 1 - bit.age / 44)
        }
        for (const { part, bit } of crumbs) {
          part.visible = bit.age < 40
          part.position.set(bit.x, bit.y)
          part.rotation = bit.age * 0.2
          part.alpha = Math.min(1, (40 - bit.age) / 12)
        }
      },
    }
  },
})
