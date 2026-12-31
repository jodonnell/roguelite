import { Container } from "pixi.js"
import { LASTS, MENDING_STEPS, WHOLE_STEPS } from "@/src/sim/spells/takeItBack"
import { disc } from "../foes/pieces"
import { fan } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { glowing, SCALE, type SpellLook } from "./look"

const LILAC = ["#c9a8ff", "#e8ecff", "#a98af0", "#ffffff"]

/** A hand mirror with a crack, that shows whoever looks into it a black eye. */
const emblem: Glass = [
  {
    points: limb([0, 14, 0, 42], [6, 7]),
    colors: ["#8f7ad8", "#b8a4f5"],
    light: 1.1,
    outer: 4,
    cut: (_, y) => (y < 28 ? 0 : 1),
  },
  disc(0, -10, 32, 32, "#8f7ad8", { light: 1, outer: 4.5 }),
  {
    points: ellipse(0, -10, 24, 24),
    colors: LILAC,
    light: 1.4,
    outer: 2.6,
    inner: 2.6,
    cut: fan(7, -16, 6),
  },
]

/** A piece of the mirror. */
const splinter = (points: readonly number[], color: string): Glass => [
  { points, colors: [color], isSharp: true, light: 1.4, outer: 4 },
]
const splinters = [
  splinter([-22, 6, -4, -20, 16, -8, 6, 14], LILAC[0]),
  splinter([-14, -14, 18, -10, 4, 18], LILAC[1]),
  splinter([-18, 8, 2, -18, 20, 10], LILAC[2]),
  splinter([-10, -18, 14, -4, 6, 16, -14, 8], LILAC[3]),
]
const COUNT = 9
/** However cracked the mirror is, so many pieces of it are left. */
const LEAST = 2

/** All of them once more, as something with a point. */
const bolt: Glass = [
  {
    points: [58, 0, 14, -26, -44, -16, -22, 0, -44, 16, 14, 26],
    colors: LILAC,
    isSharp: true,
    light: 1.6,
    cut: fan(4, 0, 6),
  },
]

export const takeItBack: SpellLook = {
  emblem,
  colors: LILAC,
  light: [0.8, 0.65, 1],
  pictures: [...splinters, bolt],
  create({ look, height, count: cracks }) {
    if (look === "bolt") {
      const inner = glowing(bolt, "#d8c4ff")
      const view = new Container({ children: [inner] })
      return {
        view,
        draw({ way, look: now }, time) {
          inner.y = -height / 2
          // Once it has hit, it flies back with the rest.
          inner.rotation = now === "mending" ? way + Math.PI : way
          inner.scale.set(SCALE * (1 + Math.sin(time * 0.9) * 0.08))
        },
      }
    }
    const whole = Math.max(LEAST, Math.round(COUNT * 0.5 ** cracks))
    const pieces = Array.from({ length: whole }, (_, i) =>
      look === "splinters"
        ? glowing(splinters[i % splinters.length], "#d8c4ff", 14)
        : createPart(splinters[i % splinters.length]).view,
    )
    return {
      view: new Container({ children: pieces }),
      draw(thing, time) {
        const isMending = thing.look === "mending"
        const left = isMending
          ? whole
          : (whole * (LASTS - time)) / (LASTS - WHOLE_STEPS)
        const out = isMending
          ? 1 - (time / MENDING_STEPS) ** 2
          : 1 - (1 - Math.min(1, time / 9)) ** 3
        pieces.forEach((piece, i) => {
          const turn = (i / whole) * Math.PI * 2 + time * 0.018
          const far = (62 + (i % 3) * 17) * Math.max(0, out)
          piece.position.set(
            Math.cos(turn) * far,
            Math.sin(turn) * far * 0.9 - height / 2,
          )
          piece.rotation = i * 1.3 + time * 0.03 * (i % 2 ? 1 : -1)
          const big = Math.max(0, Math.min(1, left - i))
          piece.scale.set(SCALE * 1.15 * big)
        })
      },
    }
  },
}
