import type { Upgrade } from "./upgrade"

export const heavyHeels: Upgrade = {
  name: "Heavy Heels",
  blurb: "Plunges hit harder, and shake what stands near.",
  page: { x: 62, y: 72 },
  levels: 3,
  cost: 130,
  growth: 2.5,
  change(stats, level) {
    stats.plunge += 0.2 * level
    stats.slamReach = 110 + 60 * level
  },
}
