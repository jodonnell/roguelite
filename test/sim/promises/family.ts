import type { FoeName } from "@/src/sim/foes"
import type { Ancestor } from "@/src/sim/legacy"

/** One who fell to a Biter in the first part with 300 gold, unless it is said otherwise. */
export const gone = (name: string, more: Partial<Ancestor> = {}): Ancestor => ({
  name,
  hero: "grandmother",
  quirk: "storyteller",
  gold: 75,
  lost: 300,
  rooms: 5,
  hasWon: false,
  part: 0,
  lords: 0,
  ...by("biter"),
  ...more,
})

export const by = (kind: FoeName): Pick<Ancestor, "felledBy"> => ({
  felledBy: { type: "foe", kind, isChampion: false },
})

export const atHome: Partial<Ancestor> = {
  cameHome: true,
  gold: 300,
  lost: 0,
  felledBy: null,
}
