import type { Foe } from "@/src/sim/foes/foe"
import { holdersOf } from "@/src/sim/hunter/hunter"
import type { Room, Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { tellOf } from "./candles"

/** A sore loser does one step more after this many. */
const ONE_MORE_AFTER = 2
/** What it leaves behind, as many times as others do. */
const PAYS = 2

/** The only foe that is left of several, if there is one. */
const lastOf = (room: Room): Foe | null => {
  const { lostFoes, siege } = room
  if (siege && (siege.waves.length > 0 || siege.coming.length > 0)) return null
  const left = holdersOf(room).filter(({ kind }) => kind !== "treasurer")
  if (left.length !== 1 || lostFoes < 2) return null
  const [last] = left
  return last.kind === "glimmer" || kindOf(last.kind).isBoss ? null : last
}

export const soreLoser: Candle = {
  name: "The Sore Loser",
  rule: "The last enemy of each room gets faster. It also pays double. Only in rooms with three enemies or more.",
  riches: 0.05,
  flame: "#ffb03a",
  step(run) {
    const last = lastOf(run.rooms[run.at])
    if (!last || last.isSore || run.ending) return
    last.isSore = true
    const { x, y, height } = last
    tellOf(run, "soreLoser", "sore", { x, y: y - height / 2 }, height)
  },
}

/** Whether a foe does two steps in this one. It never hurries its warning. */
export const isHurried = (
  { isSore, mood, stunSteps }: Foe,
  { step }: Run,
): boolean =>
  isSore && mood !== "windup" && stunSteps === 0 && step % ONE_MORE_AFTER === 0

export const payOf = ({ isSore }: Foe, gold: number) =>
  isSore ? gold * PAYS : gold
