import { beginStitch } from "@/src/sim/heroes/knacks/yarn/stitch"
import { sewnFoes } from "@/src/sim/heroes/knacks/yarn/yarn"
import type { Find } from "./find"

export const knightsThimble: Find = {
  name: "The Thimble of a Small Knight",
  line: "He wore it as a helmet, and was told that it suited him.",
  does: "Tug: you fly through every enemy you sewed.",
  more: "All your yarn comes home with you.",
  theme: "crits",
  hero: "grandmother",
  on: {
    knack(run, { hero, what }) {
      const { knack } = run.hero
      if (hero !== "grandmother" || what !== "tug") return
      if (knack?.of !== "grandmother" || !knack.pull) return
      if (sewnFoes(run, knack).length > 0) beginStitch(run, knack)
    },
  },
}
