import { aunt } from "./aunt"
import { bellows } from "./bellows"
import { boards } from "./boards"
import { bubble } from "./bubble"
import { bud } from "./bud"
import { chandelier } from "./chandelier"
import { cheese } from "./cheese"
import { diary } from "./diary"
import { doorstop } from "./doorstop"
import { drawer, stuckDrawer } from "./drawer"
import { honeyPlug } from "./honeyPlug"
import { inkNib } from "./inkNib"
import { jelly } from "./jelly"
import { knightHand } from "./knightHand"
import { moth } from "./moth"
import { mouseTrap } from "./mouseTrap"
import { nightLamp } from "./nightLamp"
import { pennyJam } from "./pennyJam"
import { letterGoose } from "./letterGoose"
import { lighthouse } from "./lighthouse"
import type { FurnitureKind } from "./piece"
import { popUp } from "./popUp"
import { readingPile } from "./readingPile"
import { rose } from "./rose"
import { sand } from "./sand"
import { stormJar } from "./stormJar"
import { trolley } from "./trolley"
import { spool } from "./spool"
import { suds } from "./suds"
import { towerClock } from "./towerClock"
import { turnpole } from "./turnpole"
import { twinBells } from "./twinBells"
import { visor } from "./visor"
import { waxLid } from "./waxLid"
import { whaleTail } from "./whaleTail"
import { chime } from "./chime"
import { foesBell } from "./foesBell"
import { keepsake } from "./keepsake"
import { keyhole } from "./keyhole"
import { mothShelf } from "./mothShelf"
import { pinwheel } from "./pinwheel"
import { politeKnight } from "./politeKnight"
import { shyShutters } from "./shyShutters"
import { sleepyDrum } from "./sleepyDrum"
import { strayKey } from "./strayKey"
import { tellingWindow } from "./tellingWindow"
import { urn } from "./urn"

/** Everything in rooms that can be played with. */
export const furniture = {
  aunt,
  bellows,
  boards,
  bubble,
  bud,
  chandelier,
  cheese,
  diary,
  doorstop,
  drawer,
  honeyPlug,
  inkNib,
  jelly,
  knightHand,
  letterGoose,
  lighthouse,
  moth,
  mouseTrap,
  nightLamp,
  pennyJam,
  popUp,
  readingPile,
  rose,
  sand,
  spool,
  stormJar,
  stuckDrawer,
  suds,
  towerClock,
  trolley,
  turnpole,
  twinBells,
  visor,
  waxLid,
  whaleTail,
  // These are the parts of secrets: see `src/sim/secrets/`.
  chime,
  foesBell,
  keepsake,
  keyhole,
  mothShelf,
  pinwheel,
  politeKnight,
  shyShutters,
  sleepyDrum,
  strayKey,
  tellingWindow,
  urn,
} satisfies Record<string, FurnitureKind>

export type FurnitureName = keyof typeof furniture
