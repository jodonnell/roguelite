import type { HeroName } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import type { Feats } from "./feats"

/** What a deed is good for. Each is small: it is done for the pane. */
export type Reward =
  | Readonly<{ type: "gold"; gold: number }>
  /** From now on children of the family are called that, too. */
  | Readonly<{ type: "first" | "last"; name: string }>
  /** Every heir is a little better, or each who is this hero. */
  | Readonly<{
      type: "boon"
      words: string
      onlyFor?: HeroName
      change: (stats: Stats) => void
    }>

/** Something that is remembered for as long as there is a family. */
export type Deed = Readonly<{
  name: string
  /** What there is to do, in one line. Of a folly it is only told afterwards. */
  how: string
  reward: Reward
  /** Looked at after each step of a run. */
  inRun?: (run: Run, feats: Feats) => boolean
  /** Looked at when a run is over, and when something was bought. */
  inFamily?: (legacy: Legacy) => boolean
}>

export const gold = (amount: number): Reward => ({ type: "gold", gold: amount })
export const health = (more: number, onlyFor?: HeroName): Reward => ({
  type: "boon",
  words: `${more} more health`,
  onlyFor,
  change(stats) {
    stats.health += more
  },
})
/** Part of all the gold there is. */
export const thrift = (percent: number): Reward => ({
  type: "boon",
  words: `${percent}% more gold`,
  change(stats) {
    stats.goldShare *= 1 + percent / 100
  },
})
export const haste = (percent: number): Reward => ({
  type: "boon",
  words: `${percent}% faster feet`,
  change(stats) {
    stats.speed *= 1 + percent / 100
  },
})
export const strength = (percent: number): Reward => ({
  type: "boon",
  words: `${percent}% harder blows`,
  change(stats) {
    stats.damage *= 1 + percent / 100
  },
})

export const hasWon = ({ ending }: Run) => ending === "won"
export const hasFallen = ({ ending }: Run) => ending === "fallen"
