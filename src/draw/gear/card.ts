import { Container, Graphics } from "pixi.js"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { shards } from "@/src/draw/glass/cuts"
import { box } from "@/src/draw/glass/shapes"
import { CREAM, fitTo, PALE, say, SEA } from "@/src/draw/pages/text"
import {
  type Item,
  pieceOf,
  type SetName,
  sets,
  SOME,
  WHOLE,
} from "@/src/sim/gear"
import { type Change, compare } from "@/src/sim/gear/compare"
import { TIERS } from "@/src/sim/gear/tiers"
import type { Run } from "@/src/sim/state"
import { SET_COLORS, TIER_COLORS } from "./colors"
import { createFramed } from "./framed"
import { badgeOf } from "./index"

/*
 * The small card that compares a piece with the one that is worn: what gets better,
 * what gets worse, and what comes of its set.
 */

const WIDE = 520
const PAD = 26
const HEAD = 128
const ROW = 34
const SET_ROW = 46
const WAKES = 66
const FOOT = 46
/** What is worse is pale and points down. Red would mean danger. */
const WORSE = "#c3a8ff"
/** Where the pictures and the words begin. */
const PICTURE = { x: PAD + 46, y: 70, size: 118 }
const WORDS = PAD + 116
/** So many changes are told, and there is room for no more. */
const MOST_CHANGES = 5

const glasses = new Map<string, Glass>()
/** The glass of a card, so high, with the light of its tier along its top. */
const glassOf = (high: number, tier: number): Glass => {
  const key = `${high} ${tier}`
  const known = glasses.get(key)
  if (known) return known
  const [bright, , dim] = TIER_COLORS[tier]
  const made: Glass = [
    {
      points: box(0, 0, WIDE, high),
      colors: [bright, dim],
      isSharp: true,
      light: 1.1,
      outer: 8,
      cut: (x, y) => Math.floor(x / 52) + Math.floor(y / 52) * 41 + 400,
    },
    {
      points: box(12, 12, WIDE - 24, high - 24),
      colors: ["#1f2358", "#262a66", "#1b1f4e", "#232860"],
      isSharp: true,
      light: 0.62,
      outer: 6,
      inner: 2,
      cut: shards(120, 3),
    },
  ]
  glasses.set(key, made)
  return made
}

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

const amountOf = ({ by, isPercent }: Change) =>
  `${by > 0 ? "+" : "−"}${Math.abs(by)}${isPercent ? "%" : ""}`

/** One thing that changes: an arrow, how much, and of what. */
export const changeRow = (change: Change, y: number, wide = WIDE) => {
  const color = change.isBetter ? SEA : WORSE
  const arrow = arrowOf(change.isBetter)
  arrow.position.set(PAD + 14, y)
  const amount = say(amountOf(change), PAD + 100, y, {
    size: 30,
    color,
    isBare: true,
  })
  amount.anchor.set(1, 0.5)
  const words = left(
    say(change.words, PAD + 114, y, { size: 27, color: CREAM, isBare: true }),
  )
  return [arrow, amount, fitTo(words, wide - PAD - 124)]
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

/** What a set begins to do, would do with more of it, or no longer does. */
const wakesOf = ({
  sets: grown,
}: ReturnType<typeof compare>): { text: string; color: string } | null => {
  for (const { set, before, after } of grown) {
    const { two, four } = sets[set]
    const [, pale] = SET_COLORS[set]
    if (before < WHOLE && after >= WHOLE) return { text: four, color: pale }
    if (before < SOME && after >= SOME) return { text: two, color: pale }
  }
  for (const { set, before, after } of grown) {
    if (after <= before) continue
    const { two, four } = sets[set]
    const next = after < SOME ? SOME : WHOLE
    return {
      text: `${next} of these: ${after < SOME ? two : four}`,
      color: PALE,
    }
  }
  for (const { set, before, after } of grown) {
    const isLost =
      (before >= WHOLE && after < WHOLE) || (before >= SOME && after < SOME)
    if (!isLost) continue
    const { name } = sets[set]
    return { text: `The ${name} would do less for you.`, color: WORSE }
  }
  return null
}

export const SLOT_WORDS = {
  head: "for the head",
  body: "for the body",
  hand: "for the hand",
  feet: "for the feet",
  keepsake: "a keepsake",
}

type Card = Readonly<{
  view: Container
  width: number
  height: number
  /** Where the middle of its last line is, for the key that takes it. */
  footY: number
}>

/** What this piece would change, with its left top at 0, 0. */
export const createCard = (run: Run, item: Item): Card => {
  const { tier, piece } = item
  const { name } = pieceOf(piece)
  const comparison = compare(run, item)
  const { old, sets: grown } = comparison
  // The worst thing is told too, whatever else there is.
  const changes = comparison.changes.slice(0, MOST_CHANGES)
  const worse = comparison.changes.find(({ isBetter }) => !isBetter)
  if (worse && !changes.includes(worse)) changes[MOST_CHANGES - 1] = worse

  const [bright, pale] = TIER_COLORS[tier]
  const picture = createFramed(item, PICTURE.size)
  picture.position.set(PICTURE.x, PICTURE.y)
  const title = left(say(name, WORDS, 48, { size: 38, color: pale }))
  const under = left(
    // Its picture shows where it is worn.
    say(TIERS[tier], WORDS, 86, {
      size: 26,
      color: bright,
      isBare: true,
    }),
  )
  const children: Container[] = [
    picture,
    fitTo(title, WIDE - WORDS - (old ? 104 : PAD)),
    fitTo(under, WIDE - WORDS - (old ? 104 : PAD)),
  ]
  if (old) {
    // What would be left here in its place.
    const worn = createFramed(old, 74)
    worn.position.set(WIDE - PAD - 32, 58)
    const words = say("worn", WIDE - PAD - 32, 106, {
      size: 21,
      color: PALE,
      isBare: true,
    })
    children.push(worn, words)
  }
  let y = HEAD + ROW / 2
  for (const change of changes) {
    children.push(...changeRow(change, y))
    y += ROW
  }
  if (changes.length === 0) {
    children.push(
      say("No better and no worse", WIDE / 2, y, { size: 27, color: PALE }),
    )
    y += ROW
  }
  y += (SET_ROW - ROW) / 2 + 4
  for (const { set, before, after } of grown) {
    children.push(...setRow(set, before, after, y))
    y += SET_ROW - 6
  }
  const wakes = wakesOf(comparison)
  if (wakes) {
    const words = say(wakes.text, WIDE / 2, y, {
      size: 24,
      color: wakes.color,
      wrap: WIDE - PAD * 2,
      isBare: true,
    })
    children.push(words)
    const high = Math.max(WAKES, words.height + 24)
    words.y = y + high / 2 - 16
    y += high
  }
  const height = Math.round(y - SET_ROW / 2 + FOOT + 12)
  const view = new Container({
    children: [createPart(glassOf(height, tier)).view, ...children],
  })
  return { view, width: WIDE, height, footY: height - FOOT / 2 - 12 }
}
