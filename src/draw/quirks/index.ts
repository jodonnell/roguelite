import type { QuirkName } from "@/src/sim/quirks"
import { goose } from "./goose"
import { greatAunt } from "./greatAunt"
import { jarTalker } from "./jarTalker"
import { lateShadow } from "./lateShadow"
import type { QuirkLook } from "./look"
import { onStage } from "./onStage"
import { ownCloud } from "./ownCloud"

/** What is seen of a quirk. The others show in what the hero does. */
export const quirkLooks: Partial<Record<QuirkName, QuirkLook>> = {
  onStage,
  goose,
  lateShadow,
  ownCloud,
  greatAunt,
  jarTalker,
}
