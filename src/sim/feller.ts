import type { FoeName } from "./foes"
import type { Foe } from "./foes/foe"
import type { FurnitureName } from "./furniture"
import type { Run } from "./state"

/** Who or what can fell a hero. */
export type Feller =
  | Readonly<{ type: "foe"; kind: FoeName; isChampion: boolean }>
  | Readonly<{ type: "piece"; kind: FurnitureName }>
  | Readonly<{ type: "spikes" }>

export const fellerOf = ({ kind, reign }: Foe): Feller => ({
  type: "foe",
  kind,
  isChampion: reign !== null,
})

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
