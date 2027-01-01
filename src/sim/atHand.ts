import type { Bundle, Seller } from "./finds/find"
import { BUNDLE_FALLS, hasSoldOut } from "./finds/offers"
import type { Guest } from "./folk/folk"
import { folkOf } from "./folk"
import { BASKET_WITHIN, wayHomeIn } from "./homeward"
import { bellIn } from "./hunter/bell"
import type { Piece } from "./furniture/piece"
import { type Lectern, READ_WITHIN } from "./lecterns"
import type { Run } from "./state"

/*
 * Up opens, reads and talks. What it does where several things are near is
 * weighed here, and nowhere else: a new thing for that key gets its line in `atHand`.
 */

type Place = Readonly<{ x: number; y: number }>

/** How near to each of them one has to be. */
const BUNDLE_WITHIN = 75
const SELLER_WITHIN = 130
const TALKS_WITHIN = 150
const BELL_WITHIN = 84

/** What is near, in the order in which up is for it. */
type AtHand = Readonly<{
  /** The way home, where nothing else is as near. Up is for nothing else then. */
  basket?: Piece
  /** The bell of the hunter, which hangs in no room with a way home, by the same rule. */
  bell?: Piece
  bundle?: Bundle
  /** She has her umbrella open, and something to sell. */
  seller?: Seller
  /** Whether one of those two is there, so that up does nothing else. */
  opens: boolean
  lectern?: Lectern
  guest?: Guest
}>

const awayOf = ({ hero }: Run, { x }: Place) => Math.abs(x - hero.x)

const isBy = (run: Run, place: Place, within: number) =>
  run.hero.isGrounded && place.y === run.hero.y && awayOf(run, place) < within

const nearestFirst =
  (run: Run) =>
  (a: Place, b: Place): number =>
    awayOf(run, a) - awayOf(run, b)

const guestBy = (run: Run): Guest | undefined =>
  run.folk.guests
    .filter(
      (guest) =>
        guest.room === run.at &&
        isBy(run, guest, TALKS_WITHIN) &&
        !folkOf(guest.name).isBusy?.(guest),
    )
    .sort(nearestFirst(run))[0]

/** All that up is for but the way home and the bell. */
const thingsAtHand = (run: Run): AtHand => {
  const { at, finds } = run
  const { lecterns } = run.rooms[at]
  const read = lecterns.filter((one) => one.held && isBy(run, one, READ_WITHIN))

  const bundle = finds.bundles.find(
    (one) =>
      one.room === at &&
      one.age >= BUNDLE_FALLS &&
      isBy(run, one, BUNDLE_WITHIN),
  )
  const { seller } = finds
  const sells =
    seller?.room === at &&
    seller.openSteps > 0 &&
    !hasSoldOut(seller) &&
    isBy(run, seller, SELLER_WITHIN)
  const opens = !!bundle || sells

  const lectern = opens ? undefined : read[0]
  const isBusy = opens || lectern
  return {
    bundle,
    seller: sells ? seller : undefined,
    opens,
    lectern,
    guest: isBusy ? undefined : guestBy(run),
  }
}

/** What the hero is near enough to, for up to do something with it. */
export const atHand = (run: Run): AtHand => {
  const others = thingsAtHand(run)
  if (run.ending) return others
  const { bundle, seller, lectern, guest } = others
  const isNearest = (piece: Piece, within: number) =>
    isBy(run, piece, within) &&
    [bundle, seller, lectern, guest].every(
      (one) => !one || awayOf(run, piece) < awayOf(run, one),
    )
  const basket = run.homeward.ride ? undefined : wayHomeIn(run)
  if (basket && isNearest(basket, BASKET_WITHIN)) {
    return { basket, opens: false }
  }
  const bell = bellIn(run)
  if (bell && isNearest(bell, BELL_WITHIN)) return { bell, opens: false }
  return others
}
