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
  chime,
  deskBell,
  ham,
  pan,
  pocketWatch,
  supperBell,
  weddingBells,
} from "./dangler"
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
  fuse,
  ham,
  drum,
  flatIron,
  hatStack,
  honeyPlug,
  inkNib,
  jelly,
  knightHand,
  letterGoose,
  lighthouse,
  moth,
  mouseTrap,
  nightLamp,
  pan,
  ownHouse,
  pennyJam,
  pocketWatch,
  popUp,
  readingPile,
  rose,
  sand,
  saw,
  spool,
  stormJar,
  stuckDrawer,
  suds,
  supperBell,
  thimbles,
  toad,
  towerClock,
  toyRam,
  trolley,
  turnpole,
  twinBells,
  visor,
  wallMap,
  waxLid,
  weatherPair,
  weddingBells,
  whaleTail,
  zip,
}
