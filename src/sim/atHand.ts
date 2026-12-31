import type { Bundle, Seller } from "./finds/find"
import { BUNDLE_FALLS, hasSoldOut } from "./finds/offers"
import type { Guest } from "./folk/folk"
import { folkOf } from "./folk"
import type { Lying } from "./gear/bag"
import { PIECE_FALLS } from "./gear/ground"
import { BASKET_WITHIN, wayHomeIn } from "./homeward"
import type { Piece } from "./furniture/piece"
import { type Lectern, READ_WITHIN } from "./lecterns"
import { isWon } from "./room"
import type { Stand } from "./stands"
import type { Run } from "./state"

/*
 * Up opens, takes, reads and talks. What it does where several things are near is
 * weighed here, and nowhere else: a new thing for that key gets its line in `atHand`.
 */

type Place = Readonly<{ x: number; y: number }>

/** How near to each of them one has to be. */
const TAKEN_WITHIN = 60
const BUNDLE_WITHIN = 75
const SELLER_WITHIN = 130
const TALKS_WITHIN = 150

/** What is near, in the order in which up is for it. */
type AtHand = Readonly<{
  /** The way home, where nothing else is as near. Up is for nothing else then. */
  basket?: Piece
  bundle?: Bundle
  /** She has her umbrella open, and something to sell. */
  seller?: Seller
  /** Whether one of those two is there, so that up does nothing else. */
  opens: boolean
  piece?: Lying
  stand?: Stand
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

/** Once nobody is left to fight, a piece that is no further than all of these. */
const pieceBy = (run: Run, others: readonly Place[]): Lying | undefined => {
  const { hero, gear, at, rooms } = run
  if (!hero.isGrounded || !isWon(rooms[at])) return undefined
  const [piece] = gear.lying
    .filter(
      (one) =>
        one.room === at &&
        one.age >= PIECE_FALLS &&
        Math.abs(one.y - hero.y) < 2 &&
        awayOf(run, one) < TAKEN_WITHIN,
    )
    .sort(nearestFirst(run))
  const isNearest = others.every(
    (other) => piece && awayOf(run, other) >= awayOf(run, piece),
  )
  return isNearest ? piece : undefined
}

const guestBy = (run: Run): Guest | undefined =>
  run.folk.guests
    .filter(
      (guest) =>
        guest.room === run.at &&
        isBy(run, guest, TALKS_WITHIN) &&
        !folkOf(guest.name).isBusy?.(guest),
    )
    .sort(nearestFirst(run))[0]

/** All that up is for but the way home. */
const thingsAtHand = (run: Run): AtHand => {
  const { at, finds } = run
  const { stands, lecterns } = run.rooms[at]
  const stand = stands.find((one) => isBy(run, one, TAKEN_WITHIN))
  const read = lecterns.filter((one) => one.held && isBy(run, one, READ_WITHIN))
  const piece = pieceBy(run, stand ? [stand, ...read] : read)

  // What is opened comes first, unless something to be taken is nearer.
  const taken = piece ?? stand
  const isFirst = (one: Place) =>
    !taken || awayOf(run, taken) >= awayOf(run, one)
  const bundle = finds.bundles.find(
    (one) =>
      one.room === at &&
      one.age >= BUNDLE_FALLS &&
      isBy(run, one, BUNDLE_WITHIN) &&
      isFirst(one),
  )
  const { seller } = finds
  const sells =
    seller?.room === at &&
    seller.openSteps > 0 &&
    !hasSoldOut(seller) &&
    isBy(run, seller, SELLER_WITHIN) &&
    isFirst(seller)
  const opens = !!bundle || sells

  const lectern = opens ? undefined : read[0]
  const isBusy = opens || taken || lectern
  return {
    bundle,
    seller: sells ? seller : undefined,
    opens,
    piece,
    stand,
    lectern,
    guest: isBusy ? undefined : guestBy(run),
  }
}

/** What the hero is near enough to, for up to do something with it. */
export const atHand = (run: Run): AtHand => {
  const others = thingsAtHand(run)
  const basket = run.homeward.ride ? undefined : wayHomeIn(run)
  if (!basket || run.ending || !isBy(run, basket, BASKET_WITHIN)) return others
  const { bundle, seller, piece, stand, lectern, guest } = others
  const isNearest = [bundle, seller, piece, stand, lectern, guest].every(
    (one) => !one || awayOf(run, basket) < awayOf(run, one),
  )
  return isNearest ? { basket, opens: false } : others
}
