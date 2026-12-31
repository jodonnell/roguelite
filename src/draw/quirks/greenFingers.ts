import { Container } from "pixi.js"
import { RIPE_STEPS } from "@/src/sim/quirks/greenFingers"
import type { Flower } from "@/src/sim/quirks/greenFingers"
import { disc } from "../foes/pieces"
import { ellipse } from "../glass/shapes"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import type { QuirkLook } from "./look"

const LEAF = ["#4fae5a", "#6cc46a"]

/** It stands at 0, 0. */
const flowerOf = (petals: readonly string[], heart: string): Glass => [
  {
    points: [-3, 0, -4, -26, 0, -52, 4, -52, 3, -26, 4, 0],
    colors: LEAF,
    outer: 3.5,
    light: 1,
  },
  {
    points: [2, -6, 12, -26, 27, -29, 22, -13],
    colors: LEAF,
    outer: 3.5,
    light: 1.1,
  },
  {
    points: [-2, -2, -14, -18, -27, -18, -20, -5],
    colors: LEAF,
    outer: 3.5,
    light: 1.1,
  },
  ...Array.from({ length: 6 }, (_, i) => {
    const turn = (i / 6) * Math.PI * 2
    return {
      points: ellipse(
        Math.cos(turn) * 13,
        -62 + Math.sin(turn) * 13,
        10,
        10,
        10,
      ),
      colors: [petals[i % petals.length]],
      outer: 3.5,
      light: 1.25,
    }
  }),
  disc(0, -62, 8, 8, heart, { light: 1.5, outer: 3 }),
]
const FLOWERS = [
  flowerOf(["#7ab8ff", "#9accff"], "#fff2b8"),
  flowerOf(["#fff8ea", "#efe6ff"], "#ffcf4a"),
  flowerOf(["#ffd45a", "#ffe48a"], "#ff9a3a"),
  flowerOf(["#c9a0ff", "#b485f5"], "#fff2b8"),
]
const tuft: Glass = [
  {
    points: [-9, 0, -14, -13, -5, -6, -2, -19, 3, -7, 11, -15, 9, 0],
    colors: LEAF,
    isSharp: true,
    outer: 3,
    light: 1.15,
  },
  disc(-1, -20, 4, 4, "#fff2b8", { outer: 2.5, light: 1.4 }),
]
const MOST_TUFTS = 14
const TUFT_LIFE = 300
/** So far it runs from one tuft to the next. */
const APART = 78

type Tuft = { view: Container; age: number }

/** Up too far, and back again. */
const grow = (part: number) =>
  part >= 1 ? 1 : 1 + 2.4 * (part - 1) ** 3 + 1.4 * (part - 1) ** 2

export const greenFingers: QuirkLook = ({ shout, burst, glow }) => {
  preloadGlass([tuft, ...FLOWERS])
  const behind = new Container()
  const views = new Map<Flower, Container>()
  let tufts: Tuft[] = []
  let lastX = 0

  const plantTuft = (x: number, y: number) => {
    const { view } = createPart(tuft)
    view.position.set(x, y + 2)
    view.scale.set(0)
    behind.addChildAt(view, 0)
    tufts.push({ view, age: 0 })
    if (tufts.length > MOST_TUFTS) tufts.shift()?.view.destroy()
  }

  return {
    behind,
    step({ hero, events, freeze }) {
      for (const event of events) {
        if (event.type === "room") {
          for (const { view } of tufts) view.destroy()
          tufts = []
        }
        if (event.type === "sprout") {
          burst(event, { count: 8, colors: LEAF, vy: -5, speed: 5, size: 8 })
        }
        if (event.type === "picked") {
          const top = { x: event.x, y: event.y - 44 }
          glow(top, 110, "#a5f08a")
          burst(top, {
            count: 14,
            colors: ["#fff8ea", "#c9a0ff", "#9accff", "#a5f08a"],
            vy: -3,
            speed: 6,
            size: 10,
            gravity: 0.06,
            life: 50,
          })
          shout(
            `+${event.value}`,
            { x: event.x, y: event.y - 90 },
            { color: "#a5f08a" },
          )
        }
      }
      if (freeze > 0) return
      if (hero.isGrounded && Math.abs(hero.x - lastX) > APART) {
        lastX = hero.x
        plantTuft(hero.x, hero.y)
      }
      for (const one of tufts) one.age += 1
      tufts = tufts.filter(({ view, age }) => {
        if (age < TUFT_LIFE) return true
        view.destroy()
        return false
      })
    },
    draw({ odd, at }, alpha, _, time) {
      const here = (odd.flowers ?? []).filter(({ room }) => room === at)
      for (const [flower, view] of views) {
        if (here.includes(flower)) continue
        view.destroy()
        views.delete(flower)
      }
      for (const flower of here) {
        const { x, y, age } = flower
        let view = views.get(flower)
        if (!view) {
          view = createPart(
            FLOWERS[Math.abs(Math.round(x * 7 + y)) % FLOWERS.length],
          ).view
          behind.addChild(view)
          views.set(flower, view)
        }
        const big = grow((age + alpha) / RIPE_STEPS)
        const isRipe = age >= RIPE_STEPS
        view.position.set(x, y + 1)
        view.scale.set(
          big * 0.95 + (isRipe ? Math.sin(time * 0.07 + x) * 0.03 : 0),
        )
        view.rotation = Math.sin(time * 0.035 + x) * 0.07
      }
      for (const { view, age } of tufts) {
        view.scale.set(
          0.9 *
            grow(Math.min(1, age / 16)) *
            Math.min(1, (TUFT_LIFE - age) / 40),
        )
      }
    },
  }
}
