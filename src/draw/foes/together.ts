import type { FoeGlass } from "./figure"

export type Pose = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** Several things that a body does at once, as one pose. */
export const together = (...poses: readonly Pose[]): Pose => {
  const sum: Record<string, Record<string, number>> = {}
  for (const pose of poses) {
    for (const [part, place] of Object.entries(pose)) {
      const own = (sum[part] ??= {})
      for (const [name, value] of Object.entries(place)) {
        own[name] = (own[name] ?? 0) + value
      }
    }
  }
  return sum
}
