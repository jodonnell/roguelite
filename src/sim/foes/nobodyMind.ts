import type { Box, Direction } from "@/src/sim/body"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"

/*
 * Nobody, and the only lamp in his hall. He is there as far as its light falls on him:
 * what of him is in it can hurt and be hurt, and what is in the dark can do neither.
 */

export type Spot = Readonly<{ x: number; y: number }>
export type Light = Spot & Readonly<{ reach: number }>

/**
 * How far his coat and his hat reach from where his feet would be, and how large the glove
 * is that is up to something. He can be struck where he is seen, however he stretches.
 */
export type Shape = Readonly<{
  ahead: number
  behind: number
  top: number
  grown: number
}>

/** What he keeps in mind. It is never changed in place. */
export type Hollow = Readonly<{
  light: Light | null
  /** His gloves, the left one first, by their middles. */
  hands: readonly [Spot, Spot]
  /** Which of them does what he does now, if it isn't both. */
  hand: 0 | 1
  /** The place that he has aimed at, and the way that he goes there. */
  aim: Spot
  way: Direction
  /** How often he still does again what he does now. */
  left: number
  /** For how long he has been in the dark, or since he was caught in the light. */
  unseen: number
  /** For so many more steps he is on his guard, and catches what is sent at him. */
  wary: number
  /** For how long he has been caught without anybody there. */
  waited: number
  /** Where the hero came in. */
  came: number
  shape: Shape
}>

const HAND = { width: 136, height: 112 } as const
/** The middle of a glove that lies on the floor is so far over it. */
export const HAND_LIES = HAND.height / 2 - 6
/** How far the lamp shines, and how far from inside him. */
export const LAMP_REACH = 290
export const DIM_REACH = 240
export const BRIGHT_REACH = 470
/** So high over his feet it is once he has swallowed it. */
export const CHEST = 196

export const AT_EASE: Shape = {
  ahead: 190,
  behind: 192,
  top: 450,
  grown: 1,
}

const NOTHING: Hollow = {
  light: null,
  hands: [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ],
  hand: 0,
  aim: { x: 0, y: 0 },
  way: 1,
  left: 0,
  unseen: 0,
  wary: 0,
  waited: 0,
  came: 0,
  shape: AT_EASE,
}

export const hollowOf = (foe: Foe): Hollow => foe.hollow ?? NOTHING
export const setHollow = (foe: Foe, change: Partial<Hollow>) => {
  foe.hollow = { ...hollowOf(foe), ...change }
}

export const lampIn = ({ rooms, at }: Run): Piece | undefined =>
  rooms[at].pieces.find(({ kind }) => kind === "nobodysLamp")
export const nobodyIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind }) => kind === "nobody")

export const boxOfHand = ({ x, y }: Spot, grown = 1): Box => ({
  left: x - (HAND.width / 2) * grown,
  right: x + (HAND.width / 2) * grown,
  top: y - (HAND.height / 2) * grown,
  bottom: y + (HAND.height / 2) * grown,
})
/** His hem hangs so high over the floor. */
const HEM = 18
/** What there is in his coat and under his hat. */
export const boxOfCoat = (foe: Foe): Box => {
  const { x, y, facing } = foe
  const { ahead, behind, top } = hollowOf(foe).shape
  return {
    left: x - (facing > 0 ? behind : ahead),
    right: x + (facing > 0 ? ahead : behind),
    top: y - top,
    bottom: y - HEM,
  }
}

/** So little of him in the light is nothing yet. */
const SLIVER = 14

/** The part of a box that light falls on, if any does. */
export const litPart = (box: Box, light: Light | null): Box | null => {
  if (!light) return null
  const { x, y, reach } = light
  const near = (from: number, to: number, at: number) =>
    Math.max(from, Math.min(to, at))
  const down = near(box.top, box.bottom, y) - y
  const aside = near(box.left, box.right, x) - x
  if (Math.hypot(down, aside) >= reach) return null
  const wide = Math.sqrt(reach * reach - down * down)
  const high = Math.sqrt(reach * reach - aside * aside)
  const lit = {
    left: Math.max(box.left, x - wide),
    right: Math.min(box.right, x + wide),
    top: Math.max(box.top, y - high),
    bottom: Math.min(box.bottom, y + high),
  }
  const isThere =
    lit.right - lit.left >= SLIVER && lit.bottom - lit.top >= SLIVER
  return isThere ? lit : null
}

/** Whether light falls on his face, or near it. */
export const isSeen = (foe: Foe): boolean => {
  const { light } = hollowOf(foe)
  if (!light) return false
  const far = Math.hypot(foe.x - light.x, foe.y - CHEST - 60 - light.y)
  return far < light.reach - 30
}

/** All of him that is there now. */
export const partsOf = (foe: Foe): readonly Part[] => {
  const { light, hands, hand, shape } = hollowOf(foe)
  const parts: Part[] = []
  const coat = litPart(boxOfCoat(foe), light)
  if (coat) parts.push({ box: coat, hurts: false })
  for (const [i, spot] of hands.entries()) {
    const isIts = i === hand || foe.attack === "clap"
    const box = litPart(boxOfHand(spot, isIts ? shape.grown : 1), light)
    if (!box) continue
    parts.push({ box, hurts: isIts && foe.mood === "strike" })
  }
  return parts
}

/** He says what he did just now, for whoever shows it or lets it be heard. */
export const antic = (foe: Foe, run: Run, what: string, at: Spot = foe) =>
  run.events.push({ type: "antic", foe: "nobody", what, x: at.x, y: at.y })
