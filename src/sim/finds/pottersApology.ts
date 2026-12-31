import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { PROPS } from "@/src/sim/props"
import type { Find } from "./find"
import { setTally, tallyOf, tell } from "./harm"

/** So many have to fall for one jar. */
const FOES = 2

/** The floor under a place, or null if there is none to put a jar on. */
const floorUnder = (grid: Grid, x: number, y: number): number | null => {
  const column = Math.floor(x / CELL)
  for (let row = Math.floor(y / CELL); row < grid.length; row += 1) {
    const cell = cellAt(grid, column, row)
    if (cell === "spikes") return null
    if (cell !== "empty") return row * CELL
  }
  return null
}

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
      tell(run, "pottersApology", { x, y: floor - height / 2 }, 60)
    },
  },
}
