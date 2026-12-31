import { bakersDozen } from "./bakersDozen"
import { barnacles } from "./barnacles"
import { boilingOver } from "./boilingOver"
import { butterKnife } from "./butterKnife"
import { butterflyNet } from "./butterflyNet"
import { doorKnocker } from "./doorKnocker"
import { dripDrip } from "./dripDrip"
import { evensong } from "./evensong"
import { fallingPiano } from "./fallingPiano"
import { gossip } from "./gossip"
import { heldBreath } from "./heldBreath"
import { helpingHand } from "./helpingHand"
import { inkFingers } from "./inkFingers"
import { interruption } from "./interruption"
import { juggler } from "./juggler"
import { looseShoe } from "./looseShoe"
import { looseStitch } from "./looseStitch"
import { lostProperty } from "./lostProperty"
import { nestEgg } from "./nestEgg"
import { oldGrudges } from "./oldGrudges"
import { overripe } from "./overripe"
import { readAloud } from "./readAloud"
import { rudeFlowers } from "./rudeFlowers"
import { secondWave } from "./secondWave"
import { slipstream } from "./slipstream"
import { spiltMilk } from "./spiltMilk"
import { thunderHooves } from "./thunderHooves"
import { welcomeMat } from "./welcomeMat"
import { wholeFamily } from "./wholeFamily"
import type { Foe } from "@/src/sim/foes/foe"
import { levelFor } from "@/src/sim/heirs"
import type { Blow, Harm } from "@/src/sim/heroes/knacks/knack"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import type { Trick } from "./trick"

/** The upgrades that do more than their stats say. */
const allTricks = (): Partial<Record<UpgradeName, Trick>> => ({
  bakersDozen,
  barnacles,
  boilingOver,
  butterKnife,
  butterflyNet,
  doorKnocker,
  dripDrip,
  evensong,
  fallingPiano,
  gossip,
  heldBreath,
  helpingHand,
  inkFingers,
  interruption,
  juggler,
  looseShoe,
  looseStitch,
  lostProperty,
  nestEgg,
  oldGrudges,
  overripe,
  readAloud,
  rudeFlowers,
  secondWave,
  slipstream,
  spiltMilk,
  thunderHooves,
  welcomeMat,
  wholeFamily,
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
