import type { CandleName } from "./candles"
import type { TrapName } from "./traps"
import { isLord } from "./lords"
import { knownAs } from "./revenge/attacks"
import type { FoeName } from "./foes"
import type { FindName } from "./finds"
import type { Foe } from "./foes/foe"
import type { FurnitureName } from "./furniture"
import type { Harm } from "./heroes/knacks/knack"
import type { QuirkName } from "./quirks"
import type { Run } from "./state"

/** The quirks and the finds that can harm the hero who has them. */
export type HarmfulQuirk = Extract<QuirkName, "birthday" | "giantSteps">
export type HarmfulFind = Extract<FindName, "tickingParcel">

/** Who or what can fell a hero. */
export type Feller =
  | Readonly<{
      type: "foe"
      kind: FoeName
      isChampion: boolean
      /** Of a lord, which of its attacks it was: see `revenge/attacks.ts`. */
      attack?: string
      isLucky?: true
    }>
  | Readonly<{ type: "piece"; kind: FurnitureName }>
  | Readonly<{ type: "trap"; kind: TrapName }>
  | Readonly<{ type: "candle"; kind: CandleName }>
  | Readonly<{ type: "quirk"; kind: HarmfulQuirk }>
  | Readonly<{ type: "find"; kind: HarmfulFind }>
  | Readonly<{ type: "spikes" }>

const fellerOf = ({ kind, reign, attack, luck }: Foe): Feller => ({
  type: "foe",
  kind,
  isChampion: reign !== null,
  ...(isLord(kind) && { attack: knownAs(kind, attack) }),
  ...(luck && { isLucky: true }),
})

export const fellerBy = (by: Harm["by"]): Feller | null => {
  if (by === "other") return null
  if (by === "spikes") return { type: "spikes" }
  if ("foe" in by) return fellerOf(by.foe)
  if ("shot" in by) return by.shot.thrower ?? null
  if ("trap" in by) return { type: "trap", kind: by.trap }
  if ("candle" in by) return { type: "candle", kind: by.candle }
  if ("quirk" in by) return { type: "quirk", kind: by.quirk }
  if ("find" in by) return { type: "find", kind: by.find }
  return { type: "piece", kind: by.piece }
}

/** The foe that has done this, or the nearest of those who throw such a thing. */
export const foeBehind = (
  { hero, rooms, at }: Run,
  by: Harm["by"],
): Foe | undefined => {
  if (typeof by === "object" && "foe" in by) return by.foe
  const feller = fellerBy(by)
  if (feller?.type !== "foe") return undefined
  const far = ({ x, y }: Foe) => Math.hypot(x - hero.x, y - hero.y)
  return rooms[at].foes
    .filter(({ kind }) => kind === feller.kind)
    .toSorted((a, b) => far(a) - far(b))[0]
}

/**
 * Remembers of all that was just thrown who threw it, as they may be gone when it
 * hits. If there were several, it was the one that it is nearest to.
 */
export const claimShots = (run: Run, throwers: readonly Foe[]) => {
  for (const shot of run.shots) {
    if (shot.isFriendly || shot.thrower) continue
    const away = ({ x, y }: Foe) => Math.hypot(x - shot.x, y - shot.y)
    const [thrower] = [...throwers].sort((a, b) => away(a) - away(b))
    if (thrower) shot.thrower = fellerOf(thrower)
  }
}
