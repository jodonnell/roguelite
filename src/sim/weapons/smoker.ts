import type { Weapon } from "./weapon"

/** Every beekeeper has one. In this one is heather, and something that bees like more. */
export const smoker: Weapon = {
  name: "Singing Smoker",
  blurb: "Puff a cloud. Bees sting everyone in it.",
  hero: "beekeeper",
  tier: 0,
  change: () => ({ way: "smoker" }),
}
