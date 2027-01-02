import { Graphics } from "pixi.js"
import { hunterOf, isWorthIt, sightOf } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"
import { INK } from "../look"

/** It stays within the coin, or one wouldn't know what it is after. */
const WIDE = 14
const HIGH = 8
/** Below this it is fast asleep, and only a line. */
const ASLEEP = 0.08
/** As soon as there is enough in the purse, it is at least as open as this. */
const AWAKE = 0.35

/**
 * The coin at the purse has an eye, which opens as the hunter gets hungry. So one sees how
 * soon it comes. It sleeps until there is enough in the purse, and is red once it is on its way.
 */
export const createPurseEye = () => {
  const view = new Graphics()
  let open = 0
  let time = 0
  return {
    view,
    draw(run: Run, seconds: number) {
      const hunter = hunterOf(run)
      view.clear()
      if (!hunter) return
      time += seconds
      const isHunting = hunter.mood === "hunts"
      // It closes as the hunter loses the trail.
      const wanted = isHunting
        ? 0.2 + 0.95 * sightOf(run)
        : isWorthIt(run)
          ? Math.max(AWAKE, hunter.appetite * 0.9)
          : 0
      open += (wanted - open) * (1 - Math.exp(-seconds * 5))
      // It blinks now and then, more often as it wakes.
      const blink = Math.sin(time * (0.7 + open)) > 0.992 ? 0.1 : 1
      const high = HIGH * open * blink
      if (open < ASLEEP) {
        view.moveTo(-WIDE, 0).quadraticCurveTo(0, 7, WIDE, 0)
        view.stroke({ color: INK, width: 4, cap: "round" })
        return
      }
      const lid = (by: number) => {
        const [x, y] = [WIDE + by, high + by]
        return view
          .moveTo(-x, 0)
          .quadraticCurveTo(0, -y * 1.9, x, 0)
          .quadraticCurveTo(0, y * 1.9, -x, 0)
      }
      lid(2.5).fill(INK)
      lid(0).fill(isHunting ? "#ff3a2a" : "#fff6dc")
      // It looks about, but at the hero once it is after that.
      const look = isHunting ? 0 : Math.sin(time * 0.9) * 4
      const tall = Math.min(high * 0.92, 8)
      view.ellipse(look, 0, isHunting ? 2.6 : 4, tall).fill(INK)
    },
  }
}
