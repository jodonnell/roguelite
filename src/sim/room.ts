import type { FurnitureName } from "./furniture"
import { createPiece, type Piece } from "./furniture/piece"
import { CELL } from "./grid"
import { holdersOf } from "./hunter/hunter"
import { findLeaves } from "./leaves"
import { PROPS, propByMark } from "./props"
import { type Door, gridWith, type Plan } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, foeByMark } from "./stepFoes"
import { createTraps } from "./stepTraps"
import type { TrapPlan } from "./traps/trap"

/** A number that nothing in a room has yet, nor anybody who is about to come there. */
export const nextIdIn = ({ foes, props, pieces, siege }: Room) => {
  const all = [...foes, ...props, ...pieces, ...(siege?.coming ?? [])]
  return Math.max(-1, ...all.map(({ id }) => id)) + 1
}

/** The furniture of a room. Marks of a kind that touch are one piece, in their middle. */
const findPieces = (
  { marks }: Plan,
  furniture: Readonly<Record<string, FurnitureName>>,
): Piece[] => {
  const isNext = (i: number) =>
    i > 0 &&
    marks[i - 1].mark === marks[i].mark &&
    marks[i - 1].y === marks[i].y &&
    marks[i - 1].x + CELL === marks[i].x
  return marks.flatMap(({ mark, x, y }, id) => {
    const kind = furniture[mark]
    if (!kind || isNext(id)) return []
    let last = id
    while (last + 1 < marks.length && isNext(last + 1)) last += 1
    const middle = (x + marks[last].x) / 2
    return [createPiece(kind, id, middle, y, last - id + 1)]
  })
}

/** Whether no foe is left in a room, and none is still to come. */
export const isWon = (room: Room): boolean =>
  holdersOf(room).length === 0 &&
  !room.siege?.waves.length &&
  !room.siege?.coming.length

export const createRoom = (
  plan: Plan,
  open: readonly Door[],
  startColor: number,
  furniture: Readonly<Record<string, FurnitureName>> = {},
  traps: readonly TrapPlan[] = [],
  isHigh = false,
): Room => {
  const foes = plan.marks.flatMap(({ mark, x, y }, id) => {
    const kind = foeByMark(mark)
    return kind ? [createFoe(kind, id, x, y)] : []
  })
  const grid = gridWith(plan, open)
  return {
    grid,
    painted: null,
    screens: plan.screens,
    doors: open,
    leaves: findLeaves(grid),
    isVisited: false,
    color: startColor,
    startColor,
    lostFoes: foes.length,
    fallen: [],
    riches: 1,
    boldness: 0,
    foes,
    props: plan.marks.flatMap(({ mark, x, y }, id) => {
      const kind = propByMark(mark)
      return kind ? [{ kind, id, x, y, hits: PROPS[kind].hits }] : []
    }),
    pieces: findPieces(plan, furniture),
    loot: [],
    traps: createTraps(traps, grid),
    lecterns: [],
    siege: null,
    clearing: null,
    threshold: null,
    isHigh,
    firm: null,
    spikes: grid.flatMap((cells, row) =>
      cells.flatMap((cell, column) =>
        cell === "spikes" ? [{ column, row }] : [],
      ),
    ),
  }
}
