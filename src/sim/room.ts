import { gridWith, type Plan, type Side } from "./rooms/template"
import type { Room } from "./state"

export const createRoom = (plan: Plan, open: readonly Side[]): Room => ({
  grid: gridWith(plan, open),
  isVisited: false,
})
