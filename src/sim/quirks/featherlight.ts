import type { Quirk } from "./quirk"

export const featherlight: Quirk = {
  name: "Featherlight",
  blurb: "Hold jump to float down. Like a loose page.",
  change(stats) {
    stats.floatSpeed = 6
    stats.weight *= 0.8
  },
}
