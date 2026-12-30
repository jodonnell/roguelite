import { PROPS, propByMark } from "./props"
import { gridWith, type Plan, type Side } from "./rooms/template"
import type { Room } from "./state"
import { createFoe, foeByMark } from "./stepFoes"

export const createRoom = (
  plan: Plan,
  open: readonly Side[],
  startColor: number,
): Room => {
  const foes = plan.marks.flatMap(({ mark, x, y }, id) => {
    const kind = foeByMark(mark)
    return kind ? [createFoe(kind, id, x, y)] : []
  })
  return {
    grid: gridWith(plan, open),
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
  }
}
