import { ignite } from "./burn"
import type { Find } from "./find"
import { foesNear, hit, mightOf, putThing, tell } from "./harm"

/** The jar swells for so long, and then it bursts. */
const SWELLS = 16
const REACH = 190
const BLAST = 1.4

export const pottersApology: Find = {
  name: "The Potter's Apology",
  line: "“Sorry about the last one”, it says, and there it is again.",
  does: "Enemies explode when they die.",
  more: "The blast sets others alight.",
  theme: "fire",
  on: {
    foeFell(run, { x, y, rank }) {
      if (rank === "copy") return
      putThing(run, {
        find: "pottersApology",
        x,
        y,
        reach: REACH,
        lasts: SWELLS,
      })
    },
  },
  move(run, jar) {
    if (jar.age < SWELLS) return
    tell(run, "pottersApology", jar, REACH)
    for (const foe of foesNear(run, jar, REACH)) {
      ignite(run, foe)
      hit(run, foe, mightOf(run) * BLAST, jar.x)
    }
  },
}
