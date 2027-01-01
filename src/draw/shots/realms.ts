import { Container } from "pixi.js"
import type { ShotLook } from "@/src/sim/shots"
import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { SCALE, type ShotView, shotGlass } from "./shotView"

/*
 * What champions make of the room: it flies, lies or grows there.
 */

const mortar = { deep: "#3a2a80", high: "#efe6ff", round: 12 }

/** A stone of the ceiling, with a carved flower and a crack in it. */
const masonry: Glass = [
  {
    points: [-42, -30, -8, -36, 40, -32, 44, 4, 36, 32, 4, 38, -36, 32, -44, 2],
    colors: ["#a59ad0"],
    isSharp: true,
    light: 1.2,
    outer: 6.5,
    painted: {
      ...mortar,
      strokes: [
        line([-30, -20, 28, -22, 32, 20], 3, { paint: "light" }),
        line([-10, -34, -2, -16, -12, -2, 2, 14, -4, 36], 4),
        line([2, 14, 20, 20], 3),
      ],
    },
  },
]
/** What is left of it: a heap that one trips over. */
const rubble: Glass = [
  {
    points: [-52, 0, -44, -24, -18, -30, -4, 0],
    colors: ["#8d82c0"],
    isSharp: true,
    light: 1.1,
    outer: 5.5,
    painted: { ...mortar, strokes: [line([-40, -10, -20, -18], 3)] },
  },
  {
    points: [0, 0, 10, -26, 40, -24, 52, 0],
    colors: ["#a59ad0"],
    isSharp: true,
    light: 1.15,
    outer: 5.5,
    painted: { ...mortar, strokes: [line([18, -14, 38, -10], 3)] },
  },
  {
    points: [-26, -2, -28, -40, 4, -54, 28, -34, 20, -2],
    colors: ["#b8aede"],
    isSharp: true,
    light: 1.25,
    outer: 6,
    painted: {
      ...mortar,
      strokes: [
        line([-18, -34, 4, -44, 18, -32], 3, { paint: "light" }),
        line([0, -48, -6, -28, 4, -14], 3.4),
      ],
    },
  },
]

export const realmShotGlass = [masonry, rubble]

type RealmLook = "masonry" | "rubble"

/** A heap comes to rest, and shakes before it is gone. */
const LANDING_STEPS = 8
const LEAVING_STEPS = 40

export const realmShots: Readonly<
  Record<Extract<ShotLook, RealmLook>, (glow: string) => ShotView>
> = {
  masonry(glow) {
    const view = shotGlass(masonry, glow)
    return {
      view,
      draw({ waits = 0, vy }, age) {
        const isLoose = age < waits
        view.rotation = isLoose
          ? Math.sin(age * 1.1) * 0.05 * (1 + age / waits)
          : Math.min(0.3, vy * 0.012)
        const big = Math.min(1, 0.5 + age / 10)
        view.scale.set(SCALE * 1.25 * big)
      },
    }
  },
  rubble() {
    const inner = createPart(rubble).view
    const view = new Container({ children: [inner] })
    return {
      view,
      draw({ height, lasts = 0 }, age) {
        inner.y = height / 2 + 2
        const flat = Math.max(0, 1 - age / LANDING_STEPS)
        const left = lasts - age
        inner.rotation = left < LEAVING_STEPS ? Math.sin(age) * 0.03 : 0
        inner.scale.set(
          SCALE * (1.15 + flat * 0.3),
          SCALE * (1.15 - flat * 0.4),
        )
        view.alpha = Math.min(1, left / 20)
      },
    }
  },
}
