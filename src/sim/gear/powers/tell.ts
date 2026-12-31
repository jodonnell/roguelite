import type { SetName } from "@/src/sim/gear"
import type { Run } from "@/src/sim/state"

type Place = Readonly<{ x: number; y: number }>

/** Shows that a set does something here, as far as this, in a word of its own. */
export const tellPower = (
  run: Run,
  set: SetName,
  what: string,
  { x, y }: Place = { x: run.hero.x, y: run.hero.y - run.hero.height / 2 },
  reach = 60,
) => run.events.push({ type: "power", set, what, x, y, reach })

/** Whether a swing begins to hit in this step. */
export const isCutting = ({ hero, stats }: Run) =>
  hero.move === "swing" && hero.moveSteps === stats.windup
