import { Container, Graphics } from "pixi.js"
import { type Bait, COUNTS_HANDFUL, countOf } from "@/src/sim/fun/bait"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import type { Glass } from "./glass/paintPart"
import { oval } from "./things/shapes"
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
const HERO_OVER = 110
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

/** A round teapot with a lid. Its foot is at 0, 0. */
const TEAPOT: Glass = [
  {
    points: [24, -24, 50, -46, 56, -40, 30, -10],
    colors: ["#2f9ea0"],
    outer: 4,
  },
  { points: oval(-34, -26, 15, 17, 14), colors: ["#1c6a78"], outer: 4 },
  { points: oval(-34, -26, 7, 9, 10), colors: ["#1a1230"], outer: 2 },
  {
    points: oval(0, -25, 33, 26, 22),
    colors: ["#3cc4b8"],
    light: 1.2,
    outer: 4,
    painted: { deep: "#14506a", high: "#d8fff0", round: 18 },
  },
  {
    points: oval(0, -50, 17, 6, 14),
    colors: ["#f0a030"],
    light: 1.2,
    outer: 3,
  },
  { points: oval(0, -59, 6, 6, 10), colors: ["#f05a50"], light: 1.3, outer: 3 },
]
const PUFFS = 4
const PUFF_STEPS = 48
const CARRIED_OVER = 12

/** The teapot, where it stands or over the head, with what it is worth over it. */
const createTeapot = () => {
  const pot = createPart(TEAPOT).view
  const puffs = Array.from({ length: PUFFS }, () =>
    new Graphics().circle(0, 0, 13).fill("#f4f0ff"),
  )
  const worth = words("", 0, -112, {
    size: 34,
    color: "#ffc43c",
    hasEdge: true,
  })
  const view = new Container({ children: [...puffs, pot, worth] })
  return {
    view,
    draw(run: Run, alpha: number) {
      const teapot = run.fun?.pot
      view.visible = teapot?.room === run.at
      if (!teapot || !view.visible) return
      const { isCarried } = teapot
      const { x, y } = isCarried ? placeOf(run.hero, alpha) : teapot
      const over = isCarried ? run.hero.height + CARRIED_OVER : 0
      view.position.set(x, y - over)
      const time = run.step + alpha
      pot.scale.set(1.25)
      pot.rotation = Math.sin(time * 1.1) * (isCarried ? 0.13 : 0.015)
      worth.visible = !isCarried
      worth.text = `\u25b2 Take it home: ${teapot.worth}`
      puffs.forEach((puff, i) => {
        const age =
          ((time + (i * PUFF_STEPS) / PUFFS) % PUFF_STEPS) / PUFF_STEPS
        puff.visible = isCarried
        puff.position.set(54 + age * 42, -46 - age * 70)
        puff.scale.set(0.4 + age * 1.5)
        puff.alpha = 0.6 * (1 - age)
      })
    },
  }
}

export const createFunView = () => {
  const heap = createHeap()
  const hat = createHat()
  const teapot = createTeapot()
  const said = words("", 0, 0, { size: 48, color: "#ffe9a8", hasEdge: true })
  const count = words("", 0, 0, { size: 64, color: "#ffc43c", hasEdge: true })
  const view = new Container({
    children: [heap.view, hat.view, teapot.view, count, said],
  })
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
      teapot.draw(run, alpha)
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
