import { boxOf, type Box, type Direction } from "@/src/sim/body"
import { type FurnitureName, allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import type { Run } from "@/src/sim/state"
import { play, runIn } from "../play"

/** What is in each of these rows of an open room, around its middle column. */
type Rows = Readonly<Record<number, string>>

const COLUMNS = 32

/** An open room, with one kind of furniture in it wherever a 1 is. */
export const roomWith = (kind: FurnitureName, rows: Rows, height = 12): Run => {
  const inside = Array.from({ length: height - 2 }, (_, i) => {
    const marks = rows[i + 1] ?? ""
    const before = Math.floor((COLUMNS - 2 - marks.length) / 2)
    return `#${".".repeat(before)}${marks}`.padEnd(COLUMNS - 1, ".") + "#"
  })
  const wall = "#".repeat(COLUMNS)
  const run = runIn([wall, ...inside, wall].join("\n"), {
    furniture: { 1: kind },
  })
  run.hero.isGrounded = false
  return run
}

export const pieceOf = (run: Run, which = 0) => run.rooms[run.at].pieces[which]
const kindIn = (run: Run): FurnitureKind => allFurniture()[pieceOf(run).kind]

export const ledgeOf = (run: Run, which = 0) => {
  const ledge = kindIn(run).ledges?.(pieceOf(run), run)[which]
  if (!ledge) throw new Error("It has no such ledge")
  return ledge
}

/** Puts the hero just over a ledge, in the middle of it, and lets it come down. */
export const setOn = (run: Run, which = 0, speed = 1) => {
  const { left, right, y } = ledgeOf(run, which)
  Object.assign(run.hero, {
    x: (left + right) / 2,
    y: y - 1,
    vx: 0,
    vy: speed,
    isGrounded: false,
    move: "free",
  })
  return play(run, {}, 1)
}

/** Strikes one of its boxes. */
export const strikeAt = (run: Run, which = 0, way?: Direction) => {
  if (way) run.hero.facing = way
  const box: Box =
    kindIn(run).boxes?.(pieceOf(run), run)[which] ?? boxOf(run.hero)
  return strikeFurniture(run, box, [])
}
