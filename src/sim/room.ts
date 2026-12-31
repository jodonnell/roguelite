import { findLeaves } from "./leaves"
import { PROPS, propByMark } from "./props"
import { gridWith, type Plan, type Side } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, foeByMark } from "./stepFoes"
import { createTraps } from "./stepTraps"
import type { TrapPlan } from "./traps/trap"

/** A number that nothing in a room has yet. */
export const nextIdIn = ({ foes, props }: Room) =>
  Math.max(-1, ...[...foes, ...props].map(({ id }) => id)) + 1

export const createRoom = (
  plan: Plan,
  open: readonly Side[],
  startColor: number,
  traps: readonly TrapPlan[] = [],
): Room => {
  const foes = plan.marks.flatMap(({ mark, x, y }, id) => {
    const kind = foeByMark(mark)
    return kind ? [createFoe(kind, id, x, y)] : []
  })
  const grid = gridWith(plan, open)
  return {
    grid,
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
    traps: createTraps(traps, grid),
  }
}
