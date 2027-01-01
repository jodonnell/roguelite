import { middleOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { tellCraft, type Way } from "./way"

/*
 * The moat net takes all whom it meets onto the boat at once, and all of them leave it
 * with one throw. What is too heavy for it stirs up twice as much of the moat.
 * `knacks/angler.ts` asks for that.
 */

export type NetCraft = { of: "net" }

/** What comes up out of the moat with one blow on somebody heavy. */
export const NET_BRINGS = 2

export const isNet = ({ stats }: Pick<Run, "stats">) => stats.way === "net"

export const tellCaught = (run: Run, foe: Foe) =>
  tellCraft(run, "net", "caught", middleOf(foe))

export const tellSlung = (run: Run, count: number) => {
  const { x, y, height } = run.hero
  const at = { x, y: y - height }
  tellCraft(run, "net", "slung", at, { force: count / 3 })
}

export const net: Way<NetCraft> = { create: () => ({ of: "net" }) }
