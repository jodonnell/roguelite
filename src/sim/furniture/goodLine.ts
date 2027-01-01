import { spillCake, spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** So many lines has the poem, and the first was there. */
export const LINES = 4
export const PAGE = { wide: 356, high: 204 } as const
const GOLD = 60

const pageUnder = ({ x }: Piece, run: Run) =>
  run.rooms[run.at].pieces.find(
    (page) => page.kind === "goodLine" && Math.abs(page.x - x) < PAGE.wide / 2,
  )

/** A drop that somebody has knocked off the pen comes down here, and is a line. */
export const writeLine = (nib: Piece, run: Run) => {
  const page = pageUnder(nib, run)
  if (!page || page.length >= LINES) return
  page.length += 1
  page.steps = 0
  tell(run, page, "writes")
  if (page.length < LINES) return
  setState(page, "done")
  tell(run, page, "done")
  spillGold(run, GOLD, page.x, page.y - PAGE.high)
  spillCake(run, page.x, page.y - PAGE.high)
}

/** A page with the one good line of a poet on it. `length` is how many it has by now. */
export const goodLine: FurnitureKind = {}
