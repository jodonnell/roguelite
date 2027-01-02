import { sinOf } from "@/src/sim/angles"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL } from "@/src/sim/grid"
import { type FoeKind, flyBy, setMood, turnToHero, wayToHero } from "./foe"

const NOTICES = 15 * CELL
const FLIT_SPEED = 6
const FLIT_ACCELERATION = 0.09
/** So much air is between it and the head of the hero, and at least so much. */
const HANGS_OVER = 1.4 * CELL
const LEAST_OVER = 20
/** The swarm hangs in a row, and each has a place of its own there. */
const APART = 58
const PLACES = [0, -1, 1, -2, 2, -3, 3, -4]
const ROWS = 34
const IS_OVER = 30
const IDLE_STEPS = 70
const WINDUP_STEPS = 46
const DROP_SPEED = 16
/** If it finds no floor. */
const DROP_STEPS = 70
/** It lies on the floor for so long. */
const LIES_FOR = 120

/**
 * Little bells that have come off their ropes, and fly about as a swarm. They gather over
 * a hero, and drop one by one, each straight down from where it hangs. Don't stand still:
 * one blow is the end of a bell, and a wide one of several.
 */
export const dingle: FoeKind = {
  name: "Dingle",
  mark: "d",
  width: 38,
  height: 42,
  health: 3,
  weight: 0.5,
  touch: 7,
  flies: true,
  swarm: 4,
  gold: 4,
  goesWith: ["buttress", "rodomontade", "dandelord", "omnibus", "candleback"],
  act(foe, run) {
    const { hero } = run
    const { grid } = run.rooms[run.at]
    // Each jitters in a time of its own, as a fly does.
    const time = foe.moodSteps + foe.id * 23
    const jitter = { x: sinOf(time / 5) * 34, y: sinOf(time / 3.5) * 20 }
    switch (foe.mood) {
      case "idle": {
        const way = wayToHero(foe, run)
        if (way.distance > NOTICES) {
          const [x, y] = [foe.homeX - foe.x, foe.homeY - foe.y]
          flyBy(foe, x + jitter.x, y + jitter.y, FLIT_SPEED, FLIT_ACCELERATION)
          break
        }
        turnToHero(foe, run)
        // The next one closes up, so that there is always one right over the hero.
        const before = run.rooms[run.at].foes.filter(
          ({ kind, id, mood }) =>
            kind === foe.kind && id < foe.id && mood === "idle",
        )
        const place = PLACES[before.length % PLACES.length]
        const head = hero.y - hero.height
        const x = hero.x + place * APART - foe.x
        const y = head - HANGS_OVER - Math.abs(place) * ROWS - foe.y
        const to = { x: x * 2 + jitter.x, y: y * 2 + jitter.y }
        flyBy(foe, to.x, to.y, FLIT_SPEED, FLIT_ACCELERATION)
        const isOver = Math.abs(x) < IS_OVER && foe.y < head - LEAST_OVER
        if (isOver && foe.moodSteps > IDLE_STEPS) setMood(foe, "windup")
        break
      }
      case "windup":
        foe.vx *= 0.7
        // It draws itself up before it lets go.
        foe.vy = -0.5
        if (foe.moodSteps < WINDUP_STEPS) break
        foe.aimY = floorUnder(grid, foe.x, hero.y - 1) ?? hero.y
        setMood(foe, "strike")
        break
      case "strike": {
        foe.vx = 0
        const left = foe.aimY - foe.y
        foe.vy = Math.max(0, Math.min(DROP_SPEED, left))
        const isDown = left < 1 || (foe.isGrounded && foe.moodSteps > 1)
        if (!isDown && foe.moodSteps < DROP_STEPS) break
        foe.vy = 0
        run.events.push({ type: "chime", x: foe.x, y: foe.y })
        setMood(foe, "rest")
        break
      }
      case "rest":
        foe.vx = 0
        foe.vy = 0
        if (foe.moodSteps >= LIES_FOR) setMood(foe, "idle")
        break
    }
  },
}
