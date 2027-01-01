import type { Glass } from "@/src/draw/glass/paintPart"
import type { Item, PieceName, SetName } from "@/src/sim/gear"
import { setNames } from "@/src/sim/gear"
import { frames } from "./frames"
import type { Metal } from "./look"
import { kiteWeather } from "./sets/kiteWeather"
import { smallHours } from "./sets/smallHours"
import { lamplighter } from "./sets/lamplighter"
import { lastFair } from "./sets/lastFair"
import { latePost } from "./sets/latePost"
import { nightPorter } from "./sets/nightPorter"
import { skittleAlley } from "./sets/skittleAlley"
import { sundayBell } from "./sets/sundayBell"

const looks = {
  nightPorter,
  latePost,
  sundayBell,
  lamplighter,
  lastFair,
  smallHours,
  skittleAlley,
  kiteWeather,
} satisfies Record<SetName, unknown>

const pictures: Readonly<Record<PieceName, (metal: Metal) => Glass>> = {
  ...nightPorter.pieces,
  ...latePost.pieces,
  ...sundayBell.pieces,
  ...lamplighter.pieces,
  ...lastFair.pieces,
  ...smallHours.pieces,
  ...skittleAlley.pieces,
  ...kiteWeather.pieces,
}

export const badgeOf = (set: SetName): Glass => looks[set].badge
export const badges = setNames.map(badgeOf)

/** What the metal of each tier is painted with. */
export const METALS: readonly Metal[] = [
  ["#8392ab", "#a9b7cc", "#6b7a94"],
  ["#f2b437", "#ffd873", "#cf8d28"],
  ["#dcebfa", "#ffffff", "#a9c0dc"],
  ["#a65ff2", "#d0a2ff", "#8441d6"],
  ["#c4f4ff", "#fff0b8", "#ffd0f2"],
]

const painted = new Map<string, Glass>()

/** The picture of a piece in its tier. It is the same one each time. */
export const pictureOf = ({ piece, tier }: Item): Glass => {
  const key = `${piece} ${tier}`
  const known = painted.get(key)
  if (known) return known
  const glass = pictures[piece](METALS[tier])
  painted.set(key, glass)
  return glass
}

export const frameOf = (tier: number): Glass => frames[tier]
