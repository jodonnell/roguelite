import type { Foe, FoeKind } from "./foe"

/*
 * A foe may ask what another is like. It asks here, as the list of all foes needs each of
 * them, and two files that wait for each other may stop the built game as it starts.
 */

type Kinds = Readonly<Record<Foe["kind"], FoeKind>>

const known: { kinds: Kinds | null } = { kinds: null }

/** The list of all foes tells of itself here, once. */
export const learnKinds = (kinds: Kinds) => {
  known.kinds = kinds
}

export const kindOf = (name: Foe["kind"]): FoeKind => {
  if (!known.kinds) throw new Error("No foes are known yet")
  return known.kinds[name]
}
