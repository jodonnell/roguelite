import { type Box, isClear } from "./body"
import { fitsAt } from "./stepFoes"
import { isLockedTo } from "./candles/keys"
import { tellOf } from "./candles/candles"
import type { Castle } from "./castle"
import { CELL, cellAt, isStoneAt } from "./grid"
import type { RoomName } from "./rooms"
import type { Door } from "./rooms/template"
import type { Input } from "./input"
import { NO_INPUT, UP_HEARS_STEPS, UP_WAIT_STEPS } from "./input"
import type { Room, Run } from "./state"
import { calmBefore, isOnThreshold, rowsFor, sillOf } from "./threshold"

export { sillOf }

/*
 * The great doors: each lord has one before its hall, shut, and nobody gets through but
 * by the key that takes things up. Where one can be is in `threshold.ts`, and `castle.ts`
 * sees to it. Until it opens, its doorway is as solid as the wall.
 */

export type LordDoor = Door & {
  /** The room that it is in, and the hall behind it. */
  readonly room: number
  readonly to: number
  readonly lord: RoomName
  /** A lodger has a smaller one. */
  readonly isSmall: boolean
  /** How many rows it is high. */
  readonly rows: number
  /** One of the family has been through one like it. */
  readonly isKnown: boolean
  state: "shut" | "opening" | "open"
  /** For how many steps it has been so. */
  steps: number
  /** For so many steps more it remembers that somebody has pressed the key. */
  asked: number
  /** The key was pressed while a blow threw the hero, which may land far from it. */
  isThrown: boolean
}

/** It opens for so long before one goes in, for who doesn't know its lord. */
export const OPENING_STEPS = 56
/** One can press the key a little too soon. */
const ASKED_STEPS = 18
/** What else the key takes comes first, and it waits for that. */
const HEARS_AFTER = UP_HEARS_STEPS + 1
/** How far from its sill one may stand. */
const OPENED_WITHIN = 4 * CELL
/** Should something hold the hero up on its way in, it is there after so long. */
const LONGEST_WAY = 90

export const lordDoorIn = (run: Pick<Run, "lordDoors" | "at">, room = run.at) =>
  run.lordDoors.find((door) => door.room === room)

const cellsOf = function* ({ left, right, top, bottom }: Box) {
  for (let row = top / CELL; row < bottom / CELL; row += 1) {
    for (let column = left / CELL; column < right / CELL; column += 1) {
      yield [column, row] as const
    }
  }
}

/** Hangs a door before the hall of each lord, and shuts it. */
export const hangDoors = (
  { rooms: places, boss, lodger }: Castle,
  rooms: readonly Room[],
  met: readonly RoomName[],
): LordDoor[] =>
  [lodger, boss].flatMap((hall) => {
    if (hall === null) return []
    // Behind a lodger the castle goes on: one comes to it by the first of its doors.
    const [{ to: room, by }] = places[hall].exits
    const exit = places[room].exits.findIndex(({ door }) => door === by)
    const door = rooms[room].doors[exit]
    const lord = places[hall].template
    const rows = rowsFor(rooms[room].grid, door)
    const { grid, doors } = rooms[room]
    rooms[room].threshold = calmBefore(door)
    rooms[room].pieces = rooms[room].pieces.filter(
      (piece) => !isOnThreshold(rooms[room], piece),
    )
    // Jars there would only hide it.
    rooms[room].props = rooms[room].props.filter(
      (prop) => !isOnThreshold(rooms[room], prop),
    )
    rooms[room].painted = { grid: grid.map((cells) => [...cells]), doors }
    for (const [column, row] of cellsOf(door.box)) grid[row][column] = "solid"
    return [
      {
        ...door,
        room,
        to: hall,
        lord,
        isSmall: hall === lodger,
        rows,
        isKnown: met.includes(lord),
        state: "shut" as const,
        steps: 0,
        asked: 0,
        isThrown: false,
      },
    ]
  })

/** Has the foes of a room stand clear of its great door, or stay away. */
export const clearThreshold = (room: Room, door: Door) => {
  const calm = calmBefore(door)
  const way = door.side === "left" ? 1 : -1
  const isFree = (kind: Room["foes"][number]["kind"], x: number, y: number) =>
    fitsAt(kind, room.grid, x, y) &&
    room.foes.every(
      (other) => Math.abs(other.x - x) > CELL || Math.abs(other.y - y) > CELL,
    )
  room.foes = room.foes.filter((foe) => {
    if (!isOnThreshold(room, foe)) return true
    const edge = way > 0 ? calm.right : calm.left
    for (let aside = 0.5; aside < 8; aside += 1) {
      const x = edge + way * aside * CELL
      const under = cellAt(
        room.grid,
        Math.floor(x / CELL),
        Math.floor(door.box.bottom / CELL),
      )
      if (under !== "solid" || !isFree(foe.kind, x, foe.y)) continue
      // A slope or a wall may begin right behind it.
      const isIn = isStoneAt(room.grid, x, foe.y - 1)
      if (isIn || !isClear({ ...foe, x }, room.grid)) continue
      Object.assign(foe, { x, wasX: x, homeX: x })
      return true
    }
    return false
  })
  room.lostFoes = room.foes.length
}

