import type { Container } from "pixi.js"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart, type Part } from "@/src/draw/glass/part"
import { spansOf } from "@/src/draw/glass/shapes"
import type { Worn } from "@/src/sim/gear"
import type { Slot } from "@/src/sim/gear/piece"
import { pictureOf } from "./index"

/*
 * How a hero wears its gear: small, and on top of what it has on anyway, so that one
 * sees at once who it is, and then what it found.
 */

/** What a hero wears, by where. */
export type Dress = Readonly<Partial<Record<Slot, Glass>>>

export const dressOf = (worn: Worn): Dress =>
  Object.fromEntries(
    Object.entries(worn).map(([slot, item]) => [slot, pictureOf(item)]),
  )

/** The parts of a hero that something can be put on, and their glass. */
type Body = Readonly<{
  /** Its hat, or its head if it has none. */
  head: Container
  headGlass: Glass | undefined
  body: Container
  bodyGlass: Glass
  arm: Container | null
  /** How far down its arm the hand is, and down its legs the feet. */
  hand: number
  legs: readonly Container[]
  foot: number
}>

const SIZE = { head: 0.4, body: 0.3, hand: 0.3, feet: 0.27, keepsake: 0.3 }
/** How far down on a head a hat is put. */
const DEEP = 8
/** How wide what it sits on is at least: a feather is no place for one. */
const SEAT = 46

/** The highest place in some glass where there is room to put a hat. */
const seatOf = (glass: Glass) => {
  const { top, bottom } = boxOf(glass)
  const all = glass.map(({ points }) => spansOf(points))
  for (let y = Math.ceil(top) + 0.5; y < bottom; y += 2) {
    const edges = all.flatMap((spans) => spans.at(y))
    const [left, right] = [Math.min(...edges), Math.max(...edges)]
    if (right - left >= SEAT) return { x: (left + right) / 2, y }
  }
  return { x: 0, y: top }
}
const boxOf = (glass: Glass) => {
  const all = glass.flatMap(({ points }) => points)
  const across = all.filter((_, i) => i % 2 === 0)
  const down = all.filter((_, i) => i % 2 === 1)
  return {
    left: Math.min(...across),
    right: Math.max(...across),
    top: Math.min(...down),
    bottom: Math.max(...down),
  }
}

type Dressed = Readonly<{
  parts: readonly Part[]
  /** What hangs loose swings by this much. */
  swing: (turn: number) => void
}>

/** Puts all of it on, and hands back its glass, to flash with the rest. */
export const dress = (gear: Dress, on: Body): Dressed => {
  const parts: Part[] = []
  const put = (
    glass: Glass,
    size: number,
    where: Container,
    x: number,
    y: number,
    turn = 0,
  ) => {
    const part = createPart(glass)
    part.view.scale.set(size)
    part.view.position.set(x, y)
    part.view.rotation = turn
    where.addChild(part.view)
    parts.push(part)
    return part.view
  }
  if (gear.head && on.headGlass) {
    const { x, y } = seatOf(on.headGlass)
    const low = boxOf(gear.head).bottom * SIZE.head
    put(gear.head, SIZE.head, on.head, x, y + DEEP - low, -0.12)
  }
  const { left, right, top, bottom } = boxOf(on.bodyGlass)
  const high = bottom - top
  if (gear.body) {
    const x = left + (right - left) * 0.58
    put(gear.body, SIZE.body, on.body, x, top + high * 0.52, 0.06)
  }
  if (gear.hand && on.arm) put(gear.hand, SIZE.hand, on.arm, on.hand, 0)
  if (gear.feet) {
    for (const leg of on.legs) put(gear.feet, SIZE.feet, leg, 6, on.foot - 14)
  }
  const keepsake =
    gear.keepsake &&
    put(
      gear.keepsake,
      SIZE.keepsake,
      on.body,
      left + (right - left) * 0.16,
      top + high * 0.78,
    )
  // It hangs from its top.
  if (keepsake) {
    keepsake.pivot.set(0, -80)
    keepsake.y -= 80 * SIZE.keepsake
  }
  return {
    parts,
    swing(turn) {
      if (keepsake) keepsake.rotation = turn
    },
  }
}
