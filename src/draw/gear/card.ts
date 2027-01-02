import { Graphics } from "pixi.js"
import { createPart } from "@/src/draw/glass/part"
import { CREAM, fitTo, say, SEA } from "@/src/draw/pages/text"
import { type SetName, sets, SOME, WHOLE } from "@/src/sim/gear"
import type { Change } from "@/src/sim/gear/compare"
import { SET_COLORS } from "./colors"
import { badgeOf } from "./index"

/*
 * Lines that tell of a piece: what gets better with it, what gets worse, and how much of
 * its set there is.
 */

const WIDE = 520
const PAD = 26
/** What is worse is pale and points down. Red would mean danger. */
const WORSE = "#c3a8ff"
const left = (text: ReturnType<typeof say>) => {
  text.anchor.set(0, 0.5)
  return text
}

/** An arrow, up or down, so that better and worse differ by more than color. */
const arrowOf = (isBetter: boolean) => {
  const way = isBetter ? 1 : -1
  return new Graphics()
    .poly([-10, 8 * way, 0, -10 * way, 10, 8 * way])
    .fill(isBetter ? SEA : WORSE)
    .stroke({ color: "#120e24", width: 4, join: "round", alignment: 0 })
}

export const amountOf = ({ by, isPercent }: Change) =>
  `${by > 0 ? "+" : "−"}${Math.abs(by)}${isPercent ? "%" : ""}`

/** One thing that changes: an arrow, how much, and of what. */
export const changeRow = (change: Change, y: number, wide = WIDE) => {
  const color = change.isBetter ? SEA : WORSE
  const arrow = arrowOf(change.isBetter)
  arrow.position.set(PAD + 14, y)
  const amount = say(amountOf(change), PAD + 112, y, {
    size: 30,
    color,
    isBare: true,
  })
  amount.anchor.set(1, 0.5)
  const words = left(
    say(change.words, PAD + 124, y, { size: 27, color: CREAM, isBare: true }),
  )
  return [arrow, amount, fitTo(words, wide - PAD - 134)]
}

/**
 * The sign of a set, and a pane for each of its pieces: lit for those that are worn,
 * bright for the one that would come, and an empty ring for the one that would go.
 */
export const setRow = (
  set: SetName,
  before: number,
  after: number,
  y: number,
  wide = WIDE,
) => {
  const [bright, pale] = SET_COLORS[set]
  const badge = createPart(badgeOf(set)).view
  badge.scale.set(0.2)
  badge.position.set(PAD + 14, y)
  const name = left(
    say(sets[set].name, PAD + 40, y, { size: 27, color: pale, isBare: true }),
  )
  const pips = new Graphics()
  for (let i = 0; i < WHOLE; i += 1) {
    const x = wide - PAD - (WHOLE - i) * 30 + 14
    const isLit = i < after
    const isNew = isLit && i >= before
    const isGoing = !isLit && i < before
    const size = isNew ? 13 : 10
    pips.poly([x, y - size, x + size, y, x, y + size, x - size, y])
    pips.fill(isNew ? "#ffffff" : isLit ? bright : "#141336")
    pips.stroke({ color: isLit || isGoing ? bright : "#55539a", width: 3 })
    // Two and four are what counts.
    if (i + 1 === SOME) pips.rect(x + 14, y - 9, 2, 18).fill("#55539a")
  }
  return [badge, name, pips]
}

export const SLOT_WORDS = {
  head: "for the head",
  body: "for the body",
  hand: "for the hand",
  feet: "for the feet",
  keepsake: "a keepsake",
}
