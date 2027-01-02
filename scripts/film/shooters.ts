import type { FoeName } from "@/src/sim/foes"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/*
 * Those that shoot from across the room, by themselves and beside walkers: `npm run film shooters`.
 */

const KITCHEN = { room: "sunkenKitchen" as RoomName, floor: 34, column: 12 }
const ATTIC = { room: "bookStairs" as RoomName, floor: 34, column: 36 }

const staged = (
  where: typeof KITCHEN,
  foes: (run: Run) => void,
  press?: Press,
  steps = 260,
): Scene =>
  inRoom({
    ...where,
    steps,
    skips: 24,
    stage(run) {
      alone(run)
      foes(run)
    },
    press,
  })

const shoots = (where: typeof KITCHEN, kind: FoeName) => (): Scene =>
  staged(where, (run) => {
    run.hero.safeSteps = 999
    put(run, kind, { away: 7, health: 99 })
  })

/** Somebody walks up to it, and hits it until it falls. */
const meets = (where: typeof KITCHEN, kind: FoeName, health: number) => () =>
  staged(
    where,
    (run) => {
      put(run, kind, { away: 8, health })
    },
    (at, { hero, rooms, at: room }) => {
      const [foe] = rooms[room].foes
      if (at < 110 || !foe) return {}
      const isNear = Math.abs(foe.x - hero.x) < 130
      return { right: !isNear, attack: isNear && at % 18 < 3 }
    },
  )

export const shooterFilms: Readonly<Record<string, () => Scene>> = {
  "shooters-mortar": shoots(KITCHEN, "mortarboard"),
  "shooters-bust": shoots(ATTIC, "blunderbust"),
  "shooters-mortar-met": meets(KITCHEN, "mortarboard", 26),
  "shooters-bust-met": meets(ATTIC, "blunderbust", 30),
}
