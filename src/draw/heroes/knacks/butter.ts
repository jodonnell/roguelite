import { Graphics, type PointData } from "pixi.js"
import { isButtered } from "@/src/sim/heroes/knacks/bell/butter"
import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"
import type { Run } from "@/src/sim/state"
import { INK } from "../../look"

/*
 * What the bell leaves on the floor with hot butter on its rim: panes of gold that lie
 * where it has been, and shrink away.
 */

type Pat = PointData & { tilt: number; age: number; wide: number }

const APART = 30
const LASTS = 46
const COLORS = ["#fff3b0", "#fffbe0", "#ffe88a"]

export const createButter = () => {
  const view = new Graphics()
  let pats: Pat[] = []
  let last: PointData | null = null

  return {
    view,
    step(run: Run, { bell }: BellguardKnack) {
      for (const pat of pats) pat.age += 1
      pats = pats.filter(({ age }) => age < LASTS)
      const { x, y, isGrounded, tilt } = run.hero
      if (bell !== "down" || !isGrounded || !isButtered(run)) {
        last = null
        return
      }
      last ??= { x, y }
      if (Math.hypot(x - last.x, y - last.y) < APART) return
      pats.push({ x, y, tilt, age: 0, wide: 24 + ((Math.round(x) * 7) % 11) })
      last = { x, y }
    },
    draw() {
      view.clear()
      pats.forEach(({ x, y, tilt, age, wide }, i) => {
        const part = 1 - (age / LASTS) ** 2
        const half = wide * part
        const high = 17 * part
        const rise = -tilt * half
        view
          .poly([
            { x: x - half, y: y - rise + 1 },
            { x: x - half * 0.55, y: y - rise * 0.55 - high },
            { x: x + half * 0.6, y: y + rise * 0.6 - high * 0.8 },
            { x: x + half, y: y + rise + 1 },
          ])
          .fill(COLORS[i % COLORS.length])
          .stroke({ color: INK, width: 2.5 * part, join: "round" })
      })
    },
    clear() {
      pats = []
      last = null
      view.clear()
    },
  }
}
