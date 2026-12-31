import { PROPS } from "@/src/sim/props"
import type { Find } from "./find"
import { floorUnder, setTally, tallyOf, tell } from "./harm"

/** So many have to fall for one jar. */
const FOES = 2

export const pottersApology: Find = {
  name: "The Potter's Apology",
  line: "“Sorry about the last one”, it says, and there it is again.",
  does: "Every second foe that falls leaves a jar behind.",
  on: {
    foeFell(run, { x, y }) {
      const fallen = tallyOf(run, "pottersApology") + 1
      setTally(run, "pottersApology", fallen % FOES)
      if (fallen < FOES) return
      const room = run.rooms[run.at]
      const floor = floorUnder(room.grid, x, y)
      if (floor === null) return
      const ids = [...room.foes, ...room.props].map(({ id }) => id)
      const { hits, height } = PROPS.jar
      const id = Math.max(-1, ...ids) + 1
      room.props = [...room.props, { kind: "jar", id, x, y: floor, hits }]
      // The blow that felled the foe doesn't break the jar as well.
      run.hero.struck.push(id)
      tell(run, "pottersApology", { x, y: floor - height / 2 }, 60)
    },
  },
}
