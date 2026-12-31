import type { QuirkName } from "@/src/sim/quirks"
import { clockwork } from "./clockwork"
import { goodNapper } from "./goodNapper"
import { goose } from "./goose"
import { greatAunt } from "./greatAunt"
import { hatLover } from "./hatLover"
import { hearsWaltz } from "./hearsWaltz"
import { jarTalker } from "./jarTalker"
import { lateShadow } from "./lateShadow"
import type { QuirkLook } from "./look"
import { magnetic } from "./magnetic"
import { mightySneeze } from "./mightySneeze"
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
  greatAunt,
  hatLover,
  hearsWaltz,
  clockwork,
  jarTalker,
}
