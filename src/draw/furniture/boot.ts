import { Container } from "pixi.js"
import { BESIDE, BOOT, STAMPS } from "@/src/sim/furniture/boot"
import { mix } from "../between"
import { createPart } from "../glass/part"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

const { wide, tall } = BOOT
const COLORS = ["#f0a04c", "#e08c40", "#f8b864"]

/** It stands on 0 and its toe points right. */
const one = cutGlass((cut) => {
  const half = wide / 2
  cut(
    [
      -half,
      -8,
      -half + 2,
      -tall,
      4,
      -tall + 3,
      5,
      -28,
      half - 4,
      -21,
      half,
      -8,
    ],
    {
      colors: COLORS,
      light: 1,
      cut: (_, y) => (y < -tall + 15 ? 2 : y < -26 ? 0 : 1),
      lead: 4.5,
      inner: 2,
    },
  )
  cut([-half - 1, -9, half + 1, -9, half, 0, -half, 0], {
    colors: ["#6a4a7a"],
    light: 0.9,
    lead: 4,
  })
})

const MAT = ["#5a8ab0", "#6c9abc"]
const mat = cutGlass((cut) => {
  cut([-74, 0, -68, -9, 68, -9, 74, 0], {
    colors: MAT,
    light: 0.85,
    cut: (x) => Math.floor((x + 80) / 20),
    lead: 4,
    inner: 2,
  })
})
/** Where the other one stood, the dust is missing. */
const print = cutGlass((cut) => {
  cut([-24, -56, 4, -54, 5, -28, 22, -21, 26, 0, -26, 0], {
    colors: ["#2a3a68"],
    light: 0.5,
    lead: 3,
  })
})

export const boot: FurnitureLook = {
  glasses: [one],
  create(piece) {
    const own = createPart(one).view
    const other = createPart(one).view
    const view = new Container({ children: [other, own] })
    let turn = 0
    return {
      view,
      draw(_, alpha) {
        const steps = piece.steps + alpha
        view.position.set(
          mix(piece.wasX, piece.x, alpha),
          mix(piece.wasY, piece.y, alpha),
        )
        const { state, vx, vy } = piece
        other.visible = state === "walks" || state === "waits"
        other.x = -2 * BESIDE
        const way = other.visible && piece.x < piece.wasX ? -1 : 1
        if (state === "walks") view.scale.x = way
        // In the air it turns over, and on the ground it lies on its side.
        const flies = vx !== 0 || vy !== 0
        if (flies) turn += Math.sign(vx) * 0.24
        else turn *= 0.7
        own.pivot.y = state === "" ? -tall / 2 : 0
        own.rotation = state === "" ? turn : 0
        const lift = (phase: number) =>
          state === "walks" || (state === "home" && steps < STAMPS)
            ? -Math.max(0, Math.sin(steps * 0.3 + phase)) * 14
            : 0
        own.y = lift(0) + (state === "" ? -tall / 2 : 0)
        other.y = lift(Math.PI)
      },
    }
  },
}

export const bootMat: FurnitureLook = {
  glasses: [mat, print, one],
  create(piece) {
    const gone = createPart(print).view
    const left = createPart(one).view
    gone.position.set(BESIDE, -6)
    left.position.set(-BESIDE, -6)
    const view = new Container({
      children: [createPart(mat).view, gone, left],
    })
    view.position.set(piece.x, piece.y)
    return {
      view,
      draw(_, alpha) {
        const steps = piece.steps + alpha
        left.visible = piece.state !== "bare"
        gone.visible = piece.state === ""
        // It taps, now and then, as it waits.
        const taps = piece.state === "" && steps % 200 < 40
        const stamps = piece.state === "full"
        const beat = Math.max(0, Math.sin(steps * 0.3 + Math.PI))
        left.y = -6 - (taps ? beat * 6 : stamps ? beat * 14 : 0)
      },
    }
  },
}
