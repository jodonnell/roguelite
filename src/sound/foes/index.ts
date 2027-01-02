import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { champions } from "@/src/sim/champions"
import { TRICK } from "@/src/sim/champions/champion"
import { type PairName, pairs } from "@/src/sim/pairs"
import { ringAlarm } from "./alarm"
import { alphabite } from "./alphabite"
import { battledore } from "./battledore"
import { biter } from "./biter"
import { blunderbust } from "./blunderbust"
import { bridegone } from "./bridegone"
import { butlerfly } from "./butlerfly"
import { buttress } from "./buttress"
import { candleback } from "./candleback"
import { circumspect } from "./circumspect"
import { cousin } from "./cousin"
import { crumbailiff } from "./crumbailiff"
import { dandelord } from "./dandelord"
import { dingle } from "./dingle"
import { dustpanic } from "./dustpanic"
import { eavesdropper } from "./eavesdropper"
import { eiderdowager } from "./eiderdowager"
import { fortywink } from "./fortywink"
import { gavelkind } from "./gavelkind"
import { glimmer } from "./glimmer"
import { hatboa } from "./hatboa"
import { highstrung } from "./highstrung"
import { huffkin } from "./huffkin"
import { hundredwight } from "./hundredwight"
import { insomniarch } from "./insomniarch"
import { inglecrook } from "./inglecrook"
import { hushpuppet } from "./hushpuppet"
import { leaflet } from "./leaflet"
import { lonesole } from "./lonesole"
import { lumbago } from "./lumbago"
import { moonbob } from "./moonbob"
import { mortarboard } from "./mortarboard"
import { nobody } from "./nobody"
import { notarantula } from "./notarantula"
import { omnibus } from "./omnibus"
import { overdue } from "./overdue"
import { pewter } from "./pewter"
import { plainVoice } from "./plain"
import { puddlewick } from "./puddlewick"
import { rubric } from "./rubric"
import { skylurk } from "./skylurk"
import { rodomontade } from "./rodomontade"
import { slipsmith } from "./slipsmith"
import { sockdolager } from "./sockdolager"
import { sloshpot } from "./sloshpot"
import { stenotaph } from "./stenotaph"
import { tallboyar } from "./tallboyar"
import { tapewyrm } from "./tapewyrm"
import { tollcrab } from "./tollcrab"
import { treble } from "./treble"
import { yolkel } from "./yolkel"
import { tureen } from "./tureen"
import { vespergilt } from "./vespergilt"
import { pairStrikes, pairVoices, trickVoices } from "./tricks"
import type { FoeVoice } from "./voice"
import { evened } from "../levels"
import type { Synth } from "../synth"

/** The foes with a voice of their own. The others have a plain one. */
export const ownVoices: Partial<Record<FoeName, Partial<FoeVoice>>> = {
  alphabite,
  battledore,
  biter,
  blunderbust,
  bridegone,
  butlerfly,
  buttress,
  candleback,
  circumspect,
  cousin,
  crumbailiff,
  dandelord,
  dingle,
  dustpanic,
  eavesdropper,
  eiderdowager,
  fortywink,
  gavelkind,
  glimmer,
  hatboa,
  highstrung,
  huffkin,
  hundredwight,
  inglecrook,
  insomniarch,
  hushpuppet,
  leaflet,
  lonesole,
  lumbago,
  moonbob,
  mortarboard,
  nobody,
  notarantula,
  omnibus,
  overdue,
  pewter,
  puddlewick,
  rubric,
  skylurk,
  rodomontade,
  slipsmith,
  sloshpot,
  sockdolager,
  stenotaph,
  tallboyar,
  tapewyrm,
  tollcrab,
  treble,
  yolkel,
  tureen,
  vespergilt,
}

export const voiceOf = (foe: FoeName): FoeVoice => ({
  ...plainVoice(foe),
  ...ownVoices[foe],
})

type Told = Readonly<{ foe: FoeName; attack: string; turn: number }>

const isPair = (attack: string): attack is PairName => attack in pairs
/** Of two that do something together, the one that leads speaks for both. */
const leads = ({ foe, attack }: Told) =>
  isPair(attack) && (pairs[attack].leads as readonly FoeName[]).includes(foe)

/** The warning of a foe, by itself, as a champion, or together with another. */
export const windUp = (synth: Synth, told: Told) => {
  const { foe, attack, turn } = told
  // Lords have halls of their own, where nobody else is to be told apart from.
  const isAlone = !isPair(attack) || leads(told)
  if (isAlone && !(foes[foe] as FoeKind).isBoss) ringAlarm(synth)
  if (isPair(attack)) {
    if (leads(told))
      pairVoices[attack](evened(synth, `${attack} ${turn}`), turn)
    return
  }
  const trick = attack === TRICK ? trickVoices[foe] : undefined
  const even = evened(synth, `${foe} ${attack}`)
  if (trick) trick.windup(even)
  else voiceOf(foe).windup(even, attack)
}

export const strikeOut = (synth: Synth, told: Told) => {
  const { foe, attack } = told
  const together = pairStrikes[attack]
  if (together) {
    if (leads(told)) together(synth)
    return
  }
  const trick = attack === TRICK ? trickVoices[foe]?.strike : undefined
  if (trick) trick(synth)
  else voiceOf(foe).strike(synth, attack)
}

/** How long a wind-up is now, as a part of what it usually is. */
export const paceOf = (foe: Foe): number => {
  const trick = champions[foe.kind as keyof typeof champions]?.trick
  if (foe.attack === TRICK && foe.reign?.beat && trick && "strike" in trick) {
    return (trick.againSteps ?? trick.windupSteps) / trick.windupSteps
  }
  return (foes[foe.kind] as FoeKind).pace?.(foe) ?? 1
}
