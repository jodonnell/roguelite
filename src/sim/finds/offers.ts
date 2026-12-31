import { almanacFor } from "@/src/sim/almanac"
import { isWon } from "@/src/sim/room"
import { pieceNear } from "@/src/sim/gear/ground"
import type { Input } from "@/src/sim/input"
import { scatterGold } from "@/src/sim/loot"
import { draw, pick } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { standNear } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { giveFind } from "./bag"
import type { Bundle, Offer, Seller } from "./find"
import { floorUnder, hasFind, heroMiddle, tell } from "./harm"
import { type FindName, findNames, findOf } from "./index"

/*
 * Where finds come from. The first chest that breaks in a treasure room has a
 * bundle in it, and so have a trove and a boss that doesn't end the run. A bundle opens into
 * three cards, of which one can be taken. The seller has three of her own.
 */

const CARDS = 3
/** Cards don't take presses before they have been seen for so many steps. */
const SETTLE_STEPS = 20
/** A bundle can't be opened before it has come down. */
export const BUNDLE_FALLS = 30
/** How near one has to be. */
const BUNDLE_WITHIN = 75
const SELLER_WITHIN = 130
/** What there is instead of a card that nobody likes. */
const GOLD_INSTEAD = 25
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
const drawCards = (run: Run): FindName[] => {
  const { has, seller } = run.finds
  const themesOf = (names: readonly FindName[]) =>
    names.map((name) => findOf(name).theme)
  const cards: FindName[] = []
  const left = () =>
    findNames.filter(
      (name) => ![...has, ...(seller?.stock ?? []), ...cards].includes(name),
    )
  const among = (fits: (name: FindName) => boolean) => {
    const fitting = left().filter(fits)
    return fitting.length > 0 ? fitting : left()
  }
  const mine = themesOf(has)
  cards.push(
    pick(
      run,
      among((name) => mine.includes(findOf(name).theme)),
    ),
  )
  while (cards.length < CARDS && left().length > 0) {
    const taken = themesOf(cards)
    const card = pick(
      run,
      among((name) => !taken.includes(findOf(name).theme)),
    )
    // The one that goes along with the others isn't always the first.
    if (draw(run, 2) === 0) cards.push(card)
    else cards.unshift(card)
  }
  return cards
}

const isAt = (
  { hero }: Run,
  { x, y }: { x: number; y: number },
  within: number,
) => hero.isGrounded && hero.y === y && Math.abs(hero.x - x) < within

/** Up takes weapons and gear as well: it is for whatever is nearer. */
const isOtherNearer = (run: Run, x: number): boolean => {
  const stand = pieceNear(run) ?? standNear(run)
  const { hero } = run
  return (
    stand !== undefined && Math.abs(stand.x - hero.x) < Math.abs(x - hero.x)
  )
}

/** The bundle that the hero is near enough to open. */
export const bundleNear = (run: Run): Bundle | undefined =>
  run.finds.bundles.find(
    (bundle) =>
      bundle.room === run.at &&
      bundle.age >= BUNDLE_FALLS &&
      isAt(run, bundle, BUNDLE_WITHIN) &&
      !isOtherNearer(run, bundle.x),
  )

/** Whether she is there, with her umbrella open and something to sell. */
export const canBuy = (run: Run): boolean => {
  const { seller } = run.finds
  return (
    seller?.room === run.at &&
    seller.openSteps > 0 &&
    !hasSoldOut(seller) &&
    isAt(run, seller, SELLER_WITHIN) &&
    !isOtherNearer(run, seller.x)
  )
}

/** Whether up opens something here, and doesn't take a weapon. */
export const canOpen = (run: Run): boolean =>
  bundleNear(run) !== undefined || canBuy(run)

const open = (run: Run, offer: Pick<Offer, "cards" | "bundle" | "isShop">) => {
  run.finds.offer = {
    ...offer,
    chosen: 0,
    picks: 1,
    gold: Math.round(GOLD_INSTEAD * run.stats.goldShare),
    refusals: 0,
    steps: 0,
  }
  run.hero.takeWait = 0
  run.events.push({ type: "cards", x: run.hero.x, y: run.hero.y })
}

const putBundle = (run: Run, x: number, y: number) => {
  const floor = floorUnder(run.rooms[run.at].grid, x, y)
  if (floor === null) return
  run.finds.bundles.push({ room: run.at, x, y: floor, age: 0 })
  run.events.push({ type: "bundle", x, y })
}

/** Has bundles come out of what broke or fell in this step. */
const findBundles = (run: Run) => {
  const { finds, castle, at } = run
  if (!almanacFor(run.gone).has("custom", "finds")) return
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
      putBundle(run, x, y)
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
  const bundle = bundleNear(run)
  if (bundle) {
    open(run, { cards: drawCards(run), bundle, isShop: false })
  } else if (canBuy(run) && finds.seller) {
    const { seller } = finds
    if (seller.stock.length === 0) seller.stock = drawCards(run)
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

/** Takes what is below the cards: a little gold, or the way out of the shop. */
const decline = (run: Run, { bundle, gold }: Offer) => {
  if (bundle) scatterGold(run, gold, bundle.x, bundle.y - 40)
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
  if (hasFind(run, "greedyWishbone") && offer.cards.length > 0) {
    // It asks neither which one, nor what it costs.
    giveCard(run, offer, pick(run, offer.cards))
    tell(run, "greedyWishbone", heroMiddle(run), 80)
  }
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
