import { Container } from "pixi.js"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { MAT_ASIDE, matOf } from "@/src/sim/tricks/bought/welcomeMat"
import type { TrickView } from "./look"

const W = MAT_ASIDE

/** It lies at 0, 0, with a hem of fringes and one corner turned up. */
const mat: Glass = [
  ...Array.from({ length: 9 }, (_, i) => {
    const x = -W + 10 + (i * (W * 2 - 20)) / 8
    return {
      points: [x - 6, -2, x + 6, -2, x + 3, 9, x - 5, 9],
      colors: ["#ffe2a0"],
      light: 1.1,
      outer: 2.5,
    }
  }),
  {
    points: [-W, -1, -W + 12, -13, W - 34, -13, W - 10, -30, W, -20, W - 8, -1],
    colors: ["#3aa890", "#58c4a8", "#ffd45a"],
    light: 1.05,
    outer: 4.5,
    cut: (x) => {
      const strip = Math.floor((x + W) / 26)
      return strip % 3 === 1 ? 2 : strip % 2
    },
  },
]

export const createWelcomeMat = (): TrickView => {
  const { view: glass } = createPart(mat)
  const behind = new Container({ children: [glass] })
  let grown = 0
  let was = 0
  return {
    behind,
    draw({ run, now }) {
      const { knack } = run.hero
      const door = knack?.of === "doorward" ? knack.door : null
      const isThere = door !== null && matOf(run).left > 0
      grown = isThere ? Math.min(1, grown + Math.max(0, now - was) / 8) : 0
      was = now
      behind.visible = isThere
      if (!door) return
      // It is rolled out to both sides.
      glass.position.set(door.x, door.y)
      glass.scale.set(grown, 1 + (1 - grown) * 2)
    },
  }
}
