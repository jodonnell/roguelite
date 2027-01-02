import { cosOf, sinOf } from "@/src/sim/angles"
import { isLedgeAhead } from "@/src/sim/body"
import { type Foe, setMood, turnToHero } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import { bothTo, daze, flyThere, type Pair } from "./pair"

const WITHIN = 10 * CELL
const FETCH_SPEED = 8
const FETCH_STEPS = 120
const WINDUP_STEPS = 52
const RAM_SPEED = 10.5
const RAM_STEPS = 80
/** It rings so often on its way, and the notes fly up to both sides. */
const CHIME_EVERY = 24
const NOTE_SPEED = 5
const NOTE_STEPS = 74
const NOTE_WAYS = [-0.36, -0.64]
const DAZED_STEPS = 90

/** Where it hangs: over the back of the neck. */
const perch = (goat: Foe) => ({
  x: goat.x - goat.facing * goat.width * 0.12,
  y: goat.y - goat.height * 0.82,
})

/**
 * A bell hangs itself around the neck of a bookend, which rams, and it rings at
 * every few steps. Go behind them, or jump between two chimes.
 */
export const bellwether: Pair = {
  name: "Bellwether",
  leads: ["buttress"],
  mates: ["dingle"],
  fits({ lead, mate }, { hero }) {
    return (
      lead.isGrounded &&
      Math.hypot(lead.x - mate.x, lead.y - mate.y) < WITHIN &&
      Math.abs(hero.x - lead.x) < WITHIN &&
      Math.abs(hero.x - lead.x) > 3 * CELL &&
      Math.abs(hero.y - lead.y) < 2 * CELL
    )
  },
  act(team, run, beat) {
    const { lead: goat, mate: bell } = team
    const { x, y } = perch(goat)
    const hangOn = () => {
      bell.facing = goat.facing
      bell.vx = x + goat.vx - bell.x
      bell.vy = y - bell.y
    }
    switch (beat) {
      case 0:
        goat.vx = 0
        turnToHero(goat, run)
        if (goat.moodSteps > FETCH_STEPS) return "done"
        if (!flyThere(bell, x, y, FETCH_SPEED)) return "on"
        bothTo(team, "windup")
        return "next"
      case 1:
        goat.vx = 0
        hangOn()
        if (goat.moodSteps < WINDUP_STEPS) return "on"
        bothTo(team, "strike")
        return "next"
      default: {
        const { grid } = run.rooms[run.at]
        const isStopped =
          (goat.hitWall && goat.moodSteps > 1) ||
          isLedgeAhead(goat, grid, goat.facing)
        if (isStopped || goat.moodSteps >= RAM_STEPS) {
          goat.vx = 0
          if (isStopped) run.events.push({ type: "thud", x: goat.x, y: goat.y })
          daze(goat, DAZED_STEPS)
          setMood(bell, "rest")
          bell.vy = -5
          return "done"
        }
        goat.vx = goat.facing * RAM_SPEED
        hangOn()
        if (goat.moodSteps % CHIME_EVERY === 1) {
          const middle = bell.y - bell.height / 2
          run.events.push({ type: "chime", x: bell.x, y: middle })
          for (const way of NOTE_WAYS) {
            launch(run, {
              look: "note",
              size: 28,
              damage: 9,
              gravity: 0,
              x: bell.x,
              y: middle,
              vx: cosOf(way * Math.PI) * NOTE_SPEED,
              vy: sinOf(way * Math.PI) * NOTE_SPEED,
              lasts: NOTE_STEPS,
            })
          }
        }
        return "on"
      }
    }
  },
}
