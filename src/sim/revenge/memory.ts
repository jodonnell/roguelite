import type { Feller } from "@/src/sim/feller"
import type { FoeName } from "@/src/sim/foes"
import type { FurnitureName } from "@/src/sim/furniture"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { isLord, type LordName } from "./attacks"

/*
 * A lord that has felled an heir of the family remembers the last of them, and how it
 * did that, until it is beaten.
 */

/** Whom it has felled, which of a pair did it, and by what: see `attacks.ts`. */
export type Victim = Readonly<{
  name: string
  hero: HeroName
  by: LordName
  attack: string
}>

/** What the lords remember. A pair has one memory, under the name of its first. */
export type Remembered = Readonly<Partial<Record<LordName, Victim>>>

export const seatOf = (kind: LordName): LordName =>
  kind === "treble" ? "huffkin" : kind

/** What a lord did by a piece of its hall. */
const BY_PIECE: Partial<
  Record<FurnitureName, Readonly<{ by: LordName; attack: string }>>
> = {
  ownHouse: { by: "tollcrab", attack: "pull" },
  thrownBell: { by: "tollcrab", attack: "guest" },
  greatRecord: { by: "stenotaph", attack: "echo" },
}

/** Which lord has done this, and by which attack, if it was one. */
export const deedOf = (
  feller: Feller | null,
): Readonly<{ by: LordName; attack: string }> | null => {
  if (feller?.type === "piece") return BY_PIECE[feller.kind] ?? null
  if (feller?.type !== "foe" || !isLord(feller.kind)) return null
  const { kind: by, attack } = feller
  return attack === undefined ? null : { by, attack }
}

/** What they all remember once this run is over, or as it is now. */
export const rememberedIn = (run: Run): Remembered => {
  const { remembered, ending, heir, felledBy } = run
  const deed = ending === "fallen" ? deedOf(felledBy) : null
  if (!deed) return remembered
  const { name, hero } = heir
  return { ...remembered, [seatOf(deed.by)]: { name, hero, ...deed } }
}

/** It is beaten, and has other things to think of. */
export const forget = (run: Run, kind: FoeName) => {
  if (!isLord(kind)) return
  const { [seatOf(kind)]: _, ...others } = run.remembered
  run.remembered = others
}
