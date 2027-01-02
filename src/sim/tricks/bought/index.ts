import { dogEar } from "./dogEar"
import { doorKnocker } from "./doorKnocker"
import { fallingPiano } from "./fallingPiano"
import { firmHandshake } from "./firmHandshake"
import { helpingHand } from "./helpingHand"
import { henWings } from "./henWings"
import { leakySack } from "./leakySack"
import { longGoodbye } from "./longGoodbye"
import { longLook } from "./longLook"
import { longSecond } from "./longSecond"
import { packedTrunk } from "./packedTrunk"
import { secondWave } from "./secondWave"
import { thunderHooves } from "./thunderHooves"
import { youngest } from "./youngest"
import type { Foe } from "@/src/sim/foes/foe"
import { levelFor } from "@/src/sim/heirs"
import type { Blow, Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import type { Trick } from "./trick"

/** The upgrades that do more than their stats say. */
const allTricks = (): Partial<Record<UpgradeName, Trick>> => ({
  dogEar,
  doorKnocker,
  fallingPiano,
  firmHandshake,
  helpingHand,
  henWings,
  leakySack,
  longGoodbye,
  longLook,
  longSecond,
  packedTrunk,
  secondWave,
  thunderHooves,
  youngest,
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

/** Whether one of them stops this before it hurts the hero. */
export const isMetBy = (run: Run, harm: Harm): boolean => {
  let isMet = false
  each(run, (trick, level) => {
    isMet ||= trick.meets?.(run, harm, level) ?? false
  })
  return isMet
}

export const tellSlipped = (run: Run, harm: Harm) =>
  each(run, (trick, level) => trick.slipped?.(run, harm, level))

export const tellWounded = (run: Run, lost: number) =>
  each(run, (trick, level) => trick.hurt?.(run, lost, level))
