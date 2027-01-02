import { atHand } from "@/src/sim/atHand"
import { type Piece, tell } from "@/src/sim/furniture/piece"
import { wantsToTake } from "@/src/sim/hero"
import { pick } from "@/src/sim/random"
import { isWon } from "@/src/sim/room"
import { type Place, spotsIn } from "@/src/sim/secrets/places"
import { put } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { farthestFrom } from "./flight"
import { type Hunter, hunterOf } from "./hunter"
import { doorsFrom, isBeforeLord, isOpenTo } from "./roads"

/*
 * As long as the hunter wears the hat of somebody whom it has felled, its bell hangs somewhere in each part
 * of the castle. Whoever rings it has it come at once, and stay until one of them is
 * done for. Nobody has to.
 */

/** How much room there is around it, in cells. Much is better for a fight. */
const NEEDS = [
  { aside: 4, over: 6 },
  { aside: 2, over: 5 },
  { aside: 1, over: 4 },
]

/**
 * The rooms that it can be called into. It would be a danger to a way home, so none has
 * both.
 */
const roomsFor = (run: Run): number[] => {
  const { rooms, homeward } = run
  const all = rooms.flatMap((_, room) =>
    isOpenTo(run, room) &&
    !isBeforeLord(run, room) &&
    nextDoorTo(run, room) &&
    homeward.ways.every((way) => way.room !== room)
      ? [room]
      : [],
  )
  const isQuiet = (room: number) => rooms[room].siege === null
  return [...all.filter(isQuiet), ...all.filter((room) => !isQuiet(room))]
}

/** A room from which it is there at once, if there is any. */
const nextDoorTo = (run: Run, room: number): number | undefined =>
  [...doorsFrom(run, room)].find(([, far]) => far === 1)?.[0]

export const placeBell = (run: Run) => {
  if (!hunterOf(run) || run.hoard.kept.length === 0) return
  // From numbers of its own, so that the castle is the same without it.
  const keeper = { random: (run.random ^ 0x0be11) >>> 0 }
  for (const need of NEEDS) {
    const places = roomsFor(run).flatMap((room) => {
      const spots: Place[] = spotsIn(run, room, need)
      return spots.length > 0 ? [{ room, spots }] : []
    })
    if (places.length === 0) continue
    const { room, spots } = places[0]
    put({ run }, room, "purseBell", pick(keeper, spots))
    return
  }
}

/** Whether it can be rung now: not while anybody fights there. */
export const canCall = (run: Run): boolean =>
  hunterOf(run)?.mood === "prowls" &&
  isWon(run.rooms[run.at]) &&
  nextDoorTo(run, run.at) !== undefined

const wake = (hunter: Hunter) =>
  Object.assign(hunter, {
    mood: "hunts",
    isCalled: true,
    hasSeen: false,
    hunts: hunter.hunts + 1,
    appetite: 1,
    steps: 0,
    lost: 0,
    idle: 0,
    to: null,
    fresh: hunter.foe.health,
  } satisfies Partial<Hunter>)

/** So many cells from the door it is then: soon there, but one hears it first. */
const COMES_FROM = 13

/** Has it come to where the hero is, by its bell if there is one. */
export const callHunter = (run: Run, bell?: Piece) => {
  const hunter = hunterOf(run)
  const room = nextDoorTo(run, run.at)
  if (!hunter || room === undefined || !canCall(run)) return
  wake(hunter)
  if (bell) {
    tell(run, bell, "rings")
    run.events.push({ type: "hunter", what: "calls", x: bell.x, y: bell.y })
  }
  if (hunter.room === run.at) return
  const { exits } = run.castle.rooms[room]
  // The doors of a room are in the order of its exits.
  const way = Math.max(
    0,
    exits.findIndex(({ to }) => to === run.at),
  )
  const { box } = run.rooms[room].doors[way]
  const door = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 }
  const { x, y } = farthestFrom(run.rooms[room].grid, door, COMES_FROM)
  const { foe } = hunter
  hunter.room = room
  const low = y + foe.height / 2
  Object.assign(foe, { x, y: low, wasX: x, wasY: low })
}

/** The bell in the room where the hero is, for as long as it can be rung. */
export const bellIn = (run: Run): Piece | undefined => {
  const bell = run.rooms[run.at].pieces.find(({ kind }) => kind === "purseBell")
  return bell && canCall(run) ? bell : undefined
}

/** It is rung with the key that opens and takes things, and with nothing else. */
export const ringBell = (run: Run) => {
  const { hero } = run
  if (!wantsToTake(hero) || hero.move !== "free" || run.ending) return
  const { bell } = atHand(run)
  if (!bell) return
  hero.takeWait = 0
  callHunter(run, bell)
}
