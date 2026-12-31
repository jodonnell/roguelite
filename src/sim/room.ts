import { findLeaves } from "./leaves"
import { PROPS, propByMark } from "./props"
import { gridWith, type Plan, type Side } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, foeByMark } from "./stepFoes"
import { createTraps } from "./stepTraps"
import type { TrapPlan } from "./traps/trap"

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
    foes,
    props: plan.marks.flatMap(({ mark, x, y }, id) => {
      const kind = propByMark(mark)
      return kind ? [{ kind, id, x, y, hits: PROPS[kind].hits }] : []
    }),
    loot: [],
    traps: createTraps(traps, grid),
  }
}
