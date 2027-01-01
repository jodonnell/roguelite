import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { sillOf } from "@/src/sim/lordDoors"
import { parts } from "@/src/sim/parts"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { newRun } from "../../test/sim/play"
import { bosses } from "./lords"
import { gameOf, type Scene } from "./stage"

/* The great doors of the lords, and who stands before them. */

/** Somebody comes to the great door of a lord, waits a little, and goes in. */
const atLordDoor = (
  hall: RoomName,
  {
    isKnown = false,
    isSmall = false,
    seed = 1,
    hero = "bellguard" as HeroName,
  },
): Scene => {
  const part = bosses.findIndex(([, name]) => name === hall)
  const at = parts.findIndex(({ boss }) => boss === hall)
  if (part < 0) throw new Error("Nobody lives there")
  // A lodger comes from another part.
  const of = isSmall ? (at + 1) % parts.length : at
  const doorIn = (one: Run) =>
    one.lordDoors.find((door) => door.isSmall === isSmall && door.lord === hall)
  let run: Run | null = null
  for (let i = seed; !run && i < seed + 200; i += 1) {
    const made = newRun({
      seed: i,
      part: of,
      ringer: { name: "Wren", hero, quirk: "goodNapper" },
      candles: isSmall ? ["lodger"] : [],
      met: isKnown ? [hall] : [],
    })
    if (doorIn(made)) run = made
  }
  const door = run && doorIn(run)
  if (!run || !door) throw new Error("No castle has this door")
  const { hero: one, rooms: built } = run
  run.at = door.room
  const room = built[door.room]
  Object.assign(room, { foes: [], siege: null, isVisited: true, color: 1 })
  const way = door.side === "left" ? -1 : 1
  // It drops in, as there may be a slope.
  const y = door.box.bottom - 3 * CELL
  const x = sillOf(door) - way * 10 * CELL
  Object.assign(one, { x, wasX: x, y, wasY: y, facing: way })
  const go = { [door.side]: true }
  let since = 0
  return {
    game: gameOf(run),
    steps: isKnown ? 210 : 270,
    step(buttons, step) {
      if (!run) return
      const isThere = Math.abs(one.x - sillOf(door)) < 2.6 * CELL
      if (isThere && run.at === door.room) since += 1
      const isPressing = since >= 50 && since < 54
      const walks = step > 20 && !isThere && run.at === door.room
      stepRun(run, { ...buttons, ...(walks ? go : {}), up: isPressing })
    },
  }
}

/** Nobody has a door. */
const withDoors = bosses.filter(([, hall]) =>
  parts.some(({ boss }) => boss === hall),
)

export const lordDoorFilms = Object.fromEntries(
  withDoors.flatMap(([, hall]) => [
    [`lord-door-${hall}`, () => atLordDoor(hall, {})],
    [`lord-known-${hall}`, () => atLordDoor(hall, { isKnown: true, seed: 9 })],
    [`lord-lodger-${hall}`, () => atLordDoor(hall, { isSmall: true })],
  ]),
)
