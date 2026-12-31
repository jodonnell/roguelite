import { findLeaves } from "./leaves"
import { PROPS, propByMark } from "./props"
import { type Door, gridWith, type Plan } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, foeByMark } from "./stepFoes"

/** A number that nothing in a room has yet. */
export const nextIdIn = ({ foes, props }: Room) =>
  Math.max(-1, ...[...foes, ...props].map(({ id }) => id)) + 1

/** Whether no foe is left in a room, and none is still to come. */
export const isWon = ({ foes, siege }: Room): boolean =>
  foes.length === 0 && !siege?.waves.length && !siege?.coming.length

export const createRoom = (
  plan: Plan,
  open: readonly Door[],
  startColor: number,
): Room => {
  const foes = plan.marks.flatMap(({ mark, x, y }, id) => {
    const kind = foeByMark(mark)
    return kind ? [createFoe(kind, id, x, y)] : []
  })
  const grid = gridWith(plan, open)
  return {
    grid,
    screens: plan.screens,
    doors: open,
    leaves: findLeaves(grid),
    isVisited: false,
    color: startColor,
    startColor,
    lostFoes: foes.length,
    fallen: [],
    riches: 1,
    foes,
    props: plan.marks.flatMap(({ mark, x, y }, id) => {
      const kind = propByMark(mark)
      return kind ? [{ kind, id, x, y, hits: PROPS[kind].hits }] : []
    }),
    loot: [],
    siege: null,
    stands: [],
  }
}
