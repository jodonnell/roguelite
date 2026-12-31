import type { Container } from "pixi.js"
import type { Loot } from "@/src/sim/loot"
import type { Prop } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { createCrowd } from "./things/crowd"
import { lootGlass } from "./things/loot"
import { propGlass } from "./things/props"

type ThingsView = Readonly<{
  view: Container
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

  const drawProp = ({ kind, id, x, y }: Prop) => {
    const looks = propGlass[kind]
    crowd.put(looks[id % looks.length], { x, y })
  }

  const drawLoot = (loot: Loot, alpha: number) => {
    const { x, y } = placeOf(loot, alpha)
    if (loot.look === "cake") {
      crowd.put(lootGlass.cake, { x, y })
      return
    }
    // It turns, each in its own time.
    const turn = 0.38 + 0.62 * Math.abs(Math.sin((loot.age + loot.vx * 9) / 9))
    const big = loot.value > SMALL_VALUE ? 1.4 : 1
    const pose = { x, y: y - 14 * big, wide: turn * big, high: big }
    crowd.put(lootGlass.coin, pose)
  }

  return {
    view: crowd.view,
    draw(run, alpha) {
      const { props, loot } = run.rooms[run.at]
      for (const prop of props) drawProp(prop)
      for (const one of loot) drawLoot(one, alpha)
      crowd.finish()
    },
  }
}
