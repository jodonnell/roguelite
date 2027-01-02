import { WINDUP_STEPS } from "@/src/sim/foes/battledore"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { bothTo, flyThere, type Pair } from "./pair"

const WITHIN = 13 * CELL
/** So far from the hero each of them stands, to begin with. */
const ASIDE = 5.5 * CELL
const PLACES_STEPS = 110
const PLACES_SPEED = 7.5
/** So long it takes aim before the first one. */
const SERVES_AFTER = WINDUP_STEPS
const SPEED = 7.3
const FASTER = 0.3
const DAMAGE = 12
/** It is hit from one to the other so often. */
export const PASSES = 5
/** At the knees of the hero, and well over its head. */
const LOW = 26
const HIGH = 2.9 * CELL
/** The next one gets to where the chick will come. */
const STEPS_ACROSS = 7
const REACH = 40
const LOST_STEPS = 190

/** How high the chick comes by, over this floor: low and high by turns. */
export const chickHeight = (pass: number, floor: number) =>
  floor - (pass % 2 === 0 ? LOW : HIGH)

const chickOf = ({ shots }: Run, { id }: Foe): Shot | undefined =>
  shots.find(({ look, by }) => look === "chick" && by === id)

/** Where its feet are to hit something at this height. They don't touch the floor. */
const feetFor = ({ height }: Foe, pass: number, floor: number) =>
  Math.min(floor - 4, chickHeight(pass, floor) + height / 2)

/** Gets ready to hit it as high as this one has to come, and looks at the other. */
const hold = (foe: Foe, other: Foe, pass: number, floor: number) => {
  foe.facing = other.x < foe.x ? -1 : 1
  foe.vx = 0
  const away = feetFor(foe, pass, floor) - foe.y
  foe.vy = Math.max(-STEPS_ACROSS, Math.min(STEPS_ACROSS, away / 3))
}

const swat = (run: Run, from: Foe, to: Foe, owner: Foe, pass: number) => {
  const speed = SPEED + pass * FASTER
  const y = chickHeight(pass, owner.aimY)
  const way = to.x < from.x ? -1 : 1
  const chick = chickOf(run, owner)
  const flight = { x: from.x + way * 40, y: y + 15, vx: way * speed, vy: 0 }
  if (chick) Object.assign(chick, flight, { age: 0 })
  else {
    launch(run, {
      look: "chick",
      size: 34,
      damage: DAMAGE,
      gravity: 0,
      by: owner.id,
      ...flight,
    })
  }
  from.facing = way
  run.events.push({
    type: "antic",
    foe: "battledore",
    what: "swats",
    x: from.x,
    y,
  })
}

/** Whether there is nothing but air from here to there. */
const isOpen = ({ rooms, at }: Run, from: number, to: number, y: number) => {
  const [left, right] = from < to ? [from, to] : [to, from]
  for (let x = left; x <= right; x += CELL / 2) {
    if (isStoneAt(rooms[at].grid, x, y)) return false
  }
  return true
}

/** Where the two of them play, if there is room for it: how far to the left and right. */
const courtFor = (run: Run) => {
  const { hero } = run
  const ends = [-ASIDE, ASIDE].map((far) => hero.x + far)
  const isFree = [LOW, HIGH].every((high) =>
    isOpen(run, ends[0] - CELL, ends[1] + CELL, hero.y - high),
  )
  return isFree ? ends : null
}

/**
 * Two rackets hit one chick to each other, and the hero is the net. It comes by at the
 * knees and over the head by turns: jump, stand, jump. Or hit it, and it is their fault.
 */
export const doubles: Pair = {
  name: "Mixed Doubles",
  leads: ["battledore"],
  mates: ["battledore"],
  fits({ lead, mate }, run) {
    const { hero } = run
    return (
      hero.isGrounded &&
      // The left one serves, so that each two are found once.
      lead.x < mate.x &&
      [lead, mate].every(
        (foe) =>
          Math.hypot(foe.x - hero.x, foe.y - hero.y) < WITHIN &&
          !chickOf(run, foe),
      ) &&
      !!courtFor(run)
    )
  },
  act(team, run, beat) {
    const { lead, mate } = team
    const { hero } = run
    if (beat === 0) {
      if (hero.isGrounded || !lead.aimY) lead.aimY = hero.y
      const court = courtFor(run)
      if (lead.moodSteps > PLACES_STEPS || !court) return "done"
      const y = feetFor(lead, 0, lead.aimY)
      const isThere = [
        flyThere(lead, court[0], y, PLACES_SPEED),
        flyThere(mate, court[1], y, PLACES_SPEED),
      ]
      lead.facing = 1
      mate.facing = -1
      if (!isThere.every(Boolean)) return "on"
      bothTo(team, "windup")
      return "next"
    }
    const pass = beat - 2
    const [from, to] = pass % 2 === 0 ? [lead, mate] : [mate, lead]
    if (beat === 1) {
      hold(lead, mate, 0, lead.aimY)
      hold(mate, lead, 0, lead.aimY)
      if (lead.moodSteps < SERVES_AFTER) return "on"
      bothTo(team, "strike")
      swat(run, lead, mate, lead, 0)
      return "next"
    }
    const chick = chickOf(run, lead)
    // Somebody has hit it, or it has hit somebody.
    const isLost = !chick || chick.isDown || chick.isFriendly
    if (isLost || lead.moodSteps > LOST_STEPS) {
      bothTo(team, "rest")
      return "done"
    }
    // Who gets it next waits for it there, and then shows where it will send it.
    const left = Math.abs(to.x - chick.x)
    hold(from, to, pass + 2, lead.aimY)
    hold(to, from, pass, lead.aimY)
    if (left > REACH + Math.abs(chick.vx)) return "on"
    if (pass + 1 >= PASSES) {
      bothTo(team, "rest")
      return "done"
    }
    setMood(lead, "strike")
    setMood(to, "strike")
    swat(run, to, from, lead, pass + 1)
    return "next"
  },
}
