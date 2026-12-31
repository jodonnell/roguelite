import type { FurnitureName } from "@/src/sim/furniture"
import { aunt } from "./aunt"
import { bedsheet } from "./bedsheet"
import { bellows } from "./bellows"
import { boards } from "./boards"
import { bubble } from "./bubble"
import { bookLift } from "./bookLift"
import { bud } from "./bud"
import { chandelier } from "./chandelier"
import { cheese } from "./cheese"
import { cork } from "./cork"
import { diary } from "./diary"
import { dinnerGong } from "./dinnerGong"
import { doorstop } from "./doorstop"
import { doorman } from "./doorman"
import { drawer, stuckDrawer } from "./drawer"
import type { FurnitureLook } from "./figure"
import { drum } from "./drum"
import { hatStack } from "./hatStack"
import { flatIron } from "./flatIron"
import { honeyPlug } from "./honeyPlug"
import { inkNib } from "./inkNib"
import { jelly } from "./jelly"
import { knightHand } from "./knightHand"
import { moth } from "./moth"
import { mouseTrap } from "./mouseTrap"
import { nightLamp } from "./nightLamp"
import { ownHouse } from "./ownHouse"
import { pennyJam } from "./pennyJam"
import { popUp } from "./popUp"
import { letterGoose } from "./letterGoose"
import { lighthouse } from "./lighthouse"
import { readingPile } from "./readingPile"
import { rose } from "./rose"
import { sand } from "./sand"
import { stormJar } from "./stormJar"
import { trolley } from "./trolley"
import { spool } from "./spool"
import { suds } from "./suds"
import { towerClock } from "./towerClock"
import { toyRam } from "./toyRam"
import { turnpole } from "./turnpole"
import { twinBells } from "./twinBells"
import { visor } from "./visor"
import { wallMap } from "./wallMap"
import { waxLid } from "./waxLid"
import { whaleTail } from "./whaleTail"
import { chime } from "./chime"
import { foesBell } from "./foesBell"
import { greatWindow } from "./greatWindow"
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
import { farDoor, litDoor, sealedDoor, thinWall } from "./thinWall"

/** How each piece of furniture looks. */
export const furnitureLooks: Readonly<Record<FurnitureName, FurnitureLook>> = {
  aunt,
  bedsheet,
  bellows,
  boards,
  bookLift,
  bubble,
  bud,
  chandelier,
  cheese,
  chime,
  cork,
  diary,
  dinnerGong,
  doorman,
  doorstop,
  drawer,
  farDoor,
  foesBell,
  greatWindow,
  drum,
  flatIron,
  hatStack,
  honeyPlug,
  inkNib,
  jelly,
  keepsake,
  keyhole,
  knightHand,
  letterGoose,
  lighthouse,
  litDoor,
  moth,
  mothShelf,
  mouseTrap,
  nightLamp,
  ownHouse,
  pennyJam,
  pinwheel,
  politeKnight,
  popUp,
  readingPile,
  rose,
  sand,
  sealedDoor,
  shyShutters,
  sleepyDrum,
  spool,
  stormJar,
  strayKey,
  stuckDrawer,
  suds,
  tellingWindow,
  thinWall,
  towerClock,
  toyRam,
  trolley,
  turnpole,
  twinBells,
  urn,
  visor,
  wallMap,
  waxLid,
  whaleTail,
}
