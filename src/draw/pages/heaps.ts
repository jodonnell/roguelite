import { Container, Graphics } from "pixi.js"
import { type FoeName, foes } from "@/src/sim/foes"
import type { Ancestor } from "@/src/sim/legacy"
import type { Luck } from "@/src/sim/lucky/luck"
import { clamp01, mix, smooth } from "@/src/draw/between"
import { drawHouse } from "@/src/draw/hud/house"
import { HUNTS, takenLine } from "@/src/draw/hunter/telling"
import { accountOf } from "./account"
import { coinsIn } from "./coins"
import { createFeller, createLuckyFeller } from "./feller"
import {
  CREAM,
  createPurse,
  drawCoin,
  fitTo,
  GOLD,
  PALE,
  SEA,
  say,
} from "./text"

/*
 * What becomes of the purse of an heir that fell: it bursts into heaps, and beside each
 * is the face of who has it now.
 */

/** It is whole for so long, and then its coins are on their way. */
const BURSTS = 0.9
const FLIES = 0.5
const BOW = 64
const COINS = 7
const APART = 164
const FACE = 68
const FACE_AT = -44
/** The heap lies at the feet of whoever has it. */
const FEET = 33
const COIN = 10
/** The lines under it, and the one over all of them. */
const SAYS_AT = 55
const MORE_AT = 78
const OVER_AT = -54
/** A line under a heap is at most so wide, or so wide if that is the only one. */
const WIDE = 156
const ALONE = 460

type Heap = Readonly<{
  face: Container
  gold: number
  /** It comes on top of what there was. */
  isExtra?: boolean
  says: string
  /** What else there is to know about it, in a small line of its own. */
  more?: string
  color: string
}>

const sum = (gold: number) => gold.toLocaleString("en")

/** Who it is, in as few letters as there is room for. */
const plainName = (kind: FoeName) => foes[kind].name.replace(/^The /, "")

const createHouse = () => {
  const house = new Graphics()
  drawHouse(house)
  house.scale.set(1.9)
  return new Container({ children: [house] })
}

const hunterFace = () =>
  createFeller(
    { type: "foe", kind: "vespergilt", isChampion: false },
    FACE + 12,
  )

const heapsIn = (fallen: Ancestor, luck: Luck): Heap[] => {
  if (!fallen.heaps) return []
  const { home, boots, lucky, hunter } = accountOf(fallen)
  const all: Heap[] = []
  if (home > 0) {
    const more = boots > 0 ? `+${sum(boots)} from your boots` : undefined
    const says = "got home"
    all.push({ face: createHouse(), gold: home, says, more, color: SEA })
  } else if (boots > 0) {
    const says = "was in your boots"
    const isExtra = true
    all.push({ face: createHouse(), gold: boots, isExtra, says, color: SEA })
  }
  if (luck.kind) {
    all.push({
      face: createLuckyFeller(luck.kind, luck.hats, FACE),
      gold: lucky,
      says: lucky > 0 ? plainName(luck.kind) : "took your hat",
      more: lucky > 0 ? "and your hat" : undefined,
      color: CREAM,
    })
  }
  if (hunter > 0) {
    all.push({
      face: hunterFace(),
      gold: hunter,
      says: plainName("vespergilt"),
      more: HUNTS,
      color: CREAM,
    })
  }
  return all
}

/** A few coins on top of each other, more of them for more of the gold. */
const pileOf = (count: number) => {
  const pile = new Graphics()
  const wide = Math.ceil(Math.sqrt(count * 2))
  let left = count
  for (let row = 0; left > 0; row += 1) {
    const here = Math.min(left, Math.max(1, wide - row))
    for (let i = 0; i < here; i += 1)
      drawCoin(pile, (i - (here - 1) / 2) * COIN * 1.7, -row * COIN * 1.1, COIN)
    left -= here
  }
  return pile
}

