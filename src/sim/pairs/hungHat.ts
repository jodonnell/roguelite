import { type Foe, setMood } from "@/src/sim/foes/foe"
import { RIM_HANGING } from "@/src/sim/foes/hatboa"
import { LONGEST, SPRING_SPEED } from "@/src/sim/foes/hatboaSpine"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import { bothTo, daze, flyThere, type Pair } from "./pair"
import { hangUnder, isTorn } from "./hang"

const WITHIN = 9 * CELL
const FETCH_SPEED = 7
const FETCH_STEPS = 110
/** Slower than a hero runs, so that one can lead them away. */
const CARRY_SPEED = 5.4
const CARRY_STEPS = 150
/** So much air is between the box and the head of the hero, at least, and at most. */
const LEAST_OVER = 0.7 * CELL
const OVER = 2.2 * CELL
const NEAR = 18
/** Then it hangs still, and looks where the hero is for the last time. */
const HANG_STEPS = 44
const SETTLED_AT = 12
/** The light has the box by its lid, so far in its mouth. */
const HOLDS = 1.3 * CELL
/** It leans over by no more than this. */
const MOST_ASIDE = 0.45
const DANGLE_STEPS = 14
const DAZED_STEPS = 110

const mouthOf = (light: Foe): Foe => ({ ...light, y: light.y - HOLDS })

/**
 * A skylight draws up a hatbox, and hangs it over the hero, lid down. So the boa, which
 * only ever minded who was over it, comes down on who stands on the floor. Step aside
 * once it hangs still. After that it lies there.
 */
export const hungHat: Pair = {
  name: "The Hung Hat",
  leads: ["skylurk"],
  mates: ["hatboa"],
  fits({ lead, mate }, { hero, rooms, at }) {
    const roof = ceilingAbove(rooms[at].grid, hero.x, hero.y - hero.height)
    const needs = LEAST_OVER + mate.height + lead.height - HOLDS
    return (
      mate.isGrounded &&
      Math.hypot(lead.x - mate.x, lead.y - mate.y) < WITHIN &&
      Math.abs(hero.x - mate.x) < WITHIN &&
      Math.abs(hero.y - mate.y) < 5 * CELL &&
      hero.y - hero.height - roof > needs
    )
  },
  act(team, run, beat) {
    const { lead: light, mate: box } = team
    const { hero } = run
    switch (beat) {
      case 0:
        box.vx = 0
        box.aimY = 0
        if (light.moodSteps > FETCH_STEPS) return "done"
        if (!flyThere(light, box.x, box.y - box.height + HOLDS, FETCH_SPEED))
          return "on"
        bothTo(team, "windup")
        return "next"
      case 1: {
        const { grid } = run.rooms[run.at]
        const roof = ceilingAbove(grid, light.x, light.y - light.height)
        const head = hero.y - hero.height
        const y = Math.max(
          roof + light.height + 8,
          head - OVER - box.height + HOLDS,
        )
        flyThere(light, hero.x, y, CARRY_SPEED)
        if (light.moodSteps > CARRY_STEPS || isTorn(box, mouthOf(light)))
          return "done"
        hangUnder(box, mouthOf(light))
        const isOver = Math.abs(hero.x - light.x) < NEAR
        if (!isOver || head - box.y < LEAST_OVER) return "on"
        bothTo(team, "windup")
        return "next"
      }
      case 2: {
        light.vx = 0
        light.vy = 0
        hangUnder(box, mouthOf(light))
        if (light.moodSteps <= HANG_STEPS - SETTLED_AT) {
          const down = hero.y - hero.height / 2 - (box.y - RIM_HANGING)
          const most = Math.max(1, down) * MOST_ASIDE
          const aside = Math.max(-most, Math.min(most, hero.x - box.x))
          const far = Math.hypot(aside, down) || 1
          box.aimX = aside / far
          box.aimY = down / far
        }
        if (light.moodSteps < HANG_STEPS) return "on"
        bothTo(team, "strike")
        return "next"
      }
      default: {
        light.vx = 0
        light.vy = 0
        const isOut = box.moodSteps > LONGEST / SPRING_SPEED + DANGLE_STEPS
        if (!isOut) {
          hangUnder(box, mouthOf(light))
          return "on"
        }
        setMood(light, "rest")
        // All that hangs out of it is too much for two cords.
        daze(box, DAZED_STEPS)
        return "done"
      }
    }
  },
  breaks({ mate: box }) {
    if (!box || box.isGrounded) return
    box.vx = 0
    box.safeSteps = 24
    daze(box, DAZED_STEPS)
  },
}
