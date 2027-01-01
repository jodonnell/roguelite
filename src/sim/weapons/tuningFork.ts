import type { Weapon } from "./weapon"

/** It gives the one note that all of her bees agree on. */
export const tuningFork: Weapon = {
  name: "Tuning Fork",
  blurb: "All bees strike at once, then fly home.",
  hero: "beekeeper",
  tier: 2,
  change: () => ({ way: "tuningFork" }),
}
