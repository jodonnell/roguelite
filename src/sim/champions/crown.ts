import type { Foe } from "@/src/sim/foes/foe"
import { spillCake, spillGold } from "@/src/sim/loot"
import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { champions } from "./index"

/** One in so many leaves a cake. */
const CAKE_ODDS = 4

/** The health that a champion of this kind has at first. */
export const healthOfChampion = (kind: Foe["kind"]) =>
  Math.round(kindOf(kind).health * (champions[kind]?.health ?? 1))

/** Makes a foe the champion of its kind, if that has one. */
export const crown = (foe: Foe): Foe => {
  const champion = champions[foe.kind]
  if (!champion) return foe
  const { width, height } = kindOf(foe.kind)
  return Object.assign(foe, {
    reign: { attacks: 0, beat: 0 },
    health: healthOfChampion(foe.kind),
    width: Math.round(width * champion.size),
    height: Math.round(height * champion.size) + (champion.crown ?? 0),
  })
}

/** What a champion leaves behind, besides what any of its kind does. */
export const leaveReward = (run: Run, { kind, x, y, height }: Foe) => {
  const middle = y - height / 2
  spillGold(run, champions[kind]?.gold ?? 0, x, middle)
  // Behind gates there is one in the hoard.
  const hasHoard = !!run.rooms[run.at].siege?.gates.length
  if (!hasHoard && draw(run, CAKE_ODDS) === 0) spillCake(run, x, middle)
  run.events.push({ type: "crownFell", x, y: middle, kind })
}
