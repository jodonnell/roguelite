import { borrowedFace } from "./borrowedFace"
import { answeringMirror } from "./answeringMirror"
import { barelyUsedChandelier } from "./barelyUsedChandelier"
import { bottledSunset } from "./bottledSunset"
import { cellarHatch } from "./cellarHatch"
import { clingingDough } from "./clingingDough"
import { bosunsWhistle } from "./bosunsWhistle"
import { catsHelp } from "./catsHelp"
import { cheeseWire } from "./cheeseWire"
import { carouselTicket } from "./carouselTicket"
import { bouquetBoots } from "./bouquetBoots"
import { clingingSeed } from "./clingingSeed"
import { cometOnALeash } from "./cometOnALeash"
import { darningNeedle } from "./darningNeedle"
import { conductorsBaton } from "./conductorsBaton"
import { dragonsLeftovers } from "./dragonsLeftovers"
import { duchessCushion } from "./duchessCushion"
import { eggshellCrown } from "./eggshellCrown"
import type { Find } from "./find"
import { flightyCarpet } from "./flightyCarpet"
import { greedyWishbone } from "./greedyWishbone"
import { guestBook } from "./guestBook"
import { homesickString } from "./homesickString"
import { hotButter } from "./hotButter"
import { jamJarEcho } from "./jamJarEcho"
import { jestersApplause } from "./jestersApplause"
import { knightsThimble } from "./knightsThimble"
import { lastCandleEnd } from "./lastCandleEnd"
import { lateClock } from "./lateClock"
import { leftBehindShadow } from "./leftBehindShadow"
import { librariansShush } from "./librariansShush"
import { moonInABucket } from "./moonInABucket"
import { movingGhost } from "./movingGhost"
import { otherEnd } from "./otherEnd"
import { oneSkittle } from "./oneSkittle"
import { olderSister } from "./olderSister"
import { pickledBees } from "./pickledBees"
import { pottersApology } from "./pottersApology"
import { prizePumpkin } from "./prizePumpkin"
import { quarrelsomeKettle } from "./quarrelsomeKettle"
import { revolvingDoor } from "./revolvingDoor"
import { runawaySails } from "./runawaySails"
import { skyNail } from "./skyNail"
import { sockThunder } from "./sockThunder"
import { spareRoom } from "./spareRoom"
import { spilledBreakfast } from "./spilledBreakfast"
import { tableForOne } from "./tableForOne"
import { teacupStorm } from "./teacupStorm"
import { toastingFork } from "./toastingFork"
import { threeLeggedMetronome } from "./threeLeggedMetronome"
import { upturnedPocket } from "./upturnedPocket"
import { wrongMill } from "./wrongMill"
import { welcomeMat } from "./welcomeMat"
import { tuningFork } from "./tuningFork"
import { wormWithAmbitions } from "./wormWithAmbitions"
import { unhurriedClapper } from "./unhurriedClapper"
import { weathervaneShoe } from "./weathervaneShoe"
import { shopkeepersThumb } from "./shopkeepersThumb"
import { unclesSavings } from "./unclesSavings"
import { leakyBottle } from "./leakyBottle"
import { tickingParcel } from "./tickingParcel"

/** Every find that can turn up in a run. */
const finds = {
  borrowedFace,
  answeringMirror,
  bosunsWhistle,
  barelyUsedChandelier,
  bottledSunset,
  cellarHatch,
  clingingDough,
  catsHelp,
  cheeseWire,
  carouselTicket,
  bouquetBoots,
  clingingSeed,
  cometOnALeash,
  darningNeedle,
  conductorsBaton,
  dragonsLeftovers,
  duchessCushion,
  eggshellCrown,
  flightyCarpet,
  greedyWishbone,
  guestBook,
  homesickString,
  hotButter,
  jamJarEcho,
  jestersApplause,
  knightsThimble,
  lastCandleEnd,
  lateClock,
  leftBehindShadow,
  librariansShush,
  moonInABucket,
  movingGhost,
  otherEnd,
  oneSkittle,
  olderSister,
  pickledBees,
  pottersApology,
  prizePumpkin,
  quarrelsomeKettle,
  revolvingDoor,
  runawaySails,
  skyNail,
  sockThunder,
  spareRoom,
  spilledBreakfast,
  tableForOne,
  teacupStorm,
  toastingFork,
  threeLeggedMetronome,
  upturnedPocket,
  wrongMill,
  welcomeMat,
  tuningFork,
  wormWithAmbitions,
  unhurriedClapper,
  weathervaneShoe,
  shopkeepersThumb,
  unclesSavings,
  leakyBottle,
  tickingParcel,
} satisfies Record<string, Find>

export type FindName = keyof typeof finds

export const findNames = Object.keys(finds) as FindName[]

export const findOf = (name: FindName): Find => finds[name]
