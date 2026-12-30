import type { Quirk } from "./quirk"

export const springHeels: Quirk = {
  name: "Springy Heels",
  blurb: "Plunges bounce much higher, and hit harder.",
  change(stats) {
    stats.bounce *= 1.3
    stats.plunge *= 1.3
  },
}
