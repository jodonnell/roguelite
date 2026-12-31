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
import {
  deskBell,
  ham,
  pan,
  pocketWatch,
  supperBell,
  weddingBells,
  windChime,
} from "./dangler"
import { cork } from "./cork"
import { diary } from "./diary"
import { dinnerGong } from "./dinnerGong"
import { doorstop } from "./doorstop"
import { doorman } from "./doorman"
import { drawer, stuckDrawer } from "./drawer"
import { crookedAunt } from "./crookedAunt"
import { frontRow } from "./frontRow"
import { guestClock } from "./guestClock"
import { hatTree } from "./hatTree"
import { heightMarks } from "./heightMarks"
import { porthole } from "./porthole"
import { shadowJar } from "./shadowJar"
import { shyPot } from "./shyPot"
import { tableForTwo } from "./tableForTwo"
import { fullCup, saucer } from "./fullCup"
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
import { saw } from "./saw"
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
import { bedWheel } from "./bedWheel"
import { toad } from "./toad"
import { cauldron } from "./cauldron"
import { thimbles } from "./thimbles"
import { zip } from "./zip"
import { cannon } from "./cannon"
import { weatherPair } from "./weatherPair"
import { fuse } from "./fuse"

/** How each piece of furniture looks. */
export const furnitureLooks: Readonly<Record<FurnitureName, FurnitureLook>> = {
  crookedAunt,
  frontRow,
  fullCup,
  guestClock,
  hatTree,
  heightMarks,
  porthole,
  saucer,
  shadowJar,
  shyPot,
  tableForTwo,
  aunt,
  bedWheel,
  bedsheet,
  bellows,
  boards,
  bookLift,
  bubble,
  bud,
  cannon,
  cauldron,
  chandelier,
  cheese,
  chime,
  deskBell,
  cork,
  diary,
  dinnerGong,
  doorman,
  doorstop,
  drawer,
  farDoor,
  foesBell,
  greatWindow,
  fuse,
  ham,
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
  pan,
  ownHouse,
  pennyJam,
  pinwheel,
  politeKnight,
  pocketWatch,
  popUp,
  readingPile,
  rose,
  sand,
  sealedDoor,
  shyShutters,
  sleepyDrum,
  saw,
  spool,
  stormJar,
  strayKey,
  stuckDrawer,
  suds,
  tellingWindow,
  thinWall,
  supperBell,
  thimbles,
  toad,
  towerClock,
  toyRam,
  trolley,
  turnpole,
  twinBells,
  urn,
  visor,
  wallMap,
  waxLid,
  weatherPair,
  weddingBells,
  whaleTail,
  zip,
  windChime,
}
