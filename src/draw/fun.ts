import { Container } from "pixi.js"
import { type Bait, COUNTS_HANDFUL, countOf } from "@/src/sim/fun/bait"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { createPart } from "./glass/part"
import { KEEPSAKES } from "./hunter/keepsakes"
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

/** Whoever says something, and how far over its feet that is written. */
const speakerOf = ({ fun, hunter, hero, at, rooms }: Run) => {
  const who = fun?.said?.who
  const lucky = fun?.lucky
  if (who === "hunter" && hunter?.room === at)
    return { body: hunter.foe, over: HUNTER_OVER }
  const foe = rooms[at].foes.find(({ id }) => id === lucky?.id)
  if (who === "lucky" && foe) return { body: foe, over: HAT_OVER }
  return who === "hero" ? { body: hero, over: HERO_OVER } : null
}

const HUNTER_OVER = 162
const HAT_OVER = 120
const HERO_OVER = 90
const HAT_SIZE = 0.72

/** The hat of the last heir, on the head of somebody else. */
const createHat = () => {
  const view = new Container()
  let shown: string | null = null
  return {
    view,
    draw(run: Run, alpha: number) {
      const lucky = run.fun?.lucky
      const foe = run.rooms[run.at].foes.find(({ id }) => id === lucky?.id)
      view.visible = !!lucky && !!foe
      if (!lucky || !foe) return
      if (shown !== lucky.hat) {
        for (const old of view.removeChildren()) old.destroy()
        view.addChild(createPart(KEEPSAKES[lucky.hat]).view)
        shown = lucky.hat
      }
      const { x, y } = placeOf(foe, alpha)
      const time = run.step + alpha
      const isRunning = lucky.mood === "flees"
      const hop = isRunning ? Math.abs(Math.sin(time * 0.3)) * 16 : 0
      view.position.set(x, y - foe.height - hop)
      view.rotation = Math.sin(time * (isRunning ? 0.3 : 0.05)) * 0.12
      view.scale.set(HAT_SIZE * foe.facing, HAT_SIZE)
    },
  }
}

export const createFunView = () => {
  const heap = createHeap()
  const hat = createHat()
  const said = words("", 0, 0, { size: 48, color: "#ffe9a8", hasEdge: true })
  const count = words("", 0, 0, { size: 64, color: "#ffc43c", hasEdge: true })
  const view = new Container({ children: [heap.view, hat.view, count, said] })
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
      hat.draw(run, alpha)
      count.visible = bait?.counted != null && hunter?.room === run.at
      if (hunter && bait) {
        const { x, y } = placeOf(hunter.foe, alpha)
        count.text = String(countOf(bait))
        count.position.set(x, y - hunter.foe.height - HUNTER_OVER + 62)
      }
      const speaker = speakerOf(run)
      said.visible = speaker !== null
      if (speaker && fun.said) {
        const { x, y } = placeOf(speaker.body, alpha)
        said.text = fun.said.text
        said.position.set(x, y - speaker.body.height - speaker.over)
      }
    },
  }
}