const createHeap = (heap: Heap, all: number, x: number, isAlone: boolean) => {
  const { face, gold, isExtra, says, more, color } = heap
  face.position.set(FACE_AT, 0)
  const amount = say("0", 0, 0, { size: 38, color: GOLD, isBare: true })
  amount.anchor.set(0, 0.5)
  amount.x = -4
  const pile = pileOf(coinsIn(gold, all))
  pile.position.set(FACE_AT, FEET)
  const top = new Container({
    children: gold > 0 ? [face, pile, amount] : [face],
  })
  if (gold === 0) face.x = 0
  const wide = isAlone ? ALONE : WIDE
  const line = say(says, 0, SAYS_AT, { size: 25, color, isBare: true })
  const under = say(more ?? "", 0, MORE_AT, {
    size: 20,
    color: PALE,
    isBare: true,
  })
  const view = new Container({
    x,
    children: [top, fitTo(line, wide), fitTo(under, wide)],
  })
  let shown = 0
  return {
    view,
    x: x + FACE_AT,
    draw(since: number) {
      view.visible = since > 0
      const part = clamp01(since / 0.35)
      top.scale.set(smooth(part * 1.5) * (1 + 0.3 * Math.sin(part * Math.PI)))
      line.alpha = under.alpha = clamp01(since * 3)
      const now = Math.round(gold * smooth(since / 0.5))
      if (now === shown) return
      shown = now
      amount.text = `${isExtra ? "+" : ""}${sum(now)}`
    },
  }
}

const EMPTY = "You had no gold to lose"

/** The heaps of who fell last, around 0, 0. */
export const createHeaps = (fallen: Ancestor, luck: Luck) => {
  const { lost = 0, heaps: shared } = fallen
  const found = heapsIn(fallen, luck)
  const isHunters = found.length === 1 && shared?.hunter === lost && lost > 0
  const heaps = found.map((heap, i) =>
    createHeap(
      isHunters ? { ...heap, says: takenLine(lost), more: undefined } : heap,
      lost,
      (i - (found.length - 1) / 2) * APART,
      found.length === 1,
    ),
  )
  const purse = createPurse(0, 0, 46)
  const coins = heaps.flatMap(({ x }) =>
    Array.from({ length: COINS }, (_, i) => {
      const coin = new Graphics({ visible: false })
      drawCoin(coin, 0, 0, 12)
      return { coin, x, i }
    }),
  )
  // It says what the heaps add up to, where there is more than one of them.
  const isShared = lost > 0 && found.length > 1
  const over = say(
    isShared ? `Where your ${sum(lost)} gold is now` : "",
    0,
    OVER_AT,
    { size: 24, color: GOLD, isBare: true },
  )
  const view = new Container({
    children: [
      over,
      ...heaps.map((heap) => heap.view),
      purse.view,
      ...coins.map(({ coin }) => coin),
    ],
  })
  if (heaps.length === 0)
    view.addChild(say(EMPTY, 0, 20, { size: 25, color: PALE, isBare: true }))
  const bursts = lost > 0 ? BURSTS : 0
  let age = 0
  return {
    view,
    draw(seconds: number) {
      age += seconds
      purse.draw(lost, seconds)
      const isWhole = age < bursts
      purse.view.visible = isWhole
      // It strains before it gives way.
      const strains = smooth((age - bursts + 0.35) / 0.35)
      purse.view.scale.set(1 + strains * 0.25)
      purse.view.rotation = Math.sin(age * 60) * 0.05 * strains
      const flown = (age - bursts) / FLIES
      over.alpha = clamp01(flown * 2)
      for (const heap of heaps) heap.draw(age - bursts - FLIES * 0.8)
      for (const { coin, x, i } of coins) {
        const part = flown * 1.4 - i * 0.12
        coin.visible = lost > 0 && part > 0 && part < 1
        const high = Math.sin(part * Math.PI) * BOW * (0.6 + (i % 3) * 0.3)
        coin.position.set(mix(0, x, part), mix(0, FEET, part) - high)
      }
    },
  }
}
