import { PIECE_FALLS } from "@/src/sim/gear/ground"
import { wayHomeIn } from "@/src/sim/homeward"
import type { Offer } from "@/src/sim/finds/find"
import { BUNDLE_FALLS, hasSoldOut, priceOf } from "@/src/sim/finds/offers"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { draw, type Keeper } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"

/*
 * All that a castle has to give: weapons, spells, bundles, and what Auntie Drizzle
 * sells. A way home is one too, once it has had enough. The bot goes to each once, and takes it or not without knowing what is good.
 */

type Gift = Readonly<{ x: number; y: number }>

/** From so near, on the same floor, it walks up to it. */
export const REACHES = 160
const AT = 30
/** A price isn't for everybody. */
const TAKES = { spell: 85, seller: 50 }
/** Cards are looked at for so long. */
const READS = 24
/** After so many tries it lets it be. */
const TRIES = 90

export type Gifts = Readonly<{
  /** What it wants of this room, if there is something. */
  next: () => Gift | null
  /** Walks the last steps and takes it, if it is near enough. */
  reach: () => Input | null
  /** Looks at the cards, and takes one. */
  choose: (offer: Offer) => Input
}>

export const createGifts = (
  run: Run,
  keeper: Keeper,
  hasEnough: () => boolean,
): Gifts => {
  /** What it has settled already, one way or the other, and what it wants. */
  const wanted = new Map<object, boolean>()
  const chosen = new Map<Offer, number>()
  let tries = 0
  let isPressed = false

  const wants = (gift: object, odds: number) => {
    const known = wanted.get(gift)
    if (known !== undefined) return known
    const is = draw(keeper, 100) < odds
    wanted.set(gift, is)
    return is
  }

  const all = (): Gift[] => {
    const { finds, at, spell } = run
    const { lecterns } = run.rooms[at]
    const { seller, bundles } = finds
    const home = hasEnough() ? wayHomeIn(run) : undefined
    const isSelling =
      seller?.room === at && seller.openSteps > 0 && !hasSoldOut(seller)
    return [
      ...bundles.filter(
        (one) => one.room === at && one.age > BUNDLE_FALLS && wants(one, 100),
      ),
      ...run.gear.lying.filter(
        (one) => one.room === at && one.age > PIECE_FALLS && wants(one, 100),
      ),
      // One that it likes is kept.
      ...lecterns.filter(
        (one) => one.held && wants(one, spell ? 30 : TAKES.spell),
      ),
      ...(isSelling && run.gold >= priceOf(run) && wants(seller, TAKES.seller)
        ? [seller]
        : []),
      ...(home && wants(home, 100) ? [home] : []),
    ]
  }

  const next = () => all()[0] ?? null

  return {
    next,
    reach() {
      const { hero } = run
      const gift = next()
      if (!gift || !hero.isGrounded || hero.y !== gift.y) return null
      const far = gift.x - hero.x
      if (Math.abs(far) > REACHES) return null
      tries += 1
      if (tries > TRIES) {
        wanted.set(gift, false)
        tries = 0
        return null
      }
      if (Math.abs(far) > AT) {
        return { ...NO_INPUT, left: far < 0, right: far > 0 }
      }
      isPressed = !isPressed
      if (!isPressed) return NO_INPUT
      // Stands and lecterns are left with what it had before.
      if (!("age" in gift) && !("sold" in gift)) wanted.set(gift, false)
      tries = 0
      return { ...NO_INPUT, up: true }
    },
    choose(offer) {
      const which = chosen.get(offer) ?? draw(keeper, offer.cards.length)
      chosen.set(offer, which)
      isPressed = !isPressed
      if (offer.steps < READS || !isPressed) return NO_INPUT
      const isTooDear = offer.isShop && run.gold < priceOf(run)
      if (isTooDear) {
        const isBelow = offer.chosen === offer.cards.length
        return { ...NO_INPUT, down: !isBelow, jump: isBelow }
      }
      if (offer.chosen !== Math.min(which, offer.cards.length - 1)) {
        return { ...NO_INPUT, right: true }
      }
      return { ...NO_INPUT, jump: true }
    },
  }
}
