import { CELL } from "@/src/sim/grid"
import { WALL_HIGH } from "@/src/sim/furniture/thinWall"
import { isSameScreen, screenAt } from "@/src/sim/rooms/template"
import type { Room, Run } from "@/src/sim/state"
import { type Cells, isAllStone } from "./open"
import { type Place, shuffled, spotsIn } from "./places"
import { laidWith, put, type SecretKind } from "./secret"

/** How far the hollow goes in, in cells. */
const DEEP = 3

type Hollow = Readonly<{ place: Place; way: 1 | -1 }>

const isInRoom = ({ screens }: Room, { column, row, wide, high }: Cells) =>
  [column, column + wide - 1].every((x) =>
    [row, row + high - 1].every((y) =>
      screens.some((one) => isSameScreen(one, screenAt(x * CELL, y * CELL))),
    ),
  )

/** Where stone is thick enough beside a floor, with a cell of it left all round. */
const hollowsIn = (run: Run, at: number): Hollow[] => {
  const room = run.rooms[at]
  return spotsIn(run, at, { aside: 0, over: WALL_HIGH }).flatMap((place) =>
    ([1, -1] as const).flatMap((way) => {
      const column = Math.floor(place.x / CELL)
      const around: Cells = {
        column: way > 0 ? column + 1 : column - DEEP - 1,
        row: place.y / CELL - WALL_HIGH - 1,
        wide: DEEP + 1,
        high: WALL_HIGH + 2,
      }
      return isAllStone(room.grid, around) && isInRoom(room, around)
        ? [{ place, way }]
        : []
    }),
  )
}

export const thinWall: SecretKind = {
  sign: "A hairline crack in the lead of a wall, with light behind it.",
  answer: "Dash through it, or strike it a few times.",
  lay(site) {
    const { run, keeper, rooms } = site
    for (const room of rooms) {
      const [hollow] = shuffled(keeper, hollowsIn(run, room))
      if (!hollow) continue
      const { place, way } = hollow
      const face = { x: place.x + (way * CELL) / 2, y: place.y }
      const part = put(site, room, "thinWall", face, { vx: way, length: DEEP })
      const inside = { x: face.x + way * 1.9 * CELL, y: place.y - 82 }
      const keepsake = put(site, room, "keepsake", inside)
      return laidWith({ kind: "thinWall", room, parts: [part], keepsake })
    }
    return null
  },
}
