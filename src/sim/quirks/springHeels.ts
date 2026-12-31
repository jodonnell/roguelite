import type { Quirk } from "./quirk"

export const springHeels: Quirk = {
  name: "Springy Heels",
  blurb: "Plunges hit 30% harder and bounce higher.",
  change(stats) {
    stats.bounce *= 1.3
    stats.plunge *= 1.3
  },
}
