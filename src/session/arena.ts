import { boxOf } from "@/src/sim/body"
import { boldnessAt } from "@/src/sim/climb"
import { isFree } from "@/src/sim/champions/court"
import { crown } from "@/src/sim/champions/crown"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { NO_WAY_HOME } from "@/src/sim/homeward"
import { holdersOf } from "@/src/sim/hunter/hunter"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createRoom, nextIdIn } from "@/src/sim/room"
import type { RoomName } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { LOOKS_STEPS } from "@/src/sim/sight"
import type { Room, Run } from "@/src/sim/state"
import { createFoe, fitsAt, kindOf } from "@/src/sim/stepFoes"
import type { Meeting } from "./meeting"

/*
 * A plain, wide room without a way out, in which one meets one monster again and again.
 * It is the first room of a run, made anew before anybody is in it, so nothing of this
 * has to be known to the rules.
 */

const picture = readPicture(String.raw`
################################################################
####//....................................................\\####
##//........................................................\\##
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#..............................................................#
#.......------....................................------.......#
#..............................................................#
#......................@.......................................#
################################################################
################################################################
`)
const hero = picture.marks[0]

/** In each part it is cut from the same glass as this hall. */
const LIKE: readonly RoomName[] = [
  "wickWalk",
  "lowGallery",
  "atticBeams",
  "twinTowers",
  "countingRoom",
]

/** The first stands so far before the hero, and what flies is so high. */
const AWAY = 8 * CELL
const HIGH = 2 * CELL
const APART = 1.5 * CELL
const LEAST_AWAY = 5 * CELL

const BACK_AFTER = 2 * STEPS_PER_SECOND
/** Before that, its place is shown for so long. */
const SHOWN_FOR = 1 * STEPS_PER_SECOND
/** One still sees what has felled the hero, and is up again. */
const ANEW_AFTER = 0.6 * STEPS_PER_SECOND

/** Puts one more as near as there is room for it to where it should be. */
const place = (
  room: Room,
  { kind, isChampion }: Meeting,
  others: readonly Foe[],
  from: Readonly<{ x: number; facing: number }>,
): Foe => {
  const y = hero.y - (kindOf(kind).flies ? HIGH : 0)
  const wanted = from.x + from.facing * AWAY
  const columns = room.grid[0].map((_, column) => (column + 0.5) * CELL)
  const made = columns
    .filter((x) => fitsAt(kind, room.grid, x, y))
    .map((x) => {
      const foe = createFoe(kind, nextIdIn(room) + others.length, x, y)
      return isChampion ? crown(foe) : foe
    })
    .filter((foe) => isFree(room, boxOf(foe)))
    .filter(({ x }) => Math.abs(x - from.x) >= LEAST_AWAY)
    .toSorted((a, b) => Math.abs(a.x - wanted) - Math.abs(b.x - wanted))
  const isApart = ({ x, width }: Foe) =>
    others.every(
      (one) => Math.abs(one.x - x) >= (one.width + width) / 2 + APART,
    )
  const foe = made.find(isApart) ?? made[0]
  if (!foe) throw new Error(`There is no room for ${kind}`)
  foe.facing = foe.x < from.x ? 1 : -1
  foe.looks = LOOKS_STEPS
  return foe
}

const placeAll = (room: Room, meeting: Meeting, from: Run["hero"]): Foe[] => {
  const all: Foe[] = []
  while (all.length < meeting.count) all.push(place(room, meeting, all, from))
  return all
}

/** Makes the first room of a run that hasn't begun yet the one for this meeting. */
export const enterArena = (run: Run, meeting: Meeting) => {
  const { castle, part, at } = run
  const room = createRoom(picture, [], 1)
  const halfWay = Math.ceil(castle.rooms[castle.boss].away / 2)
  room.boldness = boldnessAt(halfWay, castle, part)
  room.isVisited = true
  // Nothing is paid here, and no time is kept.
  room.clearing = { fair: 0, worth: 0, began: null, isDone: true, more: null }
  // There is always one more to come, so the fight is never over.
  room.siege = {
    state: "won",
    gates: [],
    doors: [],
    count: 1,
    waves: [[meeting.kind]],
    hasLord: false,
    homes: [],
    coming: [],
    steps: 0,
    bars: [],
  }
  run.castle = {
    ...castle,
    rooms: castle.rooms.map((one, i) =>
      i === at ? { ...one, template: LIKE[part], exits: [] } : one,
    ),
  }
  run.rooms[at] = room
  run.secrets.laid = []
  run.homeward = NO_WAY_HOME
  run.hasMap = false
  // No page led here that tells where one is, and nobody has to be told.
  run.began = -1
  const { x, y } = hero
  Object.assign(run.hero, { x, y, wasX: x, wasY: y, vx: 0, facing: 1 })
  room.foes = placeAll(room, meeting, run.hero)
  room.lostFoes = room.foes.length
}

/**
 * Called after each step. Brings back those who have fallen, and takes away what they left.
 * Tells whether the hero has fallen, and begins anew.
 */
export const stepArena = (run: Run, meeting: Meeting): boolean => {
  const room = run.rooms[run.at]
  const { siege } = room
  room.loot = []
  run.gold = 0
  if (run.ending) return run.endingSteps >= ANEW_AFTER
  if (!siege) return false
  if (holdersOf(room).length > 0) {
    siege.steps = 0
    return false
  }
  siege.steps += 1
  if (siege.steps === BACK_AFTER - SHOWN_FOR)
    siege.coming = placeAll(room, meeting, run.hero)
  if (siege.steps < BACK_AFTER) return false
  for (const foe of siege.coming) {
    room.foes.push(foe)
    run.events.push({ type: "arrived", x: foe.x, y: foe.y - foe.height / 2 })
  }
  siege.coming = []
  // Who is felled at once comes back as well.
  siege.steps = 0
  return false
}
