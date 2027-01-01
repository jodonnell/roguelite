import type { Ringer } from "@/src/sim/ringers"
import { quirksOf } from "@/src/sim/quirks"

/** All that is odd about a ringer, whether it has one quirk or two. */
export const oddnessOf = (ringer: Ringer) => {
  const all = quirksOf(ringer)
  return {
    name: all.map(({ name }) => name).join(" & "),
    blurb: all.map(({ blurb }) => blurb).join(" "),
    isDouble: all.length > 1,
  }
}
