import { butterKnife } from "./butterKnife"
import { butterflyNet } from "./butterflyNet"
import { fallingPiano } from "./fallingPiano"
import { gossip } from "./gossip"
import { heldBreath } from "./heldBreath"
import { slipstream } from "./slipstream"
import type { Foe } from "@/src/sim/foes/foe"
import { levelFor } from "@/src/sim/heirs"
import type { Blow, Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import type { Trick } from "./trick"

/** The upgrades that do more than their stats say. */
const allTricks = (): Partial<Record<UpgradeName, Trick>> => ({
  butterKnife,
  butterflyNet,
  fallingPiano,
  gossip,
  heldBreath,
  slipstream,
})

/** It is only made when it is asked for, as some of them need files that need this. */
let known: readonly (readonly [UpgradeName, Trick])[] | null = null
const tricksOf = () =>
  (known ??= Object.entries(allTricks()) as [UpgradeName, Trick][])

/** Goes through those that the family has, with their levels. */
const each = (run: Run, tell: (trick: Trick, level: number) => void) => {
  for (const [name, trick] of tricksOf()) {
    const level = levelFor(run.heir, run.levels, name)
    if (level > 0) tell(trick, level)
  }
}

export const beginTricks = (run: Run) =>
  each(run, (trick, level) => trick.begins?.(run, level))

export const stepBought = (run: Run) => {
  if (run.ending) return
  each(run, (trick, level) => trick.step?.(run, level))
}

export const hearBought = (run: Run) => {
  if (run.ending) return
  each(run, (trick, level) => trick.hear?.(run, level))
}

const isOwn = ({ kind }: Blow) => kind !== "find"

export const sharpen = (run: Run, blow: Blow) => {
  if (!isOwn(blow)) return
  each(run, (trick, level) => {
    blow.damage *= trick.blow?.(run, blow, level) ?? 1
  })
}

export const tellLanded = (run: Run, blow: Blow) => {
  if (!isOwn(blow)) return
  each(run, (trick, level) => trick.hit?.(run, blow, level))
}

export const tellGone = (run: Run, foe: Foe) =>
  each(run, (trick, level) => trick.felled?.(run, foe, level))

export const tellSlipped = (run: Run, harm: Harm) =>
  each(run, (trick, level) => trick.slipped?.(run, harm, level))

export const tellWounded = (run: Run, lost: number) =>
  each(run, (trick, level) => trick.hurt?.(run, lost, level))
