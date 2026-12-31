import type { Heir } from "@/src/sim/heirs"
import { quirksOf } from "@/src/sim/quirks"

/** All that is odd about an heir, whether it has one quirk or two. */
export const oddnessOf = (heir: Heir) => {
  const all = quirksOf(heir)
  return {
    name: all.map(({ name }) => name).join(" & "),
    blurb: all.map(({ blurb }) => blurb).join(" "),
    isDouble: all.length > 1,
  }
}
