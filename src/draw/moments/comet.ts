import type { PointData } from "pixi.js"
import { smooth } from "../between"
import type { Tools } from "../effects/show"

type Way = Readonly<{
  from: PointData
  to: PointData
  steps: number
  color: string
  size?: number
  /** It leaves so many steps later. */
  wait?: number
  /** How far it swings off the straight way, to its left. */
  bend?: number
}>

/** A small light that flies from one place to another, and leaves glints behind. */
export const sendComet = (
  { glint, after }: Pick<Tools, "glint" | "after">,
  { from, to, steps, color, size = 0.8, wait = 0, bend = 0 }: Way,
) => {
  const [wide, high] = [to.x - from.x, to.y - from.y]
  const long = Math.hypot(wide, high) || 1
  for (let i = 0; i <= steps; i += 1) {
    const part = smooth(i / steps)
    const aside = (Math.sin(part * Math.PI) * bend) / long
    const at = {
      x: from.x + wide * part + high * aside,
      y: from.y + high * part - wide * aside,
    }
    after(wait + i, () => glint(at, size, color))
  }
}