/** Whether the hero is on its way in: then it does nothing else, and nothing harms it. */
export const isGoingIn = (run: Run): boolean =>
  lordDoorIn(run)?.state === "opening"

/** What the hero does by itself on its way in, whatever is pressed. */
export const inputAtDoor = (run: Run, input: Input): Input => {
  const door = lordDoorIn(run)
  if (door?.state !== "opening") return input
  return { ...NO_INPUT, [door.side]: isWalking(door) }
}
const isWalking = ({ isKnown, steps }: LordDoor) =>
  isKnown || steps >= OPENING_STEPS

/** Whether a key of the Turnkey is still missing for this door: see `candles/`. */
const isLocked = (run: Run, { to }: LordDoor): boolean => isLockedTo(run, to)

/**
 * Whether the hero stands where it can open the door of this room. Whoever has pressed
 * the key as a blow threw them away from it still can from where they come to.
 */
export const canOpenDoor = (run: Run): boolean => {
  const door = lordDoorIn(run)
  return !!door && !isLocked(run, door) && isBeforeDoor(run)
}

const isBeforeDoor = (run: Run): boolean => {
  const door = lordDoorIn(run)
  const { hero, rooms, at } = run
  return (
    door?.state === "shut" &&
    rooms[at].siege?.state !== "shut" &&
    hero.isGrounded &&
    hero.y === door.box.bottom &&
    (door.isThrown || Math.abs(hero.x - sillOf(door)) < OPENED_WITHIN)
  )
}

const open = (run: Run, door: LordDoor) => {
  const { grid } = run.rooms[door.room]
  for (const [column, row] of cellsOf(door.box)) grid[row][column] = "empty"
  Object.assign(door, { state: "opening", steps: 0, asked: 0 })
  const { hero } = run
  hero.facing = door.side === "left" ? -1 : 1
  if (!door.isKnown) hero.vx = 0
  if (!run.met.includes(door.lord)) run.met = [...run.met, door.lord]
  const { left, right, top, bottom } = door.box
  run.events.push({
    type: "lordDoor",
    lord: door.lord,
    isKnown: door.isKnown,
    x: (left + right) / 2,
    y: (top + bottom) / 2,
  })
}

/** Its locks hold, and are heard. */
const rattle = (run: Run, door: LordDoor) => {
  // Else the key would be heard again in the next step.
  Object.assign(door, { asked: 0, isThrown: false })
  run.hero.takeWait = 0
  const y = door.box.bottom - 3 * CELL
  tellOf(run, "turnkey", "rattles", { x: sillOf(door), y })
}

/** Whether it was asked to open, and not for something else that the key does. */
const isAsked = (run: Run, door: LordDoor): boolean => {
  const { hero } = run
  const { attack, spell, conjure } = hero.held
  const isForBlow = attack || spell || conjure || hero.isUpSpent
  if (!isOnThreshold(run.rooms[run.at], hero)) {
    Object.assign(door, { asked: 0, isThrown: false })
    return false
  }
  // What else is taken up here has heard of the key before, and used it up.
  if (hero.takeWait > 0) {
    door.asked = ASKED_STEPS - UP_WAIT_STEPS + hero.takeWait + 1
    if (hero.move === "hurt") door.isThrown = true
  }
  if (isForBlow || run.finds.offer || run.folk.talk) {
    hero.takeWait = 0
    door.asked = 0
  }
  // Somebody who is being hurt can ask for it already.
  if (hero.move === "free") door.asked = Math.max(0, door.asked - 1)
  if (door.asked === 0) door.isThrown = false
  return door.asked > 0 && door.asked <= ASKED_STEPS - HEARS_AFTER
}

/** Opens the great door of this room when it is asked to, and leads the hero in. */
export const stepLordDoors = (run: Run) => {
  for (const door of run.lordDoors) {
    if (door.state === "opening" && door.room !== run.at) door.state = "open"
  }
  const door = lordDoorIn(run)
  if (!door || run.ending) return
  door.steps += 1
  const { hero } = run
  if (door.state === "shut") {
    if (isAsked(run, door) && isBeforeDoor(run) && hero.move === "free") {
      if (isLocked(run, door)) rattle(run, door)
      else open(run, door)
    }
  }
  if (door.state !== "opening") return
  hero.safeSteps = Math.max(hero.safeSteps, 2)
  if (!isWalking(door)) {
    // It is held where it was, whatever pulls at it.
    Object.assign(hero, { x: hero.wasX, vx: 0 })
  } else if (door.steps > OPENING_STEPS + LONGEST_WAY) {
    hero.x = door.side === "left" ? door.box.left - 1 : door.box.right + 1
    hero.y = door.box.bottom
  }
}
