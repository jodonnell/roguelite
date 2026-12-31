import type { Container } from "pixi.js"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart, type Part } from "@/src/draw/glass/part"
import type { Worn } from "@/src/sim/gear"
import type { Slot } from "@/src/sim/gear/piece"
import { pictureOf } from "./index"
import { seenOf } from "./seen"

/*
 * How a hero wears its gear: small, and on top of what it has on anyway, so that one
 * sees at once who it is, and then what it found. What is seen at all is in `seen.ts`.
 */

/** What a hero wears, by where. */
export type Dress = Readonly<Partial<Record<Exclude<Slot, "head">, Glass>>>

export const dressOf = (worn: Worn, seen = seenOf(worn)): Dress =>
  Object.fromEntries(
    Object.entries(worn)
      .filter(([slot]) => (seen as ReadonlySet<string>).has(slot))
      .map(([slot, item]) => [slot, pictureOf(item)]),
  )

/** The parts of a hero that something can be put on, and their glass. */
type Body = Readonly<{
  body: Container
  bodyGlass: Glass
  arm: Container | null
  /** How far down its arm the hand is, and down its legs the feet. */
  hand: number
  legs: readonly Container[]
  foot: number
}>

const SIZE = { body: 0.3, hand: 0.3, feet: 0.27, keepsake: 0.3 }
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
