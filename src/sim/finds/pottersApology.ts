import { CELL, isStoneAt } from "@/src/sim/grid"
import { PROPS } from "@/src/sim/props"
import { nextIdIn } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import type { Find, Thing } from "./find"
import {
  floorUnder,
  foesNear,
  hasFind,
  hit,
  mightOf,
  putThing,
  tell,
} from "./harm"
import { crackEgg } from "./gandersCough"

const SPEED = 23
const FLIES_FOR = 44
const SIZE = 30
const REACH = 120
const SMASH = 1.7
/** There is no room for more in a room. */
const MOST_JARS = 12

const smash = (run: Run, jar: Thing) => {
  jar.lasts = 0
  if (hasFind(run, "gandersCough")) {
    crackEgg(run, jar)
    return
  }
  tell(run, "pottersApology", jar, REACH)
  for (const foe of foesNear(run, jar, REACH)) {
    hit(run, foe, mightOf(run) * SMASH, jar.x - jar.facing * CELL)
  }
}

export const pottersApology: Find = {
  name: "The Potter's Apology",
  line: "“Sorry about the last one”, it says, and there it is again.",
  does: "Every foe that falls leaves a jar. Hit any jar, and it flies off and smashes on the next foe.",
  about: "jars",
  on: {
    foeFell(run, { x, y, rank }) {
      const room = run.rooms[run.at]
      const floor = floorUnder(room.grid, x, y)
      if (rank === "copy" || floor === null) return
      if (room.props.length >= MOST_JARS) return
      const { hits, height } = PROPS.jar
      const id = nextIdIn(room)
      room.props = [...room.props, { kind: "jar", id, x, y: floor, hits }]
      // The blow that felled the foe doesn't break the jar as well.
      run.hero.struck.push(id)
      tell(run, "pottersApology", { x, y: floor - height / 2 }, 60)
    },
    propHit(run, { prop, isBroken, x, y }) {
      if (prop !== "jar" || !isBroken) return
      putThing(run, {
        find: "pottersApology",
        x,
        y,
        reach: SIZE,
        lasts: FLIES_FOR,
      })
    },
  },
  move(run, jar) {
    jar.x += jar.facing * SPEED
    const { grid } = run.rooms[run.at]
    const isThere =
      foesNear(run, jar, SIZE).length > 0 ||
      isStoneAt(grid, jar.x + jar.facing * SIZE, jar.y) ||
      jar.age >= jar.lasts
    if (isThere) smash(run, jar)
  },
}
