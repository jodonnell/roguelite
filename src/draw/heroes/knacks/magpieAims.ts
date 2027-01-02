import { middleOf } from "@/src/sim/body"
import type { Graphics } from "pixi.js"
import type { MagpieKnack } from "@/src/sim/heroes/knacks/magpie"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../../between"
import { INK } from "../../look"

const GOLD = "#ffcf4a"
const JUMP_STEPS = 13

/** The string between the thief and its loot, and the way that it was just taken. */
export const drawString = (
  g: Graphics,
  run: Run,
  { jump, thrown }: MagpieKnack,
  alpha: number,
) => {
  const { hero } = run
  const at = placeOf(hero, alpha)
  const hand = { x: at.x, y: at.y - hero.height / 2 }
  const draw = (to: Readonly<{ x: number; y: number }>, wide: number) => {
    for (const [width, color] of [
      [wide + 4, INK],
      [wide, GOLD],
    ] as const) {
      g.moveTo(hand.x, hand.y)
        .lineTo(to.x, to.y)
        .stroke({ color, width, cap: "round" })
    }
  }
  if (run.finds.has.includes("otherEnd")) {
    for (const one of thrown) {
      const { x, y } = placeOf(one, alpha)
      draw({ x, y: y - one.height / 2 }, 3)
    }
  }
  if (!jump || jump.steps >= JUMP_STEPS) return
  // What is left of it is wound in after the thief.
  const part = 1 - (jump.steps + alpha) / JUMP_STEPS
  const { x, y } = middleOf(hero)
  const [across, down] = [(jump.x - x) * part, (jump.y - y) * part]
  const long = Math.hypot(across, down) || 1
  const wide = 34 * part
  const aside = { x: (-down / long) * wide, y: (across / long) * wide }
  g.poly([
    hand.x + aside.x,
    hand.y + aside.y,
    hand.x + across,
    hand.y + down,
    hand.x - aside.x,
    hand.y - aside.y,
  ])
    .fill({ color: "#5a9ae0", alpha: 0.75 })
    .stroke({ color: INK, width: 5, join: "round" })
  draw({ x: hand.x + across, y: hand.y + down }, 4 * part)
}
