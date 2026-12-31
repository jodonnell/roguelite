import type { Graphics } from "pixi.js"
import { TRICK } from "@/src/sim/champions/champion"
import { type Tape, TAPE_HALF } from "@/src/sim/champions/tapes"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import { placeOf } from "../../between"
import { INK } from "../../look"
import type { Realm } from "./realm"

const DANGER = "#ff3a1e"
const YELLOW = "#f6cc4a"
const LIGHT = "#fffbc8"
/** From one line on a tape to the next. */
const INCH = 20

type Look = Readonly<{ color: string; glows: number; shakes: number }>

/** A tape that is pulled tight, with a line for every inch. */
const drawTape = (
  paint: Graphics,
  { from, to }: Tape,
  { color, glows, shakes }: Look,
) => {
  const [right, down] = [to.x - from.x, to.y - from.y]
  const long = Math.hypot(right, down)
  if (long < 4) return
  const [a, b] = [right / long, down / long]
  const at = (far: number, aside: number): [number, number] => [
    from.x + a * far - b * aside,
    from.y + b * far + a * aside,
  ]
  const wave = (far: number) =>
    Math.sin((far / long) * Math.PI) * Math.sin(far / 60) * shakes
  if (glows > 0) {
    paint
      .moveTo(...at(0, 0))
      .lineTo(...at(long, 0))
      .stroke({ color: DANGER, width: 40, alpha: glows * 0.35 })
  }
  const count = Math.max(1, Math.round(long / INCH))
  for (let i = 0; i < count; i += 1) {
    const [near, far] = [(i / count) * long, ((i + 1) / count) * long]
    const [p, q] = [wave(near), wave(far)]
    paint
      .poly([
        ...at(near, p - TAPE_HALF),
        ...at(far, q - TAPE_HALF),
        ...at(far, q + TAPE_HALF),
        ...at(near, p + TAPE_HALF),
      ])
      .fill(i % 5 === 4 ? LIGHT : color)
      .stroke({ color: INK, width: 3, join: "round" })
    paint
      .moveTo(...at((near + far) / 2, (p + q) / 2 - TAPE_HALF))
      .lineTo(...at((near + far) / 2, (p + q) / 2 + (i % 2 ? 0 : -4)))
      .stroke({ color: INK, width: 2.4 })
  }
  // It is pinned to the wall at both ends.
  for (const end of [from, to]) {
    paint
      .circle(end.x, end.y, 9)
      .fill("#f08ab8")
      .stroke({ color: INK, width: 3.5 })
      .circle(end.x - 2, end.y - 2, 3)
      .fill("#ffffff")
  }
}

/** Dashes of chalk along the way that it is about to go, wider and wider. */
const drawAim = (paint: Graphics, foe: Foe, time: number) => {
  const { x, y, height, aimX, aimY, moodSteps, width } = foe
  const from = { x, y: y - height / 2 }
  const [right, down] = [aimX - from.x, aimY - from.y]
  const long = Math.hypot(right, down)
  if (long < CELL / 2) return
  const [a, b] = [right / long, down / long]
  const part = Math.min(1, moodSteps / 24)
  const pulse = 0.6 + 0.3 * Math.sin(time * 0.3)
  // As wide as it is itself.
  const half = (width / 2) * 0.8
  for (const side of [-half, half]) {
    for (let far = 0; far < long * part; far += 34) {
      const next = Math.min(long, far + 22)
      paint
        .moveTo(from.x + a * far - b * side, from.y + b * far + a * side)
        .lineTo(from.x + a * next - b * side, from.y + b * next + a * side)
    }
  }
  paint.stroke({ color: DANGER, width: 6, alpha: pulse, cap: "round" })
}

/** The tapes that it has hung up, and the one that it hangs from itself. */
export const tapewyrm = (): Realm => ({
  draw(lords, { paint, grid, time, alpha }) {
    const [foe] = lords
    if (!foe?.reign) return
    const { tapes, beat } = foe.reign
    const { x, y } = placeOf(foe, alpha)
    const middle = { x, y: y - foe.height / 2 }
    const isPulling = beat >= 3 && foe.attack === TRICK
    if (foe.mood === "idle" && foe.dazedSteps === 0) {
      const top = ceilingAbove(grid, x, middle.y)
      const calm = { color: YELLOW, glows: 0, shakes: 0 }
      drawTape(paint, { from: { x, y: top }, to: middle }, calm)
    }
    if (foe.mood === "windup" && !isPulling) drawAim(paint, foe, time)
    const part =
      foe.mood === "strike" ? 1 : Math.min(1, (foe.moodSteps + alpha) / 30)
    tapes.forEach((tape, i) => {
      const isLast = i === tapes.length - 1
      const isRunning = isLast && foe.mood === "strike" && !isPulling
      const to = isRunning ? middle : tape.to
      const pulse = 0.7 + 0.3 * Math.sin(time * 0.5)
      const isHot = isPulling && (part > 0.25 || time % 8 < 4)
      const look = isPulling
        ? {
            color: isHot ? DANGER : YELLOW,
            glows: part * pulse,
            shakes: part * 7 * Math.sin(time * 1.9),
          }
        : { color: YELLOW, glows: 0, shakes: 0 }
      drawTape(paint, { from: tape.from, to }, look)
    })
  },
})
