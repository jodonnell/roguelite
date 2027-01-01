import { atHand } from "@/src/sim/atHand"
import { almanacFor } from "@/src/sim/almanac"
import { isWon } from "@/src/sim/room"
import type { Input } from "@/src/sim/input"
import { cakeHealth, spillCake } from "@/src/sim/loot"
import { draw, pick } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { giveFind } from "./bag"
import type { Offer, Seller } from "./find"
import { floorUnder } from "./harm"
import { type FindName, findNames, findOf } from "./index"
import { pickOwn } from "./own"
import { canTurnUp } from "./spellbook"

/*
 * Where finds come from. The first chest that breaks in a treasure room has a
 * bundle in it, and so have a trove and a boss that doesn't end the run. The first hall
 * that shuts its gates leaves one too, as not every castle has a chest like that: in the
 * first part, whichever of the two comes first has the only one. A bundle opens into three
 * cards, of which one can be taken. The seller has three of her own.
 */

const CARDS = 3
/** Cards don't take presses before they have been seen for so many steps. */
const SETTLE_STEPS = 20
/** A bundle can't be opened before it has come down. */
export const BUNDLE_FALLS = 30
/** What she wants for the first, and for the next. Then she has sold enough. */
const PRICES = [60, 110]
/** Nothing hurts the hero just after it has read a card. */
const SAFE_STEPS = 45

export const priceOf = ({ finds: { seller } }: Run): number =>
  PRICES[seller?.sold ?? 0] ?? Infinity

export const hasSoldOut = ({ sold }: Seller) => sold >= PRICES.length

/**
 * Finds that the hero neither has nor could buy already. One of them goes along with
 * what the hero has, if there is such a one. As long as there are others, no two go
 * in the same direction, so that there is something to choose.
 */
export const dealCards = (run: Run): FindName[] => {
  const { has, seller } = run.finds
  const themesOf = (names: readonly FindName[]) =>
    names.map((name) => findOf(name).theme)
  const cards: FindName[] = []
  const left = () =>
    findNames.filter(
      (name) =>
        canTurnUp(run, name) &&
        ![...has, ...(seller?.stock ?? []), ...cards].includes(name),
    )
  /** The first of these wishes that any find fits, or else any find. */
  const among = (...wishes: ((name: FindName) => boolean)[]) => {
    const all = left()
    const fitting = wishes.map((fits) => all.filter(fits))
    return fitting.find(({ length }) => length > 0) ?? all
  }
  const mine = themesOf(has)
  const own = pickOwn(run, left())
  if (own) cards.push(own)
  // No more than one of the hero's own, so that there is something else to choose.
  const isNew = (name: FindName) =>
    !findOf(name).hero && !themesOf(cards).includes(findOf(name).theme)
  const isLike = (name: FindName) =>
    isNew(name) && mine.includes(findOf(name).theme)
  if (!own || !mine.includes(findOf(own).theme)) {
    cards.push(pick(run, among(isLike, isNew)))
  }
  while (cards.length < CARDS && left().length > 0) {
    const card = pick(run, among(isNew))
    // The one that goes along with the others isn't always the first.
    if (draw(run, 2) === 0) cards.push(card)
    else cards.unshift(card)
  }
  return cards
}

const open = (run: Run, offer: Pick<Offer, "cards" | "bundle" | "isShop">) => {
  run.finds.offer = {
    ...offer,
    chosen: 0,
    picks: offer.bundle?.picks ?? 1,
    health: cakeHealth(run),
    refusals: 0,
    steps: 0,
  }
  run.hero.takeWait = 0
  run.events.push({ type: "cards", x: run.hero.x, y: run.hero.y })
}

/** Shows cards that come neither from a bundle nor from the shop. */
export const openCards = (run: Run, cards: FindName[]) =>
  open(run, { cards, bundle: null, isShop: false })

export const putBundle = (run: Run, x: number, y: number) => {
  const floor = floorUnder(run.rooms[run.at].grid, x, y)
  if (floor === null) return
  run.finds.bundles.push({ room: run.at, x, y: floor, age: 0 })
  run.events.push({ type: "bundle", x, y })
}

const areOpen = (run: Run) =>
  almanacFor(run.gone, run.part).has("custom", "finds")

/** Whether the one bundle of the first part is still to be had. If so, it is now taken. */
const takeFirst = ({ finds, part }: Run) => {
  if (part > 0 || finds.hasFirst) return false
  finds.hasFirst = true
  return true
}

/**
 * One bundle is sure in the first part: in the first hall that shuts its gates, if no
 * chest had it before.
 */
export const giveFirst = (
  run: Run,
  { x, y }: Readonly<Record<"x" | "y", number>>,
) => {
  if (areOpen(run) && takeFirst(run)) putBundle(run, x, y)
}

