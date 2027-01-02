import type { Graphics } from "pixi.js"
import { clamp } from "@/src/sim/between"
import { BEAM_HALF, beamOf, floorUnderIt } from "@/src/sim/foes/skylurk"
import { ceilingAbove } from "@/src/sim/grid"
import { mix, placeOf } from "../between"
import { STRIDE } from "../foes/skylurk"
import { INK } from "../look"
import type { Ground } from "./ground"

const CORD = ["#e8d09c", "#a87848"]
const BRASS = "#e39a35"
/** Where its cords are tied to it, from its middle and from its top. */
const EYELET = { x: 61, y: 62 }
const LIGHT = "#5a9cff"
const LIGHTER = "#b4dcff"
const DOWN = ["#ffffff", "#bfe8ff", "#ffe9b0"]
const FEATHERS = 9
const PANES = 4
/** How wide its light is where it comes out, as a part of how wide it is on the floor. */
const NARROW = 0.7
const GOES_OUT = 7

type Place = Readonly<{ x: number; y: number }>

/** Where a cord holds on to the ceiling: it stays there, and then reaches for its next hold. */
const holdOf = (x: number, way: number) => {
  // They take turns.
  const shift = way * 0.25
  const strides = x / STRIDE + shift
  const whole = Math.floor(strides)
  const reached = clamp((strides - whole - 0.62) / 0.38, 0, 1)
  const eased = reached * reached * (3 - 2 * reached)
  const at = (whole + eased + 0.5 - shift) * STRIDE
  return { aside: at - x, lifted: Math.sin(eased * Math.PI) }
}

/** `slack` is how far it hangs through. */
const drawCord = (g: Graphics, from: Place, to: Place, slack: number) => {
  const aside = slack * Math.sign(from.x - to.x || 1)
  const at = (part: number) => {
    const bow = Math.sin(part * Math.PI)
    return [
      mix(from.x, to.x, part) + aside * bow,
      mix(from.y, to.y, part) + slack * 0.3 * bow,
    ] as const
  }
  const count = Math.max(2, Math.round((to.y - from.y) / 16))
  const places = Array.from({ length: count + 1 }, (_, i) => at(i / count))
  g.poly(places.flat(), false).stroke({
    color: INK,
    width: 12,
    join: "round",
  })
  for (let i = 0; i < count; i += 1) {
    g.moveTo(...places[i])
      .lineTo(...places[i + 1])
      .stroke({ color: CORD[i % 2], width: 6 })
  }
  g.circle(from.x, from.y + 4, 12)
    .fill(BRASS)
    .stroke({ color: INK, width: 4 })
}

/** Panes of light side by side, the brightest in the middle. */
const drawLight = (
  g: Graphics,
  x: number,
  from: number,
  to: number,
  bright: number,
  wide: number,
) => {
  const half = BEAM_HALF * wide
  const narrow = half * NARROW
  for (let i = 0; i < PANES; i += 1) {
    const [l, r] = [i, i + 1].map((at) => (at / PANES) * 2 - 1)
    const isInner = i > 0 && i < PANES - 1
    g.poly([
      x + l * narrow,
      from,
      x + r * narrow,
      from,
      x + r * half,
      to,
      x + l * half,
      to,
    ]).fill({
      color: isInner ? LIGHTER : LIGHT,
      alpha: bright * (isInner ? 0.42 : 0.28),
    })
  }
  for (const way of [-1, 1]) {
    g.moveTo(x + way * narrow, from)
      .lineTo(x + way * half, to)
      .stroke({ color: LIGHTER, width: 4, alpha: Math.min(1, bright) })
  }
  g.ellipse(x, to - 2, half, 8).fill({
    color: LIGHTER,
    alpha: Math.min(1, bright * 0.6),
  })
}

/** A small feather that has forgotten which way is down. */
const drawFeather = (
  g: Graphics,
  x: number,
  y: number,
  turn: number,
  i: number,
) => {
  const [a, b] = [Math.cos(turn), Math.sin(turn)]
  const at = (along: number, aside: number) => [
    x + a * along - b * aside,
    y + b * along + a * aside,
  ]
  const size = 13 + (i % 3) * 4
  g.poly([
    ...at(-size, 0),
    ...at(0, size * 0.42),
    ...at(size, 0),
    ...at(0, -size * 0.42),
  ])
    .fill({ color: DOWN[i % 3], alpha: 0.95 })
    .stroke({ color: INK, width: 2 })
}

/** The cords that it hangs by, and the light that falls out of it. */
export const skylurk = (): Ground => ({
  draw(foe, { paint, grid, time, alpha }) {
    if (foe.reign) return
    const { x, y } = placeOf(foe, alpha)
    const top = y - foe.height
    const isWorn = foe.mood === "rest"
    for (const way of [-1, 1]) {
      const { aside, lifted } = holdOf(x, way)
      const hook = { x: x + way * EYELET.x + aside, y: 0 }
      hook.y = ceilingAbove(grid, hook.x, top) + lifted * 16
      // It ends behind the frame, so that no gap is seen however that moves.
      const end = { x: x + way * EYELET.x, y: top + EYELET.y }
      const hangs = isWorn ? 9 * Math.sin(foe.moodSteps * 0.12 + way) : 0
      drawCord(paint, hook, end, lifted * 26 + hangs)
    }
    const from = y - foe.height * 0.5
    const floor = floorUnderIt(grid, foe)
    if (foe.mood === "strike") {
      // What was left of its light is cut off, and goes out from above.
      const gone = (foe.moodSteps + alpha) / GOES_OUT
      if (gone < 1) drawLight(paint, x, mix(from, floor, gone), floor, 0.7, 1)
      return
    }
    const beam = beamOf(foe)
    if (!beam?.open) return
    const { open, lift } = beam
    // It falls down to the floor, and there it spreads.
    const falls = Math.min(1, open * 1.6)
    const wide = mix(0.55, 1, clamp(open * 2 - 1, 0, 1))
    const swells = 1 + 0.25 * lift + 0.05 * Math.sin(time * 0.12)
    drawLight(paint, x, from, mix(from, floor, falls), open * swells, wide)
    if (lift === 0) return
    // All that is light goes up in it, the faster the longer it lasts.
    const height = floor - from
    for (let i = 0; i < FEATHERS; i += 1) {
      const speed = 3.4 + (i % 4) * 1.1
      const gone = (i * 173 + (foe.moodSteps + alpha) * speed) % height
      const side = mix(BEAM_HALF, BEAM_HALF * NARROW, gone / height) * 0.82
      const aside = Math.sin(i * 2.4 + time * 0.05) * side
      drawFeather(paint, x + aside, floor - gone, i + time * 0.07, i)
    }
  },
})
