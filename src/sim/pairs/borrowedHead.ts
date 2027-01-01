import { CELL } from "@/src/sim/grid"
import { boltAt, strikeFoes, topOf } from "@/src/sim/foes/rodomontade"
import { setMood, turnToHero } from "@/src/sim/foes/foe"
import { bothTo, daze, flyThere, type Pair } from "./pair"

const WITHIN = 11 * CELL
const FETCH_SPEED = 7.5
const FETCH_STEPS = 130
/** So much air is between the bell and the head of the hero. */
const OVER = 1.3 * CELL
const NEAR = 20
/** It keeps over the hero, but is slower than who runs. */
const KEEPS_SPEED = 4.2
const WINDUP_STEPS = 78
const SET_STEPS = 26
const STRIKE_STEPS = 14
const DAZED_STEPS = 120

/**
 * A rod that wants to be sure of who is the highest: a bell hangs itself over the head of
 * the hero, and the lightning goes for that. Run, and it is left behind a little. Knock
 * the bell away, and nobody is as high as the rod.
 */
export const borrowedHead: Pair = {
  name: "Borrowed Head",
  leads: ["rodomontade"],
  mates: ["dingle"],
  fits({ lead, mate }, { hero }) {
    return (
      lead.isGrounded &&
      Math.hypot(lead.x - mate.x, lead.y - mate.y) < WITHIN &&
      Math.abs(hero.x - lead.x) < WITHIN &&
      Math.abs(hero.x - lead.x) > 2 * CELL &&
      Math.abs(hero.y - lead.y) < 4 * CELL
    )
  },
  act(team, run, beat) {
    const { lead: rod, mate: bell } = team
    const { hero, rooms, at } = run
    const over = { x: hero.x, y: hero.y - hero.height - OVER }
    rod.vx = 0
    switch (beat) {
      case 0: {
        turnToHero(rod, run)
        if (rod.moodSteps > FETCH_STEPS) return "done"
        flyThere(bell, over.x, over.y, FETCH_SPEED)
        if (Math.hypot(bell.x - over.x, bell.y - over.y) > NEAR) return "on"
        bothTo(team, "windup")
        rod.attack = ""
        return "next"
      }
      case 1: {
        const isSet = rod.moodSteps >= WINDUP_STEPS - SET_STEPS
        if (isSet) {
          bell.vx = 0
          bell.vy = 0
        } else flyThere(bell, over.x, over.y, KEEPS_SPEED)
        if (!rod.bolt?.isSet) {
          const head = { x: bell.x, top: bell.y - bell.height }
          rod.bolt = boltAt(head, rooms[at].grid, isSet)
        }
        if (rod.moodSteps < WINDUP_STEPS) return "on"
        bothTo(team, "strike")
        return "next"
      }
      default:
        bell.vx = 0
        bell.vy = 0
        if (rod.moodSteps <= 1 && rod.bolt) {
          // It is made for being rung.
          bell.safeSteps = Math.max(bell.safeSteps, 2)
          strikeFoes(rod, rod.bolt, run)
          run.events.push({ type: "chime", x: bell.x, y: bell.y })
        }
        if (rod.moodSteps < STRIKE_STEPS) return "on"
        rod.bolt = null
        setMood(rod, "rest")
        daze(bell, DAZED_STEPS)
        return "done"
    }
  },
  breaks({ lead: rod, mate: bell }, run) {
    if (bell) daze(bell, DAZED_STEPS)
    if (!rod?.bolt) return
    // What was called comes in any case, and now nobody is as high as who called it.
    const { grid } = run.rooms[run.at]
    strikeFoes(rod, boltAt({ x: rod.x, top: topOf(rod) }, grid, true), run)
    rod.bolt = null
  },
}
