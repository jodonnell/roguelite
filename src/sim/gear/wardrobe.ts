import type { Legacy } from "@/src/sim/legacy"
import { isOfWeapon, type Print } from "./arms"
import type { KnownPrints } from "./bag"
import { type PieceName, pieceNames, pieceOf, type Worn } from "./index"
import type { Slot } from "./piece"

/*
 * What the family has to wear. A ringer who comes home brings blueprints, and for gold the
 * hen has a piece made after one. That is the family's for good, and whoever sets out can
 * wear it: one for each place.
 */

export type Wardrobe = {
  /** The tiers of the blueprints that came home of each piece, the plainest first. */
  prints: Partial<Record<PieceName, readonly number[]>>
  /** The tier of each piece that was made. */
  has: Partial<Record<PieceName, number>>
  /** What the next ringer sets out in. */
  outfit: Partial<Record<Slot, PieceName>>
}

export const createWardrobe = (): Wardrobe => ({
  prints: {},
  has: {},
  outfit: {},
})

/** What one costs, by its tier. */
export const PRICES: readonly number[] = [180, 420, 850, 1500, 2500]

/** One that can be made now, or as soon as there is gold for it. */
export type Offer = Readonly<{ tier: number; gold: number }>

type Buyer = Pick<Legacy, "gold"> & Readonly<{ gear: Wardrobe }>

/**
 * What the family can have made of a piece next, or null if there is no blueprint of a
 * finer one than it has. It is the finest that the gold is enough for, or else the nearest.
 */
export const offerOf = (
  { gold, gear: { prints, has } }: Buyer,
  name: PieceName,
): Offer | null => {
  const finer = (prints[name] ?? [])
    .filter((tier) => tier > (has[name] ?? -1))
    .map((tier) => ({ tier, gold: PRICES[tier] }))
  return finer.findLast((offer) => offer.gold <= gold) ?? finer[0] ?? null
}

/** Has a piece made, if there is gold enough, and puts it on. */
export const buyPiece = (legacy: Legacy, name: PieceName): boolean => {
  const offer = offerOf(legacy, name)
  if (!offer || offer.gold > legacy.gold) return false
  legacy.gold -= offer.gold
  legacy.gear.has[name] = offer.tier
  legacy.gear.outfit[pieceOf(name).slot] = name
  return true
}

/** What there is enough gold for now, each taken alone. */
export const affordablePieces = (legacy: Buyer): PieceName[] =>
  pieceNames.filter((name) => {
    const offer = offerOf(legacy, name)
    return offer !== null && offer.gold <= legacy.gold
  })

/** What a ringer has on that sets out in this. */
export const outfitOf = ({ has, outfit }: Wardrobe): Worn =>
  Object.fromEntries(
    Object.entries(outfit).map(([slot, piece]) => [
      slot,
      { piece, tier: has[piece] ?? 0 },
    ]),
  )

/** Puts a piece on in the place of another of its kind, or takes it off. */
export const wearOwn = (
  { has, outfit }: Wardrobe,
  piece: PieceName,
): boolean => {
  if (has[piece] === undefined) return false
  const { slot } = pieceOf(piece)
  if (outfit[slot] === piece) delete outfit[slot]
  else outfit[slot] = piece
  return true
}

/** Brings home the blueprints that a ringer has carried. */
export const bringHome = ({ prints }: Wardrobe, brought: readonly Print[]) => {
  for (const print of brought) {
    if (isOfWeapon(print)) continue
    const { piece, tier } = print
    const all = new Set([...(prints[piece] ?? []), tier])
    prints[piece] = [...all].sort((a, b) => a - b)
  }
}

/** The finest that the family knows of each piece: what is finer is news to it. */
export const knownPrints = ({ prints }: Wardrobe): KnownPrints =>
  Object.fromEntries(
    Object.entries(prints).map(([name, tiers]) => [name, Math.max(...tiers)]),
  )

/** Whether there is anything to be seen in the wardrobe. */
export const hasWardrobe = ({ prints }: Wardrobe): boolean =>
  Object.keys(prints).length > 0
