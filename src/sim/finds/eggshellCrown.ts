import type { Find } from "./find"

export const eggshellCrown: Find = {
  name: "The Eggshell Crown",
  line: "Everybody bows. Whatever you do, don't bow back.",
  does: "All you hit is hit half as hard again and more. You have only half your health.",
  change(stats) {
    stats.damage *= 1.6
    stats.fireflyDamage *= 1.6
    stats.health = Math.max(1, Math.round(stats.health / 2))
  },
}
