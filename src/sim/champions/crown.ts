import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { goldFor, spillCake, spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { champions } from "./index"

/** The health that a champion of this kind has at first. */
export const healthOfChampion = (kind: Foe["kind"]) =>
  Math.round(kindOf(kind).health * (champions[kind]?.health ?? 1))

/** What part of its health a champion has left. Two have it together. */
export const partLeftOf = (run: Run, { kind }: Foe) => {
  const { foes } = run.rooms[run.at]
  const left = foes
    .filter((foe) => foe.reign && foe.kind === kind)
    .reduce((sum, { health }) => sum + health, 0)
  const count = champions[kind]?.isTwo ? 2 : 1
  return left / (healthOfChampion(kind) * count)
}

/** Every other one has a cake, by where it stands: so that it is known beforehand. */
const isOdd = ({ homeX, homeY, id }: Foe) =>
  (Math.floor(homeX / CELL) + Math.floor(homeY / CELL) + id) % 2 === 1

/** Makes a foe the champion of its kind, if that has one. */
export const crown = (foe: Foe): Foe => {
  const champion = champions[foe.kind]
  if (!champion) return foe
  const { width, height } = kindOf(foe.kind)
  return Object.assign(foe, {
    reign: {
      attacks: 0,
      beat: 0,
      greeted: 0,
      hails: 0,
      hasCake: champion.offers || isOdd(foe),
      stolen: 0,
      pact: champion.offers ? "offered" : "",
      dough: 0,
      tapes: [],
      cuts: 0,
      scorn: 0,
    },
    health: healthOfChampion(foe.kind),
    width: Math.round(width * champion.size),
    height: Math.round(height * champion.size) + (champion.crown ?? 0),
  })
}

/** What a champion will leave behind, besides what any of its kind does. */
export const prizeOf = (run: Run, { kind, reign }: Foe) => ({
  gold: goldFor(run, champions[kind]?.gold ?? 0),
  // Behind gates there is one in the hoard.
  hasCake: !!reign?.hasCake && !run.rooms[run.at].siege?.gates.length,
  /** The blueprint of this part, which comes down once the room is won. */
  hasPiece: run.gear.due === run.at,
})

export const leaveReward = (run: Run, foe: Foe) => {
  const { kind, x, y, height } = foe
  champions[kind]?.falls?.(foe, run)
  // Of two, it is the last one that leaves it.
  const { foes } = run.rooms[run.at]
  if (foes.some((one) => one !== foe && one.reign && one.kind === kind)) return
  const middle = y - height / 2
  spillGold(run, champions[kind]?.gold ?? 0, x, middle)
  if (prizeOf(run, foe).hasCake) spillCake(run, x, middle)
  run.events.push({ type: "crownFell", x, y: middle, kind })
}
