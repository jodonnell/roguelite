import { HAT_FAR } from "@/src/sim/furniture/farRoof"
import { DRIP_ASIDE } from "@/src/sim/furniture/thirstyPot"
import type { Piece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { draw } from "@/src/sim/random"
import { type Place, shuffled, spotsIn } from "@/src/sim/secrets/places"
import type { Site } from "@/src/sim/secrets/secret"
import type { HighName } from "./names"
import { highLoreOf } from "./lore"

type Laying = Readonly<{
  /** So many cells of even floor to each side, and of air over all of them. */
  aside: number
  over: number
  /** The part of the castle that it is in. */
  part: number
  /** It has something new to give to each ringer, so it is always there. */
  isForEach?: boolean
  /** Whether there is anything for it to tell of. */
  suits?: (site: Site) => boolean
  /** Whether this place of a room is good for it. */
  isGood?: (site: Site, room: number, place: Place) => boolean
  /** What else there is about it, and where it begins. */
  more?: (
    site: Site,
    place: Place,
    room: number,
  ) => Partial<Pick<Piece, "length" | "vx" | "spin">> & Partial<Place>
}>

const eitherWay = ({ keeper }: Site) => (draw(keeper, 2) ? 1 : -1)

/** To which sides the hat can hang: the hero has to stand on the other, and jump. */
const waysToHat = ({ run }: Site, room: number, { x, y }: Place) => {
  const floors = spotsIn(run, room, { aside: 0, over: 5 })
  return ([1, -1] as const).filter((way) =>
    floors.some(
      (floor) =>
        Math.abs(floor.x - (x - way * HAT_FAR)) <= CELL / 2 &&
        Math.abs(floor.y - y) <= 2 * CELL,
    ),
  )
}

const [ATTIC, ROOFS, WRITTEN] = [2, 3, 4]

/** Where each of them goes. What it does is its piece of furniture, of the same name. */
export const highKinds: Readonly<Record<HighName, Laying>> = {
  looseThread: {
    part: ATTIC,
    aside: 3,
    over: 5,
    more: (site) => ({ vx: eitherWay(site) }),
  },
  thirstyPot: {
    part: ATTIC,
    aside: 4,
    over: 5,
    isForEach: true,
    more(site, { x }) {
      const vx = eitherWay(site)
      const { grown } = highLoreOf(site.run)
      return { vx, length: grown, x: x - (vx * DRIP_ASIDE) / 2 }
    },
  },
  fallingStar: {
    part: ROOFS,
    aside: 2,
    over: 5,
    more: (site) => ({ vx: eitherWay(site) }),
  },
  farRoof: {
    part: ROOFS,
    aside: 2,
    over: 5,
    isGood: (site, room, place) => waysToHat(site, room, place).length > 0,
    more: (site, place, room) => ({
      vx: shuffled(site.keeper, waysToHat(site, room, place))[0],
    }),
  },
  signHere: { part: WRITTEN, aside: 4, over: 5 },
  fullStop: {
    part: WRITTEN,
    aside: 4,
    over: 5,
    isForEach: true,
    suits: ({ run: { left } }) => !!left?.last && !left.hasWon,
  },
}
