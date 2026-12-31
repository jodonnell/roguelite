import type { Run } from "@/src/sim/state"
import { ignite } from "./burn"
import type { Find } from "./find"
import {
  foesNear,
  hasFind,
  hit,
  mightOf,
  type Place,
  putThing,
  tell,
} from "./harm"
import { letOut } from "./pickledBees"

/** The jar swells for so long, and then it bursts. */
const SWELLS = 16
const REACH = 190
const BLAST = 1.4

export const putJar = (run: Run, { x, y }: Place) =>
  putThing(run, {
    find: "pottersApology",
    x,
    y,
    reach: REACH,
    lasts: SWELLS,
  })

export const pottersApology: Find = {
  name: "The Potter's Apology",
  line: "“Sorry about the last one”, it says, and there it is again.",
  does: "Enemies explode when they die.",
  more: "The blast sets others alight.",
  theme: "fire",
  on: {
    foeFell(run, { x, y, rank }) {
      if (rank !== "copy") putJar(run, { x, y })
    },
  },
  move(run, jar) {
    if (jar.age < SWELLS) return
    tell(run, "pottersApology", jar, REACH)
    if (hasFind(run, "pickledBees")) letOut(run, jar, 3)
    for (const foe of foesNear(run, jar, REACH)) {
      ignite(run, foe)
      hit(run, foe, mightOf(run) * BLAST, jar.x)
    }
  },
}
