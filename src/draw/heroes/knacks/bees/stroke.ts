import type { Graphics, PointData } from "pixi.js"
import { INK } from "@/src/draw/look"
import type { DipperAim } from "@/src/sim/heroes/knacks/bees/bee"
import type { Run } from "@/src/sim/state"

/*
 * A ribbon of honey behind the head of her dipper. It reaches as far as the stroke does,
 * and is there with it at once: whoever it crosses has honey on.
 */

/** A stroke, and whether it comes from below, as every second one does. */
export type Stroke = DipperAim & { readonly isBack: boolean }

/** For so many steps it is seen, and in the first of them it gets all the way. */
export const STROKE_STEPS = 11
const SWEEPS = 1.5
/** From the middle of her, as parts of her height. */
const MIDDLE = 0.52
const PIECES = 10
const PANES = [
  { to: 0.34, color: "#c8641c" },
  { to: 0.62, color: "#f0921e" },
  { to: 0.84, color: "#ffb52a" },
  { to: 1, color: "#ffcb4a" },
]

const pairOf = ({ x, y }: PointData) => [x, y] as const

const shapeOf = ({ way, isBack }: Stroke, reach: number, height: number) => {
  const far = reach + height * 0.44
  if (way === "up") return { across: 96, high: far, from: -2.75, to: -0.5 }
  if (way === "down") return { across: 96, high: far, from: 2.75, to: 0.5 }
  const ahead = { across: reach + 6, high: height * 0.86 }
  return { ...ahead, from: isBack ? -0.85 : -2.1, to: isBack ? 0.72 : 0.62 }
}

export const drawStroke = (
  ribbon: Graphics,
  run: Run,
  stroke: Stroke,
  x: number,
  y: number,
  age: number,
) => {
  ribbon.clear()
  if (age < 0 || age >= STROKE_STEPS) return
  const { hero, stats } = run
  const { across, high, from, to } = shapeOf(stroke, stats.reach, hero.height)
  const middle = y - hero.height * MIDDLE
  const sweep = 1 - (1 - Math.min(1, (age + 1.2) / SWEEPS)) ** 2
  // Its tail catches up, until there is nothing left but the drop at its end.
  const gone = Math.max(0, (age - 2) / (STROKE_STEPS - 2)) ** 1.5
  const [begin, end] = stroke.isBack ? [to, from] : [from, to]
  const turnAt = (part: number) => begin + (end - begin) * part
  const at = (part: number, far: number): PointData => {
    const turn = turnAt(part)
    return {
      x: x + Math.cos(turn) * across * far * stroke.facing,
      // It sags as it thins, as honey does.
      y: middle + Math.sin(turn) * high * far + gone * gone * 26,
    }
  }
  const head = sweep
  const tail = gone * head
  const partAt = (along: number) => tail + (head - tail) * along
  const thickAt = (along: number, wide: number) =>
    wide * along ** 0.8 * (1 - gone * 0.6)
  const trace = (from: number, to: number, more: number, wide: number) => {
    const outer: PointData[] = []
    const inner: PointData[] = []
    for (let i = 0; i <= PIECES; i += 1) {
      const along = from + ((to - from) * i) / PIECES
      outer.push(at(partAt(along), 1 + more / across))
      inner.unshift(at(partAt(along), 1 - thickAt(along, wide) - more / across))
    }
    return ribbon.poly([...outer, ...inner])
  }
  const alpha = 1 - gone * 0.5
  trace(0, 1, 4.5, 0.28).fill({ color: INK, alpha: 0.9 * alpha })
  // A few panes of it, from dark honey to the light in the last drop.
  PANES.forEach(({ to, color }, i) => {
    const from = PANES[i - 1]?.to ?? 0
    trace(from, to, 0, 0.27).fill({ color, alpha })
  })
  trace(0.3, 1, -3, 0.05).fill({ color: "#fff2b8", alpha })
  for (const { to } of PANES.slice(0, -1)) {
    const inner = 1 - thickAt(to, 0.27)
    ribbon.moveTo(...pairOf(at(partAt(to), 1)))
    ribbon.lineTo(...pairOf(at(partAt(to + 0.03), inner)))
    ribbon.stroke({ color: INK, width: 3, alpha })
  }
}
