import { Container } from "pixi.js"
import { airLeft, isOnAir } from "@/src/sim/heroes/knacks/tack/air"
import {
  isGalloping,
  type WarhorseKnack,
} from "@/src/sim/heroes/knacks/warhorse"
import type { Run } from "@/src/sim/state"
import { clamp01, placeOf } from "../../between"
import { strips } from "../../glass/cuts"
import type { Glass } from "../../glass/paintPart"
import { createPart } from "../../glass/part"
import { limb } from "../../glass/shapes"

/*
 * What is seen of the finds that only the war horse is offered: a pole that it turns
 * round, a fork at the end of its lance, and what its hooves tread on in the air.
 */

/** Of a carousel. It stands on 0, 0. */
const pole: Glass = [
  {
    points: limb([0, 6, 0, -206], [7, 7]),
    colors: ["#ffd45a", "#fff4d8"],
    cut: strips(0.8, 22),
    light: 1.35,
    outer: 4.5,
    inner: 2.4,
  },
  {
    points: [-15, -206, -11, -222, 0, -232, 11, -222, 15, -206, 0, -198],
    colors: ["#4a78e0"],
    light: 1.25,
    outer: 4.5,
  },
]

/** Both prongs of the fork. The tip of the lance is at 0, 0. */
const prongs: Glass = [-1, 1].map((side) => ({
  points: [
    -40,
    side * 3,
    -30,
    side * 20,
    -4,
    side * 21,
    12,
    side * 16,
    -4,
    side * 13,
    -22,
    side * 11,
    -28,
    side * 2,
  ],
  colors: ["#cfdcff"],
  light: 1.35,
  outer: 4,
}))

/** A pane of cloud, which bears one hoof. Its top is at 0. */
const cloud: Glass = [
  {
    points: [
      -44, 3, -28, -4, -10, 0, 10, -5, 30, 0, 45, 5, 32, 15, 12, 13, -6, 20,
      -28, 14,
    ],
    colors: ["#e8f8ff", "#c4e6ff", "#f8fdff"],
    cut: strips(0.5, 28),
    light: 1.3,
    outer: 4,
    inner: 2,
  },
]

const POLE_STEPS = 24
/** One is trodden on each time that it has got so far. */
const TREADS_EVERY = 58
const TREAD_STEPS = 34
const TREADS = 9
const LANCE_HIGH = 24

export const tackPictures = [pole, prongs, cloud]

export const createTack = () => {
  const turning = createPart(pole).view
  const fork = createPart(prongs).view
  const treads = Array.from({ length: TREADS }, () => {
    const { view } = createPart(cloud)
    view.visible = false
    return { view, x: 0, y: 0, age: TREAD_STEPS, size: 1 }
  })
  let next = 0
  let trodden = 0
  let sinceTurn = POLE_STEPS

  return {
    behind: new Container({
      children: [turning, ...treads.map(({ view }) => view)],
    }),
    before: new Container({ children: [fork] }),
    /** What happens is told also while all stands still. */
    hear({ events, hero }: Run) {
      for (const event of events) {
        if (event.type === "room")
          for (const one of treads) one.age = TREAD_STEPS
        if (event.type !== "knack" || event.what !== "carousel") continue
        sinceTurn = 0
        turning.position.set(hero.x, hero.y)
      }
    },
    move({ hero }: Run, state: WarhorseKnack) {
      sinceTurn += 1
      for (const one of treads) one.age += 1
      const isUp = isOnAir(state) && !hero.isGrounded
      if (!isUp || Math.abs(hero.x - trodden) < TREADS_EVERY) return
      trodden = hero.x
      const one = treads[next]
      next = (next + 1) % TREADS
      // They get smaller, until none is left to tread on.
      const size = 0.55 + 0.5 * airLeft(state)
      Object.assign(one, {
        x: hero.x + hero.facing * 18,
        y: hero.y,
        age: 0,
        size,
      })
    },
    draw(run: Run, state: WarhorseKnack, reach: number, alpha: number) {
      const { hero, finds } = run
      const old = sinceTurn + alpha
      turning.visible = old < POLE_STEPS
      // It shoots up out of the floor, and goes as it came.
      const up = clamp01(old / 4) * (1 - clamp01((old - 14) / 10) ** 2)
      turning.scale.set(1, up)
      const { x, y } = placeOf(hero, alpha)
      fork.visible =
        finds.has.includes("toastingFork") &&
        isGalloping(state) &&
        hero.move === "free"
      fork.position.set(x + hero.facing * reach, y - LANCE_HIGH)
      fork.scale.set(hero.facing * 1.3, 1.3)
      for (const one of treads) {
        const age = one.age + alpha
        one.view.visible = age < TREAD_STEPS
        const part = clamp01(age / TREAD_STEPS)
        // It gives a little under the hoof, and falls out of the air.
        const gives = 7 * Math.sin(clamp01(age / 9) * Math.PI)
        one.view.position.set(one.x, one.y + gives + 70 * part ** 3)
        one.view.scale.set(one.size * (1 - 0.45 * part ** 2))
        one.view.rotation = 0.5 * part ** 2
        one.view.alpha = 1 - part ** 3
      }
    },
  }
}
