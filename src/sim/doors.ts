import { clamp } from "./between"
import type { Body } from "./body"
import { leaveClearing } from "./clearing"
import { colorRoom } from "./color"
import { leaveSpells } from "./conjure"
import { CELL, SCREEN_HEIGHT, SCREEN_WIDTH } from "./grid"
import { moveCraft } from "./craft"
import { wayTo } from "./hidden/hidden"
import { tellKnack } from "./knack"
import { planOf } from "./rooms/plans"
import { type Door, gridWith, isSameScreen, screenAt } from "./rooms/template"
import { callBack } from "./siege"
import { LOOKS_STEPS } from "./sight"
import type { Run } from "./state"
import { kindOf, sendHome } from "./stepFoes"
import { resetTraps } from "./stepTraps"

/** How far inside a side door the hero comes in, clear of the wall. */
const STEP_IN = 6
/** For how long nothing hurts it there. */
const SAFE_STEPS = 40
/** For how long no two foes there do something together. */
const PAIRS_WAIT_STEPS = 70

const planAt = (run: Run, room: number) =>
  planOf(run.castle.rooms[room].template)

/** Puts the hero just inside a door, going on as it came. */
const placeAt = (run: Run, { side, screen, box: door }: Door) => {
  const { hero } = run
  // It comes from a door that may be in another screen of its room.
  const from = screenAt(hero.x, hero.y - hero.height / 2)
  hero.x += (screen.column - from.column) * SCREEN_WIDTH
  hero.y += (screen.row - from.row) * SCREEN_HEIGHT
  const reach = hero.width / 2 + STEP_IN
  if (side === "left") hero.x = door.right + reach
  if (side === "right") hero.x = door.left - reach
  if (side === "left" || side === "right") {
    // It may have jumped in: then it does so here too.
    hero.y = clamp(hero.y, door.top + hero.height, door.bottom)
  } else {
    hero.x = clamp(hero.x, door.left + reach, door.right - reach)
  }
  if (side === "top") hero.y = door.top + hero.height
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

/** Somewhere in a room: the middle of the feet of whoever stands there. */
export type Place = Readonly<{ x: number; y: number }>
/** The number of the door by which one comes back out of a hidden room: there is none. */
export const NO_WAY_BACK = -1

/** Puts the hero down in the middle of a room. */
const putAt = ({ hero }: Run, { x, y }: Place) =>
  Object.assign(hero, {
    x,
    y,
    wasX: x,
    wasY: y,
    vx: 0,
    vy: 0,
    isGrounded: false,
    isJumping: false,
  })

/**
 * Takes the hero into a room, by the door with this number in its plan, or from out of
 * nowhere to a place in it.
 */
export const enterRoom = (run: Run, room: number, by: number | Place) => {
  const isDoor = typeof by === "number"
  const door = isDoor ? planAt(run, room).doors[by] : null
  if (isDoor && !door) throw new Error(`Room ${room} has no door ${by}`)
  leaveClearing(run)
  const left = run.rooms[run.at]
  left.foes = sendHome(left.foes)
  callBack(left)
  run.at = room
  run.enteredBy = isDoor ? by : null
  const { foes } = run.rooms[room]
  if (foes.some(({ kind }) => kindOf(kind).isBoss)) {
    run.rooms[room].grid = gridWith(planAt(run, room), [])
  }
  // They are new ones, as a bot that thinks ahead shares the others with the real run.
  run.rooms[room].foes = foes.map((foe) => ({ ...foe, looks: LOOKS_STEPS }))
  run.shots = []
  resetTraps(run.rooms[room])
  leaveSpells(run)
  // The foes of each room are counted anew.
  Object.assign(run.gear.powers, { flights: [], rolled: [] })
  run.pairRest = Math.max(run.pairRest, PAIRS_WAIT_STEPS)
  run.hero.thrown = null
  run.rooms[room].isVisited = true
  // One without foes takes color as soon as somebody comes.
  colorRoom(run.rooms[room])
  if (door) placeAt(run, door)
  else if (!isDoor) putAt(run, by)
  run.hero.moths = run.stats.moths
  run.hero.safeSteps = Math.max(run.hero.safeSteps, SAFE_STEPS)
  tellKnack(run, "enteredRoom")
  moveCraft(run)
  run.events.push({ type: "room", x: run.hero.x, y: run.hero.y })
}

/** The number of the door that something has just gone out by, or -1. */
export const doorPassed = (
  doors: readonly Door[],
  { x, y, height }: Pick<Body, "x" | "y" | "height">,
): number => {
  const middle = y - height / 2
  const at = screenAt(x, middle)
  return doors.findIndex(({ side, screen, box }) => {
    const { column, row } = screen
    if (side === "left")
      return x < box.left && isSameScreen(at, { column: column - 1, row })
    if (side === "right")
      return x > box.right && isSameScreen(at, { column: column + 1, row })
    if (side === "top")
      return middle < box.top && isSameScreen(at, { column, row: row - 1 })
    return middle > box.bottom && isSameScreen(at, { column, row: row + 1 })
  })
}

/** Under open sky nobody flies out of the picture, where there is no door up there. */
export const stayUnderSky = ({ hero, rooms, at }: Run) => {
  if (hero.isGrounded || hero.y >= hero.height) return
  if (rooms[at].doors.some(({ side }) => side === "top")) return
  hero.y = hero.height
  hero.vy = Math.max(0, hero.vy)
}

/** Takes the hero to the next room when it has gone out of this one. */
export const goThroughDoors = (run: Run) => {
  // The doors of a room are its exits, in the same order.
  const passed = doorPassed(run.rooms[run.at].doors, run.hero)
  const exit = run.castle.rooms[run.at].exits[passed]
  if (!exit) return
  // Out of a hidden room, one comes back to where one went in.
  const way = exit.by === NO_WAY_BACK ? wayTo(run, run.at) : null
  const back = run.rooms[exit.to].pieces.find(({ id }) => id === way?.piece)
  enterRoom(run, exit.to, back ? { x: back.x, y: back.y } : exit.by)
}
