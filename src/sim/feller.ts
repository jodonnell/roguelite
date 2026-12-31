import type { FoeName } from "./foes"
import type { Foe } from "./foes/foe"
import type { FurnitureName } from "./furniture"
import type { Harm } from "./heroes/knacks/knack"
import type { Run } from "./state"

/** Who or what can fell a hero. */
export type Feller =
  | Readonly<{ type: "foe"; kind: FoeName; isChampion: boolean }>
  | Readonly<{ type: "piece"; kind: FurnitureName }>
  | Readonly<{ type: "spikes" }>

const fellerOf = ({ kind, reign }: Foe): Feller => ({
  type: "foe",
  kind,
  isChampion: reign !== null,
})

export const fellerBy = (by: Harm["by"]): Feller | null => {
  if (by === "other") return null
  if (by === "spikes") return { type: "spikes" }
  if ("foe" in by) return fellerOf(by.foe)
  if ("shot" in by) return by.shot.by ?? null
  return { type: "piece", kind: by.piece }
}

/**
 * Remembers of all that was just thrown who threw it, as they may be gone when it
 * hits. If there were several, it was the one that it is nearest to.
 */
export const claimShots = (run: Run, throwers: readonly Foe[]) => {
  for (const shot of run.shots) {
    if (shot.isFriendly || shot.by) continue
    const away = ({ x, y }: Foe) => Math.hypot(x - shot.x, y - shot.y)
    const [thrower] = [...throwers].sort((a, b) => away(a) - away(b))
    if (thrower) shot.by = fellerOf(thrower)
  }
}
