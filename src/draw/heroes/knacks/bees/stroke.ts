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
const PIECES = 14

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
  const trace = (more: number, wide: number, alpha: number, color: string) => {
    const outer: PointData[] = []
    const inner: PointData[] = []
    for (let i = 0; i <= PIECES; i += 1) {
      const along = i / PIECES
      const part = tail + (head - tail) * along
      const thick = wide * along ** 0.8 * (1 - gone * 0.6)
      outer.push(at(part, 1 + more / across))
      inner.unshift(at(part, 1 - thick - more / across))
    }
    ribbon.poly([...outer, ...inner]).fill({ color, alpha })
  }
  const fade = 1 - gone * 0.5
  trace(4, 0.3, 0.85 * fade, INK)
  trace(0, 0.27, fade, "#ffb52a")
  trace(-3, 0.1, fade, "#fff2b8")
}
