import { setMood } from "@/src/sim/foes/foe"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import { daze, flyThere, type Pair } from "./pair"

const WITHIN = 10 * CELL
const FETCH_SPEED = 8
const FETCH_STEPS = 110
const LIGHT_STEPS = 26
/** From where it flies over the hero: so far aside, and so high above its feet. */
const ASIDE = 5.5 * CELL
const ABOVE = 5 * CELL
const THERE_STEPS = 90
const THERE_SPEED = 9
const HOLD_STEPS = 30
const FLIGHT_SPEED = 8
const FLIGHT_STEPS = 88
/** Between two embers there is room to stand. */
const EMBERS_APART = 156
const DAZED_STEPS = 70

/**
 * A book sets itself alight at a candle, and flies over the hero with its pages
 * dropping. Stand where none falls, or swat it.
 */
export const torch: Pair = {
  name: "Torch",
  leads: ["biter"],
  mates: ["candleback"],
  fits({ lead, mate }, { hero, rooms, at }) {
    const { grid } = rooms[at]
    return (
      mate.isGrounded &&
      Math.hypot(lead.x - mate.x, lead.y - mate.y) < WITHIN &&
      Math.abs(hero.x - mate.x) < WITHIN &&
      ceilingAbove(grid, hero.x, hero.y - hero.height) <
        hero.y - ABOVE - lead.height
    )
  },
  act(team, run, beat) {
    const { lead: book, mate: candle } = team
    const { hero } = run
    // It holds still for the book, and then looks on.
    candle.vx = 0
    switch (beat) {
      case 0:
        book.facing = candle.x < book.x ? -1 : 1
        if (book.moodSteps > FETCH_STEPS) return "done"
        if (
          !flyThere(book, candle.x, candle.y - candle.height - 24, FETCH_SPEED)
        )
          return "on"
        setMood(book, "windup")
        return "next"
      case 1:
        book.vx = 0
        book.vy = 0
        if (book.moodSteps < LIGHT_STEPS) return "on"
        book.facing = book.x < hero.x ? 1 : -1
        setMood(book, "windup")
        return "next"
      case 2: {
        const { grid } = run.rooms[run.at]
        const last = (grid[0].length - 2) * CELL
        const from = hero.x - book.facing * ASIDE
        const x = Math.max(2 * CELL, Math.min(last, from))
        const isThere = flyThere(book, x, hero.y - ABOVE, THERE_SPEED)
        if (!isThere && book.moodSteps < THERE_STEPS) return "on"
        book.aimX = hero.x
        setMood(book, "windup")
        return "next"
      }
      case 3:
        book.vx = -book.facing * 0.8
        book.vy = 0
        if (book.moodSteps < HOLD_STEPS) return "on"
        setMood(book, "strike")
        return "next"
      default: {
        book.vx = book.facing * FLIGHT_SPEED
        book.vy = 0
        // One of them comes down right where the hero was.
        const passed = (x: number) => Math.floor((x - book.aimX) / EMBERS_APART)
        if (passed(book.x) !== passed(book.x + book.vx)) {
          launch(run, {
            look: "ember",
            size: 30,
            damage: 11,
            gravity: 0.24,
            x: book.x,
            y: book.y,
            vx: 0,
            vy: 0,
          })
        }
        const isStopped = book.hitWall && book.moodSteps > 1
        if (!isStopped && book.moodSteps < FLIGHT_STEPS) return "on"
        daze(book, DAZED_STEPS)
        return "done"
      }
    }
  },
}
