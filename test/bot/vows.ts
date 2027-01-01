import { drawHeirs, type Heir } from "@/src/sim/heirs"
import type { Legacy } from "@/src/sim/legacy"
import { withVows } from "@/src/sim/promises"

/** Which promise a bot takes: one of this kind if there is any, or with "none" nobody's. */
export const chooseVow = (legacy: Legacy, wanted?: string): Heir => {
  const heirs = drawHeirs(legacy, undefined, legacy.deeds)
  if (wanted === "none") return heirs[0]
  const all = withVows(heirs, legacy)
  return all.find(({ vow }) => vow?.kind === wanted) ?? all[0]
}