/** Has bundles come out of what broke or fell in this step. */
const findBundles = (run: Run) => {
  const { finds, castle, at } = run
  if (!areOpen(run)) return
  // One of a pair may fall while the other still fights.
  const isLordless = !run.rooms[at].foes.some(({ kind }) => kindOf(kind).isBoss)
  const isTreasure = rooms[castle.rooms[at].template].kind === "treasure"
  for (const event of run.events) {
    const { x, y } = event
    if (event.type === "propHit" && event.isBroken) {
      const hasOne =
        event.prop === "trove" || (event.prop === "chest" && isTreasure)
      if (!hasOne || finds.opened.includes(at)) continue
      finds.opened.push(at)
      const isGone = event.prop === "chest" && run.part === 0 && !takeFirst(run)
      if (!isGone) putBundle(run, x, y)
    }
    const isBoss = event.type === "foeFell" && kindOf(event.kind).isBoss
    if (isBoss && isLordless && !run.ending) putBundle(run, x, y)
  }
}

const stepSeller = (run: Run, seller: Seller) => {
  if (seller.room !== run.at || !isWon(run.rooms[run.at])) return
  seller.openSteps += 1
  if (seller.openSteps > 1) return
  const { x, y } = seller
  run.events.push({ type: "umbrella", x, y })
}

/** Looks for something to open, and opens it if up was just pressed. */
export const stepOffers = (run: Run) => {
  const { finds, hero } = run
  findBundles(run)
  for (const bundle of finds.bundles) {
    if (bundle.room === run.at) bundle.age += 1
  }
  if (finds.seller) stepSeller(run, finds.seller)
  const isPressed = hero.held.up && !finds.wasUp
  finds.wasUp = hero.held.up
  if (!isPressed || run.ending || hero.move !== "free") return
  const { bundle, seller } = atHand(run)
  if (bundle) {
    open(run, { cards: dealCards(run), bundle, isShop: false })
  } else if (seller) {
    if (seller.stock.length === 0) seller.stock = dealCards(run)
    // Some of it may have been found elsewhere since.
    seller.stock = seller.stock.filter((name) => !finds.has.includes(name))
    open(run, { cards: [...seller.stock], bundle: null, isShop: true })
  }
}

const close = (run: Run) => {
  const { finds, hero } = run
  const bundle = finds.offer?.bundle
  finds.bundles = finds.bundles.filter((other) => other !== bundle)
  finds.offer = null
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
}

/** Takes what is below the cards: a cake, or the way out of the shop. */
const decline = (run: Run, { bundle }: Offer) => {
  if (bundle) spillCake(run, bundle.x, bundle.y - 40)
  close(run)
}

/** Puts a card into the bag, and leaves the others. */
const giveCard = (run: Run, offer: Offer, name: FindName) => {
  const { x, y } = run.hero
  giveFind(run, name)
  run.events.push({ type: "gained", find: name, x, y })
  offer.cards = offer.cards.filter((other) => other !== name)
  const { seller } = run.finds
  if (offer.isShop && seller) {
    seller.stock = seller.stock.filter((other) => other !== name)
  }
}

const take = (run: Run, offer: Offer) => {
  const { finds, hero } = run
  const name = offer.cards[offer.chosen]
  const { x, y } = hero
  if (offer.isShop && finds.seller) {
    const price = priceOf(run)
    if (run.gold < price) {
      offer.refusals += 1
      run.events.push({ type: "tooDear", x, y })
      return
    }
    run.gold -= price
    finds.seller.sold += 1
    offer.picks = hasSoldOut(finds.seller) ? 1 : 2
  }
  giveCard(run, offer, name)
  offer.chosen = Math.min(offer.chosen, Math.max(0, offer.cards.length - 1))
  offer.picks -= 1
  offer.steps = 0
  if (offer.picks <= 0 || offer.cards.length === 0) close(run)
}

/** Plays a step in which the cards are looked at. All else stands still. */
export const chooseCard = (run: Run, offer: Offer, input: Input) => {
  const { hero } = run
  const isPressed = (key: keyof Input) => input[key] && !hero.held[key]
  const right = Number(isPressed("right")) - Number(isPressed("left"))
  const isTaken = isPressed("jump") || isPressed("attack")
  const { length } = offer.cards
  const { chosen } = offer
  const isBelow = chosen === length
  if (isPressed("down")) offer.chosen = length
  else if (isPressed("up") && isBelow) offer.chosen = Math.floor(length / 2)
  else if (right && isBelow) offer.chosen = right > 0 ? length - 1 : 0
  else if (right) offer.chosen = (chosen + right + length) % length
  if (offer.chosen !== chosen) {
    run.events.push({ type: "browse", x: hero.x, y: hero.y })
  }
  hero.held = input
  run.finds.wasUp = input.up
  offer.steps += 1
  if (!isTaken || offer.steps <= SETTLE_STEPS) return
  if (offer.chosen === length) decline(run, offer)
  else take(run, offer)
}
