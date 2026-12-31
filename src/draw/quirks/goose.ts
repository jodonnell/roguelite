import { Container } from "pixi.js"
import { placeOf } from "../between"
import { disc } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { createSquash } from "../squash"
import type { QuirkLook } from "./look"

const FEATHERS = ["#fff8ea", "#f0ead8", "#e4e2ee"]
const BEAK = "#ff9a2e"

/** It looks to the right, with its feet at 0, 0. */
const body: Glass = [
  {
    points: [
      -54, -52, -38, -44, -20, -52, 6, -52, 27, -42, 30, -26, 18, -12, -8, -9,
      -32, -16, -43, -32,
    ],
    colors: FEATHERS,
    light: 1.1,
    outer: 5,
    cut: (x, y) => (x < -26 ? 0 : x < 4 ? 1 : 2) + (y < -30 ? 0 : 3),
  },
]
const wing: Glass = [
  {
    points: [
      14, -4, 4, -13, -14, -11, -38, 2, -26, 4, -33, 12, -16, 10, -18, 17, 4,
      12,
    ],
    colors: ["#dcdcec", "#c9cce4"],
    light: 1.05,
    outer: 4,
    cut: (x) => (x < -14 ? 0 : 1),
  },
]
const neckAnd = (isOpen: boolean): Glass => [
  {
    points: [
      -10, 6, -7, -18, -3, -36, 2, -50, 16, -55, 25, -45, 20, -34, 11, -30, 10,
      -12, 13, 6, 0, 10,
    ],
    colors: FEATHERS,
    light: 1.15,
    outer: 5,
    cut: (_, y) => (y < -30 ? 0 : y < -10 ? 1 : 2),
  },
  {
    points: isOpen
      ? [22, -50, 47, -54, 32, -44, 43, -32, 21, -37]
      : [22, -49, 45, -41, 40, -36, 21, -37],
    colors: [BEAK],
    isSharp: true,
    light: 1.3,
    outer: 4,
  },
  disc(13, -46, 3.6, 4.2, "#1a1030", { light: 0.3, outer: 1 }),
]
const shut = neckAnd(false)
const open = neckAnd(true)
const foot: Glass = [
  {
    points: [-3, -14, 3, -14, 4, -4, 17, 1, -5, 1],
    colors: [BEAK],
    isSharp: true,
    light: 1.2,
    outer: 3.5,
  },
]
const feather: readonly string[] = ["#ffffff", "#f0ead8"]

const BITE_STEPS = 16
const SAYS = ["honk!", "HONK.", "honk honk!", "hssss!"]

export const goose: QuirkLook = ({ shout, burst, glow }) => {
  const feet = [createPart(foot).view, createPart(foot).view]
  const trunk = createPart(body).view
  const flapping = createPart(wing).view
  const heads = { shut: createPart(shut).view, open: createPart(open).view }
  const neck = new Container({ children: [heads.shut, heads.open] })
  const upper = new Container({ children: [neck, trunk, flapping] })
  const view = new Container({ children: [feet[0], upper, feet[1]] })
  const squash = createSquash()
  let stride = 0
  let bites = 0
  let sinceMeal = 1000
  let wasFlying = false

  return {
    before: view,
    step({ odd, events, freeze }) {
      const bird = odd.goose
      if (!bird) return
      for (const event of events) {
        if (event.type === "honk") {
          shout(
            SAYS[bites % SAYS.length],
            { x: event.x, y: event.y - 26 },
            { size: 30 },
          )
          squash.hit(0.2)
          bites += 1
        }
        if (event.type === "gobble") {
          shout("gulp.", { x: event.x, y: event.y - 70 }, { size: 32 })
          glow(event, 90, "#ffe2a0")
          burst(event, {
            count: 14,
            colors: ["#ffb648", "#fff3dc"],
            speed: 6,
            size: 18,
          })
          squash.hit(-0.3)
          sinceMeal = 0
        }
      }
      if (freeze > 0) return
      sinceMeal += 1
      stride += Math.abs(bird.vx) * 0.055
      squash.step()
      if (bird.isFlying !== wasFlying) {
        burst(
          { x: bird.x, y: bird.y - 30 },
          {
            count: 4,
            colors: feather,
            speed: 3,
            size: 18,
            gravity: 0.04,
            life: 50,
          },
        )
      }
      wasFlying = bird.isFlying
    },
    draw({ odd }, alpha, _, time) {
      const bird = odd.goose
      view.visible = !!bird
      if (!bird) return
      const { x, y } = placeOf(bird, alpha)
      const { isFlying, facing, sinceBite } = bird
      const walking = Math.min(1, Math.abs(bird.vx) / 6)
      const lunge =
        sinceBite < BITE_STEPS
          ? Math.sin((sinceBite / BITE_STEPS) * Math.PI)
          : 0
      const isHissing = lunge > 0.05 || (isFlying && Math.sin(time * 0.1) > 0.3)
      const fat = sinceMeal < 260 ? 0.14 * (1 - sinceMeal / 260) : 0
      const tall = squash.scale()
      view.position.set(x, y)
      view.scale.set((0.86 * facing * (1 + fat)) / tall, 0.86 * tall)
      // It waddles: from one foot to the other.
      upper.rotation = isFlying ? -0.12 : Math.sin(stride) * 0.1 * walking
      upper.y = isFlying
        ? Math.sin(time * 0.5) * 5
        : -Math.abs(Math.cos(stride)) * 5 * walking
      neck.position.set(20 + lunge * 9, -38 + lunge * 9)
      neck.rotation = isFlying
        ? 1
        : lunge * 1.15 +
          Math.sin(time * 0.045) * 0.06 +
          Math.sin(stride * 2) * 0.09 * walking
      heads.open.visible = isHissing
      heads.shut.visible = !isHissing
      flapping.position.set(4, -36)
      flapping.scale.y = isFlying ? Math.cos(time * 0.5) * 1.7 : 1
      flapping.rotation = isFlying
        ? 0.25
        : -lunge * 0.5 - (walking ? Math.sin(stride) * 0.08 : 0)
      feet.forEach((one, i) => {
        const swing = Math.sin(stride + i * Math.PI)
        one.position.set(
          -4 + i * 12 + (isFlying ? -24 : swing * 9 * walking),
          isFlying
            ? -14
            : -Math.max(0, Math.cos(stride + i * Math.PI)) * 7 * walking,
        )
        one.rotation = isFlying ? 1.4 : 0
      })
    },
  }
}
