import { crowned } from "@/src/sim/champions/court"
import { enterRoom } from "@/src/sim/doors"
import type { FoeName } from "@/src/sim/foes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { gatherSwarms } from "@/src/sim/foes/swarm"
import { hasFoe, parts } from "@/src/sim/parts"
import { draw, pick, seedRandom } from "@/src/sim/random"
import { createRoom, isWon } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import {
  gridWith,
  readPicture,
  type RoomTemplate,
} from "@/src/sim/rooms/template"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { isInSight } from "@/src/sim/sight"
import { createFoe, fitsAt, kindOf } from "@/src/sim/stepFoes"
import { createBot, LEVELS } from "./bot"
import { outfitFor, type Setting, startWith } from "./measure"

/*
 * How long one foe of a kind takes, alone in one of the rooms where there are foes like it.
 * `npm run balance fair` makes the table of `src/sim/fairSeconds.ts` of it.
 */

/** What a family has spent by the time that it first gets to each part. */
const SPENT = [300, 1200, 2500, 4500, 7000]
/** Who needs longer than this has lost it. */
const LONGEST = 60 * STEPS_PER_SECOND

export type Alone = Readonly<{
  setting: Setting
  foe: FoeName
  isCrowned: boolean
}>

/** Halls in which one of this kind, or of one that moves like it, has a place. */
const homesOf = (foe: FoeName) => {
  const { flies, mark } = kindOf(foe)
  const homes = (Object.keys(rooms) as RoomName[]).flatMap((name) => {
    const template: RoomTemplate = rooms[name]
    if (template.kind !== "hall") return []
    const plan = readPicture(template)
    const room = createRoom(plan, plan.doors, 0, template.furniture)
    return room.foes
      .filter(({ kind }) => !!kindOf(kind).flies === !!flies)
      .filter(({ homeX, homeY }) => fitsAt(foe, room.grid, homeX, homeY))
      .map(({ homeX: x, homeY: y, kind }) => ({
        name,
        x,
        y,
        isOwn: kindOf(kind).mark === mark,
      }))
  })
  const own = homes.filter(({ isOwn }) => isOwn)
  return own.length > 0 ? own : homes
}

/** Seconds from the first sight of it to the last blow, or null if the hero lost. */
export const fightAlone = ({ setting, foe, isCrowned }: Alone) => {
  const part = parts.findIndex((_, i) => hasFoe(i, foe))
  const levels = outfitFor(SPENT[part], setting.random)
  const run: Run = startWith({ ...setting, levels, part })
  run.hunter = null
  const keeper = { random: seedRandom(setting.random + 7) }
  const { name, x, y } = pick(keeper, homesOf(foe))
  const template: RoomTemplate = rooms[name]
  const plan = readPicture(template)
  const at = run.at === 0 ? 1 : 0
  const room = createRoom(plan, plan.doors, 0, template.furniture)
  const plain = createFoe(foe, 9000, x, y)
  const doors = plan.doors.map(({ box }) => box)
  room.foes = []
  const lord = isCrowned ? crowned(plain, room, doors) : plain
  if (!lord) return null
  room.foes = [lord]
  gatherSwarms(room)
  run.rooms[at] = room
  const castleRooms = run.castle.rooms.map((one, i) =>
    i === at ? { ...one, template: name, exits: [] } : one,
  )
  Object.assign(run, { castle: { ...run.castle, rooms: castleRooms } })
  const sides = plan.doors.flatMap(({ side }, i) =>
    side === "left" || side === "right" ? [i] : [],
  )
  enterRoom(run, at, sides[draw(keeper, sides.length)])
  room.grid = gridWith(plan, [])
  const bot = createBot(run, LEVELS[setting.level], keeper)
  // To get to it is a part of it, as in a room one goes from one to the next.
  let seenAt: number | null = null
  const since = () => run.step - (seenAt ?? run.step)
  while (!run.ending && since() < LONGEST && run.step < 2 * LONGEST) {
    const before = since()
    if (room.foes.some((one) => isInSight(one, run))) seenAt ??= run.step
    stepRun(run, bot.input())
    if (isWon(room)) return before / STEPS_PER_SECOND
  }
  return null
}
