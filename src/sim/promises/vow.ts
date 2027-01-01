import type { FoeName } from "@/src/sim/foes"
import type { Ancestor, Legacy } from "@/src/sim/legacy"
import type { Hat } from "@/src/sim/lucky/luck"
import type { Keeper } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"

/*
 * What somebody promises before it goes in. Each kind is made of what those before it
 * have lived through, and is a file of its own. Nobody is worse off for breaking one.
 */

type Pays = Readonly<{
  /** So much gold is at home as soon as it is kept. */
  pays: number
}>
type Of = Readonly<{
  /** Whom it is for. */
  of: Hat
  /** In which part of the castle that one fell. */
  part: number
  /** Nobody went in after that one. */
  isLast: boolean
}>

export type HatVow = Readonly<{ kind: "hat" }> & Of & Pays
export type ScoreVow = Readonly<{ kind: "score"; foe: FoeName }> & Of & Pays
export type GoldVow = Readonly<{ kind: "gold"; gold: number }> & Pays
/** To get into a part where nobody has been, or after the last of them, to win. */
export type FirstVow = Readonly<{ kind: "first"; part: number }> & Pays
export type Vow = HatVow | ScoreVow | GoldVow | FirstVow

/** How it stands with the promise of a run. */
export type Sworn = {
  vow: Vow
  isKept: boolean
  /** There is enough gold, and it only has to get home. */
  hasEnough: boolean
  /** In which step of the run it was kept. */
  keptAt: number
  /** Where the hat lies, if it does in this part, and nobody has it yet. */
  place: Readonly<{ room: number; x: number; y: number }> | null
  /** In which room the one is that has it on, if that is in this part. */
  foe: Readonly<{ room: number }> | null
  /** All the hats that there are to be had. */
  hats: readonly Hat[]
  /** The purse that is with them. */
  gold: number
  /** What nobody has picked up yet of the gold that was lost. */
  due: number
}

/** What there is to make promises of. */
export type Past = Readonly<{
  family: readonly Ancestor[]
  /** What one of the last runs had in its purse. */
  usual: number
}> &
  Pick<Legacy, "deepest" | "wins">

export type VowKind<One extends Vow> = Readonly<{
  /** All that could be promised now, the best first. */
  offers: (past: Past) => readonly One[]
  /** Puts what it is about into this part of the castle. */
  lay?: (run: Run, sworn: Sworn, vow: One, keeper: Keeper) => void
  /** Whether it is kept in this step. */
  isKept: (run: Run, sworn: Sworn, vow: One) => boolean
}>

const LEAST_PAY = 40
const ROUND = 10
/** Of what is in the purse, about so much gets home: the rest is lost in falls. */
const GETS_HOME = 0.65

/** A part of what a usual run brings home, as a round sum. */
export const payFor = ({ usual }: Past, share: number): number => {
  const pay = usual * GETS_HOME * share
  return Math.max(LEAST_PAY, Math.round(pay / ROUND) * ROUND)
}
