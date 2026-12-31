import { OPPOSITE } from "./castle"
import { colorRoom } from "./color"
import { CELL, ROOM_COLUMNS, ROOM_ROWS } from "./grid"
import type { Hero } from "./hero"
import { rooms } from "./rooms"
import { gridWith, readPicture, type Side } from "./rooms/template"
import type { Run } from "./state"
import { kindOf, sendHome } from "./stepFoes"

/** How far inside a side door the hero comes in, clear of the wall. */
const STEP_IN = 6
/** For how long nothing hurts it there. */
const SAFE_STEPS = 40
/** For how long no two foes there do something together. */
const PAIRS_WAIT_STEPS = 100

const planAt = (run: Run, room: number) =>
  readPicture(rooms[run.castle.rooms[room].template].picture)

const clamp = (value: number, from: number, to: number) =>
  Math.max(from, Math.min(to, value))

/** Puts the hero just inside a door, going on as it came. */
const placeAt = (run: Run, side: Side) => {
  const { hero } = run
  const door = planAt(run, run.at).doors[side]
  if (!door) throw new Error(`Room ${run.at} has no door at the ${side}`)
  const reach = hero.width / 2 + STEP_IN
  if (side === "left") hero.x = door.right + reach
  if (side === "right") hero.x = door.left - reach
  if (side === "left" || side === "right") {
    // It may have jumped in: then it does so here too.
    hero.y = clamp(hero.y, door.top + hero.height, door.bottom)
  } else {
    hero.x = clamp(hero.x, door.left + reach, door.right - reach)
  }
  if (side === "top") hero.y = hero.height
  if (side === "bottom") {
    // It stands on the platforms over the door.
    hero.y = door.top - CELL
    hero.vy = 0
    hero.isGrounded = true
    hero.isJumping = false
  }
  hero.wasX = hero.x
  hero.wasY = hero.y
}

export const enterRoom = (run: Run, room: number, enteredBy: Side) => {
  const left = run.rooms[run.at]
  left.foes = sendHome(left.foes)
  run.at = room
  run.enteredBy = enteredBy
  const { foes } = run.rooms[room]
  if (foes.some(({ kind }) => kindOf(kind).isBoss)) {
    run.rooms[room].grid = gridWith(planAt(run, room), [])
  }
  run.shots = []
  run.pairRest = Math.max(run.pairRest, PAIRS_WAIT_STEPS)
  run.hero.thrown = null
  run.rooms[room].isVisited = true
  // One without foes takes color as soon as somebody comes.
  colorRoom(run.rooms[room])
  placeAt(run, enteredBy)
  run.hero.moths = run.stats.moths
  run.hero.safeSteps = Math.max(run.hero.safeSteps, SAFE_STEPS)
  run.events.push({ type: "room", x: run.hero.x, y: run.hero.y })
}

const sideOutside = ({ x, y, height }: Hero): Side | null => {
  const middle = y - height / 2
  if (x < 0) return "left"
  if (x > ROOM_COLUMNS * CELL) return "right"
  if (middle < 0) return "top"
  if (middle > ROOM_ROWS * CELL) return "bottom"
  return null
}

/** Takes the hero to the next room when it has gone out of this one. */
export const goThroughDoors = (run: Run) => {
  const side = sideOutside(run.hero)
  if (!side) return
  const next = run.castle.rooms[run.at].exits[side]
  if (next !== undefined) enterRoom(run, next, OPPOSITE[side])
}
