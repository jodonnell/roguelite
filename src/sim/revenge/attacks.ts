import type { FoeName } from "@/src/sim/foes"
import type { IdeaName } from "@/src/sim/ideas"
import { type LordName, lordOf, type lords } from "@/src/sim/lords"
import type { Attacks } from "@/src/sim/lords/lord"

export { isLord } from "@/src/sim/lords"

/*
 * The attacks by which a lord is remembered, and which it remembers itself. What one
 * sees as one attack is one here, however many parts it has in the rules. Each lord
 * tells them itself: see `src/sim/lords/`.
 */

/** What one of them is known for. */
export type AttackOf<L extends LordName> =
  (typeof lords)[L]["attacks"]["known"][number]

const waysOf = (kind: FoeName): Attacks | null => lordOf(kind)?.attacks ?? null

export const attacksKnown = (kind: FoeName): readonly string[] =>
  waysOf(kind)?.known ?? []

/** What is known of this attack. If it was in none, it is what comes the most. */
export const knownAs = (kind: FoeName, attack: string): string => {
  const { known = [], as } = waysOf(kind) ?? {}
  const name = as?.[attack] ?? attack
  return known.includes(name) ? name : (known[0] ?? attack)
}

/** What a lord opens with that has felled somebody by this. */
export const openingFor = (
  { by, attack }: Readonly<{ by: FoeName; attack: string }>,
  idea: IdeaName | null,
): string => {
  const { instead, ideas } = waysOf(by) ?? {}
  const own = ideas?.[attack]
  return own && own === idea ? attack : (instead?.[attack] ?? attack)
}
