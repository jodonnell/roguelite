import type { TrapName } from "@/src/sim/traps"
import type { TrapPlan } from "@/src/sim/traps/trap"
import { FLOOR } from "./stage"

/** One of each trap, as it may be in a hall. */
export const PLANS: Readonly<Record<TrapName, TrapPlan>> = {
  snapfolio: {
    kind: "snapfolio",
    column: 12,
    row: FLOOR - 2,
    columns: 4,
    rows: 2,
  },
}
