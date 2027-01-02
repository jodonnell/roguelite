import { learnKinds } from "./kinds"
import { alphabite } from "./alphabite"
import { battledore } from "./battledore"
import { biter } from "./biter"
import { blunderbust } from "./blunderbust"
import { bridegone } from "./bridegone"
import { buttress } from "./buttress"
import { butlerfly } from "./butlerfly"
import { candleback } from "./candleback"
import { circumspect } from "./circumspect"
import { cousin } from "./cousin"
import { crumbailiff } from "./crumbailiff"
import type { FoeKind } from "./foe"
import { dandelord } from "./dandelord"
import { dingle } from "./dingle"
import { dustpanic } from "./dustpanic"
import { eavesdropper } from "./eavesdropper"
import { eiderdowager } from "./eiderdowager"
import { glimmer } from "./glimmer"
import { fortywink } from "./fortywink"
import { gavelkind } from "./gavelkind"
import { hatboa } from "./hatboa"
import { highstrung } from "./highstrung"
import { huffkin } from "./huffkin"
import { hundredwight } from "./hundredwight"
import { inglecrook } from "./inglecrook"
import { hushpuppet } from "./hushpuppet"
import { insomniarch } from "./insomniarch"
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
import { puddlewick } from "./puddlewick"
import { rubric } from "./rubric"
import { skylurk } from "./skylurk"
import { rodomontade } from "./rodomontade"
import { slipsmith } from "./slipsmith"
import { sloshpot } from "./sloshpot"
import { sockdolager } from "./sockdolager"
import { stenotaph } from "./stenotaph"
import { tallboyar } from "./tallboyar"
import { tapewyrm } from "./tapewyrm"
import { tollcrab } from "./tollcrab"
import { treble } from "./treble"
import { yolkel } from "./yolkel"
import { tureen } from "./tureen"
import { vespergilt } from "./vespergilt"

/** Every kind of foe. */
export const foes = {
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
  dandelord,
  crumbailiff,
  dingle,
  dustpanic,
  eavesdropper,
  eiderdowager,
  glimmer,
  fortywink,
  gavelkind,
  hatboa,
  highstrung,
  huffkin,
  hundredwight,
  inglecrook,
  hushpuppet,
  insomniarch,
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
} satisfies Record<string, FoeKind>

learnKinds(foes)

export type FoeName = keyof typeof foes
