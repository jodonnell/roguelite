import type { QuirkName } from "@/src/sim/quirks"
import type { QuirkLook } from "./look"
import { onStage } from "./onStage"

/** What is seen of a quirk. The others show in what the hero does. */
export const quirkLooks: Partial<Record<QuirkName, QuirkLook>> = {
  onStage,
}
