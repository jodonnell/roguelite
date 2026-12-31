import type { Container } from "pixi.js"
import type { Loot } from "@/src/sim/loot"
import type { Prop } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { arePainted, preloadGlass } from "./glass/part"
import { createCrowd } from "./things/crowd"
import { lootGlass } from "./things/loot"
import { propGlass } from "./things/props"

type ThingsView = Readonly<{
  view: Container
  /** Has what lies in the room painted, and tells whether it is. */
  prepare: (run: Run) => void
  isReady: (run: Run) => boolean
  draw: (run: Run, alpha: number) => void
}>

/** Coins that are worth more than this are bigger. */
const SMALL_VALUE = 9

/** Jars, chests, gold and cakes, in stained glass. */
export const createThingsView = (): ThingsView => {
  const crowd = createCrowd([
    ...Object.values(propGlass).flat(),
    ...Object.values(lootGlass),
  ])

  const glassOf = ({ kind, id }: Prop) => {
    const looks = propGlass[kind]
    return looks[id % looks.length]
  }
  const glassesIn = ({ rooms, at }: Run) => rooms[at].props.map(glassOf)

  const drawLoot = (loot: Loot, alpha: number) => {
    const { x, y } = placeOf(loot, alpha)
    if (loot.look === "cake") {
      crowd.put(lootGlass.cake, { x, y })
      return
    }
    // In the air it spins like one that was tossed. On the floor it turns
    // slowly, each in its own time, and is never so thin that it's lost.
    const turn = loot.isGrounded
      ? 0.42 + 0.58 * Math.abs(Math.sin(loot.age / 26 + loot.x))
      : 0.14 + 0.86 * Math.abs(Math.cos(loot.age / 3.4 + loot.value))
    const big = loot.value > SMALL_VALUE ? 1.4 : 1
    const pose = { x, y: y - 14 * big, wide: turn * big, high: big }
    crowd.put(lootGlass.coin, pose)
  }

  return {
    view: crowd.view,
    prepare: (run) => preloadGlass(glassesIn(run), "first"),
    isReady: (run) => arePainted(glassesIn(run)),
    draw(run, alpha) {
      const { props, loot } = run.rooms[run.at]
      for (const prop of props) crowd.put(glassOf(prop), prop)
      for (const one of loot) drawLoot(one, alpha)
      crowd.finish()
    },
  }
}
