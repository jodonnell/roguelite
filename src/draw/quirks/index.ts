import type { QuirkName } from "@/src/sim/quirks"
import { birthday } from "./birthday"
import { brassBand } from "./brassBand"
import { clockwork } from "./clockwork"
import { giantSteps } from "./giantSteps"
import { goodNapper } from "./goodNapper"
import { goose } from "./goose"
import { chairwoman } from "./chairwoman"
import { greenFingers } from "./greenFingers"
import { hatLover } from "./hatLover"
import { hearsWaltz } from "./hearsWaltz"
import { jarTalker } from "./jarTalker"
import { knocksFirst } from "./knocksFirst"
import { lateShadow } from "./lateShadow"
import type { QuirkLook } from "./look"
import { magnetic } from "./magnetic"
import { mightySneeze } from "./mightySneeze"
import { neverRinsed } from "./neverRinsed"
import { neverUnpacked } from "./neverUnpacked"
import { onStage } from "./onStage"
import { ownCloud } from "./ownCloud"
import { wellMannered } from "./wellMannered"

/** What is seen of a quirk. The others show in what the hero does. */
export const quirkLooks: Partial<Record<QuirkName, QuirkLook>> = {
  onStage,
  goose,
  lateShadow,
  ownCloud,
  mightySneeze,
  goodNapper,
  wellMannered,
  magnetic,
  greenFingers,
  chairwoman,
  hatLover,
  hearsWaltz,
  clockwork,
  knocksFirst,
  jarTalker,
  brassBand,
  neverRinsed,
  giantSteps,
  birthday,
  neverUnpacked,
}
