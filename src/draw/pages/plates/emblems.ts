import { emblemOf } from "@/src/draw/upgrades"
import { STAGE_WIDTH } from "@/src/draw/size"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Plate } from "./plate"

/** How large each picture is, and how large it is drawn. */
const CELL = 240
const SCALE = 2.1
const COLUMNS = STAGE_WIDTH / CELL

/** Where the large picture of an upgrade is on its plate. */
export const emblemCell = (name: UpgradeName) => {
  const number = Object.keys(upgrades).indexOf(name)
  return {
    x: (number % COLUMNS) * CELL,
    y: Math.floor(number / COLUMNS) * CELL,
    size: CELL,
  }
}

/** The pictures of all upgrades, as large as they are shown when chosen. */
export const emblems: Plate = {
  sun: { x: 0, y: -500 },
  isPieces: true,
  draw(on) {
    for (const name of Object.keys(upgrades) as UpgradeName[]) {
      const { x, y, size } = emblemCell(name)
      const place = { x: x + size / 2, y: y + size / 2, scale: SCALE }
      const cut = on("emblems", place)
      emblemOf(name).draw(cut)
    }
  },
}
