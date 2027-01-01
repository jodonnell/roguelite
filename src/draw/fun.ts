import { Container } from "pixi.js"
import { type Bait, COUNTS_HANDFUL, countOf } from "@/src/sim/fun/bait"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { createPart } from "./glass/part"
import { lootGlass } from "./things/loot"
import { words } from "./words"

/*
 * How the ideas look that are only tried out: as little as it takes to play them.
 */

/** Where the coins of a heap lie, from its middle. */
const HEAP = [
  [0, 0],
  [-26, 0],
  [26, 0],
  [-13, -15],
  [13, -15],
  [-50, 2],
  [50, 2],
  [-38, -14],
  [38, -14],
  [0, -30],
  [-25, -29],
  [25, -29],
  [-12, -43],
  [12, -43],
  [0, -56],
] as const
const COINS_IN_HANDFUL = 3
const OVER = 100

const createHeap = () => {
  const coins = HEAP.map(([x, y], i) => {
    const { view } = createPart(lootGlass.coin)
    view.position.set(x, y - 13)
    view.rotation = i * 1.3
    return view
  })
  const view = new Container({ children: coins })
  return {
    view,
    draw({ x, y, handfuls, counted, gold }: Bait) {
      view.position.set(x, y)
      const all = Math.min(coins.length, handfuls * COINS_IN_HANDFUL)
      const left = 1 - (counted ?? 0) / (handfuls * COUNTS_HANDFUL)
      coins.forEach((coin, i) => {
        coin.visible = gold > 0 && i < Math.max(1, Math.ceil(all * left))
      })
    },
  }
}

export const createFunView = () => {
  const heap = createHeap()
  const said = words("", 0, 0, { size: 48, color: "#ffe9a8", hasEdge: true })
  const count = words("", 0, 0, { size: 64, color: "#ffc43c", hasEdge: true })
  const view = new Container({ children: [heap.view, count, said] })
  view.visible = false

  return {
    view,
    draw(run: Run, alpha: number) {
      const { fun, hunter } = run
      view.visible = fun !== undefined
      if (!fun) return
      const bait = fun.bait?.room === run.at ? fun.bait : null
      heap.view.visible = bait !== null
      if (bait) heap.draw(bait)
      const foe = hunter?.room === run.at ? hunter.foe : null
      const over = foe && placeOf(foe, alpha)
      const top = over && foe ? over.y - foe.height - OVER : 0
      count.visible = !!over && bait?.counted != null
      if (over && bait) {
        count.text = String(countOf(bait))
        count.position.set(over.x, top)
      }
      said.visible = !!over && fun.said !== null
      if (over && fun.said) {
        said.text = fun.said.text
        said.position.set(over.x, top - 62)
      }
    },
  }
}
