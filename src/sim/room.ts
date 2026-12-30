import { gridWith, type Plan, type Side } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, foeByMark } from "./stepFoes"

export const createRoom = (plan: Plan, open: readonly Side[]): Room => ({
  grid: gridWith(plan, open),
  isVisited: false,
  foes: plan.marks.flatMap(({ mark, x, y }, id) => {
    const kind = foeByMark(mark)
    return kind ? [createFoe(kind, id, x, y)] : []
  }),
})
