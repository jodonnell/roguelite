import type { Container } from "pixi.js"
import { isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import type { FurnitureLook } from "../furniture/figure"

/**
 * Milky glass with all colors in it. Nothing else in the castle is made of it, so it is
 * what one learns to look for: where there is opal, there is a secret.
 */
export const OPAL = [
  "#d2f7ea",
  "#ffdcec",
  "#dfe2ff",
  "#fff0cc",
  "#c4ecf6",
  "#f0d6ff",
]

const TURNS = [
  [0.72, 1, 0.9],
  [1, 0.8, 0.94],
  [0.84, 0.82, 1],
  [1, 0.94, 0.74],
] as const

/** The color that opal has just now, as it goes through all of them. */
const opalAt = (step: number): readonly [number, number, number] => {
  const at = (((step / 90) % TURNS.length) + TURNS.length) % TURNS.length
  const from = TURNS[Math.floor(at)]
  const to = TURNS[(Math.floor(at) + 1) % TURNS.length]
  const part = at % 1
  const mix = (i: number) => from[i] + (to[i] - from[i]) * part
  return [mix(0), mix(1), mix(2)]
}

export const opalTint = (step: number) => {
  const [red, green, blue] = opalAt(step).map((part) => Math.round(part * 255))
  return red * 0x10000 + green * 0x100 + blue
}

/** The light that it throws into the room. */
export const opalLight = (
  x: number,
  y: number,
  strength: number,
  step: number,
  reach = 420,
) => ({ x, y, reach, strength, color: opalAt(step) })

/** How bright a secret is while there is something to fight. */
const HUSHED = 0.42
const grey = (part: number) => Math.round(255 * part) * 0x10101

/** Lets a secret step back while there are foes, and come forward again after them. */
const hush = (view: Container, now: Run) => {
  let calm = isPeaceful(now) ? 1 : 0
  return {
    step(run: Run) {
      calm += (Number(isPeaceful(run)) - calm) * 0.05
      view.tint = grey(HUSHED + (1 - HUSHED) * calm)
    },
    calm: () => calm,
  }
}

/** The look of something that belongs to a secret. */
export const secretLook = ({
  glasses,
  create,
}: FurnitureLook): FurnitureLook => ({
  glasses,
  create(piece, run) {
    const figure = create(piece, run)
    const hushed = hush(figure.view, run)
    return {
      ...figure,
      step(now) {
        hushed.step(now)
        figure.step?.(now)
      },
      lights: () =>
        (figure.lights?.() ?? []).map((light) => ({
          ...light,
          strength: light.strength * (0.2 + 0.8 * hushed.calm()),
        })),
    }
  },
})
